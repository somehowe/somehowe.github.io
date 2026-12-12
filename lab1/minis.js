// All three drawings use a 480 × 300 coordinate system.
const tau = Math.PI * 2;

function halo(ctx, x, y, r, color = '#437aff44') {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, '#305cff00');
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, 2*r, 2*r);
}

function disk(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}

// Example tanh weights that classify all four XOR cases. The output
// lights up once the signals from the hidden layer arrive.
const hidden = [[1,1,-.5], [1,1,-1.5], [-1,-1,1.5], [-1,-1,.5],
                [1,-1,-.5], [-1,1,-.5], [-1,1,.5], [1,-1,.5]];
const outputs = [1,-1,1,-1,1,1,-1,-1];
const states = [[1,0],[1,1],[0,1],[0,0]].map(([x, y]) => {
  const h = hidden.map(([a,b,c]) => Math.tanh(4*(a*x + b*y + c)));
  const score = h.reduce((sum, value, i) => sum + value*outputs[i], 0);
  return { input: [x,y], h, result: Number(score > 0) };
});

function signal(ctx, x, y, endY, progress, active) {
  const dx = 176;
  ctx.strokeStyle = active ? '#90bcff93' : '#617ef753';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + dx/3, y, x + dx*2/3, endY, x + dx, endY);
  ctx.stroke();
  if (progress <= 0 || progress >= 1) return;
  ctx.globalAlpha = active ? 1 : .45;
  for (let k = 10; k >= 0; k--) {
    const t = progress - k*.012;
    if (t < 0) continue;
    const px = x + dx*t, py = y + (endY-y)*t*t*(3-2*t);
    if (!k) halo(ctx, px, py, 12, '#68b3ffab');
    disk(ctx, px, py, 2.1 - k*.16, k ? '#7bc2ff8c' : '#f1fcff');
  }
  ctx.globalAlpha = 1;
}

function neuron(ctx, x, y, active, digit) {
  const r = digit === undefined ? 8 : 20;
  halo(ctx, x, y, 3*r, active ? '#679bffd0' : '#476af03d');
  disk(ctx, x, y, r, active ? '#c4e5ff' : '#617ad6');
  disk(ctx, x, y, r-1.4, active ? '#182f65' : '#0b1021');
  if (digit === undefined) {
    disk(ctx, x, y, 4, active ? '#effbff' : '#344981');
  } else {
    ctx.font = '20px Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#fff' : '#9aadcd';
    ctx.fillText(digit, x, y+1);
  }
}

function graph(ctx, seconds) {
  const time = seconds / 2.7 + .34;
  const idx = Math.floor(time) % 4, phase = time % 1;
  const now = states[idx];
  halo(ctx, 240, 150, 178, '#1c376035');
  for (let i = 0; i < 8; i++) {
    const y = 31 + i*34, delay = Math.abs(i - 3.5)*.032;
    for (let j = 0; j < 2; j++) {
      signal(ctx, 64, 95+j*110, y, (phase-delay)/.33, now.input[j]);
    }
    signal(ctx, 240, y, 150, (phase-delay-.34)/.33, now.h[i] > 0);
  }
  for (let i = 0; i < 8; i++) {
    const reached = phase >= .33 + Math.abs(i-3.5)*.032;
    neuron(ctx, 240, 31 + i*34, (reached || !seconds) && now.h[i] > 0);
  }
  now.input.forEach((bit, j) => neuron(ctx, 64, 95+j*110, bit, bit));
  const reached = phase > .78 || !seconds;
  neuron(ctx, 416, 150, reached && now.result, reached ? now.result : '·');
}

// Five planes share a sweep that maps continuous intensities to signs.
function batch(ctx, seconds) {
  const t = seconds * .94;
  const spread = 69 + 10*Math.sin(t);
  halo(ctx, 240, 150, 215, '#253da245');
  for (let layer = 4; layer >= 0; layer--) {
    const x = 240 + (layer-2)*spread;
    ctx.save();
    ctx.translate(x, 150 + 5*Math.cos(t+layer*.6));
    ctx.transform(.78, -.39, 0, 1, 0, 0);
    ctx.fillStyle = '#070d20e8';
    ctx.strokeStyle = '#7f9eff91';
    ctx.fillRect(-81,-81,162,162);
    ctx.strokeRect(-81,-81,162,162);
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        const val = Math.sin(i*89.7+j*73.4+layer*28.1) * Math.cos(i*31.5+j*7.4);
        const wave = Math.cos(.93*t - .21*i - .18*j + 1.23);
        const blend = Math.max(0, Math.min(1, wave*6 + .5));
        const flare = Math.max(0, 1-6*Math.abs(wave));
        const level = (1-blend)*Math.abs(val) + blend*(val>0 ? .9 : .14);
        ctx.globalAlpha = Math.min(1, .13 + .77*level + .4*flare);
        ctx.fillStyle = flare > .45 ? '#d5f5ff' : val > 0 ? '#90cfff' : '#6a75ff';
        ctx.fillRect(i*17-75.5, j*17-75.5, 15,15);
      }
    }
    ctx.restore();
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
  '   333            '
];

