const api='https://calendar-winter-e8b92c.mr-methodical.chatgpt.site/events';
const $=id=>document.getElementById(id);
const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
const editor=$('event'),form=$('eventForm'),f=form.elements;
const two=n=>String(n).padStart(2,'0');
const pt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
function today(){
  const p=Object.fromEntries(pt.formatToParts().map(i=>[i.type,i.value]));
  return p.year+'-'+p.month+'-'+p.day;
}
const key=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
const date=s=>new Date(s+'T12:00:00');
const describe=(s,props)=>date(s).toLocaleDateString('en-US',props);
const shortDate=s=>describe(s,{month:'short',day:'numeric'});
const hours=s=>!s?'All day':(Number(s.slice(0,2))%12||12)+s.slice(2)+(Number(s.slice(0,2))<12?' am':' pm');
const palette=['#b93844','#197765','#5367a2','#965991','#a6580e'];
let day=today(),drawnToday,events=[],ready=false,busy=false,loading=false,version=0,active,toastTimer,confirming=false;
function say(s){
  $('toast').textContent=s;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2900);
}
$('share').onclick=async()=>{
  const url=location.origin+location.pathname;
  try{await navigator.clipboard.writeText(url);say('Family link copied!')}
  catch{window.prompt('Copy this family link',url)}
};
function choose(s,focus=false){
  day=s;paint();
  if(focus)$('days').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
}
function moveMonth(n){
  const d=date(day);
  choose(key(new Date(d.getFullYear(),d.getMonth()+n,1,12)));
}
$('prev').onclick=()=>moveMonth(-1);$('next').onclick=()=>moveMonth(1);$('today').onclick=()=>choose(today());
function paint(){
  const now=today(),d=date(day),m=d.getMonth(),y=d.getFullYear(),start=new Date(y,m,1).getDay();
  drawnToday=now;
  const total=new Date(y,m+1,0).getDate();
  const focus=$('days').contains(document.activeElement);
  const dates=new Map();
  for(const ev of events){
    if(!dates.has(ev.day))dates.set(ev.day,[]);
    dates.get(ev.day).push(ev);
  }
  $('month').textContent=describe(day,{month:'long',year:'numeric'});
  $('prev').disabled=y===2000&&!m;$('next').disabled=y===2099&&m===11;
  $('days').replaceChildren();
  for(let i=0;i<Math.ceil((total+start)/7)*7;i++){
    const n=i-start+1, s=key(new Date(y,m,n,12)), e=dates.get(s)||[];
    if(n<1||n>total){$('days').append(el('span','blank'));continue}
    const selected=s===day,b=el('button','day'),num=el('span','num',n);
    b.setAttribute('aria-pressed',String(selected));
    b.setAttribute('aria-label',describe(s,{dateStyle:'full'})+', '+e.length+(e.length===1?' event':' events'));
    b.tabIndex=selected?0:-1;
    if(s===now)b.setAttribute('aria-current','date');
    b.append(num);
    if(m===11&&n===25)b.append(el('span','star','✦'));
    const dots=el('span','dots');
    for(const ev of e.slice(0,3)){
      const dot=el('i');dot.style.background=palette[ev.color];dots.append(dot);
    }
    if(e.length){
      b.title=e.map(v=>v.title).join('\n');
      const preview=el('span','preview',e.length>1?e.length+' events':e[0].title);preview.style.setProperty('--tag',palette[e[0].color]);b.append(preview,dots);
    }
    b.onclick=()=>choose(s,true);
    b.onkeydown=ev=>{
      const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7}[ev.key];
      if(delta){ev.preventDefault();const next=key(new Date(y,m,n+delta,12));if(next>='2000-01-01'&&next<='2099-12-31')choose(next,true)}
    };
    $('days').append(b);
  }
  if(focus)$('days').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  $('dateTitle').textContent=describe(day,{weekday:'short',month:'short',day:'numeric'});
  const selected=dates.get(day)||[];
  $('agenda').replaceChildren();
  if(day.endsWith('-12-25'))$('agenda').append(el('p','holiday','✦  Christmas Day'));
  selected.forEach(ev=>$('agenda').append(row(ev,false)));
  if(!selected.length){
    $('agenda').append(el('p','hint',ready?'No events planned for this day.':'Loading events…'));
    if(ready){
      const b=el('button','textButton','Plan something');b.onclick=()=>openForm();$('agenda').append(b);
    }
  }
  const coming=events.filter(ev=>ev.day>=now&&ev.day!==day).slice(0,4);
  $('upcoming').replaceChildren(...coming.map(ev=>row(ev,true)));
  if(!coming.length)$('upcoming').append(el('p','hint',ready?'No other upcoming plans.':'Loading…'));
}
function row(ev,upcoming){
  const b=el('button','eventRow');
  b.style.setProperty('--tag',palette[ev.color]);
  let when=hours(ev.start)+(ev.finish?' – '+hours(ev.finish):'');
  b.append(el('small','',(upcoming?shortDate(ev.day)+' · ':'')+when),el('strong','',ev.title));
  if(ev.place)b.append(el('span','',ev.place));
  if(!upcoming&&ev.host)b.append(el('small','','Added by '+ev.host));
  b.onclick=()=>openForm(ev);
  b.title='View or edit event';return b;
}
async function request(data){
  const r=await fetch(api,{method:'POST',body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout?.(14000)});
  const result=await r.json();
  if(!r.ok){const e=new Error(result.error);e.server=true;e.events=result.events;throw e}
  if(!Array.isArray(result.events))throw new Error();
  return result.events;
}
function lock(yes){
  busy=yes;
  $('add').disabled=$('plusDay').disabled=busy||!ready;
  for(const e of Array.from(f))e.disabled=busy;
}
async function sync(){
  if(loading||busy||document.hidden)return;
  const stamp=version;loading=true;
  try{
    const data=await request({action:'read'});
    if(version!==stamp)return;
    $('alert').hidden=true;
    if(!ready||JSON.stringify(events)!==JSON.stringify(data)||drawnToday!==today()){
      events=data;ready=true;paint();lock(false);
    }
  }catch{
    if(version!==stamp)return;
    $('alert').hidden=false;$('alert').textContent='Calendar sync paused. ';
    const retry=el('button','textButton','Retry');retry.onclick=sync;$('alert').append(retry);
    if(!ready){$('agenda').textContent='Waiting for a connection.';$('upcoming').replaceChildren()}
  }finally{loading=false}
}
const colorNames=['Berry','Pine','Blue','Plum','Amber'];
palette.forEach((color,i)=>{
  const radio=el('input');radio.type='radio';radio.name='color';radio.value=i;
  radio.setAttribute('aria-label',colorNames[i]);radio.style.setProperty('--tag',color);$('colors').append(radio);
});
function openForm(event=null,idea=''){
  if(busy)return;
  if(!ready){say('Connect to the calendar to save a plan.');sync();return}
  active=event||{id:crypto.randomUUID(),revision:0,title:idea,day:idea&&day<today()?today():day,color:events.length%palette.length};
  form.reset();
  $('formTitle').textContent=event?'Edit event':'Add event';
  for(const k of ['title','day','start','finish','place','notes','host','color'])f.namedItem(k).value=String(active[k]??'');
  $('error').hidden=true;$('remove').hidden=!event;confirming=false;$('remove').textContent='Delete event';
  editor.showModal();editor.scrollTop=0;f.namedItem('title').focus({preventScroll:true});
}
window.addEventListener('planwish',e=>openForm(null,e.detail));
$('add').onclick=$('plusDay').onclick=()=>openForm();
for(const x of document.querySelectorAll('.close'))x.onclick=()=>x.closest('dialog').close();
editor.oncancel=e=>{if(busy)e.preventDefault()};
async function commit(data){
  version++;lock(true);$('error').hidden=true;
  try{
    events=await request(data);ready=true;$('alert').hidden=true;
    editor.close();choose(data.day);
    say(data.action==='delete'?'Event removed':'Saved to the family calendar');
    $('calendar').scrollIntoView({block:'nearest'});
  }catch(e){
    if(e.events){events=e.events;paint()}
    $('error').textContent=e.server?e.message:'Could not confirm this change. Check your connection and try again.';
    $('error').hidden=false;
  }finally{lock(false)}
}
$('remove').onclick=()=>{
  if(!confirming){confirming=true;$('remove').textContent='Confirm delete';$('error').hidden=false;$('error').textContent='Delete this event for everyone? Click again to confirm.';return}
  commit({...active,action:'delete'});
};
form.oninput=()=>{confirming=false;$('remove').textContent='Delete event';$('error').hidden=true};
form.onsubmit=e=>{
  e.preventDefault();if(busy)return;
  const data=Object.fromEntries(new FormData(form));
  if(!data.title.trim()||data.finish&&(!data.start||data.finish<=data.start)){
    $('error').textContent=!data.title.trim()?'Enter a name for the event.':'Enter a start time and a later end time on this day.';
    $('error').hidden=false;return;
  }
  commit({...active,...data,color:Number(data.color),action:'save'});
};
paint();sync();setInterval(sync,15000);
document.addEventListener('visibilitychange',sync);window.addEventListener('online',sync);

