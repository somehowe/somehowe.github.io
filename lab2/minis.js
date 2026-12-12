// All three drawings use a 480 × 300 coordinate system.
const tau = Math.PI * 2;

function halo(ctx, x, y, r, color = '#437aff44') {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, '#305cff00');
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function disk(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}

// Example tanh weights that classify all four XOR cases.
const hidden = [
  [1, 1, -0.5],
  [1, 1, -1.5],
  [-1, -1, 1.5],
  [-1, -1, 0.5],
  [1, -1, -0.5],
  [-1, 1, -0.5],
  [-1, 1, 0.5],
  [1, -1, 0.5],
];
const outputs = [1, -1, 1, -1, 1, 1, -1, -1];
const states = [
  [1, 0],
  [1, 1],
  [0, 1],
  [0, 0],
].map(([x, y]) => {
  const h = hidden.map(([a, b, c]) => Math.tanh(4 * (a * x + b * y + c)));
  const score = h.reduce((sum, value, i) => sum + value * outputs[i], 0);
  return { input: [x, y], h, result: Number(score > 0) };
});

function signal(ctx, x, y, endY, progress, active) {
  const dx = 176;
  ctx.strokeStyle = active ? '#90bcff93' : '#617ef753';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + dx / 3, y, x + (dx * 2) / 3, endY, x + dx, endY);
  ctx.stroke();
  if (progress <= 0 || progress >= 1) return;
  ctx.globalAlpha = active ? 1 : 0.45;
  for (let k = 10; k >= 0; k--) {
    const t = progress - k * 0.012;
    if (t < 0) continue;
    const px = x + dx * t,
      py = y + (endY - y) * t * t * (3 - 2 * t);
    if (!k) halo(ctx, px, py, 12, '#68b3ffab');
    disk(ctx, px, py, 2.1 - k * 0.16, k ? '#7bc2ff8c' : '#f1fcff');
  }
  ctx.globalAlpha = 1;
}

function neuron(ctx, x, y, active, digit) {
  const r = digit === undefined ? 8 : 20;
  halo(ctx, x, y, 3 * r, active ? '#679bffd0' : '#476af03d');
  disk(ctx, x, y, r, active ? '#c4e5ff' : '#617ad6');
  disk(ctx, x, y, r - 1.4, active ? '#182f65' : '#0b1021');
  if (digit === undefined) {
    disk(ctx, x, y, 4, active ? '#effbff' : '#344981');
  } else {
    ctx.font = '20px Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#fff' : '#9aadcd';
    ctx.fillText(digit, x, y + 1);
  }
}

function graph(ctx, demo) {
  const phase = (demo.seconds / 2.7 + (demo.manual ? 0.02 : 0.34)) % 1;
  if (!demo.manual && !demo.engaged()) {
    demo.index = Math.floor(demo.seconds / 2.7 + 0.34) % states.length;
  }
  const now = states[demo.index];
  if (demo.shown !== now) {
    demo.shown = now;
    demo.report('XOR = ' + now.result);
    now.input.forEach((bit, j) => {
      const button = demo.buttons[j];
      if (!button) return;
      button.lastChild.textContent = ' ' + bit;
      button.setAttribute('aria-pressed', String(Boolean(bit)));
    });
  }
  halo(ctx, 240, 150, 178, '#1c376035');
  for (let i = 0; i < 8; i++) {
    const y = 31 + i * 34,
      delay = Math.abs(i - 3.5) * 0.032;
    for (let j = 0; j < 2; j++) {
      signal(ctx, 64, 95 + j * 110, y, (phase - delay) / 0.33, now.input[j]);
    }
    signal(ctx, 240, y, 150, (phase - delay - 0.34) / 0.33, now.h[i] > 0);
  }
  for (let i = 0; i < 8; i++) {
    const arrival = 0.33 + Math.abs(i - 3.5) * 0.032;
    const y = 31 + i * 34;
    if (Math.abs(phase - arrival) < 0.055) {
      ctx.globalAlpha = 1 - Math.abs(phase - arrival) / 0.055;
      halo(ctx, 240, y, 29, '#a4e1ffda');
      ctx.globalAlpha = 1;
    }
    neuron(ctx, 240, y, now.h[i] > 0);
  }
  now.input.forEach((bit, j) => {
    neuron(ctx, 64, 95 + j * 110, bit, bit);
    ctx.fillStyle = '#adcfff';
    ctx.fillText(j ? 'B' : 'A', 24, 96 + j * 110);
  });
  // Keep the value legible even if the wave stops mid-flight.
  neuron(ctx, 416, 150, now.result, now.result);
}

