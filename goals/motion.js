import {cloud} from './cloud.js';
import {revenue} from './revenue.js';
import {bench} from './bench.js?v=4';
import {run} from './runner.js';
import {handstand} from './handstand.js?v=5';
import {books, contests, probability, projects, zetamac} from './objects.js';

const ice = [59,133,255], warm = [255,152,63];
const models = {bench,run,handstand,books,contests,probability,projects,zetamac,revenue};
const cameras = {
  bench:       {yaw:-.86, pitch:.22,  height:1.94, width:2.72, offset:.09, power:.84, color:warm},
  run:         {yaw:.22,  pitch:.045, height:2.06, width:2.98, power:1.28, color:[58,156,255]},
  handstand:   {yaw:-1.38,pitch:.085, height:2.46, width:2.76, offset:0, power:1.38, color:warm},
  zetamac:     {yaw:.04,  pitch:0,    height:1.98, width:2.54, power:1.84, color:ice},
  probability: {yaw:0,    pitch:0,    height:2, width:2.82, power:1.96, color:warm},
  contests:    {yaw:-.08, pitch:.02,  height:2.34, width:2.69, power:1.85, color:[61,190,250]},
  books:       {yaw:.19,  pitch:0,    height:2.35, width:2.79, power:1.82, color:[250,161,85]},
  projects:    {yaw:.06,  pitch:.025, height:2.17, width:2.85, power:2.14, color:ice},
  revenue:     {yaw:0,     pitch:0,    height:2.04, width:2.74, power:1.87, color:warm}
};

const media = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('#motion');
const dialog = document.querySelector('dialog');
const all = new Map(), visible = new Set();
let paused = media.matches, raf=0, last=0, focused;
const overlays = [...document.querySelectorAll('dialog')];
function active(){
  if(document.hidden || paused)return false;
  if(dialog.open)return !!focused;
  return visible.size && !overlays.some(d=>d.open);
}
function schedule() {
  if (!raf && active()) {
    raf=requestAnimationFrame(tick);
  }
}
function tick(now) {
  raf=0;
  if(!active())return;
  if (now-last >= 32) {
    const dt=Math.min(.075,(now-last)*.001);
    last=now;
    if(dialog.open)focused.step(dt);
    else for(const scene of visible)scene.step(dt);
  }
  schedule();
}