// The winter train has a user-triggered, two-tone whistle.
function whistle(){
  try{
    const ctx=new (window.AudioContext||window.webkitAudioContext)(),t=ctx.currentTime;
    for(const shift of [0,.38])for(const pitch of [493.88,622.25,739.99]){
      const osc=ctx.createOscillator(),g=ctx.createGain(),at=t+shift,end=at+(shift?.63:.28);
      osc.frequency.setValueAtTime(pitch*.9,at);osc.frequency.linearRampToValueAtTime(pitch,at+.065);osc.frequency.linearRampToValueAtTime(pitch*.985,end);
      g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.027,at+.06);g.gain.linearRampToValueAtTime(0,end);
      osc.connect(g).connect(ctx.destination);osc.start(at);osc.stop(end+.02);
    }
    setTimeout(()=>ctx.close(),1500);
  }catch{}
}
const canvas=$('train');
import('./train.js').then(({mountTrain})=>{
  const toy=mountTrain(canvas);
  $('sleigh').hidden=true;$('whistle').hidden=false;
  $('whistle').onclick=()=>{toy.whistle();whistle()};
  canvas.addEventListener('trainwhistle',whistle);
  canvas.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();$('whistle').click()}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();toy.turn(e.key==='ArrowRight'?1:-1)}
  };
}).catch(()=>{canvas.hidden=true});
for(let i=0;i<72;i++){
  const flake=el('i','',i%11?'•':'✦');
  flake.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;font-size:'+(4+Math.random()*12)+'px;animation-delay:-'+Math.random()*8+'s;animation-duration:'+(4+Math.random()*6)+'s';
  document.querySelector('.flakes').append(flake);
}
