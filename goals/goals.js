'use strict';

// The public page reads just the published totals and the public practice log.
// All the displayed numbers have a Jan 1 fallback, including the chart below.
const practiceURL = 'https://raw.githubusercontent.com/somehowe/q-prac/main/practice/index.json';
const standard = '(2–100) + (2–100) · (2–12) × (2–100)';
const operations = ['Addition', 'Subtraction', 'Multiplication', 'Division'];
const $ = selector => document.querySelector(selector);
const count = x => Number.isSafeInteger(x) && x >= 0 && x < 1e7;
const validDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;

// The public directory listing is the index. No request per individual result.
// The publication timestamp breaks ties for corrections to a single day.
const updatesURL='https://api.github.com/repos/somehowe/somehowe.github.io/contents/goals/updates?ref=main';
const startDay = '2027-01-01';
const firstValues = {bench:245, run:1500, handstand:2, contests:0, books:0, projects:0, revenue:0};
function historyByDay(files, through, baseline=firstValues) {
  if(!Array.isArray(files) || files.length>=1000) throw Error('Incomplete result list');
  const index=Object.fromEntries(Object.entries(baseline).map(([key,value])=>
    [key, new Map([[startDay,{day:startDay,value,stamp:0}]])]));
  for(const file of files) {
    if(file?.type!=='file' || typeof file.name!=='string') continue;
    const match=/^(2027-\d\d-\d\d)--(bench|run|handstand|contests|books|users|revenue)-(\d{1,7}(?:\.\d{1,2})?)--(\d{13})\.json$/.exec(file.name);
    if(!match)continue;
    const [,day,metric,number,stamp]=match, value=Number(number);
    // Keep the original project link, but never count old project launches as users.
    const key=metric==='users'?'projects':metric;
    if(key!=='revenue' && number.includes('.'))continue;
    if(!validDay(day) || day>through || ((key==='run'||key==='bench') && !value)) continue;
    if((index[key].get(day)?.stamp ?? -1) < Number(stamp))index[key].set(day,{day,value,stamp:Number(stamp)});
  }
  const series={};
  for(const [key,values] of Object.entries(index)){
    const rows=[...values.values()].sort((a,b)=>a.day.localeCompare(b.day));
    // Fitness cards track personal records. The other cards are running totals.
    const points=[];
    for(const {day,value} of rows) {
      const prev=points.at(-1)?.value;
      if(prev!==undefined && ((key==='bench'||key==='handstand')?value<=prev:key==='run'?value>=prev:value===prev)) continue;
      points.push({day,value});
    }
    series[key]=points;
  }
  return series;
}
function practiceSeries(highs,solved) {
  const zetamac=[],probability=[];
  for(const [day,value] of [...highs].sort()) {
    if(day>=startDay && (!zetamac.length || value>zetamac.at(-1).value))zetamac.push({day,value});
  }
  let total=0;
  for(const day of [...solved.values()].sort()) {
    total++;
    if(probability.at(-1)?.day===day)probability.at(-1).value=total;
    else probability.push({day,value:total});
  }
  return {zetamac,probability};
}
let records=historyByDay([],startDay);
const targets={bench:315,run:1079,handstand:10,zetamac:80,probability:200,contests:25,books:6,projects:1000,revenue:1000};
const ids=Object.keys(targets);
function formatValue(id,n) {
  if(id==='run')return duration(n);
  if(id==='bench')return n+' lb';
  if(id==='revenue'){
    const cents=Math.round(Math.abs(n)*100);
    return (n<0?'−':'')+'$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:cents%100?2:0});
  }
  return n.toLocaleString('en-US');
}
function formatChange(id,n) {
  return (n>0?'+':'')+(id==='revenue'?formatValue(id,n):n.toLocaleString('en-US'));
}
function ratio(id,n) { return Math.min(1,id==='run'?targets[id]/n:n/targets[id]) }
function published() {
  const all={...records,...practice.series};
  for(const id of ids) {
    const points=all[id], current=points.at(-1).value;
    const attained=ratio(id,current)>=1;
    const card=$('#'+id);
    card.classList.toggle('reached',attained);
    let delta=card.querySelector('.delta');
    if(!delta) {delta=element('span',undefined,'delta');card.querySelector('.stat>span').append(delta)}
    // A change from zero would just repeat the total. For those cards
    // show the latest increment once there is a second update.
    const fromZero=points[0].value===0;
    const diff=fromZero?(points.length>2?current-points.at(-2).value:0):current-points[0].value;
    delta.textContent=attained?'Reached':diff===0?'':id==='run'?('−'+duration(-diff)):formatChange(id,diff);
    delta.hidden=!delta.textContent;
    if(!delta.hidden)delta.title=attained?'Goal reached':fromZero?'Change since the previous result':'Change from the first 2027 result';
    if(typeof renderCardHistory==='function')renderCardHistory(card,id);
  }
}
function updateRecords(files,through,data) {
  const baseline={...firstValues};
  if(count(data?.bench?.oneRepMaxLb) && data.bench.oneRepMaxLb)baseline.bench=data.bench.oneRepMaxLb;
  if(count(data?.threeMileSeconds) && data.threeMileSeconds)baseline.run=data.threeMileSeconds;
  for(const [field,key] of [['handstandReps','handstand'],['contestsEntered','contests'],['booksRead','books'],['projectUsers','projects']]){
    if(count(data?.[field]))baseline[key]=data[field];
  }
  if(Number.isFinite(data?.revenue) && data.revenue>=0 && data.revenue<1e7)
    baseline.revenue=Math.round(data.revenue*100)/100;
  records=historyByDay(files,through,baseline);
  const latest=key=>records[key].at(-1).value;
  showTotals({
    bench:{oneRepMaxLb:latest('bench'),targetLb:315},threeMileSeconds:latest('run'),
    handstandReps:latest('handstand'),contestsEntered:latest('contests'),booksRead:latest('books'),projectUsers:latest('projects'),revenue:latest('revenue')
  });
  published();
  if(openGoal && Object.hasOwn(records,openGoal))drawDetails();
}
let loadedIndex=false;
async function refreshRecords(through) {
  const [seed,index]=await Promise.allSettled([readJSON('progress.json'), readJSON(updatesURL)]);
  const status=$('#history-fallback');
  if(index.status==='fulfilled' && Array.isArray(index.value) && index.value.length<1000){
    updateRecords(index.value,through,seed.value);
    loadedIndex=true;
    status.hidden=true;
    if(typeof firstWall!=='undefined')firstWall.update(index.value,through);
  }else{
    if(typeof firstWall!=='undefined')firstWall.unavailable();
    status.hidden=false;
    status.textContent=loadedIndex?'Showing the last available results':'Showing Jan 1 results for manual goals';
  }
}

