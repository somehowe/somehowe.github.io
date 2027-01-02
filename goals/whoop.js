import {mountHealth} from './motion.js?v=10';
import {figures,prepareEarth} from './health-models.js?v=1';
import {elapsed,lap,breakdown,dayIndex} from './health-data.js?v=1';
import {renderCalendar,renderMath,renderTrend,revealNight,linkedRange,svg} from './health-plots.js?v=1';
import {loadDashboard,loadCounts} from './consistency.js?v=2';

const $=s=>document.querySelector(s);
const view=$('#performance');
const text=(s,value)=>{$(s).textContent=value};
const number=(n,digits=1)=>n==null?'—':n.toLocaleString('en-US',{maximumFractionDigits:digits});
const plural=(n,s)=>s+(n===1?'':'s');
const through=d=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(Date.parse(d));
const options={sleep:'bands',score:'mean',range:'year',trend:'resting',distance:'km',hours:'elapsed'};
const routes={sleep:'sleep',math:'math',resting:'trend',steps:'trend',strain:'trend',recovery:'trend',running:'running',training:'hours',hours:'hours'};
let current=null,summary=null,selectedTime='',days=elapsed(),state='pending',last=0;
let loading=null;
mountHealth(figures,prepareEarth);
function choose(name,value){
  options[name]=value;
  for(const b of view.querySelectorAll('[data-choice="'+name+'"] button'))b.setAttribute('aria-pressed',String(b.dataset.value===value));
}
function readout(name,value,unit,caption){
  const box=$('#wh-'+name);
  box.querySelector('strong').textContent=value??'—';
  box.querySelector('.reading').classList.toggle('empty',value==null);
  box.querySelector('.reading span').textContent=value==null?'':unit;
  box.querySelector('p').textContent=caption;
  box.querySelector('a').setAttribute('aria-label',box.querySelector('h2').textContent.trim()+
    (value==null?'':', '+value+' '+unit)+', '+caption);
}
const averageTime=minutes=>Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m';
function instruments(){
  const a=current?.averages||{}, t=current?.training,n=summary?.trackedNights,work=summary?.workoutDays;
  const mean=current?.sleepHours!=null && n?averageTime(Math.round(current.sleepHours*60/n)):null;
  readout('sleep',mean??(n?summary.nights+' / '+n:null),'',
    mean?summary.nights+' of '+n+' nights at 8h+':n?'Tracked nights at 8h+':'8-hour goal');
  readout('resting',a.pulse,'bpm',a.pulse==null?'Weekly averages':'Year average');
  readout('recovery',a.recovery,'%',a.recovery==null?'Scored mornings':'Mean recovery');
  readout('steps',a.steps==null?null:number(a.steps),'',a.steps==null?'Completed cycles':'Across '+number(a.cycles)+' cycles');
  readout('training',work,'',work!=null?plural(work,'workout day')+(t?' · '+number(t.hours)+'h':''):'Workout days');
  renderRunning();
  text('#active-days',number(work));text('#active-sessions',number(t?.sessions));
  text('#active-duration',t?number(t.hours)+'h':'—');text('#active-strain',a.strain!=null?number(a.strain)+' / 21':'—');
}
function renderRunning(){
  const activity=current?.training, distance=activity?.km,unit=options.distance;
  const progress=lap(distance,unit);
  readout('running',distance==null?null:number(progress.distance),unit,distance==null?'Around Earth':number(progress.fraction*100,4)+'% of one lap');
  text('#run-distance',number(progress.distance));text('#distance-unit',unit);
  const pct=progress.fraction*100;
  text('#orbit-progress',(distance==null?'One lap':number(pct,4)+'%')+' · '+number(progress.around,0)+' '+unit+' around Earth');
  $('.lap-scale').style.setProperty('--fill',Math.min(100,pct)+'%');
  $('.lap-scale span').classList.toggle('started',pct>0);
  text('#runs-count',number(activity?.runs));
  text('#run-equivalent',number(progress.equivalent,2));
  text('#run-next',progress.next==null?'—':number(progress.next)+' '+unit);
  const read=activity?activity.measured+' of '+activity.runs+' runs with usable distance.':'Only measured runs contribute distance.';
  text('#run-note',read+' A missing distance stays unknown.');
  const orbit=$('#wh-orbit');
  orbit.dataset.fraction=String(progress.fraction);
  document.dispatchEvent(new Event('lapchange'));
}
const timeColors={sleep:'#9bcfff',training:'#ffca8c',other:'#71809e',future:'#353d51'};
function renderClock(){
  const {total,items}=breakdown(current,days,options.hours==='year');
  const ring=$('#clock-ring'),legend=$('#time-legend');
  const active=document.activeElement?.dataset?.category;
  ring.replaceChildren();legend.replaceChildren();
  const desc={
    sleep:'Estimated time asleep across scored main nights. The total appears after three nights.',
    training:'Workout time, excluding overlapping intervals. Missing durations stay in other time.',
    other:'Everything outside the measured totals, including untracked nights and unclassified activity.',
    future:'Time left after the last completed day. The full 2027 calendar contains 8,760 hours.'
  };
  if(!items.some(i=>i.key===selectedTime))selectedTime='';
  svg(ring,'circle',{cx:150,cy:150,r:112,stroke:'#1d2634','stroke-width':22});
  for(let i=0;i<60;i++){
    const angle=i*Math.PI/30, length=i%5===0?9:4, c=Math.cos(angle),s=Math.sin(angle);
    svg(ring,'line',{x1:150+132*c,x2:150+(132+length)*c,y1:150+132*s,y2:150+(132+length)*s,
      stroke:i%5===0?'#8191ac':'#485369','stroke-width':1.1});
  }
  let start=0;
  const rows=[];
  function select(id){
    const next=items.find(i=>i.key===id);
    for(const {item,wedge,button} of rows){
      const match=item.key===id;
      button.setAttribute('aria-pressed',String(match));
      wedge?.classList.toggle('picked',match);
      if(wedge)wedge.style.opacity=id&&!match?'.45':'1';
    }
    const amount=next?next.value:total;
    text('#clock-amount',amount==null?'—':number(amount)+'h');
    text('#clock-label',next?.name??(options.hours==='year'?'Full year':'Hours so far'));
    text('#clock-description',next?desc[id]:(days?number(days)+' completed '+plural(days,'day')+' in 2027. Select a category to explore it.':'The clock starts after the first complete day.'));
  }
  for(const item of items){
    const part=total?(item.value??0)/total:0;
    let wedge;
    if(part>0){
      const arc=100*part,space=arc===100?0:Math.min(.5,arc*.12);
      wedge=svg(ring,'circle',{cx:150,cy:150,r:112,stroke:timeColors[item.key],
        pathLength:100,'stroke-width':22,'stroke-dasharray':(arc-space)+' '+(100-arc+space),
        'stroke-dashoffset':-start,class:'wedge','pointer-events':'visibleStroke'});
      start+=arc;
    }
    const button=document.createElement('button');
    button.type='button';
    button.dataset.category=item.key;
    const swatch=document.createElement('i'),label=document.createElement('span');
    const amount=document.createElement('strong'),pct=document.createElement('small');
    label.textContent=item.name;
    amount.textContent=item.value==null?'—':number(item.value)+'h';
    pct.textContent=item.value==null||!total?'—':part>0&&part<.001?'<0.1%':number(part*100)+'%';
    button.append(swatch,label,amount,pct);legend.append(button);
    for(const el of [button,wedge].filter(Boolean)){
      el.onclick=()=>{selectedTime=selectedTime===item.key?'':item.key;select(selectedTime)};
      el.onpointermove=e=>{if(e.pointerType==='mouse' && (e.movementX||e.movementY))select(item.key)};
      el.onpointerleave=()=>select(selectedTime);
    }
    rows.push({item,wedge,button});
  }
  select(selectedTime);
  if(active)rows.find(r=>r.item.key===active)?.button.focus({preventScroll:true});
}