// One example group of five tensors. Both modes apply sign to the same
// values. Only the grouping into calls changes. Timing is illustrative.
const gradients = Array.from({ length: 5 }, (_, layer) =>
  Array.from({ length: 81 }, (_, k) => {
    const i = k % 9,
      j = Math.floor(k / 9);
    return Math.sin(i * 89.7 + j * 73.4 + layer * 28.1) * Math.cos(i * 31.5 + j * 7.4);
  }),
);

function batch(ctx, demo) {
  const t = demo.seconds * 0.94;
  const spread = 69 + 10 * Math.sin(t);
  // After each pass, fade the signs back to the original gradients.
  const phase = (demo.seconds / 5.1 + 0.44) % 1;
  const cycle = Math.min(1, phase / 0.88);
  const fade = Math.max(0, (phase - 0.88) / 0.12);
  const visibility = 1 - fade * fade * (3 - 2 * fade);
  const current = Math.min(4, Math.floor(5 * cycle));
  halo(ctx, 240, 150, 215, '#253da245');
  for (let layer = 4; layer >= 0; layer--) {
    const active = demo.batched || current === layer;
    const progress = demo.batched ? cycle : 5 * cycle - layer;
    const x = 240 + (layer - 2) * spread;
    ctx.save();
    ctx.translate(x, 150 + 5 * Math.cos(t + layer * 0.6));
    ctx.transform(0.78, -0.39, 0, 1, 0, 0);
    ctx.fillStyle = '#070d20e8';
    ctx.strokeStyle = active ? '#a7d5ff' : '#7f9eff91';
    ctx.lineWidth = active ? 2 : 1;
    ctx.fillRect(-81, -81, 162, 162);
    ctx.strokeRect(-81, -81, 162, 162);
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        const val = gradients[layer][9 * j + i];
        const sign = Math.sign(val);
        const wave = progress * 1.36 - 0.18 - (i + j) / 16;
        const blend = visibility * Math.max(0, Math.min(1, wave * 6 + 0.5));
        const flare = Math.max(0, 1 - 6 * Math.abs(wave));
        const level = (1 - blend) * Math.abs(val) + blend * Math.abs(sign);
        ctx.globalAlpha = Math.min(1, 0.13 + 0.77 * level + 0.4 * flare) * (active ? 1 : 0.35);
        ctx.fillStyle = flare > 0.45 ? '#d5f5ff' : sign > 0 ? '#90cfff' : '#6a75ff';
        const x0 = i * 17 - 75.5,
          y0 = j * 17 - 75.5;
        ctx.fillRect(x0, y0, 15, 15);
        if (blend > 0.5 && sign) {
          ctx.globalAlpha *= 2 * blend - 1;
          ctx.fillStyle = '#06112e';
          ctx.fillRect(x0 + 3, y0 + 6.5, 9, 2);
          if (sign > 0) ctx.fillRect(x0 + 6.5, y0 + 3, 2, 9);
        }
      }
    }
    ctx.restore();
  }
  // One continuous bracket or five separate ones, also legible when paused.
  for (let i = 0; i < (demo.batched ? 1 : 5); i++) {
    const centre = demo.batched ? 240 : 240 + (i - 2) * spread;
    const half = demo.batched ? 2.4 * spread : 0.4 * spread;
    ctx.strokeStyle = demo.batched || i === current ? '#afdcff' : '#55678c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centre - half, 275);
    ctx.lineTo(centre - half, 282);
    ctx.lineTo(centre + half, 282);
    ctx.lineTo(centre + half, 275);
    ctx.stroke();
  }
}

// Original 64 × 32 pixel scene. The small offscreen buffer doubles as
// a phosphor glow layer, with the sharp pixels drawn over the top.
const ship = [
  '   33             ',
  '    4333          ',
  '    244333        ',
  '  33 24444555     ',
  '  4433332244443   ',
  '  2555555555555543',
  '  44333333333333  ',
  '  33 2444433      ',
  '    24433         ',
  '   333            ',
];

