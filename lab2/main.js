import { sample, scenes, random } from './shapes.js';
import { gpu, software } from './render.js';
import { tracers } from './tracers.js';

import { setupAudio } from './audio.js';
import { setupPortfolio } from './portfolio.js';
import { createLandmarks } from './landmarks.js';

const $ = (selector) => document.querySelector(selector);
const hero = $('.hero'),
  surface = $('#surface'),
  stars = $('#stars');
let canvas = $('#universe');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
// Read once, then follow change events. Polling matches inside a frame may
// consume Chrome's pending change before it dispatches to the pause control.
let reduced = motion.matches;
const chime = setupAudio(motion);
const art = $('.art'),
  expand = $('#expand');
const projectMap = createLandmarks($('.landmarks'));
let expanded = false,
  origin = null;
const palettes = [
  ['#b9d3ff', '46,104,218'],
  ['#ffc89b', '221,76,29'],
  ['#93f5d9', '22,176,157'],
  ['#ffda8b', '210,139,27'],
];
let sourceMap = 0;
const pauseButton = $('.play');
const dialog = $('#details');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const total = innerWidth < 760 ? 112000 : 259200;
let draw,
  fallback = false;
try {
  draw = gpu(canvas, total);
} catch (error) {
  console.warn(error);
}
function useCanvas() {
  const fresh = canvas.cloneNode();
  canvas.replaceWith(fresh);
  canvas = fresh;
  fallback = true;
  draw = software(canvas);
}
if (!draw) useCanvas();
else
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      useCanvas();
      resize();
    },
    { once: true },
  );

const modelCache = [];
function model(index) {
  return (modelCache[index] ??= sample(index, total));
}
const trace = tracers($('#paths'));
let from = model(0),
  to = from,
  scene = 0,
  sourceColor = scenes[0].tint,
  sourceLight = scenes[0].light;
let stage = 1,
  time = 0,
  ring = 3,
  hit = [0, 0],
  last = 0,
  request = 0,
  visible = true,
  paused = reduced;
let w, h, cx, cy, zoom, dpr;
let rx = 0,
  ry = 0,
  dx = 0,
  dy = 0,
  driftX = 0,
  driftY = 0,
  mouseX = 0,
  mouseY = 0,
  drag = null;
let quality = 1,
  score = 0,
  frames = 0;
