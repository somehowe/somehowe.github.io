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

function summarize(log, through) {
  if (log?.version !== 1 || !Array.isArray(log.entries) || !validDay(through)) throw Error('Invalid log');
  const solved = new Map(), games = new Set(), highs = new Map();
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
        !operations.every(op => e.operations.includes(op)) || games.has(id)) continue;
    // Daily history can span the new year. The headline and mean use only 2027 games.
    highs.set(e.day, Math.max(highs.get(e.day) || 0, e.score));
    if (e.day < '2027-01-01') continue;
    games.add(id);
    best = Math.max(best, e.score);
    sum += e.score;
  }
  return {
    best, games: games.size, sum, solved: solved.size, days: new Set(solved.values()).size,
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
  best: 59, games: 3, sum: 158, solved: 1, days: 1,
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
  goal.querySelector('b').textContent = String(value);
  if (noun) goal.querySelector('.noun').textContent = noun + (value === 1 ? '' : 's');
  goal.querySelector('strong').textContent = target + (id === 'bench' ? ' lb' : '');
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
    // Speed relative to the first qualifying whole-second finish, 17:59.
    $('#run .track').style.setProperty('--fill', 100*Math.min(1,1079/runTime) + '%');
  }
  if (count(data?.contestsEntered)) metric('contests', data.contestsEntered, 25, 'round');
  if (count(data?.booksRead)) metric('books', data.booksRead, 12, 'book');
  if (count(data?.projectsShipped)) metric('projects', data.projectsShipped, 1, 'project');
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

function runDetails() {
  $('#detail-title').textContent = duration(runTime);
  details.append(element('p', 'My goal is to run three miles in under 18 minutes. The bar shows my average speed relative to a 17:59 finish.'));
  line('Current pace', duration(Math.round(runTime/3)) + ' per mile');
  line('Target pace', 'Under 6:00 per mile');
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
}

let openGoal;
function drawDetails() {
  if (!openGoal) return;
  details.replaceChildren();
  $('#detail-type').textContent = $('#' + openGoal + ' h2').textContent;
  ({bench:benchDetails, run:runDetails, zetamac:scoreDetails, probability:probabilityDetails})[openGoal]();
}
for (const button of document.querySelectorAll('.goal button')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    openGoal = button.closest('article').id;
    drawDetails();
    dialog.showModal();
  });
}
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() });
dialog.addEventListener('close', () => { openGoal = null });

async function readJSON(url) {
  const response = await fetch(url, {cache:'no-cache', credentials:'omit', referrerPolicy:'no-referrer',
    redirect:'error', signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw Error('Unavailable');
  return response.json();
}
let lastRefresh = -Infinity;
function refresh() {
  const through = updateDay();
  if (document.hidden || Date.now() - lastRefresh < 300000) return;
  lastRefresh = Date.now();
  readJSON('progress.json').then(data => {
    showTotals(data);
    if (openGoal === 'bench' || openGoal === 'run') drawDetails();
  }).catch(() => { /* Keep the inline totals if the file is unavailable. */ });
  readJSON(practiceURL).then(log => {
    const data = summarize(log, through);
    // Avoid replacing known progress with an empty or incomplete download.
    if (!data.games || data.best < 59 || !data.solved) return;
    practice = data;
    metric('zetamac', data.best, 80);
    metric('probability', data.solved, 200, 'problem');
    $('#snapshot').hidden = true;
    if (openGoal === 'zetamac' || openGoal === 'probability') drawDetails();
  }).catch(() => { /* Leave the dated snapshot or the most recent data visible. */ });
}
refresh();
document.addEventListener('visibilitychange', refresh);
window.setInterval(refresh, 300000);
