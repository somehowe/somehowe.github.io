// Waterloo Explorer landing positions, in the game's east/south/height metres.
// The points are the same locations the public URL fragments put the player at.
const starts = [
  ['slc-bike', 'Cycle from SLC', -61.92, -29.62, 0.95],
  ['dc-atrium', 'Davis Centre', 109.64, -121.89, 1.64],
  ['dp-stairs', 'Dana Porter', 150.22, 221.02, 4.32],
];
function coordinate(x, z, y) {
  x -= 76;
  z -= 5;
  return [((x + z) * Math.SQRT1_2) / 360, ((y - 9) * 1.65) / 360, ((z - x) * Math.SQRT1_2) / 360];
}
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function createLandmarks(layer) {
  const markers = starts.map(([fragment, name, ...coords]) => {
    const label = document.createElement('a');
    label.href = 'https://ryanahowe.com/waterloo/#' + fragment;
    label.target = '_blank';
    label.rel = 'noopener';
    label.textContent = name;
    label.setAttribute('aria-label', name + ' · Play Waterloo Explorer in a new tab');
    const leader = document.createElement('i');
    leader.setAttribute('aria-hidden', 'true');
    layer.append(leader, label);
    return { point: coordinate(...coords), label, leader };
  });
  // Read layout only on a resize. The 3D renderer and pins share a projection.
  let width, height;
  const sizes = new ResizeObserver(() => {
    width = layer.clientWidth;
    height = layer.clientHeight;
    for (const item of markers) {
      item.w = item.label.offsetWidth;
      item.h = item.label.offsetHeight;
    }
  });
  sizes.observe(layer);
  return function project({ X, Y, Z, zoom, dpr, hit, ring }, enabled) {
    if (!enabled) {
      layer.hidden = true;
      return;
    }
    if (layer.hidden || !width) {
      layer.hidden = false;
      width = layer.clientWidth;
      height = layer.clientHeight;
      for (const item of markers) {
        item.w = item.label.offsetWidth;
        item.h = item.label.offsetHeight;
      }
    }
    const scale = zoom / dpr;
    for (const item of markers) {
      const { point } = item;
      const f = 1 / (1 - dot(point, Z) * 0.155);
      let u = dot(point, X) * f,
        v = dot(point, Y) * f;
      if (ring < 2.5) {
        const x = u - hit[0],
          y = v - hit[1],
          r = Math.hypot(x, y);
        const factor = (0.14 * (1 - ring * 0.4) * Math.exp(-60 * (r - ring) ** 2)) / (r + 0.03);
        u += x * factor;
        v += y * factor;
      }
      item.x = width * 0.5 + u * scale;
      item.y = height * 0.48 - v * scale;
    }
    // Place labels on the side of their anchor facing out from campus. If a
    // rotation brings two entrances together, separate their callouts.
    const placed = [];
    for (const item of markers) {
      const { x, y, w, h, label, leader } = item;
      const len = Math.min(68, Math.max(20, scale * 0.19));
      const left = Math.max(1, Math.min(width - w - 1, x - w / 2));
      let top = y + (y < height * 0.42 ? -len - h : len);
      const candidates = [
        top,
        y - len - h,
        y + len,
        ...placed.flatMap((p) => [p.top - h - 8, p.top + p.h + 8]),
      ];
      let best = Infinity;
      for (const t of candidates) {
        let cost = Math.abs(t - candidates[0]);
        if (t < 0 || t + h > height) cost += 10000;
        for (const p of placed) {
          if (left < p.left + p.w + 5 && p.left < left + w + 5 && t < p.top + p.h + 5 && p.top < t + h + 5)
            cost += 1000;
        }
        for (const p of markers) {
          if (p.x > left - 8 && p.x < left + w + 8 && p.y > t - 8 && p.y < t + h + 8) cost += 180;
        }
        if (cost < best) {
          best = cost;
          top = t;
        }
      }
      placed.push({ left, top, w, h });
      const endX = Math.max(left + 16, Math.min(left + w - 16, x));
      const endY = top + h / 2;
      const a = Math.atan2(endY - y, endX - x);
      leader.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'rad)';
      leader.style.width = Math.hypot(endX - x, endY - y) + 'px';
      label.style.transform = 'translate(' + left + 'px,' + top + 'px)';
    }
  };
}
