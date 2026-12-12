// Teaching data only. Each row models one query structure, with a baseline
// SQL token count and a percentage saving for an equivalent SQLP answer.
// Negative entries represent cases where the path query used more tokens.
const templates = [
  [821, 12],
  [932, 3],
  [781, -5],
  [875, 19],
  [936, 6],
  [774, -9],
  [991, 24],
  [833, 5],
  [903, 7],
  [752, 20],
  [887, 1],
  [712, 15],
  [898, 9],
  [812, 8],
  [854, -2],
  [791, 11],
  [907, 2],
  [901, 17],
  [817, 13],
  [999, -4],
  [710, 5],
  [841, 14],
  [919, 22],
  [796, -1],
];
const draws = 5000;
const variants = 8;
function random(seed) {
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
}

function dataset() {
  const rand = random(2027);
  // Wording varies cost by up to 90 tokens, and savings by ±2 percentage points.
  const families = templates.map(([cost, effect]) =>
    Array.from({ length: variants }, () => {
      const sql = Math.round(cost + 180 * rand() - 90);
      const sqlp = Math.round(sql * (1 - (effect + 4 * rand() - 2) / 100));
      return { sql, sqlp };
    }),
  );
  return { questions: families.flat(), families: families.map(totals) };
}

function totals(rows) {
  let sql = 0,
    sqlp = 0;
  for (const pair of rows) {
    sql += pair.sql;
    sqlp += pair.sqlp;
  }
  return { sql, sqlp };
}

function percentile(values, q) {
  const at = (values.length - 1) * q;
  const i = Math.floor(at);
  return values[i] + (at - i) * (values[i + 1] - values[i]);
}

const saving = (sql, sqlp) => 100 * (1 - sqlp / sql);

function bootstrap(units) {
  // Sample units with replacement, keeping each SQL/SQLP pair intact.
  // Summing an entire family's counts is equivalent to including all its rows.
  const rand = random(271828);
  const values = new Float64Array(draws);
  for (let k = 0; k < draws; k++) {
    let sql = 0,
      sqlp = 0;
    for (let j = 0; j < units.length; j++) {
      const pair = units[Math.floor(rand() * units.length)];
      sql += pair.sql;
      sqlp += pair.sqlp;
    }
    values[k] = saving(sql, sqlp);
  }
  values.sort();
  return { values, lo: percentile(values, 0.025), hi: percentile(values, 0.975) };
}
// A fixed horizontal scale keeps interval widths comparable. Heights show
// counts, with the count scale labelled separately for each distribution.
function histogram(result, estimate, width) {
  const { values, lo, hi } = result;
  const bins = new Uint16Array(80);
  for (const v of values) bins[Math.max(0, Math.min(79, Math.floor(v * 5)))]++;
  const top = Math.ceil(Math.max(...bins) / 100) * 100;
  const height = width < 365 ? 146 : 160;
  const left = 34,
    right = width - 14,
    bottom = height - 25,
    ceiling = 24;
  const x = (p) => left + ((right - left) * p) / 16;
  const y = (count) => bottom - ((bottom - ceiling) * count) / top;
  const line = (x1, y1, x2, y2, cls) =>
    '<path class="' + cls + '" d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"/>';
  const text = (u, v, content, anchor = 'middle') =>
    '<text x="' + u + '" y="' + v + '" text-anchor="' + anchor + '">' + content + '</text>';
  let svg = text(3, 10, 'Samples', 'start');
  for (const count of [0, top / 2, top]) {
    svg += line(left, y(count), right, y(count), 'st-grid');
    svg += text(left - 7, y(count) + 4, count, 'end');
  }
  for (let p = 0; p <= 16; p += 4) {
    svg += line(x(p), bottom, x(p), bottom + 4, 'st-grid');
    svg += text(x(p), bottom + 18, p + '%');
  }
  const bar = (right - left) / bins.length;
  const gap = Math.min(bar * 0.24, 1.6);
  for (let j = 0; j < bins.length; j++) {
    if (!bins[j]) continue;
    const level = y(bins[j]);
    const mid = (j + 0.5) / 5;
    svg +=
      '<rect class="' +
      (mid >= lo && mid <= hi ? 'st-mid' : 'st-tail') +
      '" x="' +
      (x(j / 5) + gap / 2) +
      '" y="' +
      level +
      '" width="' +
      (bar - gap) +
      '" height="' +
      (bottom - level) +
      '"/>';
  }
  // The exact percentile endpoints are independent of the histogram bins.
  svg += line(x(lo), 8, x(hi), 8, 'st-bound');
  for (const v of [lo, hi]) {
    svg += line(x(v), 4, x(v), 12, 'st-bound');
    svg += line(x(v), 14, x(v), bottom, 'st-drop');
  }
  svg += line(x(estimate), 8, x(estimate), bottom, 'st-point');
  svg += '<circle class="st-marker" cx="' + x(estimate) + '" cy="8" r="3.7"/>';
  return { height, svg };
}

