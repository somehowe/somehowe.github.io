import { setupStudy } from './study.js';
import { setupArchitecture } from './architecture.js';
import { setupQuery } from './query.js';
import { setupReplay } from './replay.js';
const $ = (s) => document.querySelector(s);

function sculpture() {
  const art = $('#study'),
    canvas = $('#knot'),
    play = $('#pause'),
    frame = $('.frame');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let draw;
  try {
    draw = setupStudy(canvas);
  } catch {
    draw = null;
  }
  if (!draw) {
    canvas.hidden = true;
    return;
  }
  let model = 1,
    paused = motion.matches,
    stopped = false,
    visible = false,
    request,
    previous = 0;
  let a = 0,
    b = 0,
    dx = 0,
    dy = 0,
    drag = null,
    t = 0,
    side = 0;
  const schedule = () => {
    if (!stopped && visible && !document.hidden && !request) request = requestAnimationFrame(render);
  };
  function render(now) {
    request = null;
    const dt = previous ? Math.min(0.06, (now - previous) / 1000) : 0;
    previous = now;
    if (!paused && !drag) {
      t += dt;
      a += dx * dt;
      b += dy * dt;
      dx *= Math.exp(-dt * 4.7);
      dy *= Math.exp(-dt * 4.7);
    }
    const c = 0.4 * Math.sin(t * 0.19),
      w = 0.17 * Math.sin(t * 0.32);
    if (model === 1) draw(0.2 + w + a, -0.25 + c + b, -0.4 + 0.17 * Math.sin(t * 0.26), 0.718, 1);
    else draw(-0.24 + w + a, 0.14 + c + b, 0.45 + 0.16 * Math.sin(t * 0.22), 0.644, 0);
    if (!paused && !drag) schedule();
  }
  function update() {
    play.setAttribute('aria-label', (play.title = paused ? 'Play rotation' : 'Pause rotation'));
    play.classList.toggle('paused', paused);
    previous = 0;
    schedule();
  }
  function reset() {
    a = b = t = dx = dy = 0;
    previous = 0;
    drag = null;
    schedule();
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    side = Math.min(box.width, box.height);
    if (side < 1) return;
    const scale = Math.min(2.25, Math.max(1.6, devicePixelRatio), 1420 / side);
    canvas.width = Math.round(scale * box.width);
    canvas.height = Math.round(scale * box.height);
    schedule();
  }
  art.classList.add('interactive');
  update();
  resize();
  new ResizeObserver(resize).observe(frame);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio > 0;
      previous = 0;
      schedule();
    },
    { threshold: [0, 0.001] },
  ).observe(frame);
  document.addEventListener('visibilitychange', () => {
    previous = 0;
    schedule();
  });
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      stopped = true;
      art.classList.remove('interactive');
      canvas.hidden = true;
    },
    { once: true },
  );
  play.onclick = () => {
    paused = !paused;
    update();
  };
  motion.addEventListener('change', (e) => {
    paused = e.matches;
    update();
  });
  $('#reset').onclick = reset;
  $('#switch').onclick = () => {
    model = 1 - model;
    reset();
    $('.figure-id').textContent = model ? 'Fig. 01' : 'Fig. 02';
    $('#form-name').textContent = model ? 'Trefoil knot' : 'Twisted loop';
  };
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.timeStamp };
    dx = dy = 0;
    art.classList.add('touched');
  };
  canvas.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dt = Math.max(0.014, (e.timeStamp - drag.last) * 0.001);
    const x = ((e.clientY - drag.y) * 4) / side,
      y = ((e.clientX - drag.x) * 4) / side;
    a += x;
    b += y;
    dx = Math.min(3, Math.max(-3, x / dt));
    dy = Math.min(3, Math.max(-3, y / dt));
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.last = e.timeStamp;
    schedule();
  };
  canvas.onlostpointercapture = (e) => {
    if (!drag) return;
    if (e.timeStamp - drag.last > 80 || paused) dx = dy = 0;
    drag = null;
    previous = 0;
    schedule();
  };
  canvas.onkeydown = (e) => {
    const turns = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (e.key === 'Home') reset();
    else if (e.key === ' ' || e.key === 'Enter') play.click();
    else if (Object.hasOwn(turns, e.key)) {
      const [x, y] = turns[e.key];
      a += 0.18 * x;
      b += 0.18 * y;
      dx = dy = 0;
      schedule();
    } else return;
    e.preventDefault();
  };
}

function tensorDemo() {
  const input = $('#tensors'),
    target = $('#tensor-display');
  function bar(kind, n) {
    const figure = document.createElement('div'),
      title = document.createElement('div');
    title.className = 'dispatch-label';
    const group = kind === 'Grouped';
    title.textContent = kind;
    const cost = document.createElement('b');
    cost.textContent = group ? '1 call' : n + ' calls';
    title.append(cost);
    const rail = document.createElement('div');
    rail.className = 'tensor-rail' + (group ? ' one' : '');
    for (let i = 0; i < n; i++) {
      const cell = document.createElement('div');
      const sign = Math.sign(((i * 11 + 7) % 13) - 6);
      cell.textContent = ['−', '0', '+'][sign + 1];
      cell.dataset.sign = sign;
      rail.append(cell);
    }
    figure.append(title, rail);
    return figure;
  }
  function show() {
    const n = Number(input.value);
    $('#tensor-count').textContent = n;
    target.replaceChildren(bar('Separate', n), bar('Grouped', n));
    $('.tensor-status').textContent = 'Same signs · ' + (n - 1) + ' fewer calls for this group';
  }
  show();
  input.addEventListener('input', show);
}

function campus() {
  const controller = setupArchitecture($('#drawing'));
  const range = $('#explode');
  let task;
  function update() {
    task = 0;
    controller.setExplode(Number(range.value) / 100);
    $('#separation').textContent = range.value + '%';
  }
  update();
  range.oninput = () => {
    if (!task) task = requestAnimationFrame(update);
  };
}

function navigation() {
  const menu = $('.editions');
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
  });
  menu.querySelectorAll('a').forEach(
    (a) =>
      (a.onclick = () => {
        menu.open = false;
      }),
  );
  const modes = document.querySelectorAll('.modes button');
  modes.forEach((button) =>
    button.addEventListener('click', () => {
      const future = button.dataset.mode === 'future';
      $('#future').hidden = !future;
      $('#record').hidden = future;
      $('#metrics-name').innerHTML = future ? 'December 2027 <em>targets</em>' : 'The record <em>so far</em>';
      modes.forEach((el) => el.setAttribute('aria-pressed', el === button));
    }),
  );
  let active;
  $('#copy-email').onclick = async () => {
    const status = $('.email span'),
      email = $('.email a');
    try {
      await navigator.clipboard.writeText(email.textContent);
      status.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      status.textContent = 'Email selected. Use Copy.';
    }
    clearTimeout(active);
    active = setTimeout(() => (status.textContent = ''), 2600);
  };
  const local = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  let timer;
  function clock() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    $('#clock').textContent = local.format(now).replaceAll('.', '');
    $('#clock').dateTime = now.toISOString();
    timer = setTimeout(clock, 60050 - (Date.now() % 60000));
  }
  clock();
  document.addEventListener('visibilitychange', clock);
}
navigation();
import { plot } from './benchmark/chart.js';
import { example } from './benchmark/example.js';
plot($('.plot'), example, true);
setupQuery($('#query-demo'));
setupReplay($('#replay-demo'));
tensorDemo();
campus();
sculpture();
