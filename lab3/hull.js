// Andrew's monotone chain. Coordinates increase to the right and upwards.
// Record each stack mutation so stepping back, seeking and playing agree.
function sweep(points) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const turn = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const steps = [{ phase: 'Sorted', chain: [], fixed: [] }];
  function pass(list, phase, fixed) {
    const chain = [];
    for (const p of list) {
      while (chain.length > 1 && turn(chain.at(-2), chain.at(-1), p) <= 0) {
        const removed = chain.pop();
        steps.push({ phase, fixed, chain: chain.slice(), removed, candidate: p });
      }
      chain.push(p);
      steps.push({ phase, fixed, chain: chain.slice(), candidate: p });
    }
    return chain;
  }
  const lower = pass(sorted, 'Lower', []);
  const upper = pass(sorted.reverse(), 'Upper', lower);
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  steps.push({ phase: 'Complete', chain: hull, fixed: [] });
  return steps;
}

const initial = [
  [68, 499],
  [143, 238],
  [336, 84],
  [663, 145],
  [867, 310],
  [940, 587],
  [760, 839],
  [415, 933],
  [205, 811],
  [185, 557],
  [293, 344],
  [363, 684],
  [473, 444],
  [559, 264],
  [543, 748],
  [625, 564],
  [721, 399],
  [767, 654],
  [320, 525],
  [483, 614],
];

const icons = {
  play: '<path d="M6 3.5L16 10 6 16.5Z" fill="currentColor"/>',
  pause: '<path d="M7 4v12m6-12v12" stroke-width="3"/>',
  next: '<path d="M4 4l7 6-7 6m11-12v12"/>',
  prev: '<path d="M16 4l-7 6 7 6M5 4v12"/>',
  reset: '<path d="M3 8a7 7 0 1 1 .9 6M3 3v5h5"/>',
};
const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 20 20">' + icons[name] + '</svg>';
const label = (i) => (i < 26 ? String.fromCharCode(65 + i) : 'P' + (i + 1));