function summarize(log, through) {
  if (log?.version !== 1 || !Array.isArray(log.entries) || !validDay(through)) throw Error('Invalid log');
  const solved = new Map(), games = new Set(), highs = new Map(), daily = {}, seen = new Set();
  let best = 0, sum = 0;
  for (const e of log.entries) {
    // Use the day recorded by the extension, which can differ from the UTC day.
    if (!validDay(e?.day) || e.day > through || e.day > '2027-12-31' || e.completed === false ||
        typeof e.id !== 'string' || !e.id.trim()) continue;
    const id = e.id.trim();
    if (e.kind === 'quant' && e.solved !== false && e.topic === 'Probability' && e.day >= '2027-01-01') {
      if (!solved.has(id) || e.day < solved.get(id)) solved.set(id, e.day);
    }
    if (e.kind !== 'zetamac' || e.duration !== 120 || e.settings !== standard || !count(e.score) ||
        !Array.isArray(e.operations) || e.operations.length !== 4 ||
        !operations.every(op => e.operations.includes(op)) || seen.has(id) || e.status==='interrupted') continue;
    seen.add(id);
    const line=daily[e.day]??=[0,0,0];
    line[0]++; line[1]+=e.score; line[2]=Math.max(line[2],e.score);
    // Daily history can span the new year. The headline and mean use only 2027 games.
    highs.set(e.day, Math.max(highs.get(e.day) || 0, e.score));
    if (e.day < '2027-01-01') continue;
    games.add(id);
    best = Math.max(best, e.score);
    sum += e.score;
  }
  return {
    daily, best, games: games.size, sum, solved: solved.size, days: new Set(solved.values()).size,
    series: practiceSeries(highs,solved),
    highs: [...highs].sort(([a], [b]) => a.localeCompare(b)).slice(-14)
  };
}

