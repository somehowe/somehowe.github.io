'use strict';

// The cards and their logs share the same dated results. Keep daily Zetamac
// bests (including December practice) separate from the year's personal best.
function activityFor(id){
  if(id!=='zetamac')return practice.series[id] || records[id];
  return Object.keys(practice.daily).filter(day=>day>='2026-12-24').sort().map(day=>{
    const [games,sum,value]=practice.daily[day];
    return {day,value,games,mean:(sum/games).toFixed(1)};
  });
}
function remainingLabel(id,value){
  const left=id==='run'?value-targets.run:targets[id]-value;
  if(left<=0)return 'Goal reached';
  if(id==='run')return duration(left)+' to cut';
  const nouns={handstand:'rep',probability:'problem',books:'book',projects:'user',contests:'round'};
  const unit=nouns[id]?' '+nouns[id]+(left===1?'':'s'):'';
  return formatValue(id,left)+unit+' to go';
}
function dayLabel(day){return shortDate.format(Date.parse(day))}
function historyDate(day){
  const stamp=element('time',dayLabel(day));
  stamp.dateTime=day;
  return stamp;
}

function renderCardHistory(card,id){
  const points=activityFor(id);
  const previous=card.querySelector('.card-history');
  // A refresh of a different goal shouldn't disturb a date being inspected.
  const key=JSON.stringify(points);
  if(previous?.resultKey===key)return;
  const row=element('div',undefined,'card-history');
  row.resultKey=key;
  if(points.length>1){
    addTrend(row,id,points);
  }else{
    const {day,value}=points[0];
    const label=element('span',undefined,'first-day');
    const icon=svgEl('svg',{viewBox:'0 0 24 24','aria-hidden':true});
    icon.append(svgEl('path',{d:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2'}));
    label.append(icon,historyDate(day),id==='probability'?'':' start');
    row.append(label,element('span',remainingLabel(id,value)));
  }
  if(previous)previous.replaceWith(row);
  else card.append(row);
}

// Dates are spaced by elapsed time. Changes to a best or running total
// take effect on the logged day. Daily scores are independent observations.
function addTrend(row,id,points){
  const last=points.length-1, daily=id==='zetamac';
  const times=points.map(p=>Date.parse(p.day));
  const values=points.map(p=>p.value);
  const lo=Math.min(...values),hi=Math.max(...values);
  const x=i=>100*(times[i]-times[0])/(times[last]-times[0]);
  const y=v=>hi===lo?14:4+20*(id==='run'?v-lo:hi-v)/(hi-lo);
  const plot=element('div',undefined,'spark');
  const chart=svgEl('svg',{viewBox:'0 0 100 28',preserveAspectRatio:'none','aria-hidden':true});
  let path='M0 '+y(values[0]);
  for(let i=1;i<=last;i++)path+=(daily?'L'+x(i)+' ':'H'+x(i)+'V')+y(values[i]);
  chart.append(
    svgEl('path',{d:path+'V28H0Z',fill:'currentColor','fill-opacity':.09,stroke:'none'}),
    svgEl('path',{d:path,'vector-effect':'non-scaling-stroke','stroke-width':1.6})
  );
  const dot=element('i');
  plot.append(chart,dot);
  const left=historyDate(points[0].day), right=historyDate(points[last].day);
  const value=element('span',undefined,'spark-value');
  row.append(left,plot,right,value);
  row.tabIndex=0;
  row.setAttribute('role','slider');
  const name=daily?'Zetamac daily best':$('#'+id+' h2').textContent;
  row.setAttribute('aria-label',name+' history');
  row.setAttribute('aria-valuemin',0);
  row.setAttribute('aria-valuemax',last);
  let active;
  function select(index,inspect=true){
    active=Math.max(0,Math.min(last,index));
    const p=points[active], readout=formatValue(id,p.value);
    left.dateTime=inspect?p.day:points[0].day;
    left.textContent=dayLabel(left.dateTime);
    right.hidden=inspect;
    value.hidden=!inspect;
    value.textContent=daily?'Best '+readout:readout;
    dot.style.left=x(active)+'%';
    dot.style.top=y(p.value)+'px';
    row.setAttribute('aria-valuenow',active);
    row.setAttribute('aria-valuetext',p.day+', '+readout);
  }
  function inspect(event){
    const rect=plot.getBoundingClientRect();
    const t=times[0]+(times[last]-times[0])*(event.clientX-rect.left)/rect.width;
    let i=0;
    while(i<last && t>(times[i]+times[i+1])/2)i++;
    select(i);
  }
  row.onkeydown=event=>{
    if(event.key==='Enter'){showGoal(id);return}
    const keys={ArrowLeft:active-1,ArrowDown:active-1,ArrowRight:active+1,ArrowUp:active+1,Home:0,End:last};
    if(!Object.hasOwn(keys,event.key))return;
    event.preventDefault();
    select(keys[event.key]);
  };
  row.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    row.setPointerCapture(e.pointerId);
    row.focus({preventScroll:true});
    inspect(e);
  };
  row.onpointermove=e=>{if(e.isPrimary && (e.pointerType==='mouse'||row.hasPointerCapture(e.pointerId)))inspect(e)};
  row.onpointerleave=e=>{if(e.pointerType==='mouse')select(last,false)};
  row.onpointercancel=row.onblur=()=>select(last,false);
  select(last,false);
}

function addGoalLog(id){
  const points=activityFor(id), daily=id==='zetamac';
  if(points.length<2 && !daily)return;
  const log=element('details',undefined,'goal-log');
  const summary=element('summary','Activity log');
  summary.append(element('span',points.length+(points.length===1?' day':' days')));
  const list=element('ol');
  let best=-1;
  for(const [i,p] of points.entries()){
    const row=element('li'), stamp=historyDate(p.day);
    const change=p.value-(points[i-1]?.value??0);
    let info;
    if(daily){
      if(p.day.slice(0,4)!==points[i-1]?.day.slice(0,4))best=-1;
      info=p.games+(p.games===1?' game':' games')+' · '+p.mean+' avg';
      if(p.value>best && p.day>=startDay)stamp.append(element('small','PB'));
      best=Math.max(best,p.value);
    }else if(!i && id!=='probability')info='Starting mark';
    else if(id==='run')info=duration(-change)+' faster';
    else if(id==='bench')info='+'+change+' lb';
    else if(id==='handstand')info='+'+change+(change===1?' rep':' reps');
    else info=formatChange(id,change)+(id==='probability'?' solved':'');
    if(p.day<startDay)stamp.append(' ’26');
    row.append(stamp,element('span',info),element('strong',(daily?'Best ':'')+formatValue(id,p.value)));
    list.prepend(row);
  }
  log.append(summary,list);
  details.firstElementChild.after(log);
}
