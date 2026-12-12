// Illustrative results for the December 2027 mockup. Nothing here is synced
// from a contest service or tied to a competitor profile.
const ratings = [
  1620, 1674, 1713, 1696, 1762, 1808, 1774, 1816, 1860, 1853, 1926, 1941, 1902, 1948, 1989, 2008, 2052, 2104,
  2078, 2082, 2127, 2158, 2140, 2115, 2174, 2181, 2168, 2215, 2190, 2247, 2196, 2214,
];
const solved = [12, 38, 85, null, 54, 134, 168, null, 197, 289, 212, 249, null];
const marks = [10, 10, 10, 2, 0, 0, 10, 9, 1, 0, 0, 0];

export function setupResults(container) {
  const buttons = [...container.querySelectorAll('[data-result]')];
  const tab = (button) => {
    for (const b of buttons) {
      b.setAttribute('aria-pressed', String(button === b));
      document.getElementById(b.dataset.result).hidden = b !== button;
    }
  };
  buttons.forEach((b, i) => {
    b.onclick = () => tab(b);
    b.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
      e.preventDefault();
      next.focus();
      tab(next);
    };
  });
  const $ = (s) => container.querySelector(s);
  function cell(root, title, sub, level) {
    const block = document.createElement('div');
    const label = document.createElement('b');
    const detail = document.createElement('span');
    block.style.setProperty('--fill', Math.round(level * 100) + '%');
    label.textContent = title;
    detail.textContent = sub;
    block.append(label, detail);
    root.append(block);
  }
  solved.forEach((t, i) =>
    cell($('.icpc-grid'), String.fromCharCode(65 + i), t !== null ? t + '′' : '—', t !== null ? 1 : 0),
  );
  marks.forEach((v, i) => cell($('.putnam-grid'), (i < 6 ? 'A' : 'B') + ((i % 6) + 1), v, v / 10));
  const slider = $('#round'),
    target = $('#round-label');
  const px = (i) => 9 + (i * 482) / 31,
    py = (r) => 141 - ((r - 1570) / 730) * 130;
  const path = ratings.map((r, i) => (i ? 'L' : 'M') + px(i) + ' ' + py(r)).join(' ');
  $('.rating-chart').innerHTML = `<svg viewBox="0 0 500 155" aria-hidden="true" fill="none">
 <defs><linearGradient id="rating-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#1849ed" stop-opacity=".21"/><stop offset="1" stop-color="#1849ed" stop-opacity="0"/></linearGradient></defs>
 <path d="${path}V151 H9Z" fill="url(#rating-fill)"/>
 <path d="M9 ${py(2100)}H491" stroke="#c5a979" stroke-dasharray="4 5"/>
 <text x="9" y="${py(2100) - 7}" fill="#865408" font-family="Mono, monospace" font-size="12">Master · 2100</text>
 <path d="${path}" stroke="#1849ed" stroke-width="2.4" stroke-linejoin="round"/>
 ${ratings.map((r, i) => `<circle cx="${px(i)}" cy="${py(r)}" r="2.6" fill="#1849ed"/>`).join('')}
 <line stroke="#1849ed" stroke-dasharray="3 3" y2="151"/>
 <circle class="selected" r="6" fill="#1849ed" stroke="white" stroke-width="2"/>
 </svg>`;
  function update() {
    const i = Number(slider.value) - 1,
      x = px(i),
      y = py(ratings[i]);
    const dot = $('.rating-chart .selected'),
      line = $('.rating-chart line');
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    line.setAttribute('x1', x);
    line.setAttribute('x2', x);
    line.setAttribute('y1', y);
    const delta = ratings[i] - (i ? ratings[i - 1] : 1602);
    target.textContent =
      'Round ' + (i + 1) + ' · ' + ratings[i] + ' (' + (delta > 0 ? '+' : '') + delta + ')';
    slider.setAttribute('aria-valuetext', target.textContent);
  }
  slider.oninput = update;
  const chart = $('.rating-chart');
  function choose(e) {
    const r = chart.getBoundingClientRect();
    slider.value = 1 + Math.round(((((e.clientX - r.left) / r.width) * 500 - 9) / 482) * 31);
    update();
  }
  chart.onpointerdown = choose;
  chart.onpointermove = (e) => {
    if (e.pointerType === 'mouse' || e.buttons === 1) choose(e);
  };
  update();
}