function plates(weight) {
  let rest = (weight - 45) / 2;
  if (rest < 0 || rest > 400) return [];
  const list = [];
  for (const plate of [45, 35, 25, 10, 5, 2.5, 1.25]) {
    while (rest >= plate) {
      list.push(plate);
      rest -= plate;
    }
  }
  return rest === 0 ? list : [];
}

const duration = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
let runTime = 1500;
let lift = { oneRepMaxLb: 245, targetLb: 315 };
let practice = {
  daily:{"2026-12-24":[3,99,38],"2026-12-25":[30,968,47],"2026-12-26":[29,1137,51],"2026-12-27":[14,553,47],"2026-12-28":[14,602,53],"2026-12-29":[23,1040,55],"2026-12-30":[11,495,56],"2026-12-31":[8,401,54],"2027-01-01":[3,158,59]},
  best: 59, games: 3, sum: 158, solved: 1, days: 1,
  series:{zetamac:[{day:startDay,value:59}],probability:[{day:startDay,value:1}]},
  highs: [['2026-12-24',38], ['2026-12-25',47], ['2026-12-26',51], ['2026-12-27',47],
          ['2026-12-28',53], ['2026-12-29',55], ['2026-12-30',56], ['2026-12-31',54], ['2027-01-01',59]]
};

const dialog = $('dialog');
const details = $('#details');
const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone: 'America/Toronto'});
const shortDate = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', timeZone:'UTC'});
function updateDay() {
  const today = dayFormat.format(new Date());
  const day = Math.max(0, Math.min(365, 1 + (Date.parse(today) - Date.UTC(2027, 0, 1)) / 86400000));
  $('#day').textContent = 'Day ' + String(day).padStart(3, '0') + ' / 365';
  $('.calendar').style.setProperty('--year', (day / 365 * 100) + '%');
  $('.calendar').hidden = false;
  return today;
}

function metric(id, value, target, noun) {
  const goal = $('#' + id);
  goal.querySelector('b').textContent = id==='bench'?String(value):formatValue(id,value);
  if (noun) goal.querySelector('.noun').textContent = noun + (value === 1 ? '' : 's');
  goal.querySelector('strong').textContent = formatValue(id,target);
  const track = goal.querySelector('.track');
  track.style.setProperty('--fill', (100 * Math.min(1, value / target)) + '%');
  if (value && !track.firstElementChild) track.append(document.createElement('i'));
  if (!value) track.replaceChildren();
}
function showTotals(data) {
  if (count(data?.bench?.oneRepMaxLb) && data.bench.oneRepMaxLb > 0 &&
      count(data.bench.targetLb) && data.bench.targetLb > 0) {
    lift = data.bench;
    metric('bench', lift.oneRepMaxLb, lift.targetLb);
  }
  if (count(data?.threeMileSeconds) && data.threeMileSeconds > 0) {
    runTime = data.threeMileSeconds;
    $('#run b').textContent = duration(runTime);
    $('#run .pace').textContent = duration(Math.round(runTime/3));
    $('#run .art').dataset.pace = duration(Math.round(runTime/3))+' / mi';
    // Speed relative to the first qualifying whole-second finish, 17:59.
    $('#run .track').style.setProperty('--fill', 100*Math.min(1,1079/runTime) + '%');
  }
  if (count(data?.handstandReps)) {
    metric('handstand',data.handstandReps,targets.handstand,'rep');
    $('#handstand .art').dataset.reps=data.handstandReps+(data.handstandReps===1?' rep':' reps');
  }
  if (count(data?.contestsEntered)) metric('contests', data.contestsEntered, 25, 'round');
  if (count(data?.booksRead)) metric('books', data.booksRead, targets.books, 'book');
  if (count(data?.projectUsers)) metric('projects', data.projectUsers, targets.projects, 'user');
  if (Number.isFinite(data?.revenue)) metric('revenue', data.revenue, targets.revenue);
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function line(key, value) {
  const row = element('div', key, 'line');
  row.append(element('strong', value));
  details.append(row);
}
function svgEl(tag, attrs) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}
function drawLoad(weight, color) {
  const list = plates(weight);
  const fig = element('figure');
  const svg = svgEl('svg', {viewBox:'0 0 170 95', 'aria-hidden':true, stroke:'none'});
  svg.append(svgEl('rect', {x:4, y:44, width:162, height:7, rx:3, fill:'#a3a6ad'}));
  for (const dir of [-1, 1]) {
    const w = Math.min(11, 50 / list.length);
    list.forEach((plate, i) => {
      const height = 18 + 64 * Math.sqrt(plate / 45);
      const x = 85 + dir * (30 + (i + .5) * w) - w / 2;
      svg.append(svgEl('rect', {x, y:(95-height)/2, width:w-1.5, height, rx:2.3,
        fill:color, 'fill-opacity': .98 - .065*i}));
    });
  }
  const caption = element('figcaption', weight + ' lb');
  caption.append(element('small', list.join(' + ')));
  fig.append(svg, caption);
  return fig;
}
function benchDetails() {
  const {oneRepMaxLb: current, targetLb: target} = lift;
  $('#detail-title').textContent = current + ' lb';
  if (plates(current).length && plates(target).length) {
    const graph = element('div', undefined, 'load');
    graph.append(drawLoad(current, '#dddee3'), drawLoad(target, '#ffcc8c'));
    details.append(graph, element('p', 'Plate weights per side on a 45 lb bar.'));
  }
  line('One-rep max', current + ' lb');
  line('2027 goal', target + ' lb');
  line('Remaining', current >= target ? 'Goal reached' : (target - current) + ' lb');
}