let entrance = reduced ? 1 : 0.44;
let miniPause;
function requestFrame() {
  if (!request && !document.hidden && visible) request = requestAnimationFrame(frame);
}
function resize() {
  const width = hero.clientWidth,
    height = hero.clientHeight;
  dpr = Math.min(
    2,
    Math.max(1.2, devicePixelRatio),
    Math.sqrt((fallback ? 1800000 : 4100000) / (width * height)),
  );
  w = canvas.width = stars.width = Math.round(width * dpr);
  h = canvas.height = stars.height = Math.round(height * dpr);
  // Anchor the canvas to the drag surface, including when text wraps or the
  // browser changes its visible height. All drawing uses backing-store pixels.
  const box = surface.getBoundingClientRect(),
    base = hero.getBoundingClientRect();
  cx = (box.left - base.left + box.width * 0.5) * dpr;
  cy = (box.top - base.top + box.height * 0.48) * dpr;
  zoom = Math.max(1, Math.min(box.width * 0.493, box.height * 0.495) * dpr);
  hero.style.setProperty('--cx', cx / dpr + 'px');
  hero.style.setProperty('--cy', cy / dpr + 'px');
  hero.style.setProperty('--size', (zoom * 3.95) / dpr + 'px');
  const overlay = $('#paths');
  overlay.width = w;
  overlay.height = h;
  paintStars();
  requestFrame();
}
function paintStars() {
  const ctx = stars.getContext('2d'),
    rand = random(84329);
  const count = Math.floor((hero.clientWidth * hero.clientHeight) / 1080) + 190;
  for (let i = 0; i < count; ++i) {
    const x = rand() * w,
      y = rand() * h;
    const near = rand() ** 6;
    const alpha = (0.12 + rand() * 0.58) * (near * 0.6 + 0.65);
    const r = (0.26 + rand() * 0.34 + near * 0.52) * dpr;
    ctx.fillStyle = 'rgba(195,215,255,' + alpha + ')';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (near > 0.95) {
      const glint = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      glint.addColorStop(0, '#ecf6ffc9');
      glint.addColorStop(0.19, '#81b1ff22');
      glint.addColorStop(1, '#438eff00');
      ctx.fillStyle = glint;
      ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
      if (near > 0.978) {
        ctx.fillStyle = '#ddeaff77';
        ctx.fillRect(x - r * 3, y - 0.28 * dpr, 6 * r, 0.56 * dpr);
        ctx.fillRect(x - 0.28 * dpr, y - r * 3, 0.56 * dpr, r * 6);
      }
    }
  }
  // Distant orbital traces and sparse point lights, drawn only on resize.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.56);
  const orbit = zoom * 1.29;
  for (let i = 0; i < 2; ++i) {
    const b = zoom * (0.78 + i * 0.085),
      a = orbit + i * 0.08 * zoom;
    const g = ctx.createLinearGradient(-a, -b, a, b);
    g.addColorStop(0, '#bedcff00');
    g.addColorStop(0.2, '#8fb4ff12');
    g.addColorStop(0.51, '#afcaff38');
    g.addColorStop(0.85, '#b3d9ff25');
    g.addColorStop(1, '#a8c0ff00');
    ctx.strokeStyle = g;
    ctx.lineWidth = 0.78 * dpr;
    if (i) ctx.setLineDash([1 * dpr, 5 * dpr]);
    ctx.beginPath();
    ctx.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (const t of i ? [0.62, 2.94, 4.14] : [0.18, 2.46, 5.64]) {
      const x = a * Math.cos(t),
        y = b * Math.sin(t),
        r = dpr * (i ? 1 : 1.55);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 10);
      g.addColorStop(0, '#e7f2ff');
      g.addColorStop(0.11, '#b2d3ffae');
      g.addColorStop(0.19, '#5a99ff4a');
      g.addColorStop(1, '#467eff00');
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 10, y - r * 10, r * 20, r * 20);
    }
  }
  ctx.restore();
}
function frame(now) {
  request = 0;
  const elapsed = last ? (now - last) * 0.001 : 0;
  const dt = Math.min(0.14, elapsed);
  last = now;
  if (!paused) {
    if (elapsed > 0 && elapsed < 0.5 && frames < 40) {
      score += elapsed;
      frames++;
      if (frames === 40 && score / frames > 0.031) quality = score / frames > 0.052 ? 0.52 : 0.72;
    }
    time += dt;
    ring = Math.min(3, ring + 1.55 * dt);
    if (!drag) {
      rx += dx * dt;
      ry += dy * dt;
      dx *= Math.exp(-dt * 3.95);
      dy *= Math.exp(-dt * 3.95);
    }
    driftX = lerp(driftX, mouseX, 1 - Math.exp(-dt * 3.4));
    driftY = lerp(driftY, mouseY, 1 - Math.exp(-dt * 3.4));
  }
  stage = reduced || paused ? 1 : Math.min(1, stage + Math.min(0.35, elapsed) * 0.84);
  const mix = stage * stage * (3 - 2 * stage);
  entrance = paused || reduced ? 1 : Math.min(1, entrance + Math.min(0.26, elapsed) * 0.74);
  const scroll = paused || reduced ? 0 : clamp(-hero.getBoundingClientRect().top / hero.clientHeight, 0, 1);
  const wind = (1 - entrance) ** 3 + 0.35 * scroll * scroll;
  const campus = lerp(sourceMap, Number(scene === 3), mix);
  const a = rx + lerp(0.18 * Math.sin(time * 0.23 + 0.1), 0.83, campus) + driftY;
  const b =
    ry + lerp(0.36 * Math.sin(time * 0.196 - 0.65), -0.18 + 0.16 * Math.sin(time * 0.17), campus) + driftX;
  const c = lerp(-0.28 + 0.19 * Math.sin(time * 0.235 - 0.8) + 1.75 * wind, 0, campus);
  const sa = Math.sin(a),
    ca = Math.cos(a),
    sb = Math.sin(b),
    cb = Math.cos(b),
    sc = Math.sin(c),
    cc = Math.cos(c);
  const X = [cb * cc - sa * sb * sc, -ca * sc, sb * cc + sa * cb * sc];
  const Y = [cb * sc + sa * sb * cc, ca * cc, sb * sc - sa * cb * cc];
  const Z = [-ca * sb, sa, ca * cb];
  const ideal = clamp(
    Math.round((zoom / dpr) ** 2 * 1.56),
    46000,
    fallback ? Math.min(155000, total) : total,
  );
  const n = Math.round(ideal * quality);
  const power = (Math.pow(zoom / dpr / 350, 1.6) * 160000) / ideal / Math.sqrt(quality);
  const view = {
    from,
    to,
    X,
    Y,
    Z,
    zoom,
    cx,
    cy,
    wind,
    amplitude: lerp(0.019, 0.0014, campus),
    hit,
    t: time,
    m: stage,
    ring,
    dpr,
    color: mix3(sourceColor, scenes[scene].tint, mix),
    light: mix3(sourceLight, scenes[scene].light, mix),
    power,
    n,
  };
  draw(view);
  projectMap(view, expanded && scene === 3 && stage === 1);
  if (wind < 0.12) trace(scene, { ...view, m: Math.min(stage, 1 - 3 * wind) });
  else trace(scene, { ...view, m: 0 });
  if (stage === 1) from = to;
  if (!paused && !document.querySelector('dialog[open]')) requestFrame();
  else last = 0;
}

