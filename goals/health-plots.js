import {DAY,FIRST,dayIndex,paired,streak} from './health-data.js?v=1';

const $=s=>document.querySelector(s);
const text=(s,v)=>{$(s).textContent=v};
const count=n=>n.toLocaleString('en-US');
const fmt=(options)=>new Intl.DateTimeFormat('en-US',{...options,timeZone:'UTC'});
const short=fmt({month:'short',day:'numeric'});
const stamp=fmt({weekday:'short',day:'numeric',month:'short'});
const month=fmt({month:'short'});
const date=i=>FIRST+i*DAY;
const weekOf=i=>Math.floor((i+4)/7);
const weekLabel=i=>short.format(date(Math.max(0,i*7-4)))+' – '+short.format(date(Math.min(364,i*7+2)));
const levels=['No record','Under 6h','6–7h','7–8h','8–9h','9h+'];
const accent=['','#788aa7','#7da6d6','#aad5ff','#ffbf81','#ffe2b4'];
const clamp=(n,a,b)=>Math.min(b,Math.max(n,a));
const monthIndex=i=>dayIndex('2027-'+String(i+1).padStart(2,'0')+'-01');
const make=(tag,cls,copy)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(copy!==undefined)el.textContent=copy;
  return el;
};
export function svg(parent,tag,attrs={},copy){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [name,value] of Object.entries(attrs))el.setAttribute(name,value);
  if(copy!==undefined)el.textContent=copy;
  parent.append(el);
  return el;
}
function read(el,first,detail){
  el.replaceChildren(make('strong','',first),document.createTextNode(' · '+detail));
}

