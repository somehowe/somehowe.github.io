const board='https://list-sync-winter-86a2f9.mr-methodical.chatgpt.site/board';
const $=id=>document.getElementById(id);
const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
const colors={braid:'#f6d6d9',blue:'#c4dfed',blonde:'#fbe5b6',curls:'#c8e4d9',berry:'#ead8ec',pine:'#cee6ee',sunny:'#d1e6f2',honey:'#f6dcdb',family:'#c8e3ee'};
const pets=[{name:'Bondi',style:'sunny',line:'Chief snow inspector'},{name:'Rosie',style:'honey',line:'Head of gift unwrapping'}];
const dialog=$('wish'),cards=$('cards'),render=$('render'),allLists=$('allLists');
const wishesOf=p=>p.items?.filter(i=>i.type==='wish')||[];
let data=[],loaded=false,reading=false,stop=()=>{},studio;
let styleFor=()=>'';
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
    const h=family?840:755,w=Math.round(h*aspect);
    if(renderer.domElement.width!==w)renderer.setSize(w,h,false);
    const zoom=family?1.92:1.07;
    camera.left=-aspect*zoom;camera.right=aspect*zoom;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix();
    camera.position.set(family?0:.65,family?2.47:.88,7);
    camera.lookAt(0,family?.47:0,0);
    group.rotation.y=angle;scene.add(group);
    renderer.render(scene,camera);scene.remove(group);
    return renderer.domElement;
  }
  return {paint};
}
function wishRows(parent,person){
  const wishes=wishesOf(person);
  if(!wishes.length)parent.append(el('p','hint','No gift ideas on this list yet.'));
  for(const idea of wishes){
    const line=el('div','idea'),desc=el('div');
    desc.append(el('strong','',idea.text));
    if(idea.url){
      try{
        const url=new URL(idea.url);
        if(['https:','http:'].includes(url.protocol)){
          const a=el('a','','View gift');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';desc.append(a);
        }
      }catch{}
    }
    const plan=el('button','plan','Plan this');
    plan.title='Add a calendar event based on this wish';
    plan.onclick=()=>{if(dialog.open)dialog.close();window.dispatchEvent(new CustomEvent('planwish',{detail:idea.text}))};
    line.append(desc,plan);parent.append(line);
  }
}
function show(){
  cards.replaceChildren();$('shortcuts').replaceChildren();allLists.replaceChildren();
  const total=data.reduce((n,l)=>n+wishesOf(l).length,0);
  $('summary').textContent=data.length+' '+(data.length===1?'list':'lists')+' · '+total+(total===1?' gift idea':' gift ideas');
  $('viewAll').hidden=!data.length;
  if(!data.length){$('summary').textContent='New wishlists will appear here automatically.';return}
  for(const person of data){
    const wishes=wishesOf(person),style=styleFor(person.id);
    const card=el('button','card'),box=el('span','art'),info=el('span','details');
    box.style.setProperty('--bg',colors[style]||'#d4e8e1');
    box.append(el('span','monogram',person.name.slice(0,1)));
    const heading=el('span','nameLine');
    heading.append(el('strong','',person.name),el('small','wishCount',wishes.length+(wishes.length===1?' wish':' wishes')));
    info.append(heading,el('span','previewWish',wishes[0]?.text||'No gift ideas yet'));
    card.append(box,info);card.onclick=()=>open(person);cards.append(card);
    const shortcut=el('button','',person.name);
    shortcut.title='Open wishlist';shortcut.onclick=card.onclick;$('shortcuts').append(shortcut);
    const list=el('article','listPanel'),name=el('button','listName',person.name+'  ↗');
    name.onclick=card.onclick;list.append(name);wishRows(list,person);allLists.append(list);
  }
  drawCards();
}
$('viewAll').onclick=()=>{
  allLists.hidden=!allLists.hidden;
  cards.hidden=!allLists.hidden;
  $('viewAll').setAttribute('aria-expanded',String(!allLists.hidden));
  $('viewAll').textContent=allLists.hidden?'View all lists':'Show figures';
};
function showPets(){
  const row=$('pets');
  row.replaceChildren();
  for(const dog of pets){
    const button=el('button','pet'),box=el('span','dogArt'),copy=el('span','petText');
    button.style.setProperty('--bg',colors[dog.style]);box.append(el('span','emoji','🐾'));
    copy.append(el('strong','',dog.name),el('small','',dog.line));
    button.append(box,copy);button.onclick=()=>open(dog);row.append(button);
  }
  row.hidden=false;
}
function studioPhoto(kind){
  const img=el('img');
  img.alt='';img.draggable=false;
  img.src='./'+kind+'.webp?v=4';
  return img;
}
function drawCards(){
  const art=[...cards.querySelectorAll('.art'),...$('pets').querySelectorAll('.dogArt')];
  const kinds=[...data.map(p=>styleFor(p.id)),...pets.map(p=>p.style)];
  art.forEach((box,i)=>{
    const kind=kinds[i];
    if(!kind||box.firstElementChild?.tagName==='IMG')return;
    const photo=studioPhoto(kind);
    photo.onload=()=>box.replaceChildren(photo);
  });
}
function open(person){
  const kind=person.style||styleFor(person.id),family=kind==='family',bg=colors[kind]||'#d5e8e3';
  dialog.classList.toggle('family',family);
  dialog.classList.toggle('petView',!!person.line);
  $('person').textContent=person.name;
  const ideas=$('ideas');ideas.replaceChildren();
  if(person.items)wishRows(ideas,person);
  if(person.line)ideas.append(el('p','petLine',person.line));
  stop();render.style.setProperty('--bg',bg);render.replaceChildren();
  render.hidden=$('pictureOptions').hidden=!kind;
  dialog.showModal();dialog.scrollTop=0;
  if(!kind)return;
  const photo=studioPhoto(kind),spin=$('spin'),save=$('download');
  render.append(photo);
  render.tabIndex=studio?0:-1;
  render.setAttribute('role','img');
  render.setAttribute('aria-label',person.name+' portrait.'+(studio?' Drag to turn or use the left and right keys.':''));
  spin.hidden=$('dragHint').hidden=!studio;
  let angle=0,x=0,down=false,moving=false,frame,previous=0,canvas;
  const pause=()=>{cancelAnimationFrame(frame);moving=false};
  const showPhoto=()=>{
    pause();canvas=null;angle=0;
    render.replaceChildren(photo);spin.textContent='Spin in 3D';
    save.disabled=!photo.naturalWidth;
  };
  function show3D(){
    if(!studio)return;
    canvas=studio.paint(kind,angle);
    if(canvas.parentElement!==render)render.replaceChildren(canvas);
    spin.textContent='Studio view';save.disabled=false;
  }
  function tick(t){
    if(!moving)return;
    if(t-previous>36){
      angle+=Math.min(t-previous,70)*(family?.00024:.00069);
      previous=t;show3D();
    }
    frame=requestAnimationFrame(tick);
  }
  spin.onclick=()=>{
    if(canvas){showPhoto();return}
    show3D();previous=performance.now();moving=true;
    frame=requestAnimationFrame(tick);
  };
  render.onpointerdown=e=>{
    if(!studio||!e.isPrimary)return;
    pause();down=true;x=e.clientX;render.setPointerCapture(e.pointerId);
  };
  render.onpointermove=e=>{
    if(!down||!e.isPrimary||Math.abs(e.clientX-x)<1)return;
    angle+=(e.clientX-x)*.014;x=e.clientX;show3D();
  };
  render.onpointerup=render.onlostpointercapture=render.onpointercancel=()=>{down=false};
  render.onkeydown=e=>{
    if(!studio)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      pause();angle+=e.key==='ArrowLeft'?-.24:.24;show3D();e.preventDefault();
    }
    if(e.key==='Home'){showPhoto();e.preventDefault()}
  };
  save.disabled=!photo.naturalWidth;
  photo.onload=()=>{if(dialog.open&&photo.parentElement===render)save.disabled=false};
  photo.onerror=()=>{if(dialog.open&&photo.parentElement===render&&studio)show3D()};
  save.onclick=()=>postcard(canvas||photo,bg,person.name,person.line||'Merry Christmas!',family);
  stop=()=>{
    pause();photo.onload=photo.onerror=null;
    render.onpointerdown=render.onpointermove=render.onkeydown=null;
    spin.onclick=save.onclick=null;
  };
}
$('portrait').onclick=()=>open({name:'Our family',style:'family'});
dialog.onclose=()=>{stop();render.replaceChildren()};
Promise.all([import('./three.module.min.js'),import('./portraits.js?v=4')]).then(([T,figures])=>{
  styleFor=figures.styleFor;
  try{studio=studioFor(T,figures)}catch{ /* Studio artwork also works without WebGL. */ }
  $('portrait').hidden=false;showPets();drawCards();
}).catch(()=>{ /* Wishlists and calendar work without the 3D modules. */ });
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
async function refresh(){
  if(reading||document.hidden||dialog.open)return;
  reading=true;
  try{
    const r=await fetch(board,{method:'POST',body:JSON.stringify({action:'read'}),referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout?.(13000)});
    if(!r.ok)throw Error();
    const {lists}=await r.json();
    if(dialog.open)return;
    if(!loaded||JSON.stringify(lists)!==JSON.stringify(data)){
      data=lists;loaded=true;show();
    }
  }catch{
    $('summary').textContent=loaded?'Showing the last known wishes. Reconnecting…':'Wishlists are temporarily unavailable. Reconnecting…';
    loaded=false;
  }finally{reading=false}
}
refresh();setInterval(refresh,30000);document.addEventListener('visibilitychange',refresh);window.addEventListener('online',refresh);