function handstandDetails() {
  const best=records.handstand.at(-1).value;
  const target=targets.handstand;
  $('#detail-title').textContent=best+' of '+target;
  const reps=element('figure',undefined,'rep-count');
  reps.setAttribute('aria-hidden','true');
  for(let n=1;n<=target;n++)reps.append(element('span',n,n<=best?'earned':''));
  details.append(reps);
  line('Best set',best+(best===1?' rep':' reps'));
  const left=target-best;
  line('To reach '+target,left<=0?'Goal reached':left+(left===1?' more rep':' more reps'));
}

function runDetails() {
  $('#detail-title').textContent = duration(runTime);
  details.append(element('p', 'I’m aiming for three miles in under 18 minutes. The progress bar compares my speed with a 17:59 finish.'));
  line('Current pace', duration(Math.round(runTime/3)) + ' per mile');
  line('Target pace', 'Under 6:00 per mile');
  const table=element('table',undefined,'splits');
  const cap=table.createCaption();
  cap.textContent='Even splits for three miles';
  let row=table.insertRow();
  for (const label of ['Mile','Current','Goal']) row.append(element('th',label));
  for(let mile=1; mile<=3; mile++) {
    row=table.insertRow();
    for(const value of [mile,duration(Math.round(runTime*mile/3)),duration(Math.round(targets.run*mile/3))])row.append(element('td',value));
  }
  details.append(table);
  const earth=element('a','Running around Earth ↗','action orbit-link');
  earth.href='#whoop-running';
  details.append(earth);
  line('Time to cut', runTime < 1080 ? 'Goal reached' : duration(runTime - 1079));
}