let selectedDay=null,heatMode='bands',currentBands=[],lastThrough=0;
const grid=$('#night-grid');
const dayNodes=[];
const monthName=fmt({month:'long'});
const chooser=$('#choose-month');
let scores=new Map(),linkedDay=null,pairDay=null;
function linkScore(){
  const score=scores.get(selectedDay);
  const link=$('#night-score');
  link.hidden=!score || !currentBands[selectedDay];
  if(!link.hidden){
    link.textContent='Zetamac · '+score.mean.toFixed(1)+' avg ↓';
    link.setAttribute('aria-label','See the Zetamac score on '+short.format(date(selectedDay)));
  }
}
function describeMonth(i){
  const m=new Date(date(i)).getUTCMonth();
  chooser.value=String(m);
  $('#earlier-month').disabled=m===0;
  $('#later-month').disabled=m===11;
  const first=monthIndex(m),next=m===11?365:monthIndex(m+1);
  const bands=currentBands.slice(first,next).filter(Boolean);
  text('#month-summary',bands.length?bands.filter(b=>b>=4).length+' of '+bands.length+' at 8h+':first>=lastThrough?'No published data':'No tracked nights');
}
function jumpMonth(m){
  if(m<0||m>11)return;
  const first=monthIndex(m),next=m===11?365:monthIndex(m+1);
  const last=currentBands.slice(first,next).findLastIndex(Boolean);
  selectNight(first+Math.max(last,0));
  revealNight();
}
function linkedClick(event){
  return !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button===0;
}
$('#night-score').addEventListener('click',e=>{
  if(linkedClick(e))linkedDay=selectedDay;
});
$('#show-night').addEventListener('click',e=>{
  if(linkedClick(e) && pairDay!==null)selectNight(pairDay);
});
export function linkedRange(){
  return linkedDay;
}
function selectNight(i,focus=false){
  const node=dayNodes[i];
  if(!node)return;
  const previous=dayNodes[selectedDay];
  if(previous){previous.tabIndex=-1;previous.setAttribute('aria-pressed','false')}
  selectedDay=i;
  node.tabIndex=0;
  node.setAttribute('aria-pressed','true');
  describeMonth(i);linkScore();
  const band=currentBands[i];
  const label=band?levels[band]+(band>=4?' · Goal met':''):(i<lastThrough?'No record':'No published data');
  read($('#night-readout'),stamp.format(date(i)),label);
  if(focus){node.focus({preventScroll:true});revealNight()}
}
export function revealNight(){
  const day=dayNodes[selectedDay], scroller=$('#sleep-scroll');
  if(!day || !scroller.clientWidth)return;
  const r=day.getBoundingClientRect(),outer=scroller.getBoundingClientRect();
  if(r.left<outer.left+6||r.right>outer.right-6)
    scroller.scrollLeft+=r.left-outer.left-outer.width*.52;
}
function calendar(){
  for(let m=0;m<12;m++){
    const option=make('option','',monthName.format(date(monthIndex(m))));
    option.value=String(m);
    chooser.append(option);
    const el=make('span','month-title',month.format(date(monthIndex(m))));
    el.style.gridColumn=String(weekOf(monthIndex(m))+2);
    el.style.gridRow='1';
    el.setAttribute('aria-hidden','true');
    grid.append(el);
  }
  chooser.onchange=()=>jumpMonth(Number(chooser.value));
  $('#earlier-month').onclick=()=>jumpMonth(Number(chooser.value)-1);
  $('#later-month').onclick=()=>jumpMonth(Number(chooser.value)+1);
  for(const [row,name] of ['Mon','','Wed','','Fri','','Sun'].entries()){
    if(!name)continue;
    const el=make('span','weekday',name);
    el.style.gridRow=String(row+2);el.style.gridColumn='1';el.setAttribute('aria-hidden','true');grid.append(el);
  }
  for(let i=0;i<365;i++){
    const el=make('button','night');
    el.type='button';el.tabIndex=-1;
    el.setAttribute('aria-pressed','false');
    el.style.gridColumn=String(weekOf(i)+2);
    el.style.gridRow=String((i+4)%7+2);
    el.onclick=()=>selectNight(i);
    el.onpointermove=e=>{if(e.pointerType==='mouse' && (e.movementX||e.movementY) && !grid.contains(document.activeElement))selectNight(i)};
    el.onfocus=()=>selectNight(i);
    el.onkeydown=e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      const next={Home:0,End:Math.max(0,lastThrough-1),ArrowUp:i-1,ArrowDown:i+1,ArrowLeft:i-7,ArrowRight:i+7,
        PageUp:i-28,PageDown:i+28}[e.key];
      if(next===undefined)return;
      e.preventDefault();selectNight(clamp(next,0,364),true);
    };
    grid.append(el);dayNodes.push(el);
  }
}
export function renderCalendar(data,days,mode){
  if(!dayNodes.length)calendar();
  heatMode=mode;
  const bands=data?.bands??[];
  // Keep the prior node until selectNight clears its pressed state and tab stop.
  // Follow a newly loaded range unless the visitor is inspecting an earlier day.
  const followLatest=selectedDay===null || (!grid.contains(document.activeElement) &&
    ((!currentBands.length && bands.length) || (days!==lastThrough &&
      (selectedDay>=days || selectedDay===currentBands.findLastIndex(Boolean)))));
  currentBands=bands;lastThrough=days;
  const level=band=>mode==='target'&&band?band>=4?5:2:band;
  for(const [i,el] of dayNodes.entries()){
    const band=bands[i],missing=!band&&i<days;
    el.classList.toggle('future',i>=days);
    el.classList.toggle('missing',missing);
    el.dataset.level=level(band)??'';
    const meaning=band?levels[band]+(band>=4?', goal met':''):(missing?'No record':'No published data');
    el.setAttribute('aria-label',stamp.format(date(i))+', '+meaning);
  }
  const n=data?.trackedNights||0;
  text('#night-tally',n?data.nights+' / '+n:'—');
  text('#night-rate',n?Math.round(data.nights/n*100)+'%':'—');
  const best=streak(bands);
  text('#night-long',n?best+(best===1?' night':' nights'):'—');
  const labels=heatMode==='target'?[[0,'No data'],[2,'Under 8h'],[5,'8h+']]:levels.map((s,i)=>[i,s]);
  $('#night-key').replaceChildren(...labels.map(([band,label])=>{
    const el=make('span'),sq=make('i','night'+(band?'':' missing'));
    sq.dataset.level=band;el.append(sq,document.createTextNode(label));return el;
  }));
  const latest=bands.findLastIndex(b=>b);
  selectNight(followLatest?(latest>=0?latest:Math.max(0,days-1)):selectedDay);
  revealNight();
}