export function setupHull(root) {
  const find = (q) => root.querySelector(q);
  root.innerHTML = `
    <section class="hl-card" aria-label="Interactive convex hull">
      <div class="hl-head">
        <strong>Monotone chain</strong>
        <span class="hl-count"></span>
      </div>
      <div class="hl-plot" tabindex="0" role="group" aria-label="Convex hull plot. Select an empty spot to add a point, or use arrow keys to position the cursor and press Enter to add it.">
        <svg class="hl-ink" aria-hidden="true"></svg>
        <div class="hl-cursor" hidden></div>
      </div>
      <div class="hl-meta">
        <span class="hl-phase"></span>
        <span class="hl-hint">Click to add points</span>
      </div>
      <div class="hl-controls">
        <button type="button" class="hl-play"></button>
        <button type="button" class="hl-prev" title="Previous step" aria-label="Previous step">${icon('prev')}</button>
        <button type="button" class="hl-next" title="Next step" aria-label="Next step">${icon('next')}</button>
        <input class="hl-range" type="range" aria-label="Algorithm step" min="0" step="1">
        <span class="hl-index" aria-hidden="true"></span>
        <button type="button" class="hl-reset" title="Reset points and view" aria-label="Reset points and view">${icon('reset')}<span>Reset</span></button>
      </div>
      <span class="hl-sr" role="status" aria-atomic="true"></span>
    </section>`;
  const plot = find('.hl-plot'),
    ink = find('.hl-ink'),
    cursor = find('.hl-cursor');
  const play = find('.hl-play'),
    prev = find('.hl-prev'),
    next = find('.hl-next');
  const range = find('.hl-range'),
    status = find('.hl-sr'),
    hint = find('.hl-hint');
  const abort = new AbortController();
  let points,
    steps,
    index,
    timer = 0;
  let pointer = { x: 500, y: 500 };
  let width = 0,
    height = 0,
    margin = 0;
  const X = (p) => margin + ((width - 2 * margin) * p.x) / 1000;
  const Y = (p) => margin + ((height - 2 * margin) * (1000 - p.y)) / 1000;
  const end = () => steps.length - 1;
  function announce() {
    if (index === end()) {
      const vertices = steps[index].chain.map((p) => p.name);
      status.textContent = points.length + ' points. Hull through ' + vertices.join(', ') + '.';
    } else status.textContent = 'Step ' + index + ' of ' + end() + '. ' + find('.hl-phase').textContent;
  }
  function draw() {
    const w = plot.clientWidth,
      h = plot.clientHeight;
    if (w <= 0 || h <= 0) return;
    width = w;
    height = h;
    margin = w < 390 ? 17 : 21;
    const { phase, chain, fixed, removed, candidate } = steps[index];
    const done = index === end();
    const sequence = (arr) => arr.map((p) => X(p).toFixed(2) + ',' + Y(p).toFixed(2)).join(' ');
    const edge = (arr, cls) =>
      arr.length > 1 ? '<polyline points="' + sequence(arr) + '" class="' + cls + '"/>' : '';
    const dot = (p, size, cls) =>
      '<circle cx="' + X(p) + '" cy="' + Y(p) + '" r="' + size + '" class="' + cls + '"/>';
    let result = '';
    if (done) {
      const vertices = sequence(chain);
      result += '<polygon class="hl-tint" points="' + vertices + '"/>';
      result += '<polygon class="hl-closed" points="' + vertices + '"/>';
    } else {
      if (candidate) result += '<path class="hl-guide" d="M' + X(candidate) + ' 0V' + h + '"/>';
      result += edge(fixed, 'hl-fixed') + edge(chain, 'hl-edge');
      if (removed) {
        result += edge([chain.at(-1), removed, candidate], 'hl-ghost');
        result += edge([chain.at(-1), candidate], 'hl-trial');
      }
    }
    const active = new Set([...fixed, ...chain]);
    if (candidate) result += dot(candidate, 10, 'hl-halo');
    for (const p of points) {
      const selected = active.has(p) || p === candidate;
      result += dot(p, selected ? 5.1 : 3.6, selected ? 'hl-node' : 'hl-interior');
      if (selected) result += dot(p, 1.6, 'hl-core');
      if (p === removed) {
        const x = X(p),
          y = Y(p);
        result += '<path class="hl-cross" d="M' + (x - 5) + ' ' + (y - 5) + 'l10 10m-10 0l10 -10"/>';
      }
    }
    // Offset labels away from the figure. Skip a label if the new point
    // would make an edge annotation overlap another mark.
    const labels = [];
    for (const p of points) {
      if (!active.has(p) && p !== removed && p !== candidate) continue;
      const angle = Math.atan2(Y(p) - h / 2, X(p) - w / 2);
      for (const turn of [0, 0.82, -0.82, 1.55, -1.55, Math.PI]) {
        const x = X(p) + Math.cos(angle + turn) * 15,
          y = Y(p) + Math.sin(angle + turn) * 15;
        const dx = p.name.length > 1 ? 14 : 7;
        if (x < dx || x > w - dx || y < 7 || y > h - 7) continue;
        if (points.some((q) => q !== p && Math.abs(X(q) - x) < dx + 5 && Math.abs(Y(q) - y) < 12)) continue;
        if (labels.some((q) => Math.abs(q.x - x) < dx + q.dx && Math.abs(q.y - y) < 13)) continue;
        labels.push({ x, y, dx });
        result += '<text x="' + x + '" y="' + (y + 3.8) + '">' + p.name + '</text>';
        break;
      }
    }
    ink.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    ink.innerHTML = result;
    cursor.style.left = X(pointer) + 'px';
    cursor.style.top = Y(pointer) + 'px';
    find('.hl-count').textContent =
      points.length + ' pts  ·  ' + (done ? chain.length + ' vertices' : active.size + ' active');
    find('.hl-phase').textContent = done
      ? 'Hull complete'
      : !index
        ? 'Sorted by x'
        : phase + ' · ' + (removed ? 'pop ' + removed.name : 'push ' + candidate.name);
    range.max = end();
    range.value = index;
    range.setAttribute('aria-valuetext', 'Step ' + index + ' of ' + end());
    range.style.setProperty('--pos', (100 * index) / end() + '%');
    find('.hl-index').textContent = index + ' / ' + end();
    prev.disabled = !index;
  }
  function playback(running) {
    clearInterval(timer);
    timer = 0;
    if (running) {
      if (index === end()) {
        index = 0;
        draw();
      }
      timer = setInterval(
        () => {
          ++index;
          draw();
          if (index === end()) {
            playback(false);
            announce();
          }
        },
        Math.max(135, Math.min(350, 18000 / end())),
      );
    }
    play.innerHTML = icon(running ? 'pause' : 'play') + '<span>' + (running ? 'Pause' : 'Play') + '</span>';
  }
  function seek(i) {
    playback(false);
    index = Math.max(0, Math.min(i, end()));
    draw();
    announce();
  }
  function recompute() {
    steps = sweep(points);
    seek(end());
    showHint();
  }
  function reset() {
    points = initial.map(([x, y], i) => ({ x, y, name: label(i) }));
    pointer = { x: 500, y: 500 };
    cursor.hidden = true;
    recompute();
  }
  function add(p) {
    if (points.length >= 60) {
      status.textContent = 'Point limit reached. Reset to start again.';
      return;
    }
    if (points.some((q) => Math.hypot(X(q) - X(p), Y(q) - Y(p)) < 8)) {
      status.textContent = 'Choose an empty spot farther from a point.';
      return;
    }
    points.push({ ...p, name: label(points.length) });
    recompute();
  }
  const clamp = (v) => Math.max(0, Math.min(1000, Math.round(v)));
  function showHint(p) {
    const content = p
      ? (p.name || '') + ' (' + p.x + ', ' + p.y + ')'
      : points.length === 60
        ? '60-point limit'
        : 'Click to add points';
    if (hint.textContent !== content) hint.textContent = content;
  }
  plot.onpointermove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = plot.getBoundingClientRect();
    const x = ((e.clientX - r.left) * width) / r.width,
      y = ((e.clientY - r.top) * height) / r.height;
    showHint(points.find((p) => Math.hypot(X(p) - x, Y(p) - y) < 9));
  };
  plot.onpointerleave = () => showHint();
  plot.onclick = (e) => {
    const box = plot.getBoundingClientRect(),
      d = margin;
    pointer = {
      x: clamp(((((e.clientX - box.left) * width) / box.width - d) * 1000) / (width - 2 * d)),
      y: clamp(((((box.bottom - e.clientY) * height) / box.height - d) * 1000) / (height - 2 * d)),
    };
    cursor.hidden = true;
    add(pointer);
  };
  plot.onfocus = () => {
    cursor.hidden = !plot.matches(':focus-visible');
  };
  plot.onblur = () => {
    cursor.hidden = true;
    showHint();
  };
  plot.onkeydown = (e) => {
    const k = e.shiftKey ? 10 : 50;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      add(pointer);
      return;
    }
    const moves = { ArrowUp: [0, k], ArrowDown: [0, -k], ArrowLeft: [-k, 0], ArrowRight: [k, 0] };
    if (!Object.hasOwn(moves, e.key)) return;
    e.preventDefault();
    const [x, y] = moves[e.key];
    pointer = { x: clamp(pointer.x + x), y: clamp(pointer.y + y) };
    cursor.hidden = false;
    cursor.style.left = X(pointer) + 'px';
    cursor.style.top = Y(pointer) + 'px';
    showHint(pointer);
    status.textContent = 'Cursor ' + pointer.x + ', ' + pointer.y;
  };
  play.onclick = () => playback(!timer);
  next.onclick = () => seek(index === end() ? 1 : index + 1);
  prev.onclick = () => seek(index - 1);
  range.oninput = () => seek(+range.value);
  find('.hl-reset').onclick = reset;
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) playback(false);
    },
    { signal: abort.signal },
  );
  const resize = new ResizeObserver(draw);
  reset();
  resize.observe(plot);
  return {
    reset,
    destroy() {
      clearInterval(timer);
      resize.disconnect();
      abort.abort();
      root.replaceChildren();
    },
  };
}