function choose(delta) {
  const mix = stage * stage * (3 - 2 * stage);
  if (stage < 1) {
    const midway = new Float32Array(from.length);
    for (let i = 0; i < from.length; i++) midway[i] = lerp(from[i], to[i], mix);
    from = midway;
  } else from = to;
  sourceColor = mix3(sourceColor, scenes[scene].tint, mix);
  sourceLight = mix3(sourceLight, scenes[scene].light, mix);
  sourceMap = lerp(sourceMap, Number(scene === 3), mix);
  scene = (scene + delta + scenes.length) % scenes.length;
  to = model(scene);
  stage = 0;
  reset();
  $('#scene-name').textContent = scenes[scene].title;
  $('#number').textContent = '0' + (scene + 1) + ' / 0' + scenes.length;
  hero.dataset.scene = scene;
  hero.style.setProperty('--tone', palettes[scene][0]);
  hero.style.setProperty('--sky', palettes[scene][1]);
  $('#enter-map').hidden = $('#from-map').hidden = $('.map-credit').hidden = scene !== 3;
  $('.scene-info').setAttribute(
    'aria-label',
    'About ' + scenes[scene].title + ', scene ' + (scene + 1) + ' of ' + scenes.length,
  );
  if (!reduced && !paused)
    $('#scene-name').animate(
      [
        { opacity: 0.15, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 460 },
    );
  chime([440, 329.63, 493.88, 392][scene]);
}
function reset() {
  rx = ry = dx = dy = mouseX = mouseY = driftX = driftY = 0;
  ring = 3;
  drag = null;
  entrance = 1;
  requestFrame();
}
function pause(value) {
  paused = value;
  pauseButton.classList.toggle('paused', paused);
  pauseButton.title = paused ? 'Play animation' : 'Pause animation';
  pauseButton.setAttribute('aria-label', pauseButton.title);
  if (miniPause) miniPause(paused);
  last = 0;
  requestFrame();
}
function wave(x = 0, y = 0) {
  ring = paused ? (ring < 2.5 ? 3 : 0.62) : 0;
  hit = [x, y];
  requestFrame();
  chime(554.37);
}
surface.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  hero.classList.add('touched');
  entrance = 1;
  surface.setPointerCapture(e.pointerId);
  dx = dy = 0;
  drag = { x: e.clientX, y: e.clientY, last: e.timeStamp, id: e.pointerId, travel: 0 };
});
hero.addEventListener('pointermove', (e) => {
  if (drag && e.pointerId === drag.id) {
    const mx = e.clientX - drag.x,
      my = e.clientY - drag.y,
      k = (1.82 * dpr) / zoom;
    const step = clamp(0.001 * (e.timeStamp - drag.last), 0.01, 0.1);
    drag.travel += Math.abs(mx) + Math.abs(my);
    rx += my * k;
    ry += mx * k;
    dx = clamp((my * k) / step, -4, 4);
    dy = clamp((mx * k) / step, -4, 4);
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.last = e.timeStamp;
    requestFrame();
  } else if (!paused && e.pointerType === 'mouse') {
    mouseX = ((e.clientX * dpr) / w - 0.5) * 0.3;
    mouseY = ((e.clientY * dpr) / h - 0.5) * 0.24;
  }
});
hero.addEventListener('pointerleave', () => {
  mouseX = mouseY = 0;
});
surface.addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (drag.travel < 6) {
    const box = hero.getBoundingClientRect();
    wave(((e.clientX - box.left) * dpr - cx) / zoom, (cy - (e.clientY - box.top) * dpr) / zoom);
  }
  if (e.timeStamp - drag.last > 75 || drag.travel < 6 || paused) dx = dy = 0;
  drag = null;
});
surface.addEventListener('lostpointercapture', () => {
  if (drag) {
    drag = null;
    dx = dy = 0;
  }
});
surface.addEventListener('keydown', (e) => {
  const turns = { ArrowUp: [-0.15, 0], ArrowDown: [0.15, 0], ArrowLeft: [0, -0.15], ArrowRight: [0, 0.15] };
  if (e.key === 'Home') reset();
  else if (e.key === 'Enter' || e.key === ' ') wave();
  else if (Object.hasOwn(turns, e.key)) {
    const [x, y] = turns[e.key];
    rx += x;
    ry += y;
    requestFrame();
  } else return;
  e.preventDefault();
});
surface.addEventListener('click', (e) => {
  if (e.detail === 0) wave();
});
$('#prev').onclick = () => choose(-1);
$('#next').onclick = () => choose(1);
pauseButton.onclick = () => pause(!paused);
motion.addEventListener('change', (event) => {
  reduced = event.matches;
  pause(reduced);
});
$('.scene-info').onclick = () => {
  const item = scenes[scene];
  $('#scene-title').textContent = item.title;
  $('#formula').textContent = item.equation;
  $('#explain').textContent = item.note;
  dialog.showModal();
};
$('#reset').onclick = () => {
  dialog.close();
  reset();
};