function makeChip() {
  const screen = document.createElement('canvas');
  screen.width = 64;
  screen.height = 32;
  const buffer = screen.getContext('2d');
  const pixels = buffer.createImageData(64, 32);
  const palette = [[9,15,31],[25,41,77],[49,80,152],[92,131,238],[147,208,255],[234,251,255]];
  function dot(x, y, color) {
    if (x < 0 || y < 0 || x >= 64 || y >= 32) return;
    const k = 4*(x+y*64);
    pixels.data.set(palette[color], k);
    pixels.data[k+3] = 255;
  }

  return function chip(ctx, seconds) {
    const frame = Math.floor(seconds*12);
    const sx = 14 + Math.round(3*Math.sin(seconds*.79));
    const sy = 11 + Math.round(3*Math.cos(seconds*1.25));
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 64; x++) {
        const dx = x-49, dy = y-9;
        const r = Math.hypot(dx, dy);
        const ring = Math.hypot(dx, (dy + .35*dx)*4.2);
        let color = 0;
        if (r <= 6) color = Math.hypot(dx-2,dy-1) < 6 ? 2 : 4;
        if (ring >= 9 && ring < 12 && (r > 6 || dy+.35*dx > 0)) color = 3;
        dot(x,y,color);
      }
    }
    for (let i = 0; i < 43; i++) {
      const x = (i*37 - Math.floor(frame/(1+i%4)) % 64 + 64) % 64;
      const y = (i*i*7 + i*5 + 3) % 29;
      if (Math.hypot(x-49,y-9) > 8) dot(x,y, i%3+1);
    }
    for (let x = 0; x < 64; x++) {
      for (let l = 0; l < 2; l++) {
        const u = x + Math.floor(frame*(l+1)*.5);
        const top = Math.floor(26 + 4*l + 2.5*Math.cos(u*.25) + Math.sin(u*.49));
        for (let y = top; y < 32; y++) dot(x,y, y === top ? 3-l : 2-l);
      }
    }
    for (let k = 0; k < 11; k++) {
      const length = 7 + frame%4;
      if (k < length) dot(sx+1-k,sy+5,k < 4 ? 5 : 3);
      if (k < length-4) {
        dot(sx+1-k,sy+4,3);
        dot(sx+1-k,sy+6,2);
      }
    }
    ship.forEach((row,y) => {
      for (let x = 0; x < row.length; x++) if (+row[x]) dot(sx+x,sy+y,+row[x]);
    });
    buffer.putImageData(pixels,0,0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(screen,16,38,448,224);
    ctx.fillStyle = '#01051670';
    for (let x = 16; x < 464; x += 7) ctx.fillRect(x,38,.9,224);
    for (let y = 38; y < 262; y += 7) ctx.fillRect(16,y,448,.9);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .23;
    ctx.drawImage(screen,16,38,448,224);
  };
}

export function setupMinis() {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const demos = {graph, batch, chip: makeChip()};
  const visible = new Set();
  let paused = false, raf = 0, last = 0;
  function draw(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(canvas.width / 480, canvas.height / 300);
    ctx.clearRect(0,0,480,300);
    demos[canvas.dataset.demo](ctx, elapsed.get(canvas));
    ctx.restore();
  }
  function schedule() {
    if (!raf && !paused && !media.matches && !document.hidden && visible.size)
      raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (paused || media.matches || document.hidden || !visible.size) return;
    if (now-last >= 1000/32) {
      const step = Math.min(.08, (now-last)*.001);
      last = now;
      for (const canvas of visible) {
        elapsed.set(canvas, elapsed.get(canvas) + step);
        draw(canvas);
      }
    }
    schedule();
  }
  const elapsed = new Map();
  const resize = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      const scale = Math.min(devicePixelRatio || 1, 2);
      target.width = Math.round(contentRect.width*scale);
      target.height = Math.round(contentRect.height*scale);
      draw(target);
    }
  });
  const viewport = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    schedule();
  });
  for (const canvas of document.querySelectorAll('canvas.mini')) {
    if (!demos[canvas.dataset.demo] || !canvas.getContext('2d')) continue;
    elapsed.set(canvas, 0);
    resize.observe(canvas);
    viewport.observe(canvas);
  }
  media.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  return value => { paused = value; schedule(); };
}
