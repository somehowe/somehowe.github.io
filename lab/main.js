import {sample,scenes,random} from './shapes.js';
import {gpu,software} from './render.js';
import {tracers} from './tracers.js';

const $=selector=>document.querySelector(selector);
const hero=$('.hero'), surface=$('#surface'), stars=$('#stars');
let canvas=$('#universe');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width:740px), (max-aspect-ratio:9/10)');
const short=matchMedia('(max-height:545px) and (min-aspect-ratio:6/5)');
const pauseButton=$('.play');
const dialog=$('dialog');
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const mobile=()=>narrow.matches && !short.matches;
const total=innerWidth<760?112000:259200;
let draw, fallback=false;
try { draw=gpu(canvas,total); } catch(error){ console.warn(error); }
function useCanvas(){
  const fresh=canvas.cloneNode();
  canvas.replaceWith(fresh);
  canvas=fresh;fallback=true;draw=software(canvas);
}
if (!draw) useCanvas();
else canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();useCanvas();resize()},{once:true});

const modelCache=[];
function model(index) { return modelCache[index]??=sample(index,total); }
const trace=tracers($('#paths'));
let from=model(0), to=from, scene=0, sourceColor=scenes[0].tint, sourceLight=scenes[0].light;
let stage=1,time=0,ring=3,hit=[0,0],last=0,request=0,visible=true,paused=motion.matches;
let w,h,cx,cy,zoom,dpr;
let rx=0,ry=0,dx=0,dy=0,driftX=0,driftY=0,mouseX=0,mouseY=0,drag=null;
let quality=1,score=0,frames=0;
let entrance=motion.matches ? 1 : 0;
let miniPause;
function requestFrame() {
  if (!request && !document.hidden && visible) request=requestAnimationFrame(frame);
}
function resize(){
  const width=hero.clientWidth,height=hero.clientHeight;
  dpr=Math.min(2,Math.max(1.2,devicePixelRatio),Math.sqrt((fallback?1800000:4100000)/(width*height)));
  w=canvas.width=stars.width=Math.round(width*dpr);
  h=canvas.height=stars.height=Math.round(height*dpr);
  cx=w*(mobile()?.486:.718);
  cy=h*(mobile()?.342:.50);
  zoom=mobile()?Math.min(w*.436,h*.235):Math.min(w*.249,h*.401);
  const overlay=$('#paths');
  overlay.width=w;overlay.height=h;
  paintStars();
  requestFrame();
}
function paintStars(){
  const ctx=stars.getContext('2d'),rand=random(84329);
  const count=Math.floor(hero.clientWidth*hero.clientHeight/840)+190;
  for(let i=0;i<count;++i){
    const x=rand()*w,y=rand()*h;
    const near=rand()**6;
    const alpha=(.12+rand()*.58)*(near*.6+.65);
    const r=(.26+rand()*.34+near*.52)*dpr;
    ctx.fillStyle='rgba(195,215,255,'+alpha+')';
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    if(near>.95){
      const glint=ctx.createRadialGradient(x,y,0,x,y,r*5);
      glint.addColorStop(0,'#ecf6ffc9');glint.addColorStop(.19,'#81b1ff22');glint.addColorStop(1,'#438eff00');
      ctx.fillStyle=glint;ctx.fillRect(x-r*5,y-r*5,r*10,r*10);
      if(near>.978){
        ctx.fillStyle='#ddeaff77';
        ctx.fillRect(x-r*3,y-.28*dpr,6*r,.56*dpr);ctx.fillRect(x-.28*dpr,y-r*3,.56*dpr,r*6);
      }
    }
  }
}
function frame(now){
  request=0;
  const elapsed=last?(now-last)*.001:0;
  const dt=Math.min(.14,elapsed);
  last=now;
  if(!paused){
    if(elapsed>0 && elapsed<.5 && frames<40){
      score+=elapsed;frames++;
      if (frames===40 && score/frames>.031) quality=score/frames>.052?.52:.72;
    }
    time+=dt;
    ring=Math.min(3,ring+1.55*dt);
    if(!drag) {
      rx+=dx*dt;ry+=dy*dt;
      dx*=Math.exp(-dt*3.95);dy*=Math.exp(-dt*3.95);
    }
    driftX=lerp(driftX,mouseX,1-Math.exp(-dt*3.4));
    driftY=lerp(driftY,mouseY,1-Math.exp(-dt*3.4));
  }
  stage=(motion.matches || paused)?1:Math.min(1,stage+Math.min(.35,elapsed)*.84);
  const mix=stage*stage*(3-2*stage);
  entrance=paused || motion.matches ? 1 : Math.min(1,entrance+Math.min(.26,elapsed)*.74);
  const scroll=paused || motion.matches ? 0 : clamp(-hero.getBoundingClientRect().top/hero.clientHeight,0,1);
  const wind=(1-entrance)**3 + .35*scroll*scroll;
  const a=rx+.18*Math.sin(time*.23+.1)+driftY;
  const b=ry+.36*Math.sin(time*.196-.65)+driftX;
  const c=-.28+.19*Math.sin(time*.235-.8) + 1.75*wind;
  const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b),sc=Math.sin(c),cc=Math.cos(c);
  const X=[cb*cc-sa*sb*sc,-ca*sc,sb*cc+sa*cb*sc];
  const Y=[cb*sc+sa*sb*cc,ca*cc,sb*sc-sa*cb*cc];
  const Z=[-ca*sb,sa,ca*cb];
  const ideal=clamp(Math.round((zoom/dpr)**2*1.56),46000,fallback ? Math.min(155000,total) : total);
  const n=Math.round(ideal*quality);
  const power=Math.pow(zoom/dpr/350,1.6)*160000/ideal/Math.sqrt(quality);
  const view={from,to,X,Y,Z,zoom,cx,cy,wind,hit,t:time,m:stage,ring,dpr,color:mix3(sourceColor,scenes[scene].tint,mix),
    light:mix3(sourceLight,scenes[scene].light,mix),power,n};
  draw(view);
  if(wind<.12) trace(scene,{...view,m:Math.min(stage,1-3*wind)});
  else trace(scene,{...view,m:0});
  if(stage===1) from=to;
  if(!paused && !dialog.open) requestFrame();
  else last=0;
}

