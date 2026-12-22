const board='https://list-sync-winter-86a2f9.mr-methodical.chatgpt.site/board';
const $=id=>document.getElementById(id);
const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
const kinds=[
  [/candle|lamp|warmer/i,'lamp','🕯️','#fbe0c9'],
  [/phone|screen protector/i,'phone','📱','#d6e5fc'],
  [/sushi|maki|nigiri/i,'sushi','🍣','#f9d6d8'],
  [/earbud|earphone|airpod/i,'earbuds','🎧','#d4e9df'],
  [/puppy|retriever/i,'puppy','🐶','#f6e4b6'],
  [/dog/i,'puppy','🐶','#f6e4b6'],
  [/hik(e|ing)|trail|camping/i,'hike','🏔️','#c8e6eb'],
  [/coffee|cocoa|hot chocolate/i,'coffee','☕','#fbe1d3'],
  [/book|novel/i,'book','📚','#e6ddf6'],
  [/.*/,'gift','🎁','#d7e9de']
];
const dialog=$('wish'),cards=$('cards'),render=$('render');
let data=[],loaded=false,reading=false,stop=()=>{},studio;
let styleFor=()=>'';
const library=Promise.all([import('./three.module.min.js'),import('./miniatures.js'),import('./portraits.js')]).then(([T,{createMiniature},figures])=>{
  styleFor=figures.styleFor;
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,40),models=new Map(),photos=new Map();
  const key=new T.DirectionalLight(0xfff4e2,2.15),rim=new T.DirectionalLight(0xe0f6ff,1.5);
  key.position.set(-2,4,4);rim.position.set(3,2,-2);
  scene.add(new T.HemisphereLight(0xfff9f0,0xffdec8,1.55),key,rim);
  function paint(kind,angle=0,wide=false){
    const family=kind==='family',portrait=kind.includes('/');
    if(!models.has(kind)&&(portrait||family))models.set(kind,figures.makePortrait(kind));
    else if(!models.has(kind)){
      const toy=createMiniature(kind),box=new T.Box3().setFromObject(toy);
      const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
      toy.position.sub(center);
      const group=new T.Group();group.add(toy);
      group.scale.setScalar(1.68/Math.max(size.x/1.18,size.y,size.z));models.set(kind,group);
    }
    const group=models.get(kind),aspect=family?1.84:wide?1.55:1.38;
    const h=family?760:wide?660:450,w=Math.round(h*aspect);
    if(renderer.domElement.width!==w)renderer.setSize(w,h,false);
    const zoom=family?1.82:portrait?1.02:1;
    camera.left=-aspect*zoom;camera.right=aspect*zoom;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix();
    camera.position.set(family?0:portrait?.2:.45,family?.57:portrait?.22:['hike','coffee','sushi','book'].includes(kind)?.76:.4,1.6).normalize().multiplyScalar(7);
    camera.lookAt(0,family?.27:0,0);
    group.rotation.y=angle;scene.add(group);
    renderer.render(scene,camera);scene.remove(group);
    return renderer.domElement;
  }
  function picture(kind){
    if(!photos.has(kind))photos.set(kind,paint(kind).toDataURL('image/png'));
    const img=el('img');img.src=photos.get(kind);img.alt='';return img;
  }
  studio={picture,paint};
  $('portrait').hidden=false;
}).catch(()=>{});
const artFor=idea=>kinds.find(([re])=>re.test(idea?.text||''));
function match(person){
  const wishes=person.items.filter(i=>i.type==='wish');
  const featured={blonde:'sushi',blue:'phone',braid:'lamp',curls:'earbuds',berry:'hike',pine:'puppy'}[styleFor(person.id)];
  const hasWish=([re])=>wishes.some(w=>re.test(w.text));
  const art=kinds.find(k=>k[1]===featured&&hasWish(k))||kinds.find(hasWish)||kinds.at(-1);
  return {wishes,art,star:wishes.find(w=>art[0].test(w.text))};
}
function show(){
  cards.replaceChildren();
  const total=data.reduce((n,l)=>n+match(l).wishes.length,0);
  $('summary').textContent=data.length+' '+(data.length===1?'list':'lists')+' · '+total+(total===1?' gift idea':' gift ideas')+' · Open a card to explore';
  if(!data.length){$('summary').textContent='New wishlists will appear here automatically.';return}
  for(const person of data){
    const {wishes,art,star}=match(person);
    const card=el('button','card'),box=el('span','art'),info=el('span','details');
    box.style.setProperty('--bg',art[3]);
    const style=styleFor(person.id);
    box.append(studio?studio.picture(style?style+'/'+art[1]:art[1]):el('span','emoji',art[2]));
    info.append(el('strong','',person.name),el('span','',star?.text||'No gift ideas yet'));
    const count=el('span','count',wishes.length+(wishes.length===1?' wish':' wishes'));
    card.append(box,info,count);card.onclick=()=>open(person);cards.append(card);
  }
}
function open(person,family=false){
  const {wishes,art,star}=match(person);
  dialog.classList.toggle('family',family);
  $('person').textContent=person.name;
  const ideas=$('ideas');ideas.replaceChildren();
  function draw(idea,figure=false) {
    stop();
    const [,subject,emoji,tint]=idea?artFor(idea):art;
    const style=styleFor(person.id);
    const kind=family?'family':figure&&style?style+'/'+subject:subject;
    const bg=family?'#cee8e8':tint;
    $('figure').hidden=family||figure||!style;
    $('figure').onclick=()=>draw(star,true);
    render.style.setProperty('--bg',bg);render.replaceChildren();
    $('pictureOptions').hidden=!studio;
    if(!studio){render.append(el('span','emoji',emoji));return}
    const canvas=studio.paint(kind,0,true);
    render.append(canvas);
    canvas.tabIndex=0;canvas.setAttribute('aria-label','3D wish. Drag to turn or use the left and right keys.');
    let angle=0,x=0,down=false,frame,started=performance.now();
    const update=()=>{studio.paint(kind,angle,true)};
    function animate(t){angle=Math.sin((t-started)/1450)*(family?.105:.31);update();frame=requestAnimationFrame(animate)}
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)frame=requestAnimationFrame(animate);
    stop=()=>cancelAnimationFrame(frame);
    canvas.onpointerdown=e=>{stop();down=true;x=e.clientX;canvas.setPointerCapture(e.pointerId)};
    canvas.onpointermove=e=>{if(down){angle+=(e.clientX-x)*.014;x=e.clientX;update()}};
    canvas.onpointerup=canvas.onlostpointercapture=()=>{down=false};
    canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){stop();angle+=e.key==='ArrowLeft'?-.3:.3;update();e.preventDefault()}};
    $('download').onclick=()=>postcard(canvas,bg,person.name,family?'Merry Christmas!':idea?.text||'Happy holidays');
  }
  for(const idea of wishes){
    const line=el('div','idea'),desc=el('div');
    const [,kind]=artFor(idea);
    const title=el('strong','',idea.text);desc.append(title);
    if(idea.url){
      try{
        const url=new URL(idea.url);
        if(['https:','http:'].includes(url.protocol)){
          const a=el('a','','View gift');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';desc.append(a);
        }
      }catch{}
    }
    if(studio&&kind!=='gift'){
      const b=el('button','textButton','See in 3D');b.onclick=()=>{draw(idea);dialog.scrollTop=0};desc.append(b);
    }
    const plan=el('button','plan','Plan this');
    plan.title='Add a calendar event based on this wish';
    plan.onclick=()=>{dialog.close();window.dispatchEvent(new CustomEvent('planwish',{detail:idea.text}))};
    line.append(desc,plan);ideas.append(line);
  }
  if(!wishes.length&&!family)ideas.append(el('p','hint','No gift ideas on this list yet.'));
  dialog.showModal();dialog.scrollTop=0;draw(star,true);
}
$('portrait').onclick=()=>open({name:'Our family',items:[]},true);
dialog.onclose=()=>{stop();render.replaceChildren()};
function postcard(image,bg,name,wish){
  const c=el('canvas');c.width=1200;c.height=1400;
  const g=c.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,1200,1400);
  g.strokeStyle='#fff9e9';g.lineWidth=12;g.strokeRect(38,38,1124,1324);
  g.textAlign='center';g.fillStyle='#773148';g.font='700 32px DM';
  g.fillText('✦   C H R I S T M A S    T O G E T H E R   ✦',600,152);
  g.fillStyle='#532037';g.font='650 94px Fraunces';g.fillText(name,600,285,980);
  const h=1100*image.height/image.width;
  g.drawImage(image,50,658-h/2,1100,h);
  g.font='italic 560 56px Fraunces';
  const lines=[];let line='';
  for(const word of wish.split(' ')){
    if(line&&g.measureText(line+' '+word).width>962){lines.push(line);line=''}
    line+=(line?' ':'')+word;
  }
  if(line)lines.push(line);
  const size=Math.min(56,290/lines.length);
  g.font='italic 560 '+size+'px Fraunces';
  lines.forEach((l,i)=>g.fillText(l,600,1175+size*1.1*(i-(lines.length-1)/2),980));
  const a=el('a');a.download='Christmas-wish.png';a.href=c.toDataURL();a.click();
}
async function refresh(){
  if(reading||document.hidden||dialog.open)return;
  reading=true;
  try{
    const r=await fetch(board,{method:'POST',body:JSON.stringify({action:'read'}),referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout?.(13000)});
    if(!r.ok)throw Error();
    const {lists}=await r.json();
    await library;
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