function scoreGraph(highs) {
  const fig = element('figure');
  const svg = svgEl('svg', {viewBox:'0 0 350 118', role:'img',
    'aria-label':'Best scores by practice day. ' + highs.map(([d,s])=>d + ', ' + s).join('. ')});
  const min = Math.min(...highs.map(([,s])=>s));
  const range = Math.max(1, Math.max(...highs.map(([,s])=>s)) - min);
  const positions = highs.map(([,score],i) => [12 + 326*i/(highs.length-1), 106 - 80*(score-min)/range]);
  const path = 'M' + positions.map(point => point.join(' ')).join(' L');
  svg.append(svgEl('path', {d:path + ' V117 H12 Z', fill:'#ffbd6b12', stroke:'none'}),
             svgEl('path', {d:path, stroke:'#ffbf79', 'stroke-width':2}));
  positions.forEach(([x,y],i) => {
    const [day, score] = highs[i];
    const point = svgEl('circle', {cx:x, cy:y, r:3, fill:'#ffe2ad', stroke:'none'});
    const title = svgEl('title', {});
    title.textContent = day + ' · ' + score;
    point.append(title);
    svg.append(point);
    if (highs.length <= 10 || i === 0 || i === highs.length - 1) {
      const label = svgEl('text', {x,y:y-11, 'text-anchor':'middle', fill:'#f5e8d7',
        stroke:'none', 'font-family':'Mono, monospace', 'font-size':12});
      label.textContent = score;
      svg.append(label);
    }
  });
  const caption = element('figcaption','Best per practice day');
  caption.append(element('span', shortDate.format(Date.parse(highs[0][0])) + ' – ' +
                                 shortDate.format(Date.parse(highs.at(-1)[0]))));
  fig.append(svg, caption);
  return fig;
}
function scoreDetails() {
  const {games, best, sum, highs} = practice;
  $('#detail-title').textContent = best + ' of 80';
  details.append(element('p','My best score in two minutes on standard settings, with all four operations.'));
  if (highs.length > 1) details.append(scoreGraph(highs));
  const race=element('button','Race my Jan 1 round','action primary');
  race.onclick=()=>{dialog.close(); window.startSprint()};
  details.append(race);
  line('Games in 2027', games);
  line('2027 average', (sum / games).toFixed(1));
  line('To reach 80', best >= 80 ? 'Goal reached' : (80 - best) + ' more correct');
}
function probabilityDetails() {
  const {solved, days} = practice;
  $('#detail-title').textContent = solved + ' of 200';
  details.append(element('p','Each dot is one probability problem on QuantQuestions. Repeat solves count once.'));
  const dots = element('figure', undefined, 'solved');
  dots.setAttribute('aria-hidden','true');
  for (let i = 0; i < 200; i++) dots.append(element('i', undefined, i < solved ? 'hit' : ''));
  details.append(dots);
  line('Days with a solve', days);
  line('Remaining', solved >= 200 ? 'Goal reached' : 200 - solved);
  if(solved<200){
    const through=dayFormat.format(new Date());
    const daysLeft=1+(Date.UTC(2027,11,31)-Date.parse(through))/86400000;
    if(daysLeft>0)line('Weekly pace needed',((200-solved)*7/daysLeft).toFixed(1)+' problems');
  }
}

function addHistory(id) {
  const points = (practice.series[id] || records[id]);
  const target = targets[id];
  const format = value=>formatValue(id,value);
  if (!points?.length || typeof yearChart !== 'function') return;
  if(points.length===1) {
    const current=points[0].value;
    const start=element('div',undefined,'first-result');
    const label=element('div',undefined,'line');
    label.append(element('span',shortDate.format(Date.parse(points[0].day))+' start'),element('strong','Goal '+format(target)));
    const bar=element('div',undefined,'track');
    const i=element('i');
    i.style.width=(100*ratio(id,current))+'%';
    if(current>0)bar.append(i);
    start.append(label,bar);
    details.prepend(start);
    return;
  }
  const chart=yearChart(points, {
    format, target, through:dayFormat.format(new Date()), lower:id==='run',
    color:['bench','handstand','probability','books','revenue'].includes(id)?'#ffc17b':'#9ad2ff'
  });
  const current=points.at(-1).value, first=points[0].value, change=current-first;
  const summary=element('div',undefined,'history-summary');
  summary.append(element('span',shortDate.format(Date.parse(points[0].day))+' start · '+format(first)));
  const delta=id==='run'?duration(-change)+' faster':(change>0?'+':'')+format(change);
  summary.append(element('strong',delta));
  chart.append(summary);
  details.prepend(chart);
}
function countDetails(){
  const target=targets[openGoal], current=records[openGoal].at(-1).value;
  const format=value=>formatValue(openGoal,value);
  $('#detail-title').textContent=format(current)+' of '+format(target);
  const copy={
    contests:'Enter 25 programming contests in 2027.',
    books:'Finish six books outside of class this year.',
    projects:'Get 1,000 people to use the same project this year. Each person counts once, even if they come back every day.',
    revenue:'Earn $1,000 from things I built. I count customer payments received in 2027, less refunds, before expenses.'
  };
  details.append(element('p',copy[openGoal]));
  if(openGoal==='projects' || openGoal==='revenue'){
    const milestones=element('ol',undefined,'milestones');
    milestones.setAttribute('aria-label','Milestones');
    for (const value of [1,10,100,target]){
      const hit=value<=current;
      const step=element('li',format(value),hit?'earned':'');
      step.setAttribute('aria-label',format(value)+(hit?' reached':' remaining'));
      milestones.append(step);
    }
    details.append(milestones);
  }
  line('Remaining',current>=target?'Goal reached':format(target-current));
  // Suggestions never alter the published count or imply a title was finished.
  if(openGoal==='books'){
    const shelf=$('#reading-list');
    if(shelf)details.append(shelf.content.cloneNode(true));
  }
}

