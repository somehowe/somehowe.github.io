// The canvas and WebGL scenes use the same seeded shell. Its projected vertices
// and surface normals let the light catch a particular edge as a piece tumbles.
import { k as createShell, h as glassRadius } from './chunk-7KQVKJ7R.js?v=296a676';

const tau = Math.PI * 2;
const clamp = n => Math.min(1, Math.max(0, n));
function smooth(a, b, x) {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
}
function randomStream(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
function bloom(doc, color) {
  const sprite = doc.createElement('canvas');
  sprite.width = sprite.height = 128;
  const brush = sprite.getContext('2d');
  if (!brush) return;
  const flare = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  flare.addColorStop(0, '#ffffff');
  flare.addColorStop(.055, color + 'ed');
  flare.addColorStop(.15, color + '89');
  flare.addColorStop(.32, color + '35');
  flare.addColorStop(.62, color + '0b');
  flare.addColorStop(1, color + '00');
  brush.fillStyle = flare;
  brush.fillRect(0, 0, 128, 128);
  return sprite;
}

// Build the crack network in the tangent plane of the strike. Distance in
// this plane is arc length along the glass, so the front wraps over the rim.
function crackNetwork() {
  const rand = randomStream(37234);
  const veins = [];
  const count = 19;
  const step = tau / count;
  function grow(x, y, angle, length, branch) {
    const points = [[x, y]];
    let direction = angle;
    for (let distance = 0; distance < length;) {
      const hop = .062 + .12 * rand();
      distance += hop;
      direction += (angle - direction) * .41 + (rand() - .5) * .69;
      x += Math.cos(direction) * hop;
      y += Math.sin(direction) * hop;
      points.push([x, y]);
      if (!branch && rand() < .18) {
        grow(x, y, direction + (rand() < .5 ? -1 : 1) * (.46 + rand()), .12 + rand() * .54, true);
      }
    }
    veins.push({ points, branch });
  }
  for (let i = 0; i < count; i++) grow(0, 0, step * (i + rand() * .7), .92 + rand() * 2, false);
  // Fine transverse breaks between the longer radial fissures.
  for (const radius of [.27, .59, 1.02, 1.43, 1.96]) {
    for (let i = 0; i < count; i++) {
      if (rand() < .43) continue;
      const points = [];
      for (let j = 0; j < 5; j++) {
        const angle = step * (i + j * .31);
        const r = radius * (1 + (rand() - .5) * .13);
        points.push([r * Math.cos(angle), r * Math.sin(angle)]);
      }
      veins.push({ points, branch: true });
    }
  }
  return veins;
}

function makeSpray() {
  const rand = randomStream(17478);
  return Array.from({ length: 184 }, (_, i) => {
    const a = (i + rand()) * tau / 184;
    const z = 2 * rand() - 1;
    const xy = Math.sqrt(1 - z * z);
    return {
      vx: Math.cos(a) * xy, vy: Math.sin(a) * xy, vz: z,
      delay: .027 + rand() ** 1.7 * .124, speed: 6 + 22 * rand() ** 1.4,
      phase: tau * rand(), lifetime: .45 + 1.98 * rand() ** 1.5,
      size: .32 + 1.08 * rand() ** 2, orbit: 1.35 + rand() * 2.4,
      weight: .2 + rand() * .8
    };
  });
}

export function createImpactLight(sky) {
  const doc = sky.ownerDocument;
  const canvas = doc.createElement('canvas');
  canvas.id = 'impact-light';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const blue = bloom(doc, '#87c6ff');
  const amber = bloom(doc, '#ffb46b');
  if (!blue || !amber) return;
  const shell = createShell();
  const cracks = crackNetwork();
  const spray = makeSpray();
  const heading = doc.querySelector('#contact-name');
  const goal = doc.querySelector('.goals-link');
  const star = goal?.querySelector('.dipper g path');
  let path, lit = false;
  let width = 1, height = 1, dpr = 1, visible = false;
  canvas.hidden = true;
  sky.append(canvas);

  function resize(w, h) {
    path = null;
    width = w;
    height = h;
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2800000 / (w * h)));
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function glow(texture, x, y, rx, ry, alpha) {
    if (alpha < .006) return;
    ctx.globalAlpha = clamp(alpha);
    ctx.drawImage(texture, x - rx, y - ry, rx * 2, ry * 2);
  }

  function streak(x, y, tx, ty, thickness, color, alpha) {
    ctx.globalAlpha = clamp(alpha);
    ctx.lineWidth = thickness;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }

  function flight(x, y, r, speed) {
    const intensity = clamp(Math.abs(speed) / (height * .72));
    const sign = Math.sign(speed);
    for (const side of [-1, 1]) {
      const sx = x + side * r * .96;
      const sy = y - sign * r * .36;
      glow(blue, sx, sy, r * .11, r * 1.56, .4 * intensity);
      glow(blue, sx, sy - speed * .046, r * .24, r * 1.62, .15 * intensity);
    }
    glow(blue, x, y - sign * r * .87, r * 1.36, r * 1.85, .11 * intensity);
  }

  function fracture(x, y, r, ix, iy, age, reverse) {
    // Leave just enough depth at grazing incidence to see both sides of a crack.
    const k = Math.max(1, Math.hypot(ix, iy) / .998);
    const nx = ix / k, ny = iy / k, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const front = age * 19;
    const strong = new Path2D(), fine = new Path2D();
    for (const { points, branch } of cracks) {
      const line = branch ? fine : strong;
      let pen = false;
      for (const [u, v] of points) {
        const arc = Math.hypot(u, v);
        if (arc > front || arc > Math.PI) { pen = false; continue; }
        const c = Math.cos(arc);
        const s = arc < .0001 ? 1 : Math.sin(arc) / arc;
        const dot = nx * u + ny * v;
        // Rotate a local +Z pole onto the contact normal.
        const z = nz * c - s * dot;
        if (z < 0 || arc < (age - .118) * 15) { pen = false; continue; }
        const scale = c - s * dot / (1 + nz);
        const px = x + r * (nx * scale + s * u);
        const py = y + r * (ny * scale + s * v);
        if (pen) line.lineTo(px, py);
        else line.moveTo(px, py);
        pen = true;
      }
    }
    const power = (1 - smooth(.12, .245, age)) * (reverse ? .45 : 1);
    ctx.strokeStyle = '#81bfff';
    ctx.lineWidth = r * .043;
    ctx.globalAlpha = power * .18;
    ctx.stroke(strong);
    ctx.strokeStyle = '#e2f6ff';
    ctx.lineWidth = Math.max(.78, r * .011);
    ctx.globalAlpha = power * .83;
    ctx.stroke(strong);
    ctx.lineWidth *= .65;
    ctx.globalAlpha = power * .65;
    ctx.stroke(fine);
    if (reverse) return;
    const hitX = x + r * ix, hitY = y + r * iy;
    const flash = (.65 + .35 * smooth(0, .034, age)) * Math.exp(-age * 13.5);
    glow(blue, hitX, hitY, r * 2.68, r * 1.8, flash);
    glow(blue, hitX, hitY, r * 3.9, r * .105, flash * 1.55);
    glow(blue, hitX, hitY, r * .56, r * .56, flash * 2.2);
  }

  function facets(g, x, y, r, age) {
    const p = g.positions, n = g.normals;
    const rim = 1 - smooth(.85, 2.68, age);
    const eventHorizon = r * (.15 + .64 * g.disk);
    for (let i = 0; i < g.count; i++) {
      const j = i * 9, b = i * 3;
      const split = g.separation[i];
      if (split === 0 || g.opacity[i] < .01) continue;
      const ax = p[j], ay = p[j + 1], bx = p[j + 3], by = p[j + 4], cx = p[j + 6], cy = p[j + 7];
      const mx = (ax + bx + cx) / 3, my = (ay + by + cy) / 3;
      if (g.depth[i] < 0 && (mx - x) ** 2 + (my - y) ** 2 < eventHorizon ** 2) continue;
      // A long cool key light and a short amber reflection from the forming disk.
      const reflection = Math.abs(n[b] * -.44 + n[b + 1] * -.31 + n[b + 2] * .842);
      const spec = reflection ** 17;
      const edge = (1 - Math.abs(n[b + 2])) ** 3;
      const hot = age > .31 + (i % 7) * .043 && n[b] * n[b + 1] > 0 && i % 3 !== 0;
      const gain = rim * split * (.5 + .5 * clamp(.5 + g.depth[i] / r));
      const strength = (.205 + edge * .82 + spec * 1.32) * gain;
      const color = hot ? '#ffd3a5' : '#c2e6ff';
      if (strength > .08) {
        ctx.fillStyle = color;
        ctx.globalAlpha = clamp((.014 + .13 * edge + .61 * spec) * gain);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.closePath();
        ctx.fill();
        streak(ax, ay, bx, by, Math.max(.78, r * .010), color, strength);
        if (strength > .16) streak(bx, by, cx, cy, Math.max(.52, r * .007), '#fffaf3', strength * .65);
      }
      const sparkle = (spec ** 1.6 + edge * .31) * gain;
      if (sparkle > .05) {
        const texture = hot ? amber : blue;
        glow(texture, bx, by, r * .34, r * .34, sparkle * .92);
        glow(texture, bx, by, r * .54, r * .032, sparkle);
        if (sparkle > .42) glow(texture, bx, by, r * .024, r * .32, (sparkle - .42) * 1.17);
      }
    }
  }

  // Small chips launch from the contact point, coast under drag, then fall
  // into the plane of the disk. Parametric motion makes rewinding reversible.
  function chips(lens, y, r, ix, iy, age, hitName, reverse, disk) {
    const c = Math.cos(lens.angle), s = Math.sin(lens.angle);
    const tilt = lens.inclination;
    const scale = Math.max(.72, Math.min(1.45, r / 70));
    for (const p of spray) {
      const t = age - p.delay;
      if (t < 0 || t >= p.lifetime) continue;
      const drag = Math.exp(-3.85 * t);
      const travel = p.speed * (1 - drag) / 3.85;
      const vx = p.vx, vy = hitName ? -Math.abs(p.vy) * 1.21 - .04 : p.vy;
      const launchX = ix + vx * travel;
      const launchY = iy + vy * travel + 1.74 * t * t;
      const capture = smooth(.18, 1.42 + .44 * p.weight, t);
      const angle = p.phase + (t + .2 * t * t) * 6.8 / p.orbit;
      const u = Math.cos(angle) * p.orbit;
      const v = Math.sin(angle) * p.orbit;
      const z = (1 - capture) * p.vz * travel - capture * v;
      const perspective = 1 + .14 * Math.tanh(z);
      const dx = (1 - capture) * launchX * perspective + capture * (u * c - v * s * tilt);
      const dy = (1 - capture) * launchY * perspective + capture * (u * s + v * c * tilt);
      if (z < 0 && dx * dx + dy * dy < (.16 + .67 * disk) ** 2) continue;
      const x = lens.cx + dx * r, py = y + dy * r;
      if (x < -40 || x > width + 40 || py < -40 || py > height + 40) continue;
      const tail = .014 * r * p.speed * drag;
      const alpha = smooth(0, .027, t) * (1 - smooth(.39, 1, t / p.lifetime)) * (.58 + .42 * p.weight)
        * (.78 + .22 * Math.sin(p.phase + 19 * t)) * (reverse ? .44 : 1);
      const warm = age > .27 + p.weight * .44 && p.vz > -.35;
      const thickness = p.size * scale * perspective;
      streak(x - tail * vx, py - tail * vy, x + .45 * vx, py + .45 * vy,
        thickness, warm ? '#ffca85' : '#d4edff', alpha);
      if (p.size > .69) {
        const diameter = 8 * thickness;
        glow(warm ? amber : blue, x, py, diameter, diameter, alpha * .8);
      }
    }
  }

  function cubic(a, b, c, d, t) {
    const u = 1 - t;
    return u * u * u * a + 3 * t * u * (u * b + t * c) + t * t * t * d;
  }

  // One splinter skirts the outside of the type and lands on the actual
  // star in the Goals link, even when the navigation wraps to two rows.
  function measurePath(x, r) {
    const text = heading.getBoundingClientRect();
    const dest = star.getBoundingClientRect();
    const box = sky.getBoundingClientRect();
    const endX = dest.left - box.left + dest.width / 2;
    const endY = dest.top - box.top + dest.height / 2;
    const startY = text.top - box.top + text.height * .14;
    const turnX = Math.max(10, Math.min((text.left - box.left) * .55, endX - r * .78));
    const turnY = startY + .2 * (endY - startY);
    const height = Math.min((endY - startY) * 1.05, 2.35 * r);
    const reach = x - turnX;
    return t => t < .67 ? [
      cubic(x, x - reach * .37, turnX, turnX, t / .67),
      cubic(startY, startY - height, startY - height * .88, turnY, t / .67)
    ] : [
      cubic(turnX, turnX, endX - (endX - turnX) * .46, endX, (t - .67) / .33),
      cubic(turnY, turnY + (endY - turnY) * .62, endY - (endY - turnY) * .17, endY, (t - .67) / .33)
    ];
  }

  function lightGoal(power) {
    if (power > .001) {
      goal.style.setProperty('--arrival', power.toFixed(3));
      lit = true;
    } else if (lit) {
      goal.style.removeProperty('--arrival');
      lit = false;
    }
  }

  function shootingStar(x, r, age) {
    if (!star || !heading || age < .12 || age > 2.28) return lightGoal(0);
    path ??= measurePath(x, r);
    const t = (age - .12) / 1.24;
    const alpha = smooth(0, .16, t) * (1 - smooth(.99, 1.09, t));
    const heat = smooth(.23, .58, t);
    const [sx, sy] = path(Math.min(1, t));
    const size = Math.min(1.5, Math.max(.78, r / 76));
    if (alpha > .01) {
      let px = sx, py = sy;
      for (let i = 1; i <= 14; i++) {
        const q = clamp(t - .01 * i);
        const [tx, ty] = path(q);
        const a = (1 - i / 15) ** 2;
        if (tx !== px || ty !== py) {
          streak(px, py, tx, ty, (.7 + a) * size, q > .43 ? '#ffd187' : '#c3dfff', alpha * a * .88);
        }
        px = tx;
        py = ty;
      }
      glow(blue, sx, sy, 17 * size, 17 * size, alpha * (1 - heat));
      glow(amber, sx, sy, 21 * size, 21 * size, alpha * heat);
      glow(amber, sx, sy, 14 * size, 2 * size, alpha * heat);
      streak(sx, sy - size * .62, sx, sy + size * .62, size * 1.7, '#fffaf4', alpha);
    }
    lightGoal(smooth(.94, 1.015, t) * (1 - smooth(1.015, 1.7, t)));
  }

  function clear() {
    if (!visible) return;
    visible = false;
    lightGoal(0);
    path = null;
    ctx.clearRect(0, 0, width, height);
    canvas.hidden = true;
  }

  function render(state, lens, reverse) {
    const age = state.breakAge;
    const falling = age === null && Math.abs(state.flightSpeed) > 12;
    if (state.reduceMotion || (!falling && (age === null || age >= 2.68))) return clear();
    if (!visible) { canvas.hidden = false; visible = true; }
    ctx.clearRect(0, 0, width, height);
    const r = glassRadius(lens);
    if (falling) return flight(lens.cx, state.introOrbY, r, state.flightSpeed);
    const { impactX: ix = -.24, impactY: iy = -.16 } = state;
    const y = state.introFragmentY ?? lens.cy;
    const pieces = shell.update({ ...lens, cy: y }, state);
    if (age < .245) fracture(lens.cx, y, r, ix, iy, age, reverse);
    facets(pieces, lens.cx, y, r, age);
    chips(lens, y, r, ix, iy, age, state.impactOnName, reverse, pieces.disk);
    if (state.impactOnName && !reverse) shootingStar(lens.cx + ix * r, r, age);
    else lightGoal(0);
    // Glowing gas becomes visible in the gap between the receding shards.
    if (!reverse && age > .2 && age < 1.46) {
      const light = smooth(.2, .72, age) * (1 - smooth(.75, 1.46, age));
      const gap = r * (.22 + .68 * pieces.disk);
      for (const side of [-1, 1]) {
        glow(amber, lens.cx + side * gap, y + side * gap * lens.angle, r * .91, r * .28, light * .72);
      }
    }
  }

  return { resize, clear, render, dispose: () => canvas.remove() };
}
