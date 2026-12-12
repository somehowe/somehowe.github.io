import { sample } from './shapes.js';

// A few continuous streamline samples make the trajectory visible even on
// devices that can only draw a reduced number of independent particles.
export function tracers(canvas) {
  const ctx = canvas.getContext('2d');
  const cache = [];
  function paths(scene) {
    if (scene === 1) return [sample(1, 7800, 0)];
    return Array.from({ length: scene === 0 ? 20 : 14 }, (_, i) =>
      scene === 0 ? sample(0, 440, (i * 17 + 1) % 104) : sample(2, 210, i * 10 + 8),
    );
  }
  const sprites = ['#4287ff', '#ff992f', '#2bffca'].map((color) => {
    const star = document.createElement('canvas');
    star.width = star.height = 80;
    const brush = star.getContext('2d');
    const gradient = brush.createRadialGradient(40, 40, 0, 40, 40, 40);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(0.038, '#f2f9ff');
    gradient.addColorStop(0.083, color + 'dc');
    gradient.addColorStop(0.2, color + '63');
    gradient.addColorStop(0.5, color + '22');
    gradient.addColorStop(1, color + '00');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 80, 80);
    return star;
  });
  const px = new Float32Array(7800),
    py = px.slice(),
    depth = px.slice();
  return (scene, { X, Y, Z, t, zoom, cx, cy, hit, ring, m, dpr }) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (scene === 3 || m < 0.65) return;
    const appearance = Math.min(1, (m - 0.65) / 0.35) ** 2;
    const strands = (cache[scene] ??= paths(scene));
    const { sin, cos } = Math;
    ctx.globalCompositeOperation = 'lighter';
    const rgb = ['120,175,255', '255,171,83', '82,255,221'][scene];
    for (let i = 0; i < strands.length; i++) {
      const path = strands[i],
        count = path.length / 4;
      for (let j = 0; j < count; j++) {
        const k = j * 4;
        let x = path[k],
          y = path[k + 1],
          z = path[k + 2];
        const w = 5.7 * x + 3.4 * y - 2.2 * z + t * 0.94;
        y += 0.019 * cos(-4 * x + 2 * y + 4 * z + t * 0.6);
        x += 0.019 * sin(w);
        z += 0.019 * cos(w);
        const near = (depth[j] = x * Z[0] + y * Z[1] + z * Z[2]);
        const p = 1 / (1 - 0.155 * near);
        let a = (x * X[0] + y * X[1] + z * X[2]) * p,
          b = (x * Y[0] + y * Y[1] + z * Y[2]) * p;
        if (ring < 2.5) {
          const dx = a - hit[0],
            dy = b - hit[1],
            r = Math.sqrt(dx * dx + dy * dy);
          const push = (0.14 * (1 - ring * 0.4) * Math.exp(-60 * (r - ring) ** 2)) / (r + 0.03);
          a += dx * push;
          b += dy * push;
        }
        px[j] = cx + a * zoom;
        py[j] = cy - b * zoom;
      }
      ctx.strokeStyle = 'rgb(' + rgb + ')';
      ctx.lineWidth = Math.max(1, 0.68 * dpr);
      ctx.globalAlpha = appearance * (scene === 1 ? 0.22 : scene === 2 ? 0.19 : 0.21);
      ctx.beginPath();
      ctx.moveTo(px[0], py[0]);
      for (let j = 1; j < count; j++) ctx.lineTo(px[j], py[j]);
      if (scene !== 1) ctx.closePath();
      ctx.stroke();

      const pulses = scene === 1 ? 16 : 1;
      const speed = scene === 1 ? 128 : 16 + (i % 6) * 3;
      for (let b = 0; b < pulses; b++) {
        const pos = (i * 137.25 + (count * b) / pulses + t * speed) % count;
        const index = Math.floor(pos);
        if (scene === 1 && (index < 40 || index > count - 3)) continue;
        const fraction = pos - index;
        const x = px[index] + (px[(index + 1) % count] - px[index]) * fraction;
        const y = py[index] + (py[(index + 1) % count] - py[index]) * fraction;
        const glow = Math.min(1, Math.max(0.07, 0.56 + depth[index])) * appearance;
        ctx.strokeStyle = 'rgb(' + rgb + ')';
        ctx.lineWidth = Math.max(0.9, 1.1 * dpr);
        for (let segment = 0; segment < 5; segment++) {
          ctx.globalAlpha = glow * (1 - segment / 5) * 0.82;
          ctx.beginPath();
          const offset = scene === 1 ? 8 : 5;
          for (let j = 0; j <= offset; j++) {
            const idx = (count + index - offset * segment - j) % count;
            if (!j) ctx.moveTo(px[idx], py[idx]);
            else ctx.lineTo(px[idx], py[idx]);
          }
          ctx.stroke();
        }
        const radius = (9 + 7 * (1 + sin(3 * t + index * 0.01))) * dpr;
        ctx.globalAlpha = glow;
        ctx.drawImage(sprites[scene], x - radius, y - radius, radius * 2, radius * 2);
      }
    }
    ctx.globalAlpha = 1;
  };
}