function choose(delta){
  const mix=stage*stage*(3-2*stage);
  if (stage<1) {
    const midway=new Float32Array(from.length);
    for (let i=0;i<from.length;i++) midway[i]=lerp(from[i],to[i],mix);
    from=midway;
  } else from=to;
  sourceColor=mix3(sourceColor,scenes[scene].tint,mix);
  sourceLight=mix3(sourceLight,scenes[scene].light,mix);
  scene=(scene+delta+scenes.length)%scenes.length; to=model(scene);stage=0;
  reset();
  $('#scene-name').textContent=scenes[scene].title;
  if(!motion.matches && !paused) $('#scene-name').animate([{opacity:.15,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:460});
  chime([440,329.63,493.88][scene]);
}
function reset(){
  rx=ry=dx=dy=mouseX=mouseY=driftX=driftY=0;ring=3;drag=null;entrance=1;requestFrame();
}
function pause(value){
  paused=value;
  pauseButton.classList.toggle('paused',paused);
  pauseButton.title=paused?'Play animation':'Pause animation';
  pauseButton.setAttribute('aria-label',pauseButton.title);
  if(miniPause) miniPause(paused);
  last=0;requestFrame();
}
function wave(x=0,y=0){
  if(!paused){ring=0;hit=[x,y];requestFrame()}
  chime(554.37);
}
surface.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  entrance=1;surface.setPointerCapture(e.pointerId);
  dx=dy=0;drag={x:e.clientX,y:e.clientY,last:e.timeStamp,id:e.pointerId,travel:0};
});
hero.addEventListener('pointermove',e=>{
  if (drag && e.pointerId===drag.id) {
    const mx=e.clientX-drag.x, my=e.clientY-drag.y, k=1.82*dpr/zoom;
    const step=clamp(.001*(e.timeStamp-drag.last),.01,.1);
    drag.travel+=Math.abs(mx)+Math.abs(my);
    rx+=my*k;ry+=mx*k;
    dx=clamp(my*k/step,-4,4);dy=clamp(mx*k/step,-4,4);
    drag.x=e.clientX;drag.y=e.clientY;drag.last=e.timeStamp;
    requestFrame();
  }else if (!paused && e.pointerType==='mouse') {
    mouseX=(e.clientX*dpr/w-.5)*.3;mouseY=(e.clientY*dpr/h-.5)*.24;
  }
});
hero.addEventListener('pointerleave',()=>{mouseX=mouseY=0});
surface.addEventListener('pointerup',e=>{
  if(!drag || e.pointerId!==drag.id)return;
  if(drag.travel<6){
    const box=hero.getBoundingClientRect();
    wave(((e.clientX-box.left)*dpr-cx)/zoom,(cy-(e.clientY-box.top)*dpr)/zoom);
  }
  if(e.timeStamp-drag.last>75 || drag.travel<6 || paused)dx=dy=0;
  drag=null;
});
surface.addEventListener('lostpointercapture',()=>{if(drag){drag=null;dx=dy=0}});
surface.addEventListener('keydown',e=>{
  const turns={ArrowUp:[-.15,0],ArrowDown:[.15,0],ArrowLeft:[0,-.15],ArrowRight:[0,.15]};
  if(e.key==='Home')reset();
  else if(e.key==='Enter')wave();
  else if(Object.hasOwn(turns,e.key)){const [x,y]=turns[e.key];rx+=x;ry+=y;requestFrame()}
  else return;
  e.preventDefault();
});
$('#prev').onclick=()=>choose(-1);$('#next').onclick=()=>choose(1);
pauseButton.onclick=()=>pause(!paused);
motion.addEventListener('change',()=>pause(motion.matches));
$('.scene-info').onclick=()=>{
  const item=scenes[scene];
  $('#scene-title').textContent=item.title;
  $('#formula').textContent=item.equation;
  $('#explain').textContent=item.note;
  dialog.showModal();
};
dialog.onclose=()=>{last=0;requestFrame()};
$('#close-info').onclick=()=>dialog.close();
$('#reset').onclick=()=>{dialog.close();reset()};
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const rect=dialog.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
};
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;last=0;
  if(visible) requestFrame();
}).observe(hero);
document.addEventListener('visibilitychange',()=>{last=0;requestFrame()});
window.addEventListener('pageshow',()=>{last=0;requestFrame()});
new ResizeObserver(resize).observe(hero);
resize();pause(paused);
import('./minis.js').then(({setupMinis})=>{miniPause=setupMinis();if(miniPause) miniPause(paused)});