function createScene(canvas,id,ctx) {
  const render=cloud();
  const glow=document.createElement('canvas'), blur=glow.getContext('2d');
  const base=cameras[id], view={...base,ring:4};
  let image, t=id==='bench'?2.12:0, yaw=0, pitch=0, drag=null, wasDragged=false, spin=0;
  // A sparse field rotates with each sculpture. Keep it separate from the
  // model sampler so changing the particle density never changes a pose.
  const scene=(g,t)=>{
    models[id](g,t,id.startsWith('wh-')?view.fraction:view.weight);
    for(let i=0;i<480;i++){
      const a=(i*2.39996+t*.027), radius=.68+g.rand()*1.82;
      const x=radius*Math.sin(a), y=(g.rand()-.5)*2.35, z=radius*Math.cos(a);
      const amp=.3*(1-Math.min(1,Math.abs(y))**3)*(i%17===0?2.2:.6);
      g.dot(x,y,z,amp);
    }
  };
  function draw(){
    if (!image) return;
    view.yaw=base.yaw+yaw+.12*Math.sin(t*.5);
    view.pitch=base.pitch+pitch;
    if(id==='bench')view.weight=Number(document.querySelector('#bench b').textContent);
    if(id==='wh-orbit')view.fraction=Number(document.getElementById(id).dataset.fraction)||0;
    render(scene,t,image,view);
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
  function reset() { yaw=0; pitch=0; spin=0; view.ring=4; draw() }
  function ripple(x,y) {
    if(paused) return;
    view.hx=x; view.hy=y; view.ring=0;
    schedule();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary) return;
    spin=0; drag={x:e.clientX,y:e.clientY,yaw,pitch,time:e.timeStamp};
    wasDragged=false;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || !e.isPrimary) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!wasDragged && Math.hypot(dx,dy)<4) return;
    wasDragged=true;
    const prev=yaw;
    yaw=drag.yaw+dx*4.6/canvas.clientWidth;
    spin=Math.min(4,Math.max(-4,(yaw-prev)*1000/Math.max(12,e.timeStamp-drag.time)));
    drag.time=e.timeStamp;
    pitch=Math.min(.77,Math.max(-.77,drag.pitch+dy*2.3/canvas.clientHeight));
    if(paused) draw();
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag || !e.isPrimary) return;
    if(paused || e.timeStamp-drag.time>80)spin=0;
    if(!wasDragged) {
      ripple(e.offsetX*canvas.width/canvas.clientWidth,e.offsetY*canvas.height/canvas.clientHeight);
      const route=canvas.closest('.health-card,#run')?.querySelector('h2 a[href^="#whoop-"]');
      if(route && !e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.metaKey)route.click();
    }
    drag=null;
  });
  canvas.addEventListener("pointercancel",()=>{drag=null;spin=0});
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
    draw,
    resize(rect){
      const scale=Math.min(Math.max(1.6,devicePixelRatio || 1),2,820/rect.width);
      if(!rect.width || !rect.height) return;
      canvas.width=Math.round(rect.width*scale); canvas.height=Math.round(rect.height*scale);
      glow.width=Math.ceil(canvas.width/8); glow.height=Math.ceil(canvas.height/8);
      blur.imageSmoothingQuality='high';
      image=ctx.createImageData(canvas.width,canvas.height);
      draw();
    },
    step(dt) {
      t+=dt;
      if(!drag && Math.abs(spin)>.005) {yaw+=spin*dt; spin*=Math.exp(-dt*4)}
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
function attachScene(card) {
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx || !models[card.id]) return;
  canvas.setAttribute('role','group');
  canvas.setAttribute('aria-label',(card.querySelector('h2')?.textContent||'Running around Earth') +
    ' sculpture. Drag or use the arrow keys to rotate, press Home to reset, Enter to send a ripple.');
  canvas.tabIndex=0;
  const slot=card.querySelector('.art');
  slot.removeAttribute('aria-hidden');
  slot.append(canvas);
  all.set(canvas,createScene(canvas,card.id,ctx));
  resizer.observe(canvas);
  observer.observe(canvas);
}
for(const card of document.querySelectorAll('article.goal'))attachScene(card);
export function mountHealth(figures,prepareEarth){
  const refresh=()=>{
    for(const [canvas,scene] of all) if(canvas.closest('[data-figure]')&&!canvas.closest('[hidden]'))scene.draw();
  };
  for(const card of document.querySelectorAll('#performance [data-figure]')){
    if (models[card.id] || !figures[card.id])continue;
    const [model,yaw,pitch,height,width,power,color]=figures[card.id];
    models[card.id]=model;
    cameras[card.id]={yaw,pitch,height,width,power,color};
    attachScene(card);
  }
  prepareEarth(refresh);
  document.addEventListener('lapchange',refresh);
}
function setPaused(value) {
  paused=value;
  pause.setAttribute('aria-label',paused?'Play animations':'Pause animations');
  pause.title=pause.getAttribute('aria-label');
  pause.classList.toggle('paused',paused);
  document.body.classList.toggle('still',paused);
  schedule();
}
if(all.size) {
  document.querySelector('#hint').hidden=false;
  pause.hidden=false;
  setPaused(paused);
  pause.addEventListener('click',()=>setPaused(!paused));
  media.addEventListener('change',()=>setPaused(media.matches));
  for(const modal of overlays)modal.addEventListener('close',schedule);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',schedule);
}

// A single enlarged model replaces the whole background loop in detail view.
const stage=dialog.querySelector('.sculpture');
const fit=new ResizeObserver(entries=>focused?.resize(entries[0].contentRect));
fit.observe(stage);
function spotlight(id){
  const source=document.querySelector('#'+id+' canvas');
  if(!source)return;
  const canvas=source.cloneNode(false);
  const ctx=canvas.getContext('2d');
  focused=createScene(canvas,id,ctx);
  stage.replaceChildren(canvas);
  focused.resize(stage.getBoundingClientRect());
  schedule();
}
document.addEventListener('sculpture',e=>spotlight(e.detail));
if(dialog.open && dialog.dataset.goal)spotlight(dialog.dataset.goal);
dialog.addEventListener('close',()=>{focused=null;stage.replaceChildren()});