function makeChip() {
  const screen = document.createElement('canvas');
  screen.width = 64;
  screen.height = 32;
  const buffer = screen.getContext('2d');
  const pixels = buffer.createImageData(64, 32);
  const palette = [
    [9, 15, 31],
    [25, 41, 77],
    [49, 80, 152],
    [92, 131, 238],
    [147, 208, 255],
    [234, 251, 255],
  ];
  function dot(x, y, color) {
    if (x < 0 || y < 0 || x >= 64 || y >= 32) return;
    const k = 4 * (x + y * 64);
    pixels.data.set(palette[color], k);
    pixels.data[k + 3] = 255;
  }

  return function chip(ctx, demo) {
    const seconds = demo.seconds;
    const frame = Math.floor(seconds * 12);
    const sx = 14 + Math.round(3 * Math.sin(seconds * 0.79));
    if (!demo.manual && !demo.engaged()) demo.y = 11 + Math.round(3 * Math.cos(seconds * 1.25));
    const sy = demo.y;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 64; x++) {
        const dx = x - 49,
          dy = y - 9;
        const r = Math.hypot(dx, dy);
        const ring = Math.hypot(dx, (dy + 0.35 * dx) * 4.2);
        let color = 0;
        if (r <= 6) color = Math.hypot(dx - 2, dy - 1) < 6 ? 2 : 4;
        if (ring >= 9 && ring < 12 && (r > 6 || dy + 0.35 * dx > 0)) color = 3;
        dot(x, y, color);
      }
    }
    for (let i = 0; i < 43; i++) {
      const x = (i * 37 - (Math.floor(frame / (1 + (i % 4))) % 64) + 64) % 64;
      const y = (i * i * 7 + i * 5 + 3) % 29;
      if (Math.hypot(x - 49, y - 9) > 8) dot(x, y, (i % 3) + 1);
    }
    for (let x = 0; x < 64; x++) {
      for (let l = 0; l < 2; l++) {
        const u = x + Math.floor(frame * (l + 1) * 0.5);
        const top = Math.floor(26 + 4 * l + 2.5 * Math.cos(u * 0.25) + Math.sin(u * 0.49));
        for (let y = top; y < 32; y++) dot(x, y, y === top ? 3 - l : 2 - l);
      }
    }
    for (let k = 0; k < 11; k++) {
      const length = 7 + (frame % 4);
      if (k < length) dot(sx + 1 - k, sy + 5, k < 4 ? 5 : 3);
      if (k < length - 4) {
        dot(sx + 1 - k, sy + 4, 3);
        dot(sx + 1 - k, sy + 6, 2);
      }
    }
    ship.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (+row[x]) dot(sx + x, sy + y, +row[x]);
    });
    buffer.putImageData(pixels, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(screen, 16, 38, 448, 224);
    ctx.fillStyle = '#01051670';
    for (let x = 16; x < 464; x += 7) ctx.fillRect(x, 38, 0.9, 224);
    for (let y = 38; y < 262; y += 7) ctx.fillRect(16, y, 448, 0.9);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.23;
    ctx.drawImage(screen, 16, 38, 448, 224);
  };
}

