import * as T from './three.module.min.js';
import * as figures from './portraits.js?v=5';
export {styleFor} from './portraits.js?v=5';
const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
const colors={braid:'#f6d6d9',blue:'#c4dfed',blonde:'#fbe5b6',curls:'#c8e4d9',berry:'#ead8ec',pine:'#cee6ee',sunny:'#d1e6f2',honey:'#f6dcdb',family:'#c8e3ee'};

let engine;
function studioFor(T,figures){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,40),models=new Map();
  const key=new T.DirectionalLight(0xfff4e2,2.05),rim=new T.DirectionalLight(0xe0f6ff,1.5);
  key.position.set(-2,4,4);rim.position.set(3,2,-2);
  scene.add(new T.HemisphereLight(0xfff9f0,0xffdec8,1.49),key,rim);
  function paint(kind,angle=0){
    const family=kind==='family';
    if(!models.has(kind))models.set(kind,figures.makePortrait(kind));
    const group=models.get(kind),aspect=family?1.84:1.14;
    const h=family?1030:1040,w=Math.round(h*aspect);
    if(renderer.domElement.width!==w)renderer.setSize(w,h,false);
    const zoom=family?2.33:1.067;
    camera.left=-aspect*zoom;camera.right=aspect*zoom;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix();
    camera.position.set(family?0:.27,family?2.395:.62,7);
    camera.lookAt(0,family?.375:0,0);
    group.rotation.y=angle;scene.add(group);
    renderer.render(scene,camera);scene.remove(group);
    return renderer.domElement;
  }
  return {paint};
}