function plots(){
  if(view.hidden)return;
  renderMath(current,options.score,options.range);
  renderTrend(current,options.trend);
}
function render(){
  if(view.hidden)return;
  days=summary?dayIndex(summary.through)+1:elapsed();
  const date=summary?'Through '+through(summary.through):'2027 · Year to date';
  text('#sync-note',date);
  const message=state==='pending'?'Loading completed days…':
    state==='offline'?'Details are temporarily unavailable.':
    !current?'Waiting for completed WHOOP data.':
    date+(current.training?' · Completed days only':' · Sleep and workout days');
  text('#whoop-state',message);
  view.setAttribute('aria-busy',String(state==='pending'));
  $('#reload-whoop').hidden=state!=='offline';
  instruments();
  renderCalendar(current,days,options.sleep);
  plots();
  renderClock();
}
async function refresh(force=false){
  if(loading)return loading;
  if(!force && Date.now()-last<300000)return;
  loading=(async()=>{
    try {
      const data=await loadDashboard(force);
      summary=current=data;state='ready';last=Date.now();
    }catch{
      current=null;summary=await loadCounts();state='offline';
    }finally{
      loading=null;
      render();
    }
  })();
  return loading;
}
for(const control of view.querySelectorAll('[data-choice]')){
  const name=control.dataset.choice;
  control.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    choose(name,button.dataset.value);
    if(name==='trend'){
      history.replaceState(null,'','#whoop-'+options.trend);
      renderTrend(current,options.trend);
    } else if(name==='sleep')renderCalendar(current,days,options.sleep);
    else if(name==='hours'){selectedTime='';renderClock()}
    else if(name==='distance')renderRunning();
    else renderMath(current,options.score,options.range);
  });
}
for(const card of view.querySelectorAll('.health-card')){
  card.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||document.body.classList.contains('still'))return;
    const rect=card.getBoundingClientRect();
    card.style.setProperty('--mx',e.clientX-rect.left+'px');
    card.style.setProperty('--my',e.clientY-rect.top+'px');
  });
}
function navigate(hash){
  const name=hash.slice(7);
  const panel=Object.hasOwn(routes,name)?routes[name]:null;
  if(panel==='trend')choose('trend',name);
  if(panel==='math' && linkedRange()!==null && options.range!=='year' &&
    linkedRange()<days-Number(options.range))choose('range','year');
  selectedTime=name==='training'?'training':'';
  render();
  if(panel){
    const node=$('#panel-'+panel);
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'start'});
  } else if(window.scrollY>view.offsetTop){
    document.querySelector('.switcher').scrollIntoView({block:'start'});
  }
  if(panel==='sleep')revealNight();
}
export function show(hash){
  navigate(hash);
  void refresh();
}
view.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#whoop"]');
  if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(link.hash===location.hash){e.preventDefault();navigate(link.hash)}
});
$('#reload-whoop').onclick=()=>{state='pending';render();void refresh(true)};
document.addEventListener('practicechange',()=>{if(!view.hidden)renderMath(current,options.score,options.range)});
let width=0;
new ResizeObserver(([entry])=>{
  const next=Math.round(entry.contentRect.width);
  if(next && next!==width){width=next;plots();revealNight()}
}).observe(view);
function check(){if(!document.hidden&&!view.hidden)void refresh()}
window.addEventListener('pageshow',check);
document.addEventListener('visibilitychange',check);
setInterval(check,300000);
