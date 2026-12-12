// An illustrative model, independent of the contest implementation and its data.
// All policies see exactly the same arrivals, service times and input sizes.
function makeTrace() {
  let seed = 4242,
    clock = 0;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
  const jobs = Array.from({ length: 60 }, (_, i) => {
    const burst = (10 <= i && i < 23) || (47 <= i && i < 58);
    if (i) clock += burst ? 11 + Math.floor(8 * random()) : 38 + Math.floor(16 * random());
    const kib = 32 + 16 * Math.floor(6 * random());
    const edge = 10 + 0.23 * kib + Math.floor(7 * random());
    return { arrival: clock, edge, cloud: 0.36 * edge, upload: (kib * 8192) / 40000 };
  });
  for (const job of jobs) job.arrival = Math.round((2000 * job.arrival) / clock);
  return jobs;
}

const trace = makeTrace();
const policies = ['Adaptive', 'Edge only', 'Cloud only'];

function replay(policy, rtt) {
  // FIFO edge worker, shared 40 Mb/s uplink, FIFO cloud worker. Propagation
  // doesn't occupy the uplink. The reply is small enough to ignore its size.
  let edgeFree = 0,
    linkFree = 0,
    cloudFree = 0,
    last = 0,
    sent = 0;
  const rows = trace.map((job) => {
    const local = Math.max(job.arrival, edgeFree) + job.edge;
    const upload = Math.max(job.arrival, linkFree) + job.upload;
    const compute = Math.max(upload + rtt / 2, cloudFree) + job.cloud;
    const remote = compute + rtt / 2;
    const offload = policy === 2 || (policy === 0 && remote < local);
    if (offload) {
      linkFree = upload;
      cloudFree = compute;
      sent++;
    } else edgeFree = local;
    const finish = offload ? remote : local;
    last = Math.max(last, finish);
    return { offload, arrival: job.arrival, latency: finish - job.arrival };
  });
  const times = rows.map((row) => row.latency).sort((a, b) => a - b);
  return {
    rows,
    sent,
    p95: Math.round(times[Math.ceil(times.length * 0.95) - 1]),
    rate: ((1000 * trace.length) / last).toFixed(1),
  };
}

