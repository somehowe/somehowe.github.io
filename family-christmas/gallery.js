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
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,40),models=new Map(),photos=new Map();
  const key=new T.DirectionalLight(0xfff4e2,2.05),rim=new T.DirectionalLight(0xe0f6ff,1.5);
  key.position.set(-2,4,4);rim.position.set(3,2,-2);
  scene.add(new T.HemisphereLight(0xfff9f0,0xffdec8,1.49),key,rim);
  function paint(kind,angle=0,detail=false){
    const family=kind==='family';
    if(!models.has(kind))models.set(kind,figures.makePortrait(kind));
    const group=models.get(kind),aspect=family?1.84:detail?1.51:1.17;
    const h=family?860:detail?710:440,w=Math.round(h*aspect);
    if(renderer.domElement.width!==w)renderer.setSize(w,h,false);
    const zoom=family?1.92:1.07;
    camera.left=-aspect*zoom;camera.right=aspect*zoom;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix();
    camera.position.set(family?0:.65,family?2.47:.88,7);
    camera.lookAt(0,family?.44:0,0);
    group.rotation.y=angle;scene.add(group);
    renderer.render(scene,camera);scene.remove(group);
    return renderer.domElement;
  }
  function picture(kind){
    if(!photos.has(kind))photos.set(kind,paint(kind).toDataURL('image/png'));
    const img=el('img');img.src=photos.get(kind);img.alt='';return img;
  }
  return {picture,paint};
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
let batch=0;
function drawCards(){
  if(!studio)return;
  const current=++batch;
  const art=[...cards.querySelectorAll('.art'),...$('pets').querySelectorAll('.dogArt')];
  const kinds=[...data.map(p=>styleFor(p.id)),...pets.map(p=>p.style)];
  function draw(i){
    if(current!==batch||i>=art.length||dialog.open)return;
    const kind=kinds[i];
    if(kind)art[i].replaceChildren(studio.picture(kind));
    requestAnimationFrame(()=>draw(i+1));
  }
  requestAnimationFrame(()=>draw(0));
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
  render.hidden=$('pictureOptions').hidden=!studio||!kind;
  dialog.showModal();dialog.scrollTop=0;
  if(render.hidden)return;
  const canvas=studio.paint(kind,0,true);
  render.append(canvas);
  canvas.tabIndex=0;canvas.setAttribute('aria-label','3D portrait. Drag to turn or use the left and right keys.');
  let angle=0,x=0,down=false,frame,started=performance.now(),previous=0;
  const update=()=>{studio.paint(kind,angle,true)};
  function animate(t){
    if(t-previous>33){previous=t;angle=Math.sin((t-started)/1650)*(family?.092:.32);update()}
    frame=requestAnimationFrame(animate);
  }
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)frame=requestAnimationFrame(animate);
  stop=()=>cancelAnimationFrame(frame);
  canvas.onpointerdown=e=>{stop();down=true;x=e.clientX;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(down){angle+=(e.clientX-x)*.014;x=e.clientX;update()}};
  canvas.onpointerup=canvas.onlostpointercapture=()=>{down=false};
  canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){stop();angle+=e.key==='ArrowLeft'?-.3:.3;update();e.preventDefault()}};
  $('download').onclick=()=>postcard(canvas,bg,person.name,person.line||'Merry Christmas!',family);
}
$('portrait').onclick=()=>open({name:'Our family',style:'family'});
dialog.onclose=()=>{stop();render.replaceChildren();drawCards()};
Promise.all([import('./three.module.min.js'),import('./portraits.js?v=3')]).then(([T,figures])=>{
  styleFor=figures.styleFor;
  studio=studioFor(T,figures);
  $('portrait').hidden=false;showPets();
  if(loaded)show();else drawCards();
}).catch(()=>{ /* Wishlists and calendar work without WebGL. */ });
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
  const sw=family?1550:1190,sh=sw*image.height/image.width;
  g.drawImage(image,(w-sw)/2,1148-sh,sw,sh);
  g.fillStyle='#792038';g.font='620 59px Fraunces';
  g.fillText(family?name+'  ·  '+new Date().getFullYear():greeting,w/2,1263,w-200);
  const a=el('a');a.download=family?'Winter-Portrait.png':'Christmas-wish.png';a.href=c.toDataURL();a.click();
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