// Responsive SVGs keep labels at the same readable size across screens.
function plot(id,h,padding){
  const container=$(id),w=Math.max(205,Math.round(container.clientWidth));
  container.replaceChildren();
  const picture=svg(container,'svg',{viewBox:'0 0 '+w+' '+h,'aria-hidden':'true'});
  const left=padding,right=w-12,top=18,bottom=h-36;
  return {container,picture,w,h,left,right,top,bottom};
}
function scale(p,values,step=1,minimum=0){
  const {picture,left,right,top,bottom}=p;
  const lo=Math.min(...values),hi=Math.max(...values);
  const span=Math.max(step*4,hi-lo);
  const size=Math.max(step,Math.ceil((span*1.17)/4/step)*step);
  const base=Math.max(minimum,Math.floor(((lo+hi)/2-2*size)/step)*step);
  const ymax=base+4*size+Math.max(0,Math.ceil((hi-base-4*size)/step))*step;
  const y=v=>bottom-(v-base)/(ymax-base)*(bottom-top);
  for(let i=0;i<=4;i++){
    const value=base+(ymax-base)*i/4;
    const pos=y(value);
    svg(picture,'line',{x1:left,y1:pos,x2:right,y2:pos,class:'guide'});
    svg(picture,'text',{x:left-9,y:pos+4,'text-anchor':'end'},count(Number(value.toFixed(1))));
  }
  return y;
}
function empty(p,copy){
  const label=make('div','plot-empty');
  label.append(make('span','',copy));p.container.append(label);
  p.container.removeAttribute('tabindex');
  p.container.onpointermove=p.container.onpointerdown=p.container.onkeydown=null;
}
function inspect(p,points,detail,initial=null){
  const {container,picture,w,h,top,bottom}=p;
  const marker=svg(picture,'line',{class:'hover-guide',y1:top,y2:bottom});
  const halo=svg(picture,'circle',{class:'focus-halo',r:8.5});
  let selected=-1;
  function show(i){
    if(i===selected)return;
    points[selected]?.el.classList.remove('active');
    selected=i;
    const row=points[i];row.el.classList.add('active');
    for(const k of ['x1','x2'])marker.setAttribute(k,row.x);
    halo.setAttribute('cx',row.x);halo.setAttribute('cy',row.y);
    detail(row);
  }
  const hover=e=>{
    if(e.type==='pointermove'&&e.pointerType!=='mouse'&&!e.buttons)return;
    const box=picture.getBoundingClientRect();
    const x=(e.clientX-box.left)*w/box.width,y=(e.clientY-box.top)*h/box.height;
    let best=0,distance=Infinity;
    for(const [i,item] of points.entries()){
      const d=(item.x-x)**2+(item.y-y)**2*(item.band?1:.005);
      if(d<distance){distance=d;best=i}
    }
    show(best);
  };
  container.tabIndex=0;
  container.onpointermove=container.onpointerdown=hover;
  container.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const i={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:points.length-1}[e.key];
    if(i===undefined)return;e.preventDefault();show(clamp(i,0,points.length-1));
  };
  const focus=initial===null?-1:points.findIndex(point=>point.i===initial);
  show(focus>=0?focus:points.length-1);
}
export function renderMath(data,mode,range){
  const games=window.dailyZetamac?.()??[];
  scores=new Map(games.map(g=>[dayIndex(g.day),g]));
  linkScore();
  const {points,below,above,rho}=paired(data?.bands||[],games,mode,range);
  $('#show-night').hidden=!points.length;
  const avg=g=>g.n?g.mean.toFixed(1)+' · n='+g.n:'—';
  text('#score-below',avg(below));text('#score-above',avg(above));
  text('#score-count',String(points.length));text('#score-rho',rho===null?'—':rho.toFixed(2));
  const gap=above.mean-below.mean;
  let caption='Each group needs three dates to compare scores.';
  if(below.n>=3&&above.n>=3)caption=Math.abs(gap)<.05?'Both groups have the same mean score.':
    'My '+(mode==='best'?'daily bests':'daily means')+' averaged '+Math.abs(gap).toFixed(1)+' points '+(gap>0?'higher':'lower')+' after 8h+.';
  if(points.length>=10&&rho===null)caption+=' One rank is constant, so ρ is undefined.';
  text('#math-caption',caption);
  const p=plot('#scatter',253,33);
  const bandWidth=(p.right-p.left)/5;
  const x=i=>p.left+(i-.5)*bandWidth;
  const y=scale(p,points.length?points.map(o=>o.score):[20,80],points.length?1:5);
  const labels=['<6h','6–7','7–8','8–9','9h+'];
  labels.forEach((label,i)=>svg(p.picture,'text',{x:x(i+1),y:p.bottom+23,'text-anchor':'middle'},label));
  svg(p.picture,'line',{x1:p.left+3*bandWidth,x2:p.left+3*bandWidth,y1:p.top,y2:p.bottom,stroke:'#ffca8c65','stroke-dasharray':'2 5'});
  if(!points.length){
    empty(p,'Waiting for a scored night and a Zetamac session on the same date.');
    text('#math-readout','No matching dates in this range.');return;
  }
  for(const point of points){
    // Horizontal spreading only separates dots in a category. It never encodes exact sleep.
    point.x=x(point.band)+Math.sin(point.i*2.39996)*Math.min(20,bandWidth*.27);
    point.y=y(point.score);
    point.el=svg(p.picture,'circle',{cx:point.x,cy:point.y,r:points.length>=90?3.4:4.4,
      class:'mark-dot',fill:accent[point.band],'fill-opacity':.88});
  }
  inspect(p,points,o=>{
    pairDay=o.i;
    $('#show-night').setAttribute('aria-label','See sleep for '+short.format(date(o.i)));
    read($('#math-readout'),short.format(date(o.i)),
      levels[o.band]+' · '+(mode==='mean'?o.score.toFixed(1)+' avg':o.score+' best')+' · '+o.games+(o.games===1?' game':' games'));
  },linkedDay??pairDay);
  linkedDay=null;
}
const definitions={
  resting:['Resting ','heart rate','bpm','#ffaaa1','pulse','Resting heart rate comes from scored recoveries.'],
  recovery:['Weekly ','recovery','%','#8be3ca','recovery','Scored recoveries only. Calibration days are excluded.'],
  strain:['Cycle ','strain','/ 21','#ffcb8c','strain','Strain is averaged across completed WHOOP cycles.'],
  steps:['Steps per ','cycle','steps','#c8afff','steps','WHOOP counts steps over physiological cycles, which can cross midnight. Missing step counts are excluded.']
};
const valueFor=(r,k)=>!Number.isFinite(r?.[k])?null:k==='steps'?Math.round(r.steps/r.cycles):r[k];
export function renderTrend(data,kind){
  const [label,em,unit,color,k,explain]=definitions[kind];
  $('#title-trend').replaceChildren(document.createTextNode(label),make('em','',em));
  text('#trend-explain',explain+' Each weekly average needs three readings. Gaps stay open.');
  const avg=valueFor(data?.averages,k);
  text('#trend-unit',unit);text('#trend-figure',avg==null?'—':count(avg));
  const series=(data?.weeks||[]).map(row=>({i:row.index,v:valueFor(row,k)})).filter(r=>r.v!==null);
  const p=plot('#trend',245,k==='steps'?57:34);
  const x=i=>p.left+(p.right-p.left)*(i+.5)/53;
  p.container.style.setProperty('--graph',color);
  for(let i=0;i<12;i+=(p.w<430?3:p.w<650?2:1)){
    svg(p.picture,'text',{x:x(weekOf(monthIndex(i))),y:p.bottom+22,'text-anchor':i?'middle':'start'},month.format(date(monthIndex(i))));
  }
  const base=k==='steps'?[0,10000]:k==='pulse'?[40,80]:k==='strain'?[0,20]:[0,100];
  const y=scale(p,series.length?series.map(w=>w.v):base,k==='steps'?250:k==='strain'?.5:1);
  if(!series.length){
    empty(p,'The first point appears after three readings in a week.');
    text('#trend-detail','No weekly average yet');return;
  }
  let path='';
  for(const [i,row] of series.entries()){
    row.x=x(row.i);row.y=y(row.v);
    path+=(i>0&&row.i-series[i-1].i===1?'L':'M')+row.x+' '+row.y+' ';
  }
  svg(p.picture,'path',{d:path,class:'trend-path'});
  for(const row of series)row.el=svg(p.picture,'circle',{cx:row.x,cy:row.y,r:series.length>24?3.9:4.8,class:'mark-dot',fill:color});
  inspect(p,series,o=>read($('#trend-detail'),weekLabel(o.i),count(o.v)+' '+unit));
}