const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('visible');reveal.unobserve(e.target)}
}),{threshold:.06});
document.querySelectorAll('article,.section-heading,.bio').forEach(el=>{el.classList.add('reveal');reveal.observe(el)});

let copyTimeout;
$('#copy-email').onclick=async()=>{
  const status=$('.email span'), address=$('.email a');
  try{
    await navigator.clipboard.writeText(address.textContent);
    status.textContent='Email copied';
  } catch {
    const range=document.createRange();range.selectNodeContents(address);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    status.textContent='Email selected. Copy with Ctrl+C or ⌘C.';
  }
  clearTimeout(copyTimeout);
  copyTimeout=setTimeout(()=>{status.textContent=''},2400);
};

// A quiet, opt-in chord built entirely from oscillators.
const sound=$('.sound'), bars=$('.sound path');
let audio,volume,enabled=false,pulse;
function chime(hz) {
  if(!enabled) return;
  const osc=audio.createOscillator(), env=audio.createGain(), t=audio.currentTime;
  osc.frequency.value=hz;osc.connect(env);env.connect(volume);
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.09,t+.03);
  env.gain.exponentialRampToValueAtTime(.0001,t+3);
  osc.start();osc.stop(t+3);
}
function animateBars(){
  if(!enabled || motion.matches) return;
  const t=audio.currentTime;
  bars.setAttribute('d',Array.from({length:6},(_,i)=>{
    const v=2+Math.abs(Math.sin(t*(3+i*.42)+i))*7;
    return 'M'+(3+5*i)+' '+(12-v)+'v'+2*v;
  }).join(''));
  pulse=requestAnimationFrame(animateBars);
}
if(!window.AudioContext)sound.hidden=true;
document.addEventListener('visibilitychange',()=>{
  if(audio && enabled) document.hidden ? audio.suspend() : audio.resume();
});
sound.onclick=async()=>{
  if(!audio){
    audio=new AudioContext();volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
    [110,164.81,220.3,246.94,329.63].forEach((hz,i)=>{
      const tone=audio.createOscillator(), trem=audio.createOscillator(), gate=audio.createGain(), depth=audio.createGain();
      tone.frequency.value=hz;gate.gain.value=.05/(1+i*.3);
      trem.frequency.value=.08+.025*i;depth.gain.value=gate.gain.value*.65;
      trem.connect(depth);depth.connect(gate.gain);tone.connect(gate);gate.connect(volume);
      tone.start();trem.start();
    });
  }
  await audio.resume();
  enabled=!enabled;
  volume.gain.setTargetAtTime(enabled?.46:0,audio.currentTime,.13);
  sound.title=enabled?'Turn sound off':'Turn sound on';
  sound.setAttribute('aria-label',sound.title);sound.setAttribute('aria-pressed',enabled);
  if(enabled){animateBars();chime(440)}
  else{cancelAnimationFrame(pulse);bars.setAttribute('d','M3 10v4M8 7v10M13 3v18M18 8v8M23 5v14M28 10v4')}
};