function attachControls(canvas, redraw) {
  const demo = {
    seconds: 0,
    index: 0,
    batched: true,
    y: 14,
    manual: false,
    buttons: [],
    engaged: () => false,
    report: () => {},
  };
  const controls = canvas.closest('.demo')?.querySelector('.demo-controls');
  if (!controls) return demo;
  const kind = canvas.dataset.demo;
  const labels = {
    graph: 'Toggle inputs A and B to calculate exclusive OR',
    batch: 'Compare separate and grouped sign operations on five gradient tensors',
    chip: 'Move the ship with the buttons or the up and down arrow keys',
  };
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', labels[kind]);
  const status = document.createElement('span');
  status.className = 'demo-status';
  status.setAttribute('role', 'status');
  // Announce actions, never the automatic cycling through the XOR table.
  status.setAttribute('aria-live', kind === 'graph' ? 'off' : 'polite');
  controls.replaceChildren(status);
  demo.report = (text) => {
    status.textContent = text;
  };

  // Hold the current inputs while someone is deciding what to change.
  let pointing = false;
  controls.addEventListener('pointerenter', () => {
    pointing = true;
  });
  controls.addEventListener('pointerleave', () => {
    pointing = false;
  });
  demo.engaged = () => pointing || controls.contains(document.activeElement);

  function button(text, action) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = text;
    el.addEventListener('click', () => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      demo.manual = true;
      status.setAttribute('aria-live', 'polite');
      action();
      redraw(canvas);
    });
    controls.append(el);
    demo.buttons.push(el);
    return el;
  }

  if (kind === 'graph') {
    ['A', 'B'].forEach((letter, j) => {
      const el = button(letter, () => {
        const bits = states[demo.index].input.slice();
        bits[j] ^= 1;
        demo.index = states.findIndex(({ input }) => input[0] === bits[0] && input[1] === bits[1]);
        demo.seconds = 0;
      });
      // The label stays fixed. aria-pressed conveys the input bit.
      const bit = document.createElement('span');
      bit.setAttribute('aria-hidden', 'true');
      el.append(bit);
      el.title = 'Toggle input ' + letter;
    });
  } else if (kind === 'batch') {
    function choose(batched) {
      // Compare both modes at the same midpoint even when animation is off.
      if (demo.batched !== batched) demo.seconds = 0;
      demo.batched = batched;
      demo.buttons.forEach((el, i) => el.setAttribute('aria-pressed', String(i === Number(batched))));
      demo.report(batched ? '5 tensors · 1 call' : '5 tensors · 5 calls');
    }
    button('Single', () => choose(false)).title = 'One sign operation per tensor';
    button('Batch', () => choose(true)).title = 'One grouped sign operation';
    choose(true);
  } else {
    const limit = 32 - ship.length;
    function move(step) {
      demo.y = Math.max(0, Math.min(limit, demo.y + step));
      up.setAttribute('aria-disabled', String(demo.y === 0));
      down.setAttribute('aria-disabled', String(demo.y === limit));
      demo.report('Height ' + (limit - demo.y) + ' / ' + limit);
    }
    const up = button('↑ Up', () => move(-1));
    const down = button('↓ Down', () => move(1));
    up.setAttribute('aria-keyshortcuts', 'ArrowUp');
    down.setAttribute('aria-keyshortcuts', 'ArrowDown');
    controls.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      (e.key === 'ArrowUp' ? up : down).click();
    });
    demo.report('64 × 32 px');
  }
  return demo;
}

export function setupMinis() {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = media.matches;
  const demos = { graph, batch, chip: makeChip() };
  const visible = new Set();
  const instances = new Map();
  let paused = false,
    raf = 0,
    last = 0;
  function draw(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(canvas.width / 480, canvas.height / 300);
    ctx.clearRect(0, 0, 480, 300);
    demos[canvas.dataset.demo](ctx, instances.get(canvas));
    ctx.restore();
  }
  function schedule() {
    if (!raf && !paused && !reduced && !document.hidden && visible.size) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (paused || reduced || document.hidden || !visible.size) return;
    if (now - last >= 1000 / 32) {
      const step = Math.min(0.08, (now - last) * 0.001);
      last = now;
      for (const canvas of visible) {
        instances.get(canvas).seconds += step;
        draw(canvas);
      }
    }
    schedule();
  }
  const resize = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const scale = Math.min(devicePixelRatio || 1, 2);
      target.width = Math.round(contentRect.width * scale);
      target.height = Math.round(contentRect.height * scale);
      draw(target);
    }
  });
  const viewport = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio > 0) visible.add(target);
        else visible.delete(target);
      }
      schedule();
    },
    { threshold: [0, 0.001] },
  );
  for (const canvas of document.querySelectorAll('canvas.mini')) {
    if (!demos[canvas.dataset.demo] || !canvas.getContext('2d')) continue;
    instances.set(canvas, attachControls(canvas, draw));
    draw(canvas);
    resize.observe(canvas);
    viewport.observe(canvas);
  }
  media.addEventListener('change', (event) => {
    reduced = event.matches;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  return (value) => {
    paused = value;
    schedule();
  };
}