const percent = (v) => v.toFixed(1) + '%';

export function setupStats(root) {
  const data = dataset();
  const { sql, sqlp } = totals(data.questions);
  const estimate = saving(sql, sqlp);
  const results = { families: bootstrap(data.families), questions: bootstrap(data.questions) };
  let unit = 'families';
  root.innerHTML = `
    <section class="st-card" aria-label="Token savings simulation">
      <div class="st-tools">
        <span>Resample by</span>
        <div class="st-switch" role="group" aria-label="Resampling unit">
          <button type="button" data-unit="questions">Question</button>
          <button type="button" data-unit="families">Family</button>
        </div>
      </div>
      <div class="st-metrics">
        <div><span>Tokens saved</span><strong>${percent(estimate)}</strong></div>
        <div><span>95% interval</span><strong class="st-interval"></strong></div>
      </div>
      <svg class="st-hist" role="img"></svg>
      <div class="st-summary" aria-live="polite" aria-atomic="true"></div>
      <details class="st-foot">
          <summary><span>Synthetic data · 5,000 resamples</span><span>Method</span></summary>
          <div class="st-method">
            Each of 24 query structures has eight variations. Every question has a token count for SQL and one for SQLP.
            We draw 192 questions or 24 whole families with replacement, keeping each pair together.
            In each sample, savings equal one minus total SQLP tokens divided by total SQL tokens.
            Bar heights count samples in bands of 0.2 percentage points.
            The white line marks the original estimate. The blue bracket runs from the 2.5th to the 97.5th percentile.
          </div>
      </details>
    </section>`;
  const plot = root.querySelector('.st-hist');
  const buttons = Array.from(root.querySelectorAll('button[data-unit]'));
  let oldWidth = 0;
  function draw() {
    const width = plot.clientWidth;
    if (width <= 0) return;
    const { height, svg } = histogram(results[unit], estimate, width);
    plot.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    plot.setAttribute('height', height);
    plot.innerHTML = svg;
    oldWidth = width;
  }
  function select(key) {
    unit = key;
    const { lo, hi } = results[unit];
    const interval = percent(lo) + ' – ' + percent(hi);
    const family = unit === 'families';
    for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.unit === unit);
    root.querySelector('.st-interval').textContent = interval;
    const label =
      (family ? 'By family' : 'By question') +
      ', 95% percentile interval ' +
      percent(lo) +
      ' to ' +
      percent(hi) +
      '.';
    plot.setAttribute('aria-label', 'Histogram of token savings across 5,000 samples. ' + label);
    root.querySelector('.st-summary').innerHTML =
      '<span class="st-reader">' +
      label +
      '</span>' +
      (family
        ? 'Drawing all eight versions of a question together gives a wider interval.'
        : 'Drawing each version separately makes the estimate look more precise.');
    draw();
  }
  for (const b of buttons) b.onclick = () => select(b.dataset.unit);
  select(unit);
  const resize = new ResizeObserver(() => {
    if (plot.clientWidth !== oldWidth) draw();
  });
  resize.observe(plot);
  return {
    destroy() {
      resize.disconnect();
      root.replaceChildren();
    },
  };
}
