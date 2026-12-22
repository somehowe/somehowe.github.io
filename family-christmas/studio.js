import * as T from './three.module.min.js';
import * as figures from './portraits.js?v=7';
export {styleFor} from './portraits.js?v=7';
const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
const colors={braid:'#f6d6d9',blue:'#c4dfed',blonde:'#fbe5b6',curls:'#c8e4d9',berry:'#ead8ec',pine:'#cee6ee',sunny:'#d1e6f2',honey:'#f6dcdb',family:'#c8e3ee'};

let engine;
function studioFor(T,figures){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,40),models=new Map();
  const lamp=(color,intensity,x,y,z)=>{
    const l=new T.DirectionalLight(color,intensity);
    l.position.set(x,y,z);scene.add(l);return l;
  };
  // Soft key across the face, cool fill, warm rim and a strip of sky light behind the hair.
  lamp(0xffefdf,1.63,-3.2,4.7,5.8);
  lamp(0xd1e8ff,.60,3.6,.2,4);
  lamp(0xffd29a,1.44,4,3,-3.5);
  lamp(0xcdeeff,.97,-3,2.2,-4);
  scene.add(new T.HemisphereLight(0xf7faff,0xffdfd4,1.38));
  const lights=scene.children.filter(l=>l.isLight).map(light=>[light,light.intensity]);
  async function prepare(kind,signal){
    if(models.has(kind)){
      const model=models.get(kind);models.delete(kind);models.set(kind,model);
      return !!model.userData.fitted;
    }
    let model;
    if(kind==='braid'){
      try{
        const {sculpture}=await import('./swivel.js?v=9');
        if(signal.aborted)return;
        model=await sculpture(signal);
        if(signal.aborted){model.userData.disposeMaps();return}
      }catch{
        if(signal.aborted)return;
        await figures.loadPortrait(kind);
        if(signal.aborted)return;
      }
    }
    if(!model)try{
      const parts=await new Promise((resolve,reject)=>{
        const worker=new Worker(new URL('./forge.js?v=7',import.meta.url),{type:'module'});
        const timeout=setTimeout(()=>finish(reject,new Error('Retry scene on this device')),16000);
        const cancel=()=>finish(reject,new Error('Portrait closed'));
        function finish(done,value){
          clearTimeout(timeout);
          signal.removeEventListener('abort',cancel);worker.terminate();done(value);
        }
        signal.addEventListener('abort',cancel,{once:true});
        worker.onmessage=e=>finish(resolve,e.data);
        worker.onerror=e=>{e.preventDefault();finish(reject,new Error('Using local scene builder'))};
        worker.postMessage(kind);
      });
      if(signal.aborted)return;
      model=figures.assemble(parts);
    }catch{
      if(signal.aborted)return;
      model=figures.makePortrait(kind);
    }
    models.set(kind,model);
    // Share texture maps across figures and bound GPU memory when browsing the family.
    if(models.size>4){
      const [first,stale]=models.entries().next().value;
      models.delete(first);
      stale.userData.disposeMaps?.();
      stale.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    }
    return !!model.userData.fitted;
  }
  function paint(kind,angle=0,closeUp=false,aspect=1,forPrint=false,tilt=0){
    const family=kind==='family',animal=kind==='sunny'||kind==='honey';
    const group=models.get(kind),fitted=!!group.userData.fitted;
    for(const [light,intensity] of lights)light.intensity=intensity*(fitted?.705:1);
    // Compute the extents in the stage's actual aspect ratio, including on rotation.
    // A taller phone can show more of the body below the face without cropping the hair.
    const compact=fitted&&!forPrint&&matchMedia('(max-width: 540px)').matches;
    const limit=forPrint?2000:family?1640:compact?1060:1390;
    const h=Math.round(Math.min(forPrint?1500:compact?888:1060,limit/aspect)),w=Math.round(h*aspect);
    if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false);
    const halfWidth=family?3.45:fitted?.39:animal?.893:.755;
    let zoom=Math.max(family?2.30:1.06,halfWidth/aspect);
    let center=family?.375:0;
    if(closeUp&&!family){
      zoom=Math.max(animal?.60:.733,(animal?.837:.730)/aspect);
      center=Math.max(0,(animal?1.01:1.012)-zoom);
    }
    if(fitted&&closeUp){
      zoom=Math.max(.209,.168/aspect);
      center=.957-zoom;
    }
    const pitch=Math.min(family?.43:.38,Math.max(fitted?-.085:.012,(family?.28:fitted?closeUp?.013:.056:closeUp?.035:.087)+tilt));
    if(!closeUp)zoom+=family?Math.max(0,pitch-.28)*2.94:Math.max(0,pitch-.087)*(animal?.58:.40);
    camera.left=-aspect*zoom;camera.right=aspect*zoom;camera.top=zoom;camera.bottom=-zoom;
    camera.updateProjectionMatrix();
    camera.position.set(family?0:fitted?.78:.47,center+7*Math.tan(pitch),7);
    camera.lookAt(0,center,0);
    group.rotation.y=angle;scene.add(group);
    renderer.render(scene,camera);scene.remove(group);
    return renderer.domElement;
  }
  return {paint,prepare};
}

