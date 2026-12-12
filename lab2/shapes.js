import { sampleCampus } from './campus.js';

// Each sample has a position and an energy. Stable particle IDs let the renderer
// interpolate between unrelated curves without generating a new cloud per frame.
const { sin, cos, sqrt, PI, log, pow, hypot } = Math;
const tau = 2 * PI;

export const scenes = [
  {
    title: 'Trefoil knot',
    note: 'One closed loop winds twice around a torus and three times through its hole. The strands follow a moving frame along the curve, so the whole cloud can twist without breaking the knot.',
    equation: 'x = sin t + 2 sin 2t\ny = cos t − 2 cos 2t\nz = −sin 3t',
    tint: [0.105, 0.385, 1],
    light: [0.76, 0.95, 1],
  },
  {
    title: 'Lorenz attractor',
    note: 'A deterministic system draws a path between two lobes. Small differences in starting position grow quickly. These trajectories use fourth-order Runge–Kutta integration with a time step of 0.005.',
    equation: 'dx/dt = 10(y − x)\ndy/dt = x(28 − z) − y\ndz/dt = xy − 8z/3',
    tint: [0.93, 0.23, 0.055],
    light: [1, 0.88, 0.65],
  },
  {
    title: 'Spherical wave',
    note: 'Start with a sphere and vary its radius using two crossing waves. The first makes six folds between the poles. The second wraps five times around the equator.',
    equation: 'r = 1 + 0.16 cos(6θ)\n      + 0.12 sin(5φ) sin²(θ)',
    tint: [0.04, 0.7, 0.58],
    light: [0.64, 1, 0.93],
  },
  {
    title: 'Waterloo campus',
    note: 'The same map that powers Waterloo Explorer, drawn in points of light. The outlines trace 58 building volumes and the lines between them follow paths, roads and the water’s edge. Height is exaggerated to make the buildings easier to see.',
    equation: 'Radius   360 m\nHeight   ×1.65\nView     northeast',
    tint: [1, 0.56, 0.055],
    light: [1, 0.96, 0.7],
  },
];

export function random(seed) {
  return function () {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function sample(scene, count, strand = -1) {
  if (scene === 3) return sampleCampus(count);
  const rand = random(736);
  const normal = () => sqrt(-2 * log(1 - rand())) * cos(tau * rand());
  const points = new Float32Array(count * 4);
  let x = -6,
    y = 2,
    z = 26;
  // The three stages below reuse the previous derivatives and scalars.
  function step() {
    const dt = 0.005,
      half = dt / 2;
    const ax = 10 * (y - x),
      ay = x * (28 - z) - y,
      az = x * y - (8 * z) / 3;
    const u = x + ax * half,
      v = y + ay * half,
      w = z + az * half;
    const bx = 10 * (v - u),
      by = u * (28 - w) - v,
      bz = u * v - (8 * w) / 3;
    const m = x + bx * half,
      n = y + by * half,
      o = z + bz * half;
    const cx = 10 * (n - m),
      cy = m * (28 - o) - n,
      cz = m * n - (8 * o) / 3;
    const a = x + cx * dt,
      b = y + cy * dt,
      c = z + cz * dt;
    const dx = 10 * (b - a),
      dy = a * (28 - c) - b,
      dz = a * b - (8 * c) / 3;
    x += (dt / 6) * (ax + 2 * bx + 2 * cx + dx);
    y += (dt / 6) * (ay + 2 * by + 2 * cy + dy);
    z += (dt / 6) * (az + 2 * bz + 2 * cz + dz);
  }
  if (scene === 1) for (let j = 0; j < 1500; j++) step();

  for (let i = 0; i < count; ++i) {
    const k = 4 * i;
    const band = strand < 0 ? rand() : 1;
    const t = strand < 0 ? rand() * tau : (i / count) * tau;
    const dust = band < 0.18;
    let brightness = 0.36 + rand() ** 3 * 1.85;
    if (scene === 0) {
      // Sweep a stratified family of elliptical filaments along the trefoil.
      const a = sin(t),
        b = cos(t),
        c = sin(2 * t),
        d = cos(2 * t);
      const u = sin(3 * t),
        v = cos(3 * t);
      const dx = b + 4 * d,
        dy = -a + 4 * c,
        dz = -3 * v;
      const h = hypot(dx, dy),
        l = hypot(h, dz);
      const filament = strand < 0 ? Math.floor(rand() * 104) : strand;
      const phase = filament * 2.39996;
      const radius = 0.16 + (strand < 0 ? 0.78 : 0.97) * sqrt(0.5 + 0.5 * sin(filament * 3.53));
      let spread = strand >= 0 ? 0 : band < 0.58 ? 0.01 : 0.12;
      if (dust) spread = rand() ** 2 * 0.98 + 0.14;
      const theta = phase + 2 * t + 0.54 * v + 0.23 * sin(5 * t + phase);
      const width = 0.62 + 0.13 * sin(3 * t + 1.8) + 0.18 * cos(4 * t + 0.15) + 0.05 * sin(6 * t);
      const side = width * (radius * cos(theta) + spread * normal());
      const up = (0.36 + 0.19 * cos(3 * t - 1)) * (radius * sin(theta) + spread * normal());
      const twist = 2 * t + 0.7 * sin(3 * t + 0.3);
      const r = cos(twist) * side - sin(twist) * up;
      const s = sin(twist) * side + cos(twist) * up;
      points[k] = (a + 2 * c - (dy / h) * r - ((dx * dz) / (h * l)) * s) / 3.35;
      points[k + 1] = (b - 2 * d + 0.42 + (dx / h) * r - ((dy * dz) / (h * l)) * s) / 3.35;
      points[k + 2] = (-u + (h / l) * s) / 3.35;
      brightness *= 0.76 + 0.42 * cos(theta + twist + 0.7) + 0.21 * sin(filament * 12.22);
      if (dust) brightness *= 0.74;
    } else if (scene === 1) {
      step();
      const fuzz = strand >= 0 ? 0 : dust ? 0.071 : 0.002;
      points[k] = (x * 0.9 + y * 0.42) / 31.8 + fuzz * normal();
      points[k + 1] = (z - 25) / 31.8 + fuzz * normal();
      points[k + 2] = (y * 0.9 - x * 0.42) / 31.8 + fuzz * normal();
      brightness *= 0.32 + 0.9 * Math.min(1, (x * x + y * y) / 400);
    } else {
      const theta = (((strand < 0 ? Math.floor(rand() * 148) : strand) + 0.25) * PI) / 148;
      const phi = t + 0.62 * sin(3 * theta);
      const h = sin(theta);
      const r =
        (1 + 0.16 * cos(6 * theta) + 0.12 * sin(5 * phi) * h * h) * 0.79 +
        normal() * (strand >= 0 ? 0 : dust ? 0.092 : 0.003);
      points[k] = r * h * cos(phi);
      points[k + 1] = r * cos(theta);
      points[k + 2] = r * h * sin(phi);
      brightness *= 0.15 + 0.65 * h;
    }
    points[k + 3] = Math.max(0.06, brightness);
  }
  return points;
}