let openGoal;
function drawDetails() {
  if (!openGoal) return;
  details.replaceChildren();
  $('#detail-type').textContent = $('#' + openGoal + ' h2').textContent;
  ({bench:benchDetails, run:runDetails, handstand:handstandDetails, zetamac:scoreDetails, probability:probabilityDetails,
    contests:countDetails, books:countDetails, projects:countDetails, revenue:countDetails})[openGoal]();
  addHistory(openGoal);
  if(typeof addGoalLog==='function')addGoalLog(openGoal);
  dialog.dataset.goal=openGoal;
  $('#copy').textContent=openGoal==='books'?'Copy list link':'Copy goal link';
  const done=$('#books-done');
  if(done){
    done.hidden=openGoal!=='books';
    done.onclick=()=>dialog.close();
  }
}
for (const button of document.querySelectorAll('.goal button')) {
  button.hidden = false;
  button.addEventListener('click', () => showGoal(button.closest('article').id));
}
function showGoal(id) {
  if(!ids.includes(id))return;
  if(location.hash.startsWith('#goal-'))history.replaceState(null,'',location.pathname+'#goal-'+id);
  openGoal=id;
  drawDetails();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  document.dispatchEvent(new CustomEvent('sculpture',{detail:id}));
}
for(const step of [-1,1]){
  const direction=step===1?'#next-goal':'#back-goal';
  $(direction).onclick=()=>showGoal(ids[(ids.indexOf(openGoal)+step+ids.length)%ids.length]);
}
$('#copy').onclick=async()=>{
  const url=new URL(location.pathname+'#goal-'+openGoal,location.origin).href;
  try{await navigator.clipboard.writeText(url);$('#copy').textContent='Link copied'}
  catch{$('#copy').textContent=url}
};
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() });
dialog.addEventListener('close', () => {
  openGoal = null;
  if(location.hash.startsWith('#goal-'))history.replaceState(null,'',location.pathname);
});

async function readJSON(url) {
  const response = await fetch(url, {cache:'no-cache', credentials:'omit', referrerPolicy:'no-referrer',
    redirect:'error', signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw Error('Unavailable');
  return response.json();
}
// The WHOOP comparison consumes the same completed two-minute games as the card.
window.dailyZetamac=()=>Object.entries(practice.daily).filter(([key])=>key>=startDay)
  .map(([day,[games,sum,best]])=>({day,games,mean:sum/games,best}));
let lastRefresh = -Infinity;
function refresh() {
  const through = updateDay();
  if (document.hidden || Date.now() - lastRefresh < 300000) return;
  lastRefresh = Date.now();
  const manual=refreshRecords(through);
  const timed=readJSON(practiceURL).then(log => {
    const data = summarize(log, through);
    // Avoid replacing known progress with an empty or incomplete download.
    if (!data.games || data.best < 59 || !data.solved) return;
    practice = data;
    document.dispatchEvent(new Event('practicechange'));
    metric('zetamac', data.best, 80);
    metric('probability', data.solved, 200, 'problem');
    $('#snapshot').hidden = true;
    published();
    if (openGoal === 'zetamac' || openGoal === 'probability') drawDetails();
  }).catch(() => { /* Leave the dated snapshot or the most recent data visible. */ });
  void Promise.allSettled([manual,timed]);
}
published();
refresh();
document.addEventListener('visibilitychange', refresh);
window.setInterval(refresh, 300000);
