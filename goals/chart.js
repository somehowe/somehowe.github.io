'use strict';

// A change takes effect on its logged date. In particular, a lone baseline
// has a marker only, with no line implying past or future results.
function yearChart(points, {format = String, lower = false, color = '#9ad2ff', target, through}) {
  const date = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', timeZone:'UTC'});
  const start = Date.UTC(2027,0,1), finish = Date.UTC(2027,11,31);
  const lastDay = Date.parse(points.at(-1).day);
  const end = Math.min(finish, Math.max(Date.UTC(2027,0,31), lastDay, Date.parse(through) || lastDay));
  const sign = lower ? -1 : 1;
  const levels = points.map(p => p.value * sign);
  const top = Math.max(target*sign, ...levels), bottom = Math.min(target*sign, ...levels);
  const range = top - bottom || 1;
  const x = time => 360 * (time-start)/(end-start);
  const y = value => 12 + 78*(top - value*sign)/range;
  const coords = points.map(p => [x(Date.parse(p.day)), y(p.value)]);
  const last = points.length - 1;
  function html(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const fig = html('figure', 'year-chart');
  fig.style.setProperty('--ink',color);
  const heading = html('figcaption', 'year-key');
  const reading = html('span','year-reading');
  const day = html('time','year-day'), score = html('strong','year-score');
  reading.append(day,score);
  heading.append(html('span','year-label','Progress'),reading);
  const plot = html('div','year-plot');
  const graph = document.createElementNS('http://www.w3.org/2000/svg','svg');
  graph.setAttribute('aria-hidden','true');
  graph.setAttribute('viewBox','0 0 360 106');
  graph.setAttribute('preserveAspectRatio','none');
  function path(d, attrs) {
    const piece = document.createElementNS(graph.namespaceURI,'path');
    piece.setAttribute('d',d);
    piece.setAttribute('vector-effect','non-scaling-stroke');
    for (const [k,v] of Object.entries(attrs)) piece.setAttribute(k,v);
    graph.append(piece);
    return piece;
  }
  const goalY = y(target);
  path('M0 102 H360 M180 5 V102 M360 5 V102 M0 5 V102', {stroke:'#ffffff20','stroke-width':1});
  path('M0 '+goalY+' H360', {stroke:color, 'stroke-width':1, 'stroke-dasharray':'4 5', 'stroke-opacity':.68});
  if (last) {
    const [firstX,firstY] = coords[0];
    let line = 'M'+firstX+' '+firstY;
    for (let i=1; i<=last; i++) line += ' H'+coords[i][0]+' V'+coords[i][1];
    path(line+' V102 H'+firstX+' Z', {fill:color,'fill-opacity':.09,stroke:'none'});
    path(line, {stroke:color,'stroke-width':2});
    // Thin out permanent dots when logs are dense. Every change remains selectable.
    let prev = -20;
    let marks = '';
    for (const [px,py] of coords) {
      if (px-prev < 12) continue;
      marks += 'M'+px+' '+py+'h.01 ';
      prev = px;
    }
    path(marks, {stroke:color,'stroke-width':4,'stroke-linecap':'round'});
  }
  const guide = path('',{stroke:color,'stroke-width':1,'stroke-opacity':.6});
  const dot = html('i','year-dot');
  const goal = html('span','year-goal');
  goal.append(html('span','','Goal'),html('strong','',format(target)));
  goal.style.top = goalY+'px';
  const ticks = html('div','year-ticks');
  for (const d of [start,(start+end)/2,end]) ticks.append(html('span','',date.format(d)));
  plot.append(graph,goal,dot,ticks);
  fig.append(heading,plot);

  let active = -1;
  function select(index) {
    if (active === index) return;
    active = index;
    const p = points[index], [px,py] = coords[index];
    day.dateTime = p.day;
    day.textContent = date.format(Date.parse(p.day));
    score.textContent = format(p.value);
    dot.style.left = px/3.6+'%';
    dot.style.top = py+'px';
    guide.setAttribute('d','M'+px+' '+py+' V102');
    if (last) {
      plot.setAttribute('aria-valuenow',index);
      plot.setAttribute('aria-valuetext',day.textContent+', '+score.textContent);
    }
  }
  if (last) {
    plot.tabIndex = 0;
    plot.setAttribute('role','slider');
    plot.setAttribute('aria-label','Logged progress by date');
    plot.setAttribute('aria-valuemin',0);
    plot.setAttribute('aria-valuemax',last);
    plot.addEventListener('keydown', event => {
      const keys = {ArrowLeft:active-1, ArrowDown:active-1, ArrowRight:active+1, ArrowUp:active+1, Home:0, End:last};
      if (!Object.hasOwn(keys,event.key)) return;
      event.preventDefault();
      select(Math.min(last,Math.max(0,keys[event.key])));
    });
    function scrub(event) {
      const bounds = graph.getBoundingClientRect();
      const pos = 360*(event.clientX-bounds.left)/bounds.width;
      let lo = 0, hi = last;
      while (lo < hi) {
        const m = (lo+hi) >> 1;
        if (pos < (coords[m][0]+coords[m+1][0])/2) hi = m;
        else lo = m+1;
      }
      select(lo);
    }
    plot.addEventListener('pointerdown', e => {
      if (e.isPrimary) { plot.setPointerCapture(e.pointerId); scrub(e); }
    });
    plot.addEventListener('pointermove', e => { if (e.isPrimary) scrub(e) });
    plot.addEventListener('pointerleave', e => { if (e.pointerType==='mouse') select(last) });
    plot.addEventListener('blur', () => select(last));
  }
  select(last);
  return fig;
}
