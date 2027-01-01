'use strict';

// Only days with public results are stops. The December practice log gives
// context to the first score, but never contributes to the 2027 best or mean.
const timeline=(()=>{
  const scrub=$('#scrub'), log=$('#entries'), filter=$('#filter'), play=$('.replay');
  const more=$('#more'), rail=$('#event-bars'), metric=$('#plot-metric');
  let marker,guide;
  for (const id of ['zetamac','bench','run','handstand','probability','contests','books','projects']) {
    const title=$('#'+id+' h2').textContent;
    metric.add(new Option(id==='zetamac'?'Zetamac daily best':title,id));
  }
  const longDate=new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  const titles=Object.fromEntries(ids.map(id=>[id,$('#'+id+' h2').textContent]));
  let model=[], position=0, timer, limit=10;
  for (const id of ids) filter.add(new Option(titles[id],id));

  function buildModel(){
    const days=new Map();
    function at(day) {
      if(!days.has(day))days.set(day,{day,events:[]});
      return days.get(day);
    }
    for(const [day,[count,sum,best]] of Object.entries(practice.daily)){
      if(day<'2026-12-24')continue;
      const data=at(day);
      data.dailyBest=best;
      data.events.push({id:'zetamac',result:'Best '+best, info:count+' game'+(count===1?'':'s')+' · '+(sum/count).toFixed(1)+' avg'});
    }
    for (const [id,points] of Object.entries({...records,probability:practice.series.probability})){
      let last=0;
      for(const {day,value} of points) {
        const start=day===startDay && id!=='probability';
        const gain=value-last;
        const info=start?'Starting mark':id==='run'?duration(-gain)+' faster':id==='bench'?'+'+gain+' lb':
          id==='handstand'?'+'+gain+(gain===1?' rep':' reps'):
          (gain>0?'+':'')+gain+(id==='probability'?' solved':'');
        at(day).events.push({id,value,result:formatValue(id,value),info,start});
        last=value;
      }
    }
    const rows=[...days.values()].sort((a,b)=>a.day.localeCompare(b.day));
    let marks={},best=-1;
    for(const row of rows){
      if(row.day===startDay){marks.probability=0;best=-1;delete marks.zetamac}
      if(row.dailyBest!=null && row.dailyBest>best){
        best=row.dailyBest;
        marks.zetamac=best;
        row.events.find(e=>e.id==='zetamac').record=true;
      }
      for(const e of row.events){
        if(e.id!=='zetamac')marks[e.id]=e.value;
      }
      row.marks={...marks};
    }
    for(const row of rows)row.offset=(Date.parse(row.day)-Date.parse(rows[0].day))/86400000;
    return rows;
  }
  function eventRow(e){
    const row=element('span',undefined,'entry-item');
    const label=element('span',titles[e.id]);
    if(e.record)label.append(element('small','PB'));
    row.append(label,element('span',e.info),element('strong',e.result));
    return row;
  }
  // Each stop is one day in the log. A thin step connects cumulative
  // results, while the practice curve only joins days with a timed game.
  function pointValue(r){
    return metric.value==='zetamac'?r.dailyBest:r.marks[metric.value];
  }
  const X=i=>1000*model[i].offset/Math.max(1,model.at(-1).offset);
  let yPoint;
  function plot(){
    rail.replaceChildren();
    const values=model.map(pointValue).filter(Number.isFinite);
    const lo=Math.min(...values),hi=Math.max(...values);
    const daily=metric.value==='zetamac', lower=metric.value==='run';
    yPoint=v=>hi===lo?48:10+75*(lower?v-lo:hi-v)/(hi-lo);
    const graph=svgEl('svg',{viewBox:'0 0 1000 104',preserveAspectRatio:'none','aria-hidden':'true'});
    const base=svgEl('path',{d:'M0 10H1000 M0 48H1000 M0 85H1000',stroke:'#ffffff16','stroke-width':1,'vector-effect':'non-scaling-stroke','stroke-dasharray':'3 5'});
    graph.append(base);
    let path='',first=0,end=0,marks='',prev=-30;
    for(const [i,row] of model.entries()){
      const v=pointValue(row);
      if(v==null)continue;
      const x=X(i), y=yPoint(v);
      end=x;
      if(!path){first=x;path='M'+x+' '+y}
      else path+=daily?'L'+x+' '+y:'H'+x+'V'+y;
      if((daily||row.events.some(e=>e.id===metric.value)) && x-prev>=15) {
        marks+='M'+x+' '+y+'h.001 ';prev=x;
      }
    }
    if(path){
      const attrs={'vector-effect':'non-scaling-stroke',stroke:'#96cfff'};
      graph.append(svgEl('path',{d:path+'L'+end+' 104H'+first+'Z',fill:'#66b0ff14',stroke:'none'}),
        svgEl('path',{...attrs,d:path,'stroke-width':2}),
        svgEl('path',{...attrs,d:marks,'stroke-width':5,'stroke-linecap':'round'}));
    }
    guide=element('span',undefined,'position-line');
    marker=element('i');
    guide.append(marker);
    rail.append(graph,guide);
  }
  function updatePlot(){
    const v=pointValue(model[position]);
    $('#plot-value').textContent=v==null?'No entry':formatValue(metric.value,v);
    marker.hidden=v==null;
    marker.style.top=(v==null?100:yPoint(v)*100/104)+'%';
    guide.style.left=X(position)/10+'%';
  }
  metric.onchange=()=>{plot();updatePlot()};
  function select(i) {
    position=Math.max(0,Math.min(model.length-1,i));
    const {day,marks,events}=model[position];
    scrub.value=model[position].offset;
    const dateText=longDate.format(Date.parse(day));
    $('#when').textContent=dateText;
    scrub.setAttribute('aria-valuetext',dateText);
    $('#earlier').disabled=!position;
    $('#later').disabled=position===model.length-1;
    updatePlot();
    const table=$('#standings'), detail=$('#day-events');
    table.replaceChildren();
    detail.replaceChildren(element('h3','Daily results'));
    const early=day<startDay;
    table.append(element('h3',early?'Before 2027':'Year to date'));
    for(const id of ids){
      if(early && id!=='zetamac') continue;
      const v=marks[id];
      const row=element('div',undefined,'reading '+id);
      const bar=element('div',undefined,'meter');
      const fill=element('i');
      fill.style.width=(v==null?0:100*ratio(id,v))+'%';
      bar.append(fill);
      const label=early?'Zetamac best':titles[id];
      row.append(element('span',label),bar,element('strong',v==null?'–':formatValue(id,v)));
      table.append(row);
    }
    if(early)table.append(element('p','December practice is shown for context. The goals start January 1.'));
    for(const e of events)if(!e.start)detail.append(eventRow(e));
    if(events.some(e=>e.start))detail.append(element('p','The activity log includes the January 1 starting values.'));
    if(position===model.length-1)stop();
  }
  function stop(){
    clearInterval(timer);
    timer=null;
    play.classList.remove('playing');
    play.querySelector('span').textContent='Replay';
  }
  function playFromStart(){
    if(timer){stop();return}
    if(position===model.length-1)select(0);
    play.classList.add('playing');
    play.querySelector('span').textContent='Pause';
    timer=setInterval(()=>select(position+1),Math.max(280,Math.min(1150,25000/model.length)));
  }
  function renderEntries(){
    const entries=model.map((r,i)=>({...r,i,events:r.events.filter(e=>!filter.value||e.id===filter.value)}))
      .filter(r=>r.events.length).reverse();
    log.replaceChildren();
    for(const {day,i,events} of entries.slice(0,limit)){
      const row=element('button',undefined,'entry');
      const head=element('span',longDate.format(Date.parse(day)),'entry-date');
      row.append(head);
      const list=element('span',undefined,'entry-list');
      for(const e of events)list.append(eventRow(e));
      row.append(list);
      row.onclick=()=>{
        stop();
        select(i);
        scrub.focus({preventScroll:true});
        $('.switcher').scrollIntoView({block:'start',behavior:$('#motion').classList.contains('paused')?'instant':'smooth'});
      };
      log.append(row);
    }
    more.hidden=entries.length<=limit;
  }
  function refreshModel() {
    const old=position===model.length-1?null:model[position]?.day;
    model=buildModel();
    scrub.max=model.at(-1).offset;
    scrub.disabled=play.disabled=model.length<=1;
    plot();
    const ends=$('#range-labels');
    ends.replaceChildren(...[model[0],model.at(-1)].map(r=>element('span',shortDate.format(Date.parse(r.day))+', '+r.day.slice(0,4))));
    select(old?Math.max(0,model.findIndex(r=>r.day===old)):model.length-1);
    renderEntries();
  }
  filter.onchange=()=>{limit=10;renderEntries()};
  more.onclick=()=>{limit+=15;renderEntries()};
  // Preserve the real calendar gaps while snapping to a logged date.
  scrub.oninput=()=>{
    stop();
    const offset=+scrub.value;
    let next=model.findIndex(r=>r.offset>=offset);
    if(next<0)next=model.length-1;
    if(next>0 && offset-model[next-1].offset<model[next].offset-offset)next--;
    select(next);
  };
  scrub.onkeydown=e=>{
    const keys={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:10,PageDown:-10};
    if(!Object.hasOwn(keys,e.key))return;
    e.preventDefault();
    stop();
    select(position+keys[e.key]);
  };
  $('#earlier').onclick=()=>{stop();select(position-1)};
  $('#later').onclick=()=>{stop();select(position+1)};
  play.onclick=playFromStart;
  document.addEventListener('results',()=>{if(!$('#archive').hidden)refreshModel()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {stop,refresh:refreshModel};
})();