function setExpanded(active, trigger = expand) {
  if (active) origin = { trigger, y: window.scrollY };
  expanded = active;
  document.body.classList.toggle('expanded', active);
  for (const el of document.querySelectorAll('main > :not(.hero),.skip')) el.inert = active;
  expand.title = active ? 'Exit expanded view (Esc)' : 'Expand scene';
  expand.setAttribute('aria-label', expand.title);
  expand.setAttribute('aria-pressed', active);
  window.scrollTo({ top: active ? 0 : origin.y, behavior: 'instant' });
  if (!active) $('.landmarks').hidden = true;
  resize();
  (active ? surface : origin.trigger.hidden ? expand : origin.trigger).focus({ preventScroll: true });
}
$('#enter-map').onclick = (e) => setExpanded(true, e.currentTarget);
expand.onclick = () => setExpanded(!document.body.classList.contains('expanded'));
document.addEventListener('keydown', (e) => {
  if (
    e.key === 'Escape' &&
    !document.querySelector('dialog[open]') &&
    document.body.classList.contains('expanded')
  )
    setExpanded(false);
});
setupPortfolio({
  showCampus() {
    if (scene !== 3) choose(3 - scene);
    else reset();
    setExpanded(true, $('#show-map'));
  },
  refresh() {
    last = 0;
    requestFrame();
  },
});
document.documentElement.classList.add('ready');
new IntersectionObserver(
  ([entry]) => {
    // Contact with the viewport edge can count as intersecting at #work
    // even though there are no visible pixels.
    visible = entry.intersectionRatio > 0;
    last = 0;
    if (visible) requestFrame();
  },
  { threshold: [0, 0.001] },
).observe(hero);
document.addEventListener('visibilitychange', () => {
  last = 0;
  requestFrame();
});
window.addEventListener('pageshow', () => {
  last = 0;
  requestFrame();
});
const sizes = new ResizeObserver(resize);
sizes.observe(hero);
sizes.observe(art);
resize();
pause(paused);
import('./minis.js').then(({ setupMinis }) => {
  miniPause = setupMinis();
  if (miniPause) miniPause(paused);
});
