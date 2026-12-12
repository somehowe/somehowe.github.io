// Half rink in feet, net on the centreline. An illustrative logistic surface
// lets visitors test a hockey decision without loading a model or private data.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function estimate(x, y, rebound) {
  const distance = Math.hypot(x, y);
  const degrees = (Math.atan2(Math.abs(x), y) * 180) / Math.PI;
  const logOdds = -0.78 - 0.053 * distance - 0.021 * degrees + (rebound ? 0.78 : 0);
  return { distance, degrees, probability: 1 / (1 + Math.exp(-logOdds)) };
}
const markings = [-1, 1]
  .map(
    (sign) => `<g transform="scale(${sign} 1)">
 <circle cx="178" cy="226" r="116"/>
 <circle cx="178" cy="226" r="7" fill="currentColor"/>
 <path d="M148 115v-18m15 14V94m-15 244v18m15-14v17M147 209h18v-15m26 0v15h18m-62 34h18v15m26 0v-15h18"/>
</g>`,
  )
  .join('');
export function setupRink(root) {
  root.innerHTML = `
 <div class="rink-top"><strong>Shot quality</strong><div class="rink-mode" role="group" aria-label="Shot type">
 <button type="button" aria-pressed="true">First shot</button>
 <button type="button" aria-pressed="false">Rebound</button></div></div>
 <div class="ice">
   <canvas width="660" height="438" aria-hidden="true"></canvas>
   <svg viewBox="0 0 660 438" aria-hidden="true">
    <g transform="translate(330 0)" stroke="currentColor" fill="none" stroke-width="2.3">
     <path d="M-330 438V218A218 218 0 0 1 -112 0H112A218 218 0 0 1 330 218V438" stroke="#697d9d" stroke-width="5"/>
     ${markings}
     <path d="M-285 86H285"/>
     <path d="M-31 86v27A44 44 0 0 0 31 113V86" fill="#8abfff" fill-opacity=".45"/>
     <path d="M-23 86V74Q-23 62 -12 62H12Q23 62 23 74V86Z" fill="#fff" stroke-width="4"/>
    </g>
    <path class="cone" fill="#f8fbff" fill-opacity=".19" stroke="#fff" stroke-width="1.6"/>
    <path class="aim" stroke="#fff" stroke-width="2" stroke-dasharray="5 6"/>
    <path d="M0 428h660" stroke="#729bea" stroke-width="6" opacity=".75"/>
   </svg>
   <button class="puck" type="button" aria-label="Shot location. Drag or use arrow keys to move. Press Home to reset."></button>
 </div>
 <div class="rink-stats" role="status">
 <div><span>Goal chance</span><output></output></div><div><span>Distance</span><output></output></div><div><span>Angle</span><output></output></div>
 </div>
 <p>Move the puck by dragging or using arrow keys. Illustrative model.</p>`;
  const ice = root.querySelector('.ice'),
    puck = ice.querySelector('.puck');
  const modes = [...root.querySelectorAll('.rink-mode button')],
    values = [...root.querySelectorAll('output')];
  const ctx = ice.querySelector('canvas').getContext('2d');
  const units = 660 / 85;
  let x = 12,
    y = 18,
    rebound = false;
  const images = [];
  function heat() {
    if (!ctx) return;
    const key = Number(rebound);
    if (!images[key]) {
      const field = ctx.createImageData(660, 438),
        pixels = field.data;
      const colors = [
        [242, 247, 255],
        [194, 219, 255],
        [110, 163, 255],
        [47, 105, 245],
        [17, 64, 221],
        [9, 33, 119],
      ];
      for (let j = 0; j < 438; j++)
        for (let i = 0; i < 660; i++) {
          const px = i - 330,
            d = Math.hypot(Math.max(0, Math.abs(px) - 112), Math.max(0, 218 - j));
          if (d > 218) continue;
          const { probability: p } = estimate(px / units, Math.max(0.2, (j - 86) / units), rebound);
          let z = Math.min(4.999, Math.sqrt(p / (rebound ? 0.45 : 0.28)) * 5);
          if (j < 86) z = 0.45;
          const lo = Math.floor(z),
            offset = 4 * (j * 660 + i);
          for (let k = 0; k < 3; k++) {
            const v = colors[lo][k],
              end = colors[lo + 1][k];
            pixels[offset + k] = v + (end - v) * (z - lo);
          }
          pixels[offset + 3] = 255;
        }
      images[key] = field;
    }
    ctx.putImageData(images[key], 0, 0);
  }
  function show() {
    y = clamp(y, 2, 41);
    const py = 86 + y * units;
    const edge = (104 + Math.sqrt(202 ** 2 - Math.min(202, Math.max(0, 218 - py)) ** 2)) / units;
    x = clamp(x, -edge, edge);
    const px = 330 + x * units;
    puck.style.left = (px / 660) * 100 + '%';
    puck.style.top = (py / 438) * 100 + '%';
    root.querySelector('.cone').setAttribute('d', `M307 86L${px} ${py}L353 86Z`);
    root.querySelector('.aim').setAttribute('d', `M330 86L${px} ${py}`);
    const { distance, degrees, probability } = estimate(x, y, rebound);
    values[0].textContent = (probability * 100).toFixed(1) + '%';
    values[1].textContent = distance.toFixed(1) + ' ft';
    values[2].textContent = Math.round(degrees) + '°';
  }
  modes.forEach(
    (el, i) =>
      (el.onclick = () => {
        rebound = i === 1;
        modes.forEach((b) => b.setAttribute('aria-pressed', el === b));
        heat();
        show();
      }),
  );
  function place(e) {
    const r = ice.getBoundingClientRect();
    x = (((e.clientX - r.left) / r.width) * 660 - 330) / units;
    y = (((e.clientY - r.top) / r.height) * 438 - 86) / units;
    show();
  }
  ice.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    ice.setPointerCapture(e.pointerId);
    puck.focus({ preventScroll: true });
    place(e);
  };
  ice.onpointermove = (e) => {
    if (ice.hasPointerCapture(e.pointerId)) place(e);
  };
  puck.onkeydown = (e) => {
    const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (e.key === 'Home') {
      x = 12;
      y = 18;
    } else if (Object.hasOwn(keys, e.key)) {
      const [dx, dy] = keys[e.key];
      x += dx;
      y += dy;
    } else return;
    e.preventDefault();
    show();
  };
  heat();
  show();
}