export function studioPhoto(kind){
  const img=el('img');
  img.alt='';img.draggable=false;
  img.src=new URL('./'+kind+'.webp?v=7',import.meta.url).href;
  return img;
}
export function miniature(slot,kind){
  if(!kind||!slot)return;
  const crop=el('span','tinyPortrait');
  crop.setAttribute('aria-hidden','true');
  crop.style.setProperty('--tone',colors[kind]);
  if(kind==='family'){
    crop.classList.add('allTogether');
    crop.innerHTML=svg('M15 20c0-4-1-6-4-6H8c-3 0-5 2-5 6m13-7c3 0 5 2 5 6M12.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 5a3 3 0 1 1 0 6');
    slot.prepend(crop);return;
  }
  const head=studioPhoto(kind);
  head.onload=()=>{crop.append(head);slot.prepend(crop)};
  crop.dataset.kind=kind;
}
function castStrip(options,cast,kind){
  const strip=el('div','studioCast');
  strip.setAttribute('role','group');strip.setAttribute('aria-label','View another figure');
  for(const entry of cast){
    const b=el('button');
    b.title=entry.name;b.setAttribute('aria-label','View '+entry.name+' in 3D');
    b.setAttribute('aria-pressed',String(entry.kind===kind));
    b.onclick=()=>entry.kind!==kind&&entry.select();
    miniature(b,entry.kind);strip.append(b);
  }
  options.after(strip);
  return strip;
}
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"><path d="'+d+'"/></svg>';
const icons={
  play:'M8 5l11 7-11 7z',pause:'M8 5v14M16 5v14',
  open:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  restore:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  zoom:'M16 9.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M14 14l7 7M6.5 9.5h6m-3-3v6',
  out:'M16 9.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M14 14l7 7M6.5 9.5h6',
  front:'M20 12a8 8 0 1 1-2.34-5.66L20 9m0-6v6h-6',
  save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'
};
function iconButton(b,id,label){
  b.innerHTML=svg(icons[id]);b.setAttribute('aria-label',label);b.title=label;
}
function addFlurries(element){
  element.setAttribute('aria-hidden','true');
  let seed=713;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<44;i++){
    const dot=el('i');
    dot.style.cssText='left:'+rnd()*100+'%;--size:'+(1+rnd()**2*3.4)+'px;--drift:'+(rnd()*24-12)+'px;animation-duration:'+(6+9*rnd())+'s;animation-delay:'+(-rnd()*16)+'s';
    element.append(dot);
  }
}
export function mountPortrait({kind,name,line,render,options,cast=[],immediate=false}){
  const family=kind==='family',bg=colors[kind],photo=studioPhoto(kind);
  const spin=el('button','turnAction','Loading 3D…'),toggle=el('button','flatAction','Portrait');
  const save=el('button','cardAction','Save postcard'),hint=el('span','turnHint','Drag to turn & tilt');
  const host=render.closest('dialog'),tools=el('div','lensTools'),expand=el('button'),zoom=el('button'),home=el('button');
  const stage=el('div','turnStage'),snow=el('div','lightSnow');
  addFlurries(snow);
  iconButton(expand,'open','Enlarge portrait');iconButton(zoom,'zoom','Close-up');iconButton(home,'front','Face forward');
  if(!family)tools.append(zoom);
  tools.append(expand,home);
  save.prepend(document.createRange().createContextualFragment(svg(icons.save)));
  render.style.setProperty('--bg',bg);render.classList.add('winterStudio');
  stage.replaceChildren(photo);render.replaceChildren(snow,stage,tools);options.replaceChildren(spin,toggle,hint,save);
  const strip=cast.length?castStrip(options,cast,kind):null;
  if(immediate)strip?.classList.add("browsing");
  spin.disabled=true;toggle.hidden=hint.hidden=home.hidden=true;save.disabled=!photo.naturalWidth;
  stage.tabIndex=-1;stage.setAttribute('role','img');stage.setAttribute('aria-label',name+' portrait');
  const build=new AbortController();
  let tilt=0,y=0,disposed=false,canvas,angle=0,ready=false,moving=false,frame,last=0,held=false,x=0,changed=false,closeUp=false;
  let fitted=false,photoZoom=false,modelZoom=true;
  // Re-centre only on explicit controls. Let people scroll through a long list while spinning.
  let visible=true;
  const visibility=kind==='braid'&&typeof IntersectionObserver!=='undefined'
    ?new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting}):null;
  visibility?.observe(stage);
  function refocus(){if(fitted&&host.scrollTop>0)host.scrollTop=0}
  function frameButton(active){
    if(!fitted)return;
    const text=closeUp?'Full figure':'Close-up';
    iconButton(zoom,closeUp?'out':'zoom',text);
    zoom.classList.toggle('turnFrame',active);
    if(active){
      zoom.append(el('span','',text));
      if(zoom.parentNode!==render)render.append(zoom);
    }else tools.prepend(zoom);
    stage.classList.toggle('magnified',closeUp);
  }
  const label=()=>{
    const word=moving?'Pause':canvas?'Spin':'Spin in 3D';
    if(spin.textContent!==word)spin.innerHTML=svg(icons[moving?'pause':'play'])+word;
  };
  function pause(){cancelAnimationFrame(frame);moving=false;label()}
  function toPhoto(){
    refocus();
    if(fitted){modelZoom=closeUp;closeUp=photoZoom;frameButton(false)}
    canvas=null;pause();tilt=angle=0;changed=true;
    stage.replaceChildren(photo);home.hidden=toggle.hidden=true;hint.hidden=!ready;
    save.disabled=!photo.naturalWidth;
  }
  function draw(){
    if(disposed||!ready)return;
    if(!canvas&&fitted){photoZoom=closeUp;closeUp=modelZoom;frameButton(true)}
    canvas=engine.paint(kind,angle,closeUp,stage.clientWidth/Math.max(stage.clientHeight,1)||1,false,tilt);
    if(canvas.parentNode!==stage)stage.replaceChildren(canvas);
    home.hidden=toggle.hidden=false;hint.hidden=true;save.disabled=false;label();
  }
  const resize=new ResizeObserver(()=>{if(canvas&&host.open)draw()});
  resize.observe(stage);
  function run(time){
    if(!moving||disposed)return;
    if(visible&&time-last>32){
      angle+=Math.min(time-last,105)*(family?.00042:fitted?.00052-.00020*Math.cos(angle):.00068);
      last=time;draw();
    }
    frame=requestAnimationFrame(run);
  }
  function animate(){
    refocus();
    if(moving){pause();return}
    moving=true;last=performance.now();draw();frame=requestAnimationFrame(run);
  }
  function fullScreen(){
    const expanded=host.classList.toggle('cinema');
    host.scrollTop=0;
    iconButton(expand,expanded?'restore':'open',expanded?'Exit enlarged view':'Enlarge portrait');
  }
  if(host.classList.contains('cinema'))iconButton(expand,'restore','Exit enlarged view');
  function escape(e){if(host.classList.contains('cinema')){e.preventDefault();fullScreen()}}
  function focusFace(){
    if(family)return;
    closeUp=!closeUp;
    iconButton(zoom,closeUp?'out':'zoom',closeUp?'Full figure':'Close-up');
    stage.classList.toggle('magnified',closeUp);
    if(fitted){if(canvas)refocus();frameButton(!!canvas)}
    if(canvas)draw();
  }
  function faceFront(){refocus();pause();tilt=angle=0;draw()}
  host.addEventListener('cancel',escape);expand.onclick=fullScreen;zoom.onclick=focusFace;home.onclick=faceFront;
  spin.onclick=animate;toggle.onclick=toPhoto;
  photo.onload=()=>{save.disabled=false};
  photo.onerror=()=>{if(ready)draw()};
  save.onclick=()=>{
    pause();
    // Capture the same orientation at print resolution, regardless of the screen crop.
    const picture=canvas?engine.paint(kind,angle,false,family?1.84:1.05,true,tilt):photo;
    postcard(picture,bg,name,line||'Merry Christmas!',family);
    if(canvas)draw();
  };
  (kind==='braid'?Promise.resolve():figures.loadPortrait(kind)).then(async()=>{
    if(disposed)return;
    engine??=studioFor(T,figures);
    fitted=await engine.prepare(kind,build.signal);
    if(disposed)return;
    ready=true;spin.disabled=false;label();hint.hidden=false;stage.tabIndex=0;
    stage.setAttribute('aria-label',name+' in 3D. Drag or use arrow keys to turn and tilt. Home returns to the front.');
    if(immediate||photo.complete&&!photo.naturalWidth)draw();
  }).catch(()=>{
    if(disposed)return;
    spin.hidden=toggle.hidden=true;hint.hidden=false;hint.textContent='3D unavailable on this device';
  });
  stage.onpointerdown=e=>{
    if(!ready||!e.isPrimary||e.button!==0)return;
    pause();held=true;x=e.clientX;y=e.clientY;changed=false;stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove=e=>{
    if(!held||!e.isPrimary||Math.hypot(e.clientX-x,e.clientY-y)<(changed?1:4))return;
    angle+=(e.clientX-x)*Math.PI*2/Math.max(310,stage.clientWidth*.91);
    tilt=Math.max(family?-.27:-.085,Math.min(family?.15:.29,tilt+(e.clientY-y)/Math.max(260,stage.clientHeight)));
    x=e.clientX;y=e.clientY;changed=true;draw();
  };
  stage.onpointerup=stage.onlostpointercapture=stage.onpointercancel=()=>{held=false};
  stage.ondblclick=family?fullScreen:focusFace;
  stage.onkeydown=e=>{
    if(!ready||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' ','Enter'].includes(e.key))return;
    e.preventDefault();
    if(e.key===' '){animate();return}
    if(e.key==='Enter'){fullScreen();return}
    if(e.key==='Home'){faceFront();return}
    pause();
    if(e.key==='ArrowUp'||e.key==='ArrowDown')tilt=Math.max(family?-.27:-.085,Math.min(family?.15:.29,tilt+(e.key==='ArrowUp'?.074:-.074)));
    else angle+=e.key==='ArrowLeft'?-.23:.23;
    draw();
  };
  return ()=>{
    disposed=true;build.abort();strip?.remove();visibility?.disconnect();resize.disconnect();pause();photo.onload=photo.onerror=null;
    host.removeEventListener('cancel',escape);host.classList.remove('cinema');render.classList.remove('winterStudio');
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
  // Keep a local copy of the selected pose while the turntable resumes behind the card.
  const source=el('canvas');
  source.width=image.naturalWidth||image.width;source.height=image.naturalHeight||image.height;
  source.getContext('2d').drawImage(image,0,0);
  const editor=el('dialog','postcardEditor'),header=el('div','line'),title=el('h3','','Christmas postcard');
  const save=el('a','red postcardSave','Download PNG'),close=el('button','round','×'),preview=el('img');
  const field=el('label','','Greeting'),greet=el('input'),end=el('div','postcardFooter');
  const help=el('small','','On a phone, you can also press and hold the picture to save it.');
  close.type='button';close.setAttribute('aria-label','Close postcard');close.onclick=()=>editor.close();
  greet.maxLength=38;greet.value=greeting;greet.autocomplete='off';
  preview.alt='Christmas postcard with '+name;
  editor.setAttribute('aria-label','Christmas postcard');
  save.download=family?'Christmas-Studio.png':'Christmas-wish.png';
  field.append(greet);header.append(title,close);end.append(help,save);
  editor.append(header,preview,field,end);document.body.append(editor);editor.showModal();
  let revision=0,url='',delay;
  editor.onclose=()=>{clearTimeout(delay);if(url)URL.revokeObjectURL(url);editor.remove()};
  greet.oninput=()=>{
    save.removeAttribute('href');clearTimeout(delay);revision++;delay=setTimeout(create,130);
  };
  function create(){
    const request=++revision;
    const greeting=greet.value.trim()||'Merry Christmas!';
    const image=source;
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
  c.toBlob(blob=>{
    if(request!==revision||!editor.open)return;
    if(url)URL.revokeObjectURL(url);
    url=blob?URL.createObjectURL(blob):'';
    preview.src=save.href=url||c.toDataURL();
  },'image/png');
  }
  create();
}