let instance = 0;
export function setupReplay(root) {
  if (!root) return;
  const group = 'replay-policy-' + ++instance;
  root.innerHTML = `
    <div class="rp-controls">
      <fieldset>
        <legend>Routing policy</legend>
        <div class="rp-picker">
          ${policies.map((name, i) => `<label><input type="radio" name="${group}" value="${i}" ${!i ? 'checked' : ''}><span><i></i>${name}</span></label>`).join('')}
        </div>
      </fieldset>
      <label class="rp-network">
        <span>Network round trip <b></b></span>
        <input type="range" aria-label="Network round trip" min="4" max="160" step="2" value="42">
      </label>
    </div>
    <div class="rp-main">
      <div class="rp-plot">
        <div class="rp-axis"><span>Latency (ms)</span><span>Arrival time (s)</span></div>
        <svg role="img" focusable="false" aria-label="Request latency by arrival time"></svg>
        <div class="rp-hint" hidden></div>
      </div>
      <dl aria-live="polite" aria-atomic="true">
        <div><dt>p95 latency</dt><dd></dd></div>
        <div><dt>Throughput</dt><dd></dd></div>
        <div><dt>Sent to cloud</dt><dd></dd></div>
      </dl>
    </div>
    <p class="rp-note"><strong>Simulation.</strong> 60 requests arrive in two bursts. Adaptive picks the earliest reply after queuing, upload at 40 Mb/s and network delay. 95% of requests finish within the p95 latency. Throughput averages requests per second through the last reply.</p>`;
  const slider = root.querySelector('input[type="range"]');
  const buttons = [...root.querySelectorAll('input[type="radio"]')];
  const display = root.querySelector('.rp-network b');
  const metrics = root.querySelectorAll('dd');
  const graph = root.querySelector('svg');
  const hint = root.querySelector('.rp-hint');
  let active = 0,
    runs,
    pointerX = null;

  function draw() {
    const w = graph.clientWidth,
      h = graph.clientHeight;
    if (!w || !h) return;
    const x = (ms) => 31 + ((w - 43) * ms) / 2000;
    const y = (ms) => 9 + (h - 32) * (1 - ms / 240);
    const crisp = (v) => Math.round(v) + 0.5;
    const marks = [];
    for (let ms = 0; ms <= 240; ms += 60) {
      const py = crisp(y(ms));
      marks.push(`<path d="M31 ${py}H${w - 12}" stroke="${ms ? '#e4e7ef' : '#c4c9d3'}"/>
        <text x="23" y="${py + 3.5}" text-anchor="end">${ms}</text>`);
    }
    for (let ms = 0; ms <= 2000; ms += 500) {
      marks.push(`<text x="${x(ms)}" y="${h - 4}" text-anchor="middle">${ms / 1000}</text>`);
    }
    const lines = runs.map((run) =>
      run.rows.map((r) => `${x(r.arrival).toFixed(2)},${y(r.latency).toFixed(2)}`).join(' '),
    );
    marks.push(
      `<polygon points="31,${y(0)} ${lines[active]} ${w - 12},${y(0)}" fill="#1849ed" opacity=".065"/>`,
    );
    const others = [0, 1, 2].filter((i) => i !== active);
    for (const [j, i] of others.entries()) {
      marks.push(
        `<polyline points="${lines[i]}" fill="none" stroke="${j ? '#8792a6' : '#475165'}" stroke-dasharray="${j ? '1 4' : '6 4'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    }
    marks.push(
      `<polyline points="${lines[active]}" fill="none" stroke="#1849ed" stroke-width="2.1" stroke-linejoin="round"/>`,
    );
    for (const r of runs[active].rows) {
      marks.push(
        `<circle cx="${x(r.arrival)}" cy="${y(r.latency)}" r="${w < 400 ? 1.5 : 2.1}" fill="#1849ed"/>`,
      );
    }
    if (pointerX !== null) {
      const row = runs[active].rows.reduce((a, b) =>
        Math.abs(x(a.arrival) - pointerX) < Math.abs(x(b.arrival) - pointerX) ? a : b,
      );
      const px = x(row.arrival),
        py = y(row.latency);
      marks.push(`<path d="M${px} 8 V${y(0)}" stroke="#1849ed" stroke-opacity=".35"/>
        <circle cx="${px}" cy="${py}" r="4" fill="#1849ed" stroke="white" stroke-width="1.5"/>`);
      hint.textContent = `${(row.arrival / 1000).toFixed(2)} s · ${row.offload ? 'Cloud' : 'Edge'} · ${Math.round(row.latency)} ms`;
      hint.hidden = false;
      hint.style.left = Math.max(0, Math.min(w - hint.offsetWidth, px - hint.offsetWidth / 2)) + 'px';
      const top = graph.getBoundingClientRect().top - graph.parentElement.getBoundingClientRect().top;
      hint.style.top = top + py + (py < 40 ? 10 : -36) + 'px';
    } else hint.hidden = true;
    graph.innerHTML = marks.join('');
  }
  function update() {
    pointerX = null;
    const rtt = Number(slider.value);
    active = buttons.findIndex((input) => input.checked);
    runs = policies.map((_, i) => replay(i, rtt));
    let inactive = 0;
    for (const [i, button] of buttons.entries()) {
      button.parentElement.dataset.line = i === active ? 'solid' : inactive++ ? 'dots' : 'dash';
    }
    const result = runs[active];
    display.textContent = rtt + ' ms';
    slider.setAttribute('aria-valuetext', rtt + ' milliseconds');
    slider.style.setProperty('--rp-percent', ((rtt - 4) / 156) * 100 + '%');
    metrics[0].innerHTML = `${result.p95}<small> ms</small>`;
    metrics[1].innerHTML = `${result.rate}<small> req/s</small>`;
    metrics[2].innerHTML = `${result.sent}<small> / 60</small>`;
    graph.setAttribute(
      'aria-label',
      `Latency over two bursts. 95th percentile in milliseconds. ` +
        policies.map((name, i) => `${name} ${runs[i].p95}`).join(', '),
    );
    draw();
  }
  const ctrl = new AbortController();
  const opts = { signal: ctrl.signal };
  for (const button of buttons) button.addEventListener('change', update, opts);
  slider.addEventListener('input', update, opts);
  graph.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX - graph.getBoundingClientRect().left;
      draw();
    },
    opts,
  );
  graph.addEventListener(
    'pointerleave',
    () => {
      pointerX = null;
      draw();
    },
    opts,
  );
  update();
  const observer = new ResizeObserver(draw);
  observer.observe(graph);
  return () => {
    ctrl.abort();
    observer.disconnect();
  };
}
