// This enhancement loads independently. The list editor and live updates
// remain usable if artwork, WebGL or the studio module is unavailable.
import {openStudio,styleFor} from '../family-christmas/studio.js?v=5';

const board=document.getElementById('board');
const colors={
  blue:'#cce4f0',pine:'#d7e9ed',berry:'#f2dbe4',curls:'#d1eadc',
  braid:'#f6d7d3',blonde:'#f8e7bf',sunny:'#d9eaf4',honey:'#f6ded9',family:'#d5eade'
};

function portrait(key,name,caption){
  const b=document.createElement('button');
  b.type='button';
  b.className='portrait-open';
  b.style.setProperty('--portrait-tint',colors[key]);
  b.setAttribute('aria-label','Open '+name+' portrait and 3D view');
  b.setAttribute('aria-haspopup','dialog');
  const photo=document.createElement('img'),label=document.createElement('span');
  photo.alt='';photo.draggable=false;photo.decoding='async';
  photo.onerror=()=>{photo.hidden=true;b.classList.add('no-photo')};
  photo.src='../family-christmas/'+key+'.webp?v=5';
  label.textContent=caption;
  b.append(photo,label);
  b.addEventListener('click',async()=>{
    try{await openStudio(key,name)}
    catch{
      const toast=document.getElementById('toast');
      const message='Could not open this portrait. Please try again.';
      toast.textContent=message;
      setTimeout(()=>{if(toast.textContent===message)toast.textContent=''},3500);
    }
  });
  return b;
}

function addPortraits(){
  for(const card of board.querySelectorAll('article[data-list-id]')){
    const top=card.querySelector('.card-top');
    if(!top||top.classList.contains('illustrated'))continue;
    const key=styleFor(card.dataset.listId);
    if(!Object.hasOwn(colors,key))continue;
    const name=top.querySelector('h3').textContent;
    const b=portrait(key,name,'View in 3D');
    b.dataset.focusId='portrait-'+card.dataset.listId;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','#turn');
    svg.classList.add('ic');svg.setAttribute('aria-hidden','true');svg.append(use);
    b.lastElementChild.prepend(svg);
    top.classList.add('illustrated');top.prepend(b);
  }
}

const shelf=document.createElement('div');
shelf.className='portrait-shelf';
shelf.setAttribute('role','group');
shelf.setAttribute('aria-label','Family portraits');
shelf.append(quickPortrait('family','Our family','Family portrait'),
  quickPortrait('sunny','Bondi'),quickPortrait('honey','Rosie'));
function quickPortrait(key,name,caption=name){
  const b=portrait(key,name,caption);
  b.dataset.portrait=key;
  return b;
}
document.getElementById('new').before(shelf);
board.addEventListener('lists-rendered',addPortraits);
addPortraits();
