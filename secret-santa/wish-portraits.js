// The board owns list synchronization. Portraits are an optional enhancement.
import {currentLists,link,planItem} from './board.js?v=7';

const $=id=>document.getElementById(id);
const board=$('board'), cards=$('cards'), dialog=$('wish'), toggle=$('viewAll');
const colors={braid:'#f6d6d9',blue:'#c4dfed',blonde:'#fbe5b6',curls:'#c8e4d9',berry:'#ead8ec',pine:'#cee6ee',sunny:'#d1e6f2',honey:'#f6dcdb'};
const pets=[
  {name:'Bondi',style:'sunny',line:'Chief snow inspector'},
  {name:'Rosie',style:'honey',line:'Head of gift unwrapping'}
];
let editing=location.hash==='#lists',studio,selectedId,stop;
function el(tag,cls='',text=''){
  const n=document.createElement(tag);
  n.className=cls;n.textContent=text;return n;
}
function artwork(box,kind){
  if(!kind)return;
  box.style.setProperty('--bg',colors[kind]);
  const photo=studio.studioPhoto(kind);
  photo.onload=()=>box.replaceChildren(photo);
}

function setMode(value){
  editing=value;
  const hasLists=!!currentLists()?.length;
  cards.hidden=editing||!hasLists;
  $('allLists').hidden=!cards.hidden;
  toggle.hidden=!hasLists;
  toggle.setAttribute('aria-expanded',String(editing));
  toggle.querySelector('span').textContent=editing?'Show portraits':'Edit lists';
  toggle.querySelector('use').setAttribute('href',editing?'#gift':'#pencil');
}
toggle.onclick=()=>setMode(!editing);
document.querySelector('.skip').onclick=()=>setMode(true);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#lists'){
    setMode(true);
    $('lists').scrollIntoView({block:'start'});
  }
});
board.addEventListener('show-lists',()=>setMode(true));
$('editPerson').onclick=()=>{
  const id=selectedId;
  dialog.close();
  setMode(true);
  const panel=board.querySelector('[data-list-id="'+CSS.escape(id)+'"]');
  if(panel){panel.focus({preventScroll:true});panel.scrollIntoView({block:'start'})}
};

function updateGallery(){
  const lists=currentLists();
  if(!lists)return;
  const focused=document.activeElement?.dataset.galleryKey;
  cards.replaceChildren();$('shortcuts').replaceChildren();
  for(const person of lists){
    const wishes=person.items.filter(i=>i.type==='wish');
    const count=wishes.length+(wishes.length===1?' wish':' wishes');
    const preview=wishes[0]?.text||person.items[0]?.text||'Add a gift idea or a to-do';
    const card=el('button','card'),art=el('span','art'),details=el('span','details');
    art.style.setProperty('--bg','#d4e8e1');
    art.append(el('span','monogram',person.name.slice(0,1)));
    art.setAttribute('aria-hidden','true');
    const kind=studio?.styleFor(person.id);
    artwork(art,kind);
    const name=el('span','nameLine');
    name.append(el('strong','',person.name),el('small','wishCount',count));
    details.append(name,el('span','previewWish',preview));
    card.append(art,details);cards.append(card);
    const shortcut=el('button','',person.name);
    shortcut.title='Open wishlist';studio?.miniature?.(shortcut,kind);$('shortcuts').append(shortcut);
    card.dataset.galleryKey='card-'+person.id;
    shortcut.dataset.galleryKey='shortcut-'+person.id;
    for(const button of [card,shortcut]){
      button.setAttribute('aria-haspopup','dialog');
      button.onclick=()=>open(person);
    }
  }
  setMode(editing);
  if(focused)document.querySelector('[data-gallery-key="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
  if(dialog.open&&selectedId){
    const current=lists.find(p=>p.id===selectedId);
    if(current)showItems(current);
    else dialog.close();
  }
}

function showItems(person){
  $('person').textContent=person.name;
  const ideas=$('ideas');
  ideas.replaceChildren();
  const wishes=person.items.filter(i=>i.type==='wish'),tasks=person.items.filter(i=>i.type==='todo');
  if(!wishes.length)ideas.append(el('p','hint','No gift ideas on this list yet.'));
  for(const item of [...wishes,...tasks]){
    if(item===tasks[0])ideas.append(el('h4','','To-dos'));
    const row=el('div','idea'),desc=el('div');
    desc.append(el('strong',item.done?'completed':'',item.text));
    if(item.url){
      try{
        const a=el('a','',item.type==='wish'?'View gift':'Open link');
        a.href=link(item.url);a.target='_blank';a.rel='noopener noreferrer';desc.append(a);
      }catch{}
    }
    const plan=el('button','plan','Plan this');
    plan.title='Add to the family calendar';
    plan.onclick=()=>{dialog.close();planItem(item.text)};
    row.append(desc,plan);ideas.append(row);
  }
}
function open(person,jump=false){
  if(dialog.open){
    const cinema=dialog.classList.contains('cinema');
    stop?.();stop=undefined;dialog.classList.toggle('cinema',cinema);
  }
  selectedId=person.id;
  dialog.classList.toggle('family',person.style==='family');
  dialog.classList.toggle('petView',!!person.line);
  $('editPerson').hidden=!selectedId;
  $('person').textContent=person.name;
  $('ideas').replaceChildren();
  if(person.items)showItems(person);
  if(person.line)$('ideas').append(el('p','petLine',person.line));
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  mount(person,jump);
}
function mount(person,jump=false){
  const kind=person.style||studio?.styleFor(person.id);
  const render=$('render'),options=$('pictureOptions');
  render.hidden=options.hidden=!kind;
  if(kind){
    const cast=[{style:'family',name:'Our family'},...currentLists()||[],...pets].map(member=>({
      name:member.name,kind:member.style||studio.styleFor(member.id),select:()=>open(member,true)
    })).filter(member=>member.kind);
    stop=studio.mountPortrait({kind,name:person.name,line:person.line,render,options,cast,immediate:jump});
    if(jump)dialog.querySelector('.studioCast [aria-pressed=true]')?.focus({preventScroll:true});
  }
}
dialog.onclose=()=>{
  stop?.();stop=undefined;selectedId=undefined;
};
$('portrait').onclick=()=>open({name:'Our family',style:'family'});
board.addEventListener('lists-rendered',updateGallery);
updateGallery();

import('../family-christmas/studio.js?v=7').then(mod=>{
  studio=mod;
  for(const dog of pets){
    const button=el('button','pet'),box=el('span','dogArt'),text=el('span','petText');
    button.style.setProperty('--bg',colors[dog.style]);box.append(el('span','emoji','🐾'));
    artwork(box,dog.style);
    text.append(el('strong','',dog.name),el('small','',dog.line));
    button.append(box,text);button.onclick=()=>open(dog);$('pets').append(button);
  }
  $('portrait').hidden=$('pets').hidden=false;
  updateGallery();
  if(dialog.open&&selectedId)mount(currentLists().find(p=>p.id===selectedId));
}).catch(()=>{ /* All editing and planning stays available without 3D. */ });