export function studioPhoto(kind){
  const img=el('img');
  img.alt='';img.draggable=false;
  img.src=new URL('./'+kind+'.webp?v=5',import.meta.url).href;
  return img;
}
export function mountPortrait({kind,name,line,render,options,immediate=false}){
  const family=kind==='family',bg=colors[kind],photo=studioPhoto(kind);
  const spin=el('button','turnAction','Loading 3D…'),toggle=el('button','flatAction','Portrait');
  const save=el('button','cardAction','Save postcard'),hint=el('span','turnHint','Drag to turn');
  render.style.setProperty('--bg',bg);render.replaceChildren(photo);
  options.replaceChildren(spin,toggle,hint,save);
  spin.disabled=true;toggle.hidden=hint.hidden=true;save.disabled=!photo.naturalWidth;
  render.tabIndex=-1;render.setAttribute('role','img');
  render.setAttribute('aria-label',name+' portrait');
  let disposed=false,canvas,angle=0,ready=false,moving=false,frame,last=0,held=false,x=0,changed=false;
  function pause(){
    cancelAnimationFrame(frame);moving=false;
    spin.textContent=canvas?'Spin':'Spin in 3D';
  }
  const toPhoto=()=>{
    canvas=null;pause();angle=0;changed=true;
    render.replaceChildren(photo);toggle.hidden=true;hint.hidden=false;
    save.disabled=!photo.naturalWidth;
  };
  function draw(){
    if(disposed||!ready)return;
    canvas=engine.paint(kind,angle);
    if(canvas.parentNode!==render)render.replaceChildren(canvas);
    toggle.hidden=false;hint.hidden=true;save.disabled=false;
    spin.textContent=moving?'Pause':'Spin';
  }
  function run(time){
    if(!moving||disposed)return;
    if(time-last>32){
      angle+=Math.min(time-last,100)*(family?.00042:.00076);
      last=time;draw();
    }
    frame=requestAnimationFrame(run);
  }
  function animate(){
    if(moving){pause();return}
    moving=true;last=performance.now();draw();frame=requestAnimationFrame(run);
  }
  spin.onclick=animate;toggle.onclick=toPhoto;
  photo.onload=()=>{save.disabled=false};
  photo.onerror=()=>{if(ready)draw()};
  save.onclick=()=>postcard(canvas||photo,bg,name,line||'Merry Christmas!',family);
  figures.loadPortrait(kind).then(()=>{
    if(disposed)return;
    engine??=studioFor(T,figures);
    ready=true;spin.disabled=false;spin.textContent='Spin in 3D';hint.hidden=false;
    render.tabIndex=0;
    render.setAttribute('aria-label',name+' in 3D. Drag or use arrow keys to turn. Home returns to the front.');
    if(immediate||photo.complete&&!photo.naturalWidth)draw();
  }).catch(()=>{
    if(disposed)return;
    spin.hidden=toggle.hidden=true;hint.hidden=false;hint.textContent='3D unavailable on this device';
  });
  render.onpointerdown=e=>{
    if(!ready||!e.isPrimary||e.button!==0)return;
    pause();held=true;x=e.clientX;changed=false;render.setPointerCapture(e.pointerId);
  };
  render.onpointermove=e=>{
    if(!held||!e.isPrimary||Math.abs(e.clientX-x)<(changed?1:3))return;
    angle+=(e.clientX-x)*Math.PI*2/Math.max(310,render.clientWidth*.91);
    x=e.clientX;changed=true;draw();
  };
  render.onpointerup=render.onlostpointercapture=render.onpointercancel=()=>{held=false};
  render.onkeydown=e=>{
    if(!ready||!['ArrowLeft','ArrowRight','Home',' '].includes(e.key))return;
    e.preventDefault();
    if(e.key===' '){animate();return}
    pause();angle=e.key==='Home'?0:angle+(e.key==='ArrowLeft'?-.23:.23);draw();
  };
  return ()=>{
    disposed=true;pause();photo.onload=photo.onerror=null;
    render.onpointerdown=render.onpointermove=render.onpointerup=render.onlostpointercapture=render.onpointercancel=render.onkeydown=null;
    render.replaceChildren();options.replaceChildren();
  };
}
let viewer;
export function openStudio(kind,name){
  if(!Object.hasOwn(colors,kind))return;
  if(!viewer){
    viewer=el('dialog','snowStudio');
    viewer.setAttribute('aria-labelledby','snowStudioTitle');
    const head=el('div','snowTitle'),title=el('h2'),close=el('button','snowExit','×');
    title.id='snowStudioTitle';close.setAttribute('aria-label','Close portrait');
    close.onclick=()=>viewer.close();
    head.append(title,close);
    viewer.append(head,el('div','snowStage'),el('div','snowActions'));
    viewer.onclick=e=>{if(e.target===viewer){
      const r=viewer.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
    }};
    document.body.append(viewer);
  }
  if(viewer.open)return;
  viewer.classList.toggle('wideGroup',kind==='family');
  viewer.querySelector('h2').textContent=name;
  viewer.onclose=mountPortrait({kind,name,render:viewer.querySelector('.snowStage'),options:viewer.querySelector('.snowActions'),immediate:true});
  viewer.showModal();
}
function postcard(image,bg,name,greeting,family){
  const c=el('canvas'),w=c.width=family?1800:1200,h=c.height=1400;
  const g=c.getContext('2d');
  const sky=g.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#0b2743');sky.addColorStop(.46,'#276186');sky.addColorStop(.78,bg);sky.addColorStop(1,'#f8fbfe');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  let seed=1234;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function star(x,y,s){
    g.beginPath();g.moveTo(x-s,y);g.quadraticCurveTo(x,y,x,y-s*1.3);
    g.quadraticCurveTo(x,y,x+s,y);g.quadraticCurveTo(x,y,x,y+s*1.3);
    g.quadraticCurveTo(x,y,x-s,y);g.fill();
  }
  for(let i=0;i<370;i++){
    const x=rnd()*w,y=rnd()*1090;
    if(y<340&&Math.abs(x-w/2)<w*.36)continue;
    g.fillStyle=i%7?'#ffffffaa':'#ffe4ab';
    if(i%10===0)star(x,y,6+12*rnd());
    else{g.beginPath();g.arc(x,y,1+rnd()*3,0,7);g.fill()}
  }
  for(let j=0;j<3;j++)for(let i=0;i<27;i++){
    const x=(i+rnd())*w/26,y=1010+50*j,height=(.3+rnd()*.7)*(170+400*Math.pow(2*x/w-1,4));
    g.fillStyle=['#6997a7','#356b7a','#164f5b'][j];
    for(let k=0;k<5;k++){
      const b=height*(.11+k*.036),top=y-height+k*height*.155;
      g.beginPath();g.moveTo(x,top);g.lineTo(x+b,top+height*.39);g.quadraticCurveTo(x,top+height*.42,x-b,top+height*.39);g.fill();
    }
  }
  g.fillStyle='#eaf5f8';g.beginPath();g.moveTo(0,h);g.lineTo(0,982);
  g.bezierCurveTo(w*.3,1070,w*.66,932,w,1020);g.lineTo(w,h);g.fill();
  g.fillStyle='#fffaf1';g.beginPath();g.moveTo(0,h);g.lineTo(0,1090);g.quadraticCurveTo(w/2,930,w,1060);g.lineTo(w,h);g.fill();
  g.strokeStyle='#fff5df';g.lineWidth=6;g.strokeRect(36,36,w-72,h-72);
  g.strokeStyle='#d5af71';g.lineWidth=2;g.strokeRect(50,50,w-100,h-100);
  g.textAlign='center';g.fillStyle='#ffdf99';g.font='700 33px DM';
  g.fillText('✦    C H R I S T M A S     T O G E T H E R    ✦',w/2,143);
  g.fillStyle='#fff6e7';g.font='italic 560 118px Fraunces';g.fillText(family?greeting:name,w/2,282,w-210);
  const ratio=(image.naturalWidth||image.width)/(image.naturalHeight||image.height);
  const sw=Math.min(family?1550:1120,834*ratio),sh=sw/ratio;
  g.drawImage(image,(w-sw)/2,1148-sh,sw,sh);
  g.fillStyle='#792038';g.font='620 59px Fraunces';
  g.fillText(family?name+'  ·  '+new Date().getFullYear():greeting,w/2,1263,w-200);
  const a=el('a');a.download=family?'Christmas-Studio.png':'Christmas-wish.png';a.href=c.toDataURL();a.click();
}

