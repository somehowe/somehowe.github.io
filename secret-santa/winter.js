const $=id=>document.getElementById(id);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const digits=document.querySelectorAll('.time strong');
function countdown(){
  const now=new Date();
  const christmas=now.getMonth()===11&&now.getDate()===25;
  const year=now.getFullYear()+(now.getMonth()===11&&now.getDate()>25?1:0);
  const t=Math.max(0,Math.floor((new Date(year,11,25)-now)/1000));
  const d=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
  digits.forEach((n,i)=>{const v=String(d[i]).padStart(2,'0');if(n.textContent!==v)n.textContent=v});
  const text=christmas?'Merry Christmas!':'Until Christmas';
  if($('clock-title').textContent!==text)$('clock-title').textContent=text;
  document.querySelector('.time').hidden=christmas;
  const edition=year+' Gift Exchange';
  if($('edition').textContent!==edition)$('edition').textContent=edition;
}
countdown();setInterval(countdown,1000);

// A small, user-started music box. Notes ring out into a second, softer octave.
let ctx,enabled=false,musicTimer,cursor=0;
const music=$('music');
function bell(f,at,volume=0.055) {
  if(!enabled)return;
  for(const [pitch,weight,length] of [[1,1,1.7],[2,.25,.72],[3.01,.075,.33]]){
    const o=ctx.createOscillator(), gain=ctx.createGain();
    o.frequency.value=f*pitch;
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(volume*weight,at+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,at+length);
    o.connect(gain).connect(ctx.destination);o.start(at);o.stop(at+length+.015);
  }
}
const tune=[4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,4,2,2,4,2,null,7,null,4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,7,7,5,2,0,null,null,null];
function play(){
  if(!enabled||document.hidden)return;
  let at=ctx.currentTime+.02;
  const i=cursor%tune.length,n=tune[i];
  if(n!==null)bell(523.25*2**(n/12),at,.047);
  if(i%4===0)bell(130.81*2**([0,7,0,7,5,0,7,7,0,7,0,7,5,0,7,0][i/4]/12),at,.043);
  cursor++;musicTimer=setTimeout(play,cursor%64===0?2900:337);
}
function chime(){
  if(!enabled)return;
  [784,988,1175,1568].forEach((n,i)=>bell(n,ctx.currentTime+i*.08,.044));
}
music.onclick=async()=>{
  if(enabled){
    enabled=false;clearTimeout(musicTimer);ctx.close();ctx=null;
  }else{
    try {
      ctx=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();
      enabled=true;cursor=0;play();
    }catch {music.title='Music unavailable on this device';return}
  }
  music.setAttribute('aria-pressed',String(enabled));
  music.querySelector('use').setAttribute('href',enabled?'#sound':'#mute');
  music.title=enabled?'Turn off music box':'Turn on music box';
};
document.addEventListener('visibilitychange',()=>{
  clearTimeout(musicTimer);
  if(enabled){if(document.hidden)ctx.suspend();else{ctx.resume();play()}}
});

const weather=$('weather'),sky=weather.getContext('2d');
let width,height,flakes=[],stars=[],frame=0,burst=0,last=0,visible=true;
function size(){
  width=weather.clientWidth;height=weather.clientHeight;
  const scale=Math.min(2,devicePixelRatio||1);
  weather.width=width*scale;weather.height=height*scale;sky.scale(scale,scale);
  flakes=Array.from({length:Math.max(46,width*.115)},()=>({x:Math.random()*width,y:Math.random()*height,r:Math.random()**2*2+.5,a:Math.random()*.6+.16,p:Math.random()*6.28}));
  stars=Array.from({length:Math.max(42,width*.075)},(_,i)=>({x:Math.random()*width,y:Math.random()*height*.86,r:i%6?.5+Math.random():3+Math.random()*5,p:Math.random()*6.28}));
  start();
}
function start(){
  if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(paint);
}
function paint(now){
  frame=0;if(!visible||document.hidden)return;
  if(now-last<32&&!motion.matches)return start();
  const dt=motion.matches?0:Math.min((now-last)/1000,.055), t=motion.matches?0:now/1000;
  last=now;sky.clearRect(0,0,width,height);
  sky.fillStyle='#ffdf94';
  for(const {x,y,r,p} of stars){
    sky.globalAlpha=(.52+.32*Math.sin(t*1.6+p))*(x>width*.1&&x<width*.55&&y>height*.2?.52:1);
    sky.beginPath();
    if(r<2)sky.arc(x,y,r,0,2*Math.PI);
    else{
      sky.moveTo(x,y-r);sky.quadraticCurveTo(x,y,x+r*.72,y);sky.quadraticCurveTo(x,y,x,y+r);
      sky.quadraticCurveTo(x,y,x-r*.72,y);sky.quadraticCurveTo(x,y,x,y-r);
    }
    sky.fill();
  }
  sky.fillStyle='#fffdec';burst=Math.max(0,burst-dt*.68);
  for(const f of flakes){
    f.y=(f.y+dt*((13+f.r*11)*(1+burst*3)))%height;
    f.x=(width+f.x+dt*(5+12*Math.sin(t*.6+f.p)+burst*68))%width;
    sky.globalAlpha=f.a*(f.x>width*.1&&f.x<width*.55?.56:1);
    sky.beginPath();sky.arc(f.x,f.y,f.r,0,2*Math.PI);sky.fill();
  }
  if(!motion.matches)start();
}
new ResizeObserver(size).observe(weather);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(weather);
document.addEventListener('visibilitychange',start);motion.addEventListener('change',start);size();
const canvas=$('globe');
let globe;
function shake(){
  globe?.shake();chime();burst=1;start();
}
function fallback(){
  canvas.hidden=true;document.querySelector('.backup').hidden=false;$('shake').hidden=true;
}
async function loadGlobe(){
  try{
    const {mountGlobe}=await import('./globe.js');
    globe=mountGlobe(canvas);
    document.querySelector('.backup').hidden=true;
    $('shake').hidden=false;
    $('shake').onclick=shake;
    canvas.addEventListener('webglcontextlost',fallback,{once:true});
    canvas.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();shake()}
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();globe.turn(e.key==='ArrowRight'?1:-1)}
    };
    canvas.onclick=()=>{burst=1;chime()};
  }catch{fallback()}
}
loadGlobe();
window.addEventListener('merry',e=>{
  if(!e.detail.all){if(enabled)bell(1175,ctx.currentTime);return}
  shake();
  if(motion.matches)return;
  const colors=['#c73731','#ffd683','#1b7864','#db9320','#fb9487'];
  for(let i=0;i<46;i++){
    const f=document.createElement('span');
    f.setAttribute('aria-hidden','true');
    f.style.cssText='position:fixed;z-index:20;pointer-events:none;bottom:0;width:8px;height:13px;left:'+(i%2?10:90)+'%;background:'+colors[i%5];
    document.body.append(f);
    const dx=(i%2?1:-1)*(Math.random()*.64-.15)*innerWidth, h=innerHeight*(.36+.5*Math.random());
    const frames=Array.from({length:24},(_,j)=>{
      const k=j/23;
      return {transform:'translate('+dx*k+'px,'+(4*h*k*(k-1))+'px) rotate('+k*810+'deg) rotateX('+k*(i%3+1)*310+'deg)',opacity:Math.min(1,5*(1-k))};
    });
    const anim=f.animate(frames,{duration:1200+Math.random()*700});
    anim.onfinish=()=>f.remove();
  }
});
