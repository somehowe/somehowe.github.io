const board='https://list-sync-winter-86a2f9.mr-methodical.chatgpt.site/board';
const $=id=>document.getElementById(id);
const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
const colors={braid:'#f6d6d9',blue:'#c4dfed',blonde:'#fbe5b6',curls:'#c8e4d9',berry:'#ead8ec',pine:'#cee6ee',sunny:'#d1e6f2',honey:'#f6dcdb',family:'#c8e3ee'};
const pets=[{name:'Bondi',style:'sunny',line:'Chief snow inspector'},{name:'Rosie',style:'honey',line:'Head of gift unwrapping'}];
const dialog=$('wish'),cards=$('cards'),render=$('render'),allLists=$('allLists');
const wishesOf=p=>p.items?.filter(i=>i.type==='wish')||[];
let data=[],loaded=false,reading=false,stop=()=>{},studio;
let styleFor=()=>'';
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
function drawCards(){
  const art=[...cards.querySelectorAll('.art'),...$('pets').querySelectorAll('.dogArt')];
  const kinds=[...data.map(p=>styleFor(p.id)),...pets.map(p=>p.style)];
  art.forEach((box,i)=>{
    const kind=kinds[i];
    if(!kind||box.firstElementChild?.tagName==='IMG')return;
    if(i<data.length)studio.miniature($('shortcuts').children[i],kind);
    const photo=studio.studioPhoto(kind);
    photo.onload=()=>box.replaceChildren(photo);
  });
}
function open(person,jump=false){
  const kind=person.style||styleFor(person.id),family=kind==='family';
  dialog.classList.toggle('family',family);
  dialog.classList.toggle('petView',!!person.line);
  $('person').textContent=person.name;
  const ideas=$('ideas');ideas.replaceChildren();
  if(person.items)wishRows(ideas,person);
  if(person.line)ideas.append(el('p','petLine',person.line));
  const cinema=dialog.classList.contains("cinema");
  stop();render.replaceChildren();dialog.classList.toggle("cinema",cinema);
  render.hidden=$('pictureOptions').hidden=!kind;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  if(!kind)return;
  const cast=[{style:'family',name:'Our family'},...data,...pets].map(member=>({
      name:member.name,kind:member.style||studio.styleFor(member.id),select:()=>open(member,true)
    })).filter(member=>member.kind);
  if(kind)stop=studio.mountPortrait({kind,name:person.name,line:person.line,render,options:$('pictureOptions'),cast,immediate:jump});
  if(jump)dialog.querySelector('.studioCast [aria-pressed=true]')?.focus({preventScroll:true});
}
$('portrait').onclick=()=>open({name:'Our family',style:'family'});
dialog.onclose=()=>{stop();render.replaceChildren()};
import('./studio.js?v=8').then(mod=>{
  studio=mod;styleFor=studio.styleFor;
  $('portrait').hidden=false;showPets();drawCards();
}).catch(()=>{ /* Wishlists and calendar work without 3D. */ });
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
