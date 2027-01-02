// No API identifiers, precise times, route data, raw readings or scores from
// a private practice log. Accept only the completed-day public projections.
export const DAY=86400000, FIRST=Date.UTC(2027,0,1), EQUATOR=40075, MILE=1.609344;
export const key=i=>new Date(FIRST+i*DAY).toISOString().slice(0,10);
export const dayIndex=d=>Math.round((Date.parse(d)-FIRST)/DAY);
export function elapsed(now=Date.now()){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto'}).format(now);
  return Math.max(0,Math.min(365,dayIndex(today)));
}
const num=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const count=(n,max)=>Number.isInteger(n)&&num(n,0,max);
const shape=(d,keys)=>d && typeof d==='object' && !Array.isArray(d)&&Object.keys(d).every(k=>keys.includes(k));
const core=['year','through','nights','trackedNights','workoutDays'];
const extra=['version','bands','sleepHours','training','averages','weeks'];
export function validSummary(d,now=Date.now(),full=false){
  if(!shape(d,full?[...core,...extra]:core)||d.year!==2027||typeof d.through!=='string'||!/^2027-\d\d-\d\d$/.test(d.through))return false;
  const days=dayIndex(d.through)+1;
  return Number.isInteger(days)&&days>=1&&days<=elapsed(now)&&key(days-1)===d.through&&
    count(d.nights,d.trackedNights)&&count(d.trackedNights,days)&&count(d.workoutDays,days)&&
    !!(d.trackedNights||d.workoutDays);
}
function validMetrics(d,weekly){
  if(!shape(d,['pulse','recovery','steps','cycles','strain',...(weekly?['index']:[])]))return false;
  if(weekly&&!count(d.index,52))return false;
  if('pulse' in d&&!num(d.pulse,1,240)||'recovery' in d&&!num(d.recovery,0,100)||'strain' in d&&!num(d.strain,0,21))return false;
  return (!('cycles' in d) && !('steps' in d)) || count(d.cycles,8760)&&d.cycles>=3&&count(d.steps,500000*d.cycles);
}
export function validDashboard(d,now=Date.now()){
  if(!validSummary(d,now,true)||d.version!==1 || !Array.isArray(d.bands) || d.bands.length!==dayIndex(d.through)+1||
      !d.bands.every(n=>n===null||count(n,5)&&n>0)||d.bands.filter(Boolean).length!==d.trackedNights||
      d.bands.filter(n=>n>=4).length!==d.nights||!validMetrics(d.averages,false))return false;
  if(!Array.isArray(d.weeks)||d.weeks.length>53||d.weeks.some((w,i)=>!validMetrics(w,true)||
    i>0&&w.index<=d.weeks[i-1].index || w.index>Math.floor((d.bands.length+3)/7)))return false;
  if(d.sleepHours!==null&&(d.trackedNights<3||!num(d.sleepHours,0,48*d.trackedNights)))return false;
  const a=d.training;
  return a===null || shape(a,['sessions','hours','runs','measured','km'])&&count(a.sessions,500*d.bands.length)&&
    a.sessions>=d.workoutDays&&num(a.hours,0,72*d.bands.length)&&count(a.runs,a.sessions)&&
    count(a.measured,a.runs)&&(a.measured?num(a.km,0,a.measured*1000):a.km===null);
}
export function streak(bands){
  let best=0,n=0;
  for(const band of bands){n=band>=4?n+1:0;best=Math.max(best,n)}
  return best;
}

const sum=a=>a.reduce((x,y)=>x+y,0);
function ranks(values){
  const sorted=values.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v);
  const result=[];
  for(let i=0;i<sorted.length;){
    let end=i+1;
    while(end<sorted.length&&sorted[end].v===sorted[i].v)end++;
    const r=(i+1+end)/2;
    for(let j=i;j<end;j++)result[sorted[j].i]=r;
    i=end;
  }
  return result;
}
export function correlation(points){
  if(points.length<10)return null;
  const m=(points.length+1)/2;
  const x=ranks(points.map(p=>p.band)),y=ranks(points.map(p=>p.score));
  let xy=0,xx=0,yy=0;
  for(let i=0;i<x.length;i++){
    xy+=(x[i]-m)*(y[i]-m);
    xx+=(x[i]-m)**2;
    yy+=(y[i]-m)**2;
  }
  return xx&&yy?Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))):null;
}
export function paired(bands,games,mode='mean',range='year'){
  const first=Math.max(0,bands.length-(range==='year'?365:Number(range)));
  const unique=new Map();
  for(const g of games){
    const i=dayIndex(g.day), band=bands[i],score=g[mode];
    if(i<first || !band || key(i)!==g.day || !num(score,0,99999)||!Number.isInteger(g.games)||g.games<1)continue;
    unique.set(i,{i,band,score,games:g.games});
  }
  const points=[...unique.values()].sort((a,b)=>a.i-b.i);
  const group=match=>{
    const scores=points.filter(match).map(p=>p.score);
    return {n:scores.length,mean:scores.length?sum(scores)/scores.length:null};
  };
  return {points,below:group(p=>p.band<4),above:group(p=>p.band>=4),rho:correlation(points)};
}

// Use a single clock budget. Unmeasured time stays unclassified. Very small
// totals are withheld before the first three measured nights.
export function breakdown(data,days,full){
  const elapsed=24*days;
  const sleep=data?.sleepHours??0;
  const training=data?.training?.hours??0;
  const compatible=sleep+training<=elapsed && days>=0;
  const items=[
    {key:'sleep',name:'Sleep',value:compatible?data?.sleepHours??null:null},
    {key:'training',name:'Training',value:compatible?data?.training?.hours??null:null},
    {key:'other',name:'Other time',value:compatible?Math.max(0,elapsed-sleep-training):elapsed}
  ];
  if(full)items.push({key:'future',name:'Still to come',value:8760-elapsed});
  return {total:full?8760:elapsed,items};
}
export function lap(km,unit) {
  const scale=unit==='mi'?MILE:1;
  const distance=km==null?null:km/scale;
  const marks=[5,10,21.0975,42.195,100,250,500,1000,2000,5000,10000,20000,EQUATOR];
  return {distance,around:EQUATOR/scale,fraction:km==null?0:km/EQUATOR,
    equivalent:km==null?null:km/(3*MILE),
    next:km==null?null:(marks.find(m=>m>km)??(Math.floor(km/EQUATOR)+1)*EQUATOR)/scale};
}
