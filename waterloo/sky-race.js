(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const clamp = (x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const arc = a=>Math.atan2(Math.sin(a),Math.cos(a));
  const TAU = Math.PI*2;
  const key = 'waterloo-explorer.sky.v1';
  const format = t => Math.floor(t/60)+':'+(Math.floor(t)%60).toString().padStart(2,'0')+'.'+(Math.floor(t*100)%100).toString().padStart(2,'0');
  const start = {x:-105,z:-175};
  const radius = 16;
  const gates = [
    ['MC',7,-63,59],['DC',142,-110,43],['E7',363,-161,68],['CPH',381,61,81],
    ['SCH',300,253,49],['DP',140,196,65],['QNC',-16,30,82],['SLC',-87,-57,61]
  ];
  function readBest(){
    try{
      const r=JSON.parse(localStorage.getItem(key));
      if(r && Number.isFinite(r.seconds) && r.seconds>0 && Array.isArray(r.splits) &&
         r.splits.length===gates.length && r.splits.every(Number.isFinite) &&
         Array.isArray(r.path) && r.path.length<=12002 &&
         r.path.every(p=>Array.isArray(p)&&p.length===5&&p.every(Number.isFinite))) return r;
    }catch{}
    return null;
  }
  function writeBest(run){
    try{localStorage.setItem(key,JSON.stringify(run)); return true}catch{return false}
  }

  function chart(world,course){
    const canvas=$('race-chart');
    const ctx=canvas.getContext('2d');
    const project=({x,z})=>[470+(x-138)*1.29+(z-32)*.17,148+(z-32)*.555-(x-138)*.081];
    ctx.fillStyle='#102e2a';ctx.fillRect(0,0,940,296);
    function path(points){
      ctx.beginPath();
      for(const [x,z] of points) ctx.lineTo(...project({x,z}));
    }
    for(const area of world.areas){
      if(area.type!=='water') continue;
      path(area.ring);ctx.fillStyle='#1d5759';ctx.fill();
    }
    for(const street of world.paths){
      const [x,z]=street.points[0]||[];
      if(Math.abs(x-138)>650 || Math.abs(z-32)>540)continue;
      path(street.points);ctx.strokeStyle='#375a50';ctx.lineWidth=Math.max(.8,street.width*.58);ctx.stroke();
    }
    for(const site of world.buildings){
      if(site.part||!site.ring.length)continue;
      const [x,z]=site.ring[0];
      if(Math.abs(x-138)>640||Math.abs(z-32)>500)continue;
      path(site.ring);ctx.fillStyle='#496a5c';ctx.fill();
    }
    ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
    for(const point of [start,...course]) ctx.lineTo(...project(point));
    ctx.strokeStyle='#0a2423';ctx.lineWidth=11;ctx.stroke();
    ctx.strokeStyle='#ffcf42';ctx.lineWidth=5;ctx.stroke();
    ctx.font='bold 22px Arial';ctx.textAlign='center';
    for(const [i,point] of [start,...course].entries()){
      const [x,y]=project(point);
      ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.strokeStyle='#102e2a';ctx.lineWidth=5;ctx.stroke();
      ctx.fillStyle=i===0?'#fff9e6':'#ffcf42';ctx.fill();
      const label=point.name||'START';
      const dy=[-17,33,-17,34,34,30,33,34,34][i];
      ctx.strokeText(label,x,y+dy);ctx.fillStyle='#fffced';ctx.fillText(label,x,y+dy);
    }
  }

  // The bright ring is the current target. The dashed ring previews the next turn.
  function buildGraphics({types,scene,reduce,flat}){
    const {Group,Mesh,Torus,Box,Basic,goose,wing}=types;
    const root=new Group(),gold=new Group(),preview=new Group(),rays=new Group(),shadow=new Group();
    root.name='Sky race';root.visible=false;scene.add(root);
    const paint=(color,alpha=1)=>new Basic({color,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,toneMapped:false,fog:false});
    const main=paint(0xffb81e), glow=paint(0xffdf54,.23), cream=paint(0xfff9d4), dark=paint(0xb45b0a);
    const block=new Box(1,1,1);
    const ring=(parent,r,thick,material,sweep=TAU,rot=0)=>{
      const mesh=new Mesh(new Torus(r,thick,8,Math.ceil(96*sweep/TAU),sweep),material);
      mesh.rotation.z=rot;parent.add(mesh);
    };
    root.add(gold,preview,shadow);gold.add(rays);
    ring(gold,radius,1.05,dark);ring(gold,radius,.88,main);
    gold.children[1].scale.setScalar(1.034);
    ring(gold,radius-.85,.27,cream);
    ring(gold,radius,2.15,glow);
    const nextMat=paint(0xf2ffff,.68);
    for(let i=0;i<12;i++){
      ring(preview,radius,.37,nextMat,.31,i*TAU/12);
      const mark=new Mesh(block,i%3===0 ? cream:main);
      const theta=i*TAU/12;
      mark.position.set(18.8*Math.cos(theta),18.8*Math.sin(theta),0);
      mark.rotation.z=theta;mark.scale.set(i%3===0?3:1.5,.6,.55);
      rays.add(mark);
    }
    const flickers=[];
    if(!reduce && !flat){
      for(let i=0;i<32;i++){
        const part=new Mesh(block,i%2?cream:main);
        part.scale.set(.5,.5,1.55);root.add(part);part.visible=false;flickers.push(part);
      }
    }
    const ghostMaterial=paint(0x9fffff,.62);
    const wings=[-1,1].map(sign=>new Mesh(wing(sign),ghostMaterial));
    shadow.add(new Mesh(goose(),ghostMaterial),...wings);shadow.scale.setScalar(1.55);
    let flash=0,passed=null;
    function place(mesh,gate){
      mesh.visible=!!gate;
      if(gate){
        mesh.position.set(gate.x,gate.y,gate.z);
        mesh.rotation.y=gate.angle;
      }
    }
    return {
      hide(){root.visible=false;flash=0;shadow.visible=false;for(const part of flickers) part.visible=false},
      set(target,next,previous){
        root.visible=!flat;place(gold,target);place(preview,next);
        if(previous){passed=previous;flash=1}
      },
      draw(t,dt,ghost){
        if(flat) return;
        if(!reduce){
          rays.rotation.z=t*.54;preview.rotation.z=-t*.31;
          glow.opacity=.2+.07*Math.sin(t*5);
        }
        shadow.visible=!!ghost;
        if(ghost){
          shadow.position.set(ghost.x,ghost.y+1.1,ghost.z);
          shadow.rotation.y=ghost.yaw;
          wings.forEach((m,j)=>m.rotation.z=(j?1:-1)*Math.sin(t*5)*.6);
        }
        if(flash>0){
          flash=Math.max(0,flash-dt*1.45);
          flickers.forEach((m,i)=>{
            const theta=i*TAU/flickers.length, dist=radius+(1-flash)*(4+i%5);
            const off=dist*Math.cos(theta), along=(1-flash)*(10+i%9);
            m.visible=flash>0;
            m.position.set(passed.x+off*passed.nz+along*passed.nx,passed.y+dist*Math.sin(theta),passed.z-off*passed.nx+along*passed.nz);
            m.rotation.set(t*6,theta,t*3);m.scale.set(.65*flash,.65*flash,1.65*flash);
          });
        }
      }
    };
  }

  window.makeSkyRace=function makeSkyRace(api){
    const {player,terrain,flight,map,sound,touch,reduce}=api;
    const course=gates.map(([name,x,z,alt])=>({name,x,z,radius,y:alt+terrain.groundHeight(x,z)+1.2}));
    course.forEach((point,i)=>{
      const prev=course[i-1]||start;
      point.angle=Math.atan2(point.x-prev.x,point.z-prev.z);
      point.nx=Math.sin(point.angle);point.nz=Math.cos(point.angle);
    });
    chart(api.world,course);
    const graphics=buildGraphics(api);
    let audio=null;
    const beep=(hz,length=.13,delay=0)=>{
      if(!sound()||!audio)return;
      const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+delay;
      osc.frequency.value=hz;osc.type='sine';osc.connect(gain);gain.connect(audio.destination);
      gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(.115,at+.013);
      gain.gain.exponentialRampToValueAtTime(.0001,at+length);osc.start(at);osc.stop(at+length+.02);
    };
    let active=false,index=0,clock=0,countdown=0,kick=0,record=readBest(),ghost=null,showGhost=false;
    let path=[],splits=[],ghostCursor=0,previous=null,feedback=0,fast=false,slow=false;
    const dialog=$('race-dialog');
    const bars=course.map(()=>$('race-bars').appendChild(document.createElement('div')));
    const text=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value};
    const best=()=>record?format(record.seconds):'—';
    function toggle(on){
      active=on;
      document.body.classList.toggle('racing',on);
      for(const id of ['race-hud','restart-race','leave-race'])$(id).hidden=!on;
      $('start-race-pause').hidden=on;
      $('pause-dialog').querySelector('.primary').lastChild.textContent=on?' Resume race':' Resume exploring';
    }
    function stop(){
      if(!active)return;
      toggle(false);graphics.hide();map.setRoute([],null);ghost=null;kick=0;fast=slow=false;
      api.clear();api.setPitch(.25);
    }
    function brief(){
      
      text('race-kicker','WATERLOO EXPLORER');text('race-title','Sky race');
      text('personal-best',best());$('ghost-toggle').hidden=!record?.path.length;
      $('race-go').querySelector('span').textContent='Start race';
      $('race-instructions').hidden=false;$('race-summary').hidden=true;
      text('race-back',api.playing()?'Resume':'Back');
      api.dialog('race-dialog');
    }
    function remember(yaw){
      if(path.length>12000)return;
      path.push([clock,player.x,player.y,player.z,yaw].map(v=>Math.round(v*1000)/1000));
    }
    function ghostAt(t){
      if(!showGhost||t>record.seconds)return null;
      const p=record.path;
      while(ghostCursor<p.length-2 && p[ghostCursor+1][0]<t) ghostCursor++;
      const a=p[ghostCursor],b=p[ghostCursor+1]||a;
      const f=clamp((t-a[0])/(b[0]-a[0]||1),0,1),lerp=i=>a[i]+f*(b[i]-a[i]);
      return {x:lerp(1),y:lerp(2),z:lerp(3),yaw:a[4]+arc(b[4]-a[4])*f};
    }
    function setGate(){
      const next=course[index];
      graphics.set(next,course[index+1],course[index-1]);
      map.setRoute([[player.x,player.z],...course.slice(index).map(g=>[g.x,g.z])],next);
      text('race-progress',index+' / '+course.length);
      text('race-target',(index+1)+' · '+next.name);
      bars.forEach((el,i)=>el.className=i<index?'passed':i===index?'current':'');
    }
    function begin(){
      if(sound() && window.AudioContext){
        try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
      }
      stop();
      if(!api.launch()){api.notify('No takeoff space. Try free flight.');return}
      toggle(true);
      clock=index=ghostCursor=kick=feedback=0;
      countdown=3;fast=slow=false;path=[];splits=[];showGhost=!!record?.path.length && $('race-ghost').checked;
      previous={x:player.x,z:player.z,y:player.y+1.2};
      remember(Math.PI/4);
      text('race-best',best());text('race-time',format(0));text('race-kmh','0');
      text('race-feedback','');text('race-countdown','3');
      setGate();beep(392);api.redraw();
    }
    function finish(){
      const improved=!record||clock<record.seconds;
      const delta=record?clock-record.seconds:null;
      let saved=true;
      if(improved){
        record={seconds:clock,splits,path:path.length>12000?[]:path};
        saved=writeBest(record);
      }
      stop();
      [523,659,784,1047].forEach((hz,i)=>beep(hz,.38,i*.105));
      text('race-kicker','SKY RACE  /  8 OF 8 RINGS');
      text('race-title',improved?'Personal best!':'Course complete');
      text('finish-time',format(clock));text('personal-best',best());
      text('finish-note',!saved?'Best time kept for this session.':delta===null?'Your first finish. Race your ghost to beat it.':Math.abs(delta).toFixed(2)+' s '+(improved?'faster than your previous best.':'off your best time.'));
      $('race-instructions').hidden=true;$('race-summary').hidden=false;
      $('ghost-toggle').hidden=!record?.path.length;
      $('race-go').querySelector('span').textContent='Race again';text('race-back','Free flight');
      api.dialog('race-dialog');
    }
    function hold(dt){
      if(countdown<=0)return false;
      const prev=Math.ceil(countdown);
      countdown=Math.max(0,countdown-dt);
      if(Math.ceil(countdown)!==prev){
        text('race-countdown',countdown?String(Math.ceil(countdown)):'GO!');
        beep(countdown?392:784,countdown?.13:.32);
      }
      return true;
    }
    function controls(heading,forward,sprint,dt){
      const g=course[index];
      const dx=g.x-player.x,dz=g.z-player.z;
      const delta=arc(Math.atan2(dx,dz)-heading);
      const brake=slow||forward<-.15;
      const boost=fast||forward>.15||sprint;
      const error=g.y-player.y-1.2;
      // Altitude assistance keeps the game playable with one stick. Leave
      // horizontal turns to the player, damping small corrections near center.
      if(Math.abs(delta)<.24 && !brake) heading+=delta*(1-Math.exp(-dt*1.85));
      const vertical=clamp(error*.16,-1,1);
      return {heading,forward:brake?0:boost?1:.83,vertical,fast:!!boost};
    }
    function update(dt,yaw,k){
      if(!active)return;
      if(!flight.active){stop();api.notify('Race ended. Restart from the pause menu.');return}
      clock+=dt;
      if(clock>.7)text('race-countdown','');
      kick=Math.max(0,kick-dt*7);
      if(feedback>0 && (feedback-=dt)<=0)text('race-feedback','');
      const p={x:player.x,z:player.z,y:player.y+1.2};
      const g=course[index];
      // Swept plane intersection avoids missing a ring on a slow frame.
      const signed=q=>(q.x-g.x)*g.nx+(q.z-g.z)*g.nz;
      const a=signed(previous),b=signed(p);
      const u=a===b?1:clamp(a/(a-b),0,1);
      const offset=key=>previous[key]+(p[key]-previous[key])*u-g[key];
      const distance=Math.hypot(offset('x'),offset('y'),offset('z'));
      previous=p;
      if(clock-path[path.length-1][0]>=.097)remember(yaw);
      if(((a<=0&&b>=0)||(a>=0&&b<=0)||Math.abs(b)<2.2) && distance<radius-0.5){
        const delta=record?clock-record.splits[index]:null;
        splits.push(clock);index++;
        if(index===course.length){remember(yaw);finish();return}
        feedback=1.25;kick=reduce?0:4.5;
        text('race-feedback',g.name+'  ✓'+(delta===null?'':(delta<=0?'   −':'   +')+Math.abs(delta).toFixed(2)+' s'));
        beep(554+index*28);beep(880+index*28,.23,.072);setGate();
      }
      const next=course[index];
      const turn=arc(Math.atan2(next.x-p.x,next.z-p.z)-yaw);
      $('race-bearing').style.transform='rotate('+(-turn)+'rad)';
      $('race-guide').classList.toggle('turn',Math.abs(turn)>.32);
      text('race-dist',Math.round(Math.hypot(next.x-p.x,next.z-p.z))+' m');
      text('race-kmh',String(Math.round(Math.hypot(k.velocity.x,k.velocity.z)*3.6)));
      text('race-time',format(clock));
      ghost=ghostAt(clock);graphics.draw(clock,dt,ghost);
    }
    $('title-race').onclick=$('start-race-pause').onclick=brief;
    $('restart-race').onclick=$('race-go').onclick=begin;
    $('race-back').onclick=()=>dialog.close();
    $('leave-race').onclick=()=>{stop();$('pause-dialog').close();api.notify('Free flight. Explore at your own pace.')};
    for(const id of ['race-fast','race-slow']){
      const el=$(id);
      const set=value=>{if(id==='race-fast')fast=value;else slow=value;el.classList.toggle('pressed',value)};
      el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);e.preventDefault();set(true)};
      el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>set(false);
    }
    function autoPause(){
      if(!active||document.querySelector('dialog[open]'))return;
      fast=slow=false;api.dialog('pause-dialog');
    }
    window.addEventListener('blur',autoPause);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) autoPause()});
    window.addEventListener('keydown',event=>{
      if(!active||document.querySelector('dialog[open]'))return;
      if(event.code==="KeyR"&&!event.repeat&&!event.metaKey&&!event.ctrlKey&&!event.altKey){event.preventDefault();begin()}
    });
    return {get active(){return active}, get index(){return index},get ghost(){return ghost},get kick(){return kick},course,hold,controls,update,brief,stop};
  };
})();
