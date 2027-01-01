import {cloud} from './cloud.js';
import {bench} from './bench.js';
import {run} from './runner.js';
import {books, contests, probability, projects, zetamac} from './objects.js';

const ice = [59,133,255], warm = [255,152,63];
const models = {bench,run,books,contests,probability,projects,zetamac};
const cameras = {
  bench:       {yaw:.79,  pitch:.19,  height:2.1,  width:3.13, offset:.06, power:1.03, color:ice},
  run:         {yaw:.22,  pitch:.045, height:2.21, width:3.48, power:1.28, color:[58,156,255]},
  zetamac:     {yaw:.04,  pitch:0,    height:2.12, width:2.54, power:1.84, color:ice},
  probability: {yaw:0,    pitch:0,    height:2.12, width:2.82, power:1.96, color:warm},
  contests:    {yaw:-.08, pitch:.02,  height:2.34, width:2.69, power:1.85, color:[61,190,250]},
  books:       {yaw:.19,  pitch:0,    height:2.35, width:2.79, power:1.82, color:[250,161,85]},
  projects:    {yaw:.06,  pitch:.025, height:2.17, width:2.85, power:2.14, color:ice}
};

const media = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('#motion');
const dialog = document.querySelector('dialog');
const all = new Map(), visible = new Set();
let paused = media.matches, raf=0, last=0;
function schedule() {
  if (!raf && visible.size && !document.hidden && !paused && !dialog.open) {
    raf=requestAnimationFrame(tick);
  }
}
function tick(now) {
  raf=0;
  if (document.hidden || paused || dialog.open) return;
  if (now-last >= 32) {
    const dt=Math.min(.075,(now-last)*.001);
    last=now;
    for(const scene of visible) scene.step(dt);
  }
  schedule();
}

function createScene(canvas,id,ctx) {
  const render=cloud();
  const glow=document.createElement('canvas'), blur=glow.getContext('2d');
  const base=cameras[id], view={...base,ring:4};
  let image, t=0, yaw=0, pitch=0, drag=null, wasDragged=false;
  function draw(){
    if (!image) return;
    view.yaw=base.yaw+yaw+.12*Math.sin(t*.5);
    view.pitch=base.pitch+pitch;
    render(models[id],t,image,view);
    ctx.putImageData(image,0,0);
    // Downsample a copy of the light field to give bright points a soft halo.
    blur.clearRect(0,0,glow.width,glow.height);
    blur.drawImage(canvas,0,0,glow.width,glow.height);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.64;
    ctx.drawImage(glow,0,0,canvas.width,canvas.height);
    ctx.restore();
    canvas.classList.add('ready');
  }
  function reset() { yaw=0; pitch=0; view.ring=4; draw() }
  function ripple(x,y) {
    if(paused) return;
    view.hx=x; view.hy=y; view.ring=0;
    schedule();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary) return;
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
    wasDragged=false;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || !e.isPrimary) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!wasDragged && Math.hypot(dx,dy)<4) return;
    wasDragged=true;
    yaw=drag.yaw+dx*4.6/canvas.clientWidth;
    pitch=Math.min(.77,Math.max(-.77,drag.pitch+dy*2.3/canvas.clientHeight));
    if(paused) draw();
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag || !e.isPrimary) return;
    if(!wasDragged) ripple(e.offsetX*canvas.width/canvas.clientWidth,e.offsetY*canvas.height/canvas.clientHeight);
    drag=null;
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null});
  canvas.addEventListener('dblclick',reset);
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Home') reset();
    else if(e.key==='ArrowLeft') yaw-=.22;
    else if(e.key==='ArrowRight') yaw+=.22;
    else if(e.key==='ArrowUp') pitch=Math.max(-.77,pitch-.16);
    else if(e.key==='ArrowDown') pitch=Math.min(.77,pitch+.16);
    else if(e.key==='Enter' || e.key===' ') ripple(canvas.width/2,canvas.height/2);
    else return;
    e.preventDefault();
    draw();
  });
  return {
    resize(rect){
      const scale=Math.min(Math.max(1.4,devicePixelRatio || 1),2,690/rect.width);
      if(!rect.width || !rect.height) return;
      canvas.width=Math.round(rect.width*scale); canvas.height=Math.round(rect.height*scale);
      glow.width=Math.ceil(canvas.width/8); glow.height=Math.ceil(canvas.height/8);
      blur.imageSmoothingQuality='high';
      image=ctx.createImageData(canvas.width,canvas.height);
      draw();
    },
    step(dt) {
      t+=dt;
      if(view.ring<3) view.ring+=dt*3;
      draw();
    }
  };
}

const resizer = new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries) all.get(target).resize(contentRect);
});
const observer = new IntersectionObserver(entries=>{
  for(const e of entries) {
    const scene=all.get(e.target);
    if(e.isIntersecting) visible.add(scene); else visible.delete(scene);
  }
  schedule();
});
for(const card of document.querySelectorAll('article.goal')) {
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx || !models[card.id]) continue;
  canvas.setAttribute('role','group');
  canvas.setAttribute('aria-label',card.querySelector('h2').textContent +
    ' sculpture. Drag or use the arrow keys to rotate, press Home to reset, Enter to send a ripple.');
  canvas.tabIndex=0;
  const slot=card.querySelector('.art');
  slot.removeAttribute('aria-hidden');
  slot.append(canvas);
  all.set(canvas,createScene(canvas,card.id,ctx));
  resizer.observe(canvas);
  observer.observe(canvas);
}
function setPaused(value) {
  paused=value;
  pause.setAttribute('aria-label',paused?'Play animations':'Pause animations');
  pause.title=pause.getAttribute('aria-label');
  pause.classList.toggle('paused',paused);
  schedule();
}
if(all.size) {
  document.querySelector('#hint').hidden=false;
  pause.hidden=false;
  setPaused(paused);
  pause.addEventListener('click',()=>setPaused(!paused));
  media.addEventListener('change',()=>setPaused(media.matches));
  dialog.addEventListener('close',schedule);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',schedule);
}
