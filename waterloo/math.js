// Central mathematics and science buildings. Survey details in survey/math.md.
(() => {
  "use strict";

  // Local metres in the same basis as the existing DC atrium and M4 volumes.
  // u follows William Tutte Way. v increases toward the science quad.
  const worldXZ = (u, v) => [0.895 * u + 0.446 * v, -0.446 * u + 0.895 * v];
  const rect = (l, t, r, b) => [worldXZ(l, t), worldXZ(r, t), worldXZ(r, b), worldXZ(l, b)];
  const originOf = (ctx, ref) =>
    ctx.world.buildings.find((b) => !b.part && (b.short === ref || (ref === "M3" && b.id === 1342934521)));
  const trim = "#b5bfc1",
    dark = "#26323b",
    cap = "#c6ccca";
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  // A tile spans 2.4 m. The red/brown tint comes from per-face vertex colours.
  function surface(T, type) {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d");
    let seed = 17;
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    if (type === "brick") {
      g.fillStyle = "#e2dcd4";
      g.fillRect(0, 0, 512, 512);
      const h = 512 / 30,
        w = 512 / 10;
      for (let j = 0; j < 30; j++)
        for (let i = -1; i < 10; i++) {
          const x = (i + (j % 2) * 0.5) * w,
            y = j * h,
            v = 198 + Math.floor(random() * 56);
          g.fillStyle = "rgb(" + [v, v - 5, v - 7] + ")";
          g.fillRect(x, y, w - 1.45, h - 1.7);
          g.fillStyle = "rgba(0,0,0,.16)";
          g.fillRect(x, y + h - 2.7, w - 1.45, 1);
        }
    } else {
      g.fillStyle = "#f6f5f1";
      g.fillRect(0, 0, 512, 512);
      for (let x = 0; x < 512; x += 8) {
        g.fillStyle = "rgba(36,34,31," + (0.045 + random() * 0.08) + ")";
        g.fillRect(x, 0, 2, 512);
        g.fillStyle = "rgba(255,255,255,.35)";
        g.fillRect(x + 2, 0, 1, 512);
      }
      for (let n = 0; n < 190; n++) {
        g.fillStyle = "rgba(21,20,19," + random() * 0.046 + ")";
        g.fillRect(random() * 512, random() * 512, random() * 15, random() * 136);
      }
    }
    const data = g.getImageData(0, 0, 512, 512);
    for (let i = 0; i < data.data.length; i += 4) {
      const delta = (random() - 0.56) * 21;
      for (let k = 0; k < 3; k++) data.data[i + k] += delta;
    }
    g.putImageData(data, 0, 0);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // Emit flat-shaded quads directly. Frame strips and windows never allocate
  // individual Three objects. The renderer can cull entire building batches.
  function batch(ctx, code, pad, materials) {
    const T = ctx.THREE,
      data = {},
      colors = new Map();
    function quad(a, b, c, d, color, type = "metal") {
      const mesh = (data[type] ||= { xyz: [], rgb: [], index: [], uv: [] });
      if (!colors.has(color)) colors.set(color, new T.Color(color));
      const tint = colors.get(color),
        i = mesh.xyz.length / 3;
      for (const p of [a, b, c, d]) {
        const [x, z] = worldXZ(p[0], p[1]);
        mesh.xyz.push(x, p[2] + pad, z);
        mesh.rgb.push(tint.r, tint.g, tint.b);
      }
      mesh.index.push(i, i + 1, i + 2, i, i + 2, i + 3);
      if (type === "brick" || type === "concrete") {
        const w = distance(a, d) / 2.4,
          h = distance(a, b) / 2.4;
        mesh.uv.push(0, 0, 0, h, w, h, w, 0);
      }
    }
    function wall(x1, v1, x2, v2, y1, y2, color, type) {
      quad([x1, v1, y1], [x1, v1, y2], [x2, v2, y2], [x2, v2, y1], color, type);
    }
    function lid(l, t, r, b, h, color, type) {
      quad([l, t, h], [l, b, h], [r, b, h], [r, t, h], color, type);
    }
    function box(l, t, r, b, y1, y2, color, type, roof = color) {
      wall(l, b, l, t, y1, y2, color, type);
      wall(l, t, r, t, y1, y2, color, type);
      wall(r, t, r, b, y1, y2, color, type);
      wall(r, b, l, b, y1, y2, color, type);
      if (roof !== null) lid(l, t, r, b, y2, roof, type);
      if (y1 > 0) lid(l, b, r, t, y1, color, type);
    }
    function column(x, v, rad, bottom, top, color, segments = 12) {
      for (let i = 0; i < segments; i++) {
        const a = (i * Math.PI * 2) / segments,
          b = ((i + 1) * Math.PI * 2) / segments;
        wall(
          x + rad * Math.cos(a),
          v + rad * Math.sin(a),
          x + rad * Math.cos(b),
          v + rad * Math.sin(b),
          bottom,
          top,
          color,
        );
      }
    }
    // Each facade works in metres along its wall. Positive offset is outside.
    function face(side, k) {
      const vertical = side === "W" || side === "E",
        dir = side === "W" || side === "N" ? -1 : 1;
      const p = (s, h, o = 0) => (vertical ? [k + dir * o, s, h] : [s, k + dir * o, h]);
      const panel = (l, r, y1, y2, o, color, type) =>
        quad(p(l, y1, o), p(l, y2, o), p(r, y2, o), p(r, y1, o), color, type);
      function projection(l, r, y1, y2, o, d, color, type) {
        const a = p(l, y1, o),
          b = p(r, y2, o + d);
        box(
          Math.min(a[0], b[0]),
          Math.min(a[1], b[1]),
          Math.max(a[0], b[0]),
          Math.max(a[1], b[1]),
          y1,
          y2,
          color,
          type,
        );
      }
      function rail(l, y1, r, y2, o, width, color) {
        const len = Math.hypot(r - l, y2 - y1),
          dx = (((y2 - y1) / len) * width) / 2,
          dy = (((l - r) / len) * width) / 2;
        const a = p(l + dx, y1 + dy, o),
          b = p(l - dx, y1 - dy, o),
          c = p(r - dx, y2 - dy, o),
          d = p(r + dx, y2 + dy, o);
        quad(a, b, c, d, color);
        const a2 = p(l + dx, y1 + dy, o - width),
          b2 = p(l - dx, y1 - dy, o - width),
          c2 = p(r - dx, y2 - dy, o - width),
          d2 = p(r + dx, y2 + dy, o - width);
        quad(a, d, d2, a2, color);
        quad(b, c, c2, b2, color);
        quad(a2, b2, c2, d2, color);
      }
      function grid(l, r, y1, y2, cols, rows, o, colors, frame = trim, w = 0.055, material = "glass") {
        panel(l, r, y1, y2, o, frame);
        const dx = (r - l) / cols,
          dy = (y2 - y1) / rows;
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const x = l + i * dx,
              y = y1 + j * dy;
            panel(
              x + w / 2,
              x + dx - w / 2,
              y + w / 2,
              y + dy - w / 2,
              o + 0.022,
              colors[(i * 7 + j * 5 + Math.floor(i / 3)) % colors.length],
              material,
            );
          }
      }
      function doors(center, span, sill, pairs, o = 0) {
        const l = center - span / 2,
          r = center + span / 2;
        panel(l - 0.12, r + 0.12, sill - 0.05, sill + 2.85, o, dark);
        grid(l, r, sill, sill + 2.35, pairs * 2, 1, o + 0.04, ["#1f3845", "#2a4048"], cap, 0.1);
        grid(l, r, sill + 2.35, sill + 2.78, pairs * 2, 1, o + 0.04, ["#405c6b"], trim);
        panel(l, r, sill + 0.035, sill + 0.18, o + 0.09, trim);
        for (let i = 0; i < pairs * 2; i++) {
          const x = l + (i * span) / (2 * pairs);
          panel(x + 0.07, x + span / (2 * pairs) - 0.07, sill + 1, sill + 1.06, o + 0.1, trim);
          const h = x + (i % 2 === 0 ? span / (2 * pairs) - 0.14 : 0.14);
          projection(h - 0.022, h + 0.022, sill + 0.82, sill + 1.32, o + 0.105, 0.045, cap);
        }
      }
      return { panel, projection, grid, p, doors, rail };
    }
    function finish() {
      const group = new T.Group();
      group.name = code + " surveyed exterior";
      for (const [key, { xyz, index, rgb, uv }] of Object.entries(data)) {
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
        geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
        if (uv.length) geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
        geo.setIndex(index);
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        const mesh = new T.Mesh(geo, materials[key]);
        mesh.name = code + " · " + key;
        mesh.castShadow = mesh.receiveShadow = true;
        if (key === "glass") {
          mesh.userData.landmark = code;
          mesh.userData.glazing = true;
        }
        group.add(mesh);
      }
      ctx.scene.add(group);
    }
    return { face, box, lid, column, wall, quad, finish };
  }

  function fan(g, u, v, r, h) {
    g.column(u, v, r, h, h + 0.21, "#aab4b0", 10);
    for (let k = 0; k < 10; k++) {
      const p = (i) => [u + Math.cos((i * Math.PI) / 5) * r, v + Math.sin((i * Math.PI) / 5) * r, h + 0.212];
      const c = [u, v, h + 0.212];
      g.quad(c, p(k), p(k + 1), c, k % 2 ? "#3b494b" : "#555e60");
    }
    g.lid(u - 0.11, v - 0.11, u + 0.11, v + 0.11, h + 0.217, "#7f8b88");
  }

  // Create a continuous roof with openings. Each well gets a low floor,
  // four sidewalls and a narrow weather cap. Coordinates are sorted by v.
  function roofWithWells(g, l, t, r, b, height, wells, roof, wall) {
    const { box, lid } = g;
    let previous = t;
    for (const [a, v, c, z, base, finish] of wells) {
      lid(l, previous, r, v, height, roof);
      lid(l, v, a, z, height, roof);
      lid(c, v, r, z, height, roof);
      box(a, v, c, z, base, height, wall, "concrete", null);
      lid(a, v, c, z, base + 0.015, finish);
      for (const u of [a, c]) box(u - 0.086, v, u + 0.086, z, height, height + 0.17, cap);
      for (const k of [v, z]) box(a - 0.09, k - 0.086, c + 0.09, k + 0.086, height, height + 0.17, cap);
      previous = z;
    }
    lid(l, previous, r, b, height, roof);
  }

  function obstruction(ctx, u, v, radius) {
    const [x, z] = worldXZ(u, v);
    ctx.obstacles.push({ x, z, radius });
  }
  function steps(ctx, g, pad, u, v, w, depth, count, top, west) {
    const pos = (s, t) => (west ? [u + t, v + s] : [u + s, v - t]);
    const [x, z] = worldXZ(...pos(w * 0.5, 0)),
      base = ctx.ground(x, z) - pad;
    const rise = (top - base) / count;
    for (let i = 0; i < count; i++) {
      const [l, t] = pos(0, (i * depth) / count),
        [r, b] = pos(w, ((i + 1) * depth) / count);
      const y = base + (i + 1) * rise;
      g.box(l, Math.min(t, b), r, Math.max(t, b), base - 0.6, y, "#afa99b");
      g.lid(l, Math.min(t, b), r, Math.max(t, b), y + 0.008, "#c9c4b4");
      ctx.addFloor(
        rect(l, Math.min(t, b), r, Math.max(t, b)),
        pad + y + 0.01,
        west ? "Mathematics & Computer" : "Mathematics 3",
      );
    }
  }

  function prepare(ctx) {
    const world = ctx.world,
      mc = originOf(ctx, "MC"),
      m3 = originOf(ctx, "M3");
    const qnc = originOf(ctx, "QNC"),
      m4 = originOf(ctx, "M4");
    world.areas = [...(world.areas || [])];
    world.paths = (world.paths || []).map((p) => (p.id === 186942887 ? { ...p, width: 7.25 } : p));
    const dc = originOf(ctx, "DC");
    if (dc) prepareDavis(ctx, dc);
    // Give the mapped BMH Green tree its measured canopy height. The precise
    // entries are processed before generic OSM points and de-duplicated.
    if (world.trees?.some(([x, z]) => x === -32.63 && z === -166.93))
      world.streetTrees = [...(world.streetTrees || []), [-32.63, -166.93, 0, 7.14, 2.34]];
    if (qnc) {
      const roofPart = (id, l, t, r, b, minHeight, height) =>
        world.buildings.push({
          id,
          name: "",
          short: "",
          part: true,
          pad: qnc.pad,
          ring: rect(l, t, r, b),
          minHeight,
          height,
          holes: [],
          skipRendering: true,
          tags: { building: "bridge" },
        });
      roofPart("qnc-south-canopy", -46.5, 51.22, -35.8, 56.45, 4.29, 5.21);
      roofPart("qnc-west-mechanical", -20.31, 27.82, -15.07, 38.03, 32.35, 37.65);
      roofPart("qnc-east-mechanical", 3.2, 27.82, 7.79, 38.03, 32.35, 37.65);
      roofPart("qnc-north-mechanical", -15.07, 27.82, 3.2, 31.21, 32.35, 37.46);
      for (const [l, t, r, b] of [
        [-60.7, 12.62, -51.59, 20.1],
        [-58.5, 37.49, -51.59, 56.2],
        [-51.57, 51.27, -35.87, 57.27],
      ])
        world.areas.push({
          type: "plaza",
          hardscape: true,
          name: "",
          tint: "#999991",
          ring: rect(l, t, r, b),
        });
    }
    const shed = world.buildings.find((b) => b.id === 182921021);
    if (shed && m4 && !ctx.historicalDavis) shed.skipRendering = true;
    const bridge = world.buildings.find((b) => b.id === 1027581483);
    if (bridge && mc && qnc) {
      bridge.skipRendering = true;
      bridge.minHeight = 4.75;
      bridge.height = 9.4;
    }
    // Surface minus terrain medians from the 1 m NRCan lidar.
    const heights = new Map([
      [1342934521, 18.55],
      [154056476, 18.55],
      [1029157887, 10.75],
      [182091547, 5.7],
      [1027581484, 9.55],
      [1027581485, 20.6],
      [1027581486, 26.25],
      [1027581487, 26.25],
      [1027581488, 5.6],
      [1027581489, 9.7],
      [1027581490, 11.4],
      [1027581491, 34.05],
    ]);
    for (const b of world.buildings) {
      if (heights.has(b.id)) b.height = heights.get(b.id);
      if (b.id === 1027581486) b.minHeight = 9.25;
      if (b.id === 43250630) b.height = 21.55;
    }
    if (mc) {
      // Use the game's step sampler and collision system for both entrances.
      const southEntry = rect(20.58, -11.28, 24.9, -6.5);
      mc.voids = [...(mc.voids || []), southEntry];
      // The upper floors project well past the entrance-level walls.
      for (const [id, l, t, r, b] of [
        ["west", 4.55, -83.7, 9.85, -37.12],
        ["east", 61.27, -78.31, 65.93, -34.52],
      ]) {
        const ring = rect(l, t, r, b);
        mc.voids.push(ring);
        world.buildings.push({
          id: "mc-" + id + "-portico",
          name: "",
          short: "",
          part: true,
          pad: mc.pad,
          ring,
          minHeight: 12.02,
          height: 21.55,
          holes: [],
          skipRendering: true,
          tags: { building: "bridge" },
        });
      }
      if (!world.paths.some((p) => p.id === "mc-south-entry"))
        world.paths.push({
          id: "mc-south-entry",
          type: "steps",
          name: "",
          points: [worldXZ(22.7, -5.6), worldXZ(22.7, -10.55)],
          width: 4.75,
          incline: "down",
          step_count: 10,
          handrail: "yes",
          surface: "concrete",
        });
    }
    if (!m3 || !m4 || ctx.historicalDavis) return;
    // The April 2026 orthophoto puts the western overhang approximately 7 m
    // closer to MC than the provisional outline in the old construction model.
    // Service area and the approaches visible next to the progress photos.
    world.areas.push({
      type: "plaza",
      name: "",
      hardscape: true,
      activeConstruction: true,
      tint: "#b3aaa0",
      ring: [
        [54, -146.6],
        [99, -146.6],
        [99, -133.3],
        [160, -133.3],
        [160, -105.7],
        [147, -105.7],
        [147, -84],
        [64, -84],
        [64, -104],
        [54, -104],
      ].map((p) => worldXZ(...p)),
    });
    m4.ring = lowerM4.map((p) => worldXZ(...p));
    ctx.mathSiteDatum = ctx.ground;
    m4.height = 8.3;
    const upper = world.buildings.find((b) => b.id === "math-4-upper-floors");
    if (upper) {
      upper.ring = [
        [64, -123.6],
        [148, -123.6],
        [148, -93.55],
        [96.2, -93.55],
        [96.2, -87],
        [64, -87],
      ].map((p) => worldXZ(...p));
      upper.minHeight = 8.3;
      upper.height = 27.6;
    }
    const hoist = world.buildings.find((b) => b.id === "math-4-site-1");
    if (hoist) hoist.ring = rect(133.7, -86.96, 140.3, -84.86);
    const staging = world.buildings.find((b) => b.id === "math-4-site-2");
    if (staging) staging.ring = rect(146.27, -104.68, 155.75, -102.53);
    // The bridge is closed to pedestrians, but its soffit clears the road.
    function envelope(id, l, t, r, b, minHeight, height) {
      if (world.buildings.some((part) => part.id === id)) return;
      const ring = rect(l, t, r, b),
        xs = ring.map((p) => p[0]),
        zs = ring.map((p) => p[1]);
      world.buildings.push({
        id,
        name: "",
        short: "",
        part: true,
        pad: m4.pad,
        ring,
        holes: [],
        minHeight,
        height,
        skipRendering: true,
        tags: { building: "bridge" },
        bounds: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)],
      });
    }
    envelope("m3-m4-link", 71.7, -146.7, 75, -123.5, 8.48, 13.06);
    envelope("m4-east-return", 148, -123.58, 159.03, -106.71, 8.18, 13.8);
    envelope("m4-south-overhang", 96.2, -93.55, 148, -87, 14.02, 27.6);
    envelope("m4-fence-west-north", 63.67, -123.87, 64.02, -103.32, 0, 2.1);
    envelope("m4-fence-west-south", 63.67, -98.95, 64.02, -90.12, 0, 2.1);
    envelope("m4-fence-east", 161.31, -124.54, 161.67, -116.08, 0, 2.1);
    envelope("m4-fence-north", 75.2, -124.49, 161.43, -124.06, 0, 2.1);
    envelope("m4-trailer", 162.24, -115.06, 165.48, -107.28, 0, 3.66);
    // A thin fence must not raise nearby ground to the building pad.
    for (const f of world.buildings) {
      if (!/^m4-fence-|^math-4-site-[3-6]$|^m4-trailer$/.test(f.id)) continue;
      f.pad = f.ring.reduce((total, point) => total + ctx.ground(...point), 0) / f.ring.length;
    }
    envelope("m3-penthouse-north", 58.88, -192, 93.45, -174.85, 18.52, 22.48);
    envelope("m3-penthouse-west", 61.83, -174.85, 72.21, -154.92, 18.52, 22.48);
  }

  function mathComputer(ctx, g, building) {
    const { face, box, lid } = g;
    const wall = "#b2aa9b",
      high = "#c2baaa",
      crease = "#968e84";
    const window = ["#334551", "#253946", "#445865", "#374957", "#203644"];
    const pad = building.pad,
      heightAt = (u, v) => ctx.ground(...worldXZ(u, v)) - pad;

    // Recessed brick podium, deep porticoes and the projecting south gallery.
    box(10.72, -96.5, 60.38, -11.95, -2.35, 4.15, "#845b4c", "brick");
    box(10.72, -11.95, 19.92, -9.12, -2.32, 4.15, "#845b4c", "brick");
    box(25.48, -11.95, 60.38, -9.12, -2.32, 4.15, "#845b4c", "brick");
    box(10.6, -96.54, 60.52, -9.06, 4.12, 12.2, "#857e74", "concrete");
    box(10.64, -90.1, 60.46, -9.02, 4.05, 6.15, "#938f86", "concrete");
    for (const [side, k] of [
      ["W", 10.56],
      ["E", 60.57],
    ]) {
      const f = face(side, k);
      for (const y of [3.85, 7.38, 10.55])
        f.grid(-89.1, -10.45, y, y + (y === 10.55 ? 1.26 : 1.82), 35, 1, 0.06, window, "#79786e", 0.135);
      for (const y of [5.8, 9.24]) f.projection(-89.7, -9.5, y, y + 0.2, 0, 0.48, crease);
    }
    const south = face("S", -9.02);
    south.grid(11.7, 59.2, 5.62, 7.85, 23, 1, 0.03, window, "#737267", 0.17);
    south.projection(14.41, 56.9, 7.45, 12.87, 0.02, 2, wall, "concrete");
    south.projection(14.32, 56.99, 12.75, 13.09, 0.02, 2.2, high);
    for (let i = 0; i < 17; i++) {
      const u = 15.35 + 2.53 * i;
      south.projection(u - 0.17, u + 0.17, 11.98, 12.76, 1.94, 0.27, crease);
    }
    for (const x of [6.35, 64.18])
      for (let i = 0; i <= 10; i++) {
        const v = -87.52 + i * 7.72;
        if (v > -26 || (x > 60 && v < -76)) continue;
        box(x - 0.61, v - 0.61, x + 0.61, v + 0.61, -1.45, 12.1, "#aaa394", "concrete");
        obstruction(ctx, x, v, 0.72);
      }
    for (const [dir, u] of [
      ["W", 10.72],
      ["E", 60.38],
    ]) {
      const f = face(dir, u);
      for (let v = -75.65; v < -40; v += 7.72)
        f.grid(v, v + 5.25, 0.54, 3.15, 4, 2, 0.055, window, dark, 0.075);
    }
    box(7.7, -96.54, 62.17, -90.03, 12.04, 21.55, wall, "concrete", "#8f8d84");
    box(5.06, -90.04, 65.44, -25.51, 12.04, 21.55, wall, "concrete", null);
    roofWithWells(
      g,
      5.06,
      -90.04,
      65.44,
      -25.51,
      21.55,
      [
        [29.34, -81.25, 40.87, -69.87, 18.93, "#e2e2d9"],
        [26.3, -54.67, 44.18, -36.74, 13.96, "#85847c"],
      ],
      "#918f86",
      high,
    );
    for (const y of [15.01, 18.76])
      for (const [dir, k, a, b] of [
        ["W", 44.18, -54.64, -36.79],
        ["E", 26.3, -54.64, -36.79],
        ["S", -54.67, 26.33, 44.14],
        ["N", -36.74, 26.33, 44.14],
      ]) {
        const f = face(dir, k);
        f.grid(a, b, y, y + 1.69, 12, 1, 0.02, window, "#b4ac9f", 0.11);
        for (let i = 0; i < 12; i++) {
          const x = a + (i * (b - a)) / 12;
          f.projection(x + 0.02, x + 0.13, y, y + 1.83, 0.04, 0.29, "#c7c1b4");
        }
      }
    box(10.68, -25.52, 60.49, -9.11, 12.04, 21.55, wall, "concrete", "#918f86");
    lid(5.06, -25.52, 65.44, -90, 12.01, "#787162");
    lid(10.68, -9.11, 60.49, -25.51, 12.01, "#787162");
    // White projecting concrete fins have a chamfer at their leading edges.
    function ribbon(f, l, r, n) {
      const spacing = (r - l) / n;
      for (const y of [14.42, 18.18]) {
        f.panel(l, r, y - 0.14, y + 1.98, 0.024, "#5d5c54");
        f.projection(l - 0.08, r + 0.08, y - 0.12, y + 0.015, 0.04, 0.48, "#a69d8c");
        for (let i = 0; i < n; i++) {
          const a = l + i * spacing,
            b = a + spacing;
          f.panel(a + 0.04, b - 0.04, y, y + 1.91, 0.05, window[(i + Math.floor(y)) % 5], "glass");
          f.panel(a + 0.07, a + 0.115, y, y + 1.91, 0.068, "#8a979b");
          if (i % 7 === 4 || i % 5 === 2) f.panel(a + 0.1, b - 0.05, y + 1.21, y + 1.9, 0.085, "#899497");
          const edge = a + 0.11;
          f.projection(edge, edge + 0.27, y - 0.012, y + 1.96, 0.105, 0.58, "#deded8");
          const p = f.p;
          g.quad(
            p(edge + 0.27, y, 0.69),
            p(edge + 0.27, y + 1.96, 0.69),
            p(edge + 0.49, y + 1.96, 0.14),
            p(edge + 0.49, y, 0.14),
            "#b8b9b4",
          );
        }
      }
      for (let i = 0; i <= n; i += 4) {
        const x = l + i * spacing;
        f.panel(x - 0.014, x + 0.014, 12.12, 21.47, 0.009, crease);
      }
    }
    const west = face("W", 5.06),
      east = face("E", 65.44);
    ribbon(west, -83.64, -36.61, 24);
    ribbon(face("W", 10.67), -25.38, -11.04, 9);
    ribbon(east, -78.75, -34.06, 24);
    ribbon(face("E", 60.49), -24.03, -11.22, 9);
    ribbon(face("S", -9.11), 11.87, 59.32, 29);
    ribbon(face("N", -96.54), 9.45, 60.42, 30);
    for (const [l, t, r, b, h] of [
      [0.06, -36.6, 10.84, -29.81, 26.35],
      [4.14, -30.05, 15.1, -25.52, 25.1],
      [-1.58, -29.89, 4.13, -25.52, 23.56],
      [5.04, -89.89, 17.45, -84.25, 25.41],
      [7.7, -96.57, 62.11, -90, 12.03],
      [55.54, -89.91, 64.7, -81.8, 25.51],
      [63.76, -85.64, 71.58, -78.88, 26.29],
      [66.98, -90.02, 72.68, -85.65, 23.42],
      [53.3, -29.51, 65.19, -24.09, 25.38],
      [59.58, -34.05, 66.35, -29.84, 23.36],
    ]) {
      box(l, t, r, b, -1.1, h, high, "concrete", "#969790");
      box(l - 0.06, t - 0.06, r + 0.06, b + 0.06, h - 0.035, h + 0.13, cap);
      for (const [f, a, c] of [
        [face("W", l), t, b],
        [face("S", b), l, r],
      ]) {
        for (let y = 3.9; y < h - 0.2; y += 3.78) f.panel(a, c, y, y + 0.035, 0.013, crease);
      }
    }
    // Penthouse and shafts correspond to the four level-seven OSM parts.
    for (const x of [11.14, 46.84])
      for (const v of [-81.98, -46.09]) {
        box(x, v, x + 12.74, v + 12.83, 21.49, 25.86, wall, "concrete", "#93938b");
        for (const u of [x, x + 12.74]) box(u - 0.078, v, u + 0.078, v + 12.83, 25.85, 26.03, cap);
        for (const z of [v, v + 12.83]) box(x, z - 0.081, x + 12.74, z + 0.081, 25.85, 26.03, cap);
        const f = face("W", x);
        for (let i = 0; i < 3; i++) {
          const l = v + 1.65 + i * 3.83;
          f.panel(l, l + 1.24, 22.1, 25.47, 0.024, dark);
          for (let j = 0; j < 14; j++)
            f.panel(l, l + 1.24, 22.19 + j * 0.23, 22.24 + j * 0.23, 0.054, "#687173");
        }
      }
    for (let i = 0; i < 6; i++) {
      const x = 17.68 + i * 6;
      box(x, -21.87, x + 5.92, -18.54, 21.52, 21.71, cap);
      lid(x + 0.17, -21.69, x + 5.74, -18.71, 21.73, "#283743");
    }
    // North edge condenser bank. Four small-fan housings and a return duct.
    for (const [u, count] of [
      [42.11, 3],
      [45.01, 4],
      [46.96, 4],
      [49.28, 0],
      [51.58, 4],
    ]) {
      box(u, -91.25, u + 1.51, -86.32, 21.54, 22.43, "#b4b6af", "metal", "#dedbd2");
      for (let i = 0; i < count; i++) {
        const v = -91.25 + ((i + 0.5) * 4.93) / count;
        fan(g, u + 0.75, v, 0.49, 22.43);
      }
    }
    for (const z of [-85.65, -84.95]) box(44.73, z, 56.42, z + 0.36, 21.62, 22.48, "#c0c5bd");
    // The tie is seasonal. The simulator retains the orientation-week view.
    const tower = face("W", 0.06);
    const p = (s, y, d) => tower.p(-33.18 + s, y, d);
    for (const side of [-1, 1]) {
      g.quad(
        p(0, 22.1, 0.5),
        p(side * 0.99, 22.2, 0.32),
        p(side * 0.46, 20.95, 0.29),
        p(0, 20.82, 0.52),
        "#e64786",
      );
      g.quad(
        p(0, 20.86, 0.52),
        p(side * 0.47, 20.97, 0.3),
        p(side * 1.58, 11.72, 0.35),
        p(0, 10.46, 0.6),
        side > 0 ? "#ed548e" : "#f776ae",
      );
      g.quad(
        p(0, 10.46, 0.6),
        p(side * 1.58, 11.72, 0.35),
        p(side * 1.15, 11.09, 0.38),
        p(0, 10.35, 0.55),
        "#d73d73",
      );
      tower.rail(-33.18 + side * 0.97, 22.16, -33.18 + side * 1.36, 26.29, 0.34, 0.022, "#8f8985");
    }
    const top = heightAt(8.3, -21.58);
    face("W", 10.72).doors(-21.57, 5.75, top, 3, 0.15);
    box(8.04, -25.11, 10.73, -18, -0.5, top, "#a5a096");
    ctx.addFloor(rect(8.04, -25.11, 10.73, -18), top + pad, "Mathematics & Computer");
    for (const v of [-25.16, -22.75, -20.36, -17.94]) {
      const f = face("S", v);
      const start = heightAt(3.76, v);
      f.rail(3.85, start + 0.43, 8.08, top + 0.44, 0.09, 0.33, "#6f4e3f");
      for (let i = 0; i < 6; i++) {
        const u = 3.9 + i * 0.81;
        box(
          u - 0.043,
          v - 0.052,
          u + 0.043,
          v + 0.052,
          heightAt(u, v) - 0.12,
          start + 0.39 + ((top - start) * (u - 3.85)) / 4.23,
          "#4e4c47",
        );
      }
    }
    const lower = heightAt(22.7, -10.8),
      upper = heightAt(22.7, -5.49);
    const portal = face("S", -11.95);
    portal.grid(19.93, 25.47, lower, 3.82, 6, 3, 0.042, window, trim, 0.06);
    portal.doors(22.68, 3.87, lower, 2, 0.12);
    for (const u of [20.19, 25.21]) {
      box(u - 0.155, -11.83, u + 0.155, -5.68, -2, upper + 0.1, high, "concrete");
      const f = face("E", u);
      f.rail(-11.78, upper + 1.02, -5.68, upper + 1.02, 0.02, 0.064, cap);
      for (let i = 0; i < 27; i++)
        f.projection(-11.78 + i * 0.233, -11.75 + i * 0.233, upper + 0.07, upper + 1.02, 0, 0.038, trim);
    }
    for (const u of [16.2, 18.1, 28.5, 30.4, 32.3, 34.2, 36.1]) {
      const h = heightAt(u, -8.04);
      const f = face("E", u);
      f.rail(-8.66, h + 0.69, -7.41, h + 0.69, 0.06, 0.061, "#a7adaa");
      for (const v of [-8.66, -7.41]) g.column(u + 0.03, v, 0.03, h - 0.25, h + 0.72, trim, 7);
      obstruction(ctx, u, -8, 0.38);
    }
    // Glazed third-floor connection into QNC. Its OSM collision remains.
    box(8.04, -25.58, 10.81, -3.56, 4.75, 9.38, "#859397");
    for (const [dir, k] of [
      ["W", 8.04],
      ["E", 10.81],
    ]) {
      const f = face(dir, k);
      f.grid(-25.51, -3.59, 5.19, 9.03, 14, 2, 0.042, ["#5d828c", "#416069", "#526f7a"], trim, 0.054);
      for (const y of [4.82, 9.14]) f.projection(-25.55, -3.55, y, y + 0.2, 0.02, 0.1, "#c0cbcc");
    }
    g.finish();
  }

  // M3 viewed across BMH Green. The triples of operable windows sit in a
  // contrasting five-section facade, with the centre bay set forward.
  function mathThree(ctx, g, b) {
    const { box, face, lid } = g,
      brick = "#ae5c44";
    const vision = ["#2c4755", "#233847", "#1f303e", "#426071"];
    const spandrel = ["#719f9c", "#6a9797", "#80aaa5"];
    const ink = ["#273f53", "#29495f", "#263d51"];
    const h = 18.5;
    box(55.77, -191.86, 97.35, -146.57, -1.5, h, brick, "brick", "#9d9d91");
    box(54.18, -193.12, 59.32, -186.85, -1.09, 18.92, brick, "brick", cap);
    box(55.58, -154.97, 62.21, -146.49, -1.1, 18.75, brick, "brick", cap);
    box(93.3, -193.43, 97.33, -190.6, -1.1, 18.97, brick, "brick", cap);
    box(97.35, -186.93, 101.26, -152.61, -1.1, 10.64, brick, "brick", "#8b8c89");
    // L-shaped mechanical penthouse and low fan well, visible from above.
    for (const [l, t, r, bottom, top] of [
      [58.88, -192, 93.45, -174.85, 22.46],
      [61.83, -174.85, 72.21, -154.92, 22.44],
      [80.7, -174.85, 82.95, -154.85, 20.41],
    ]) {
      box(l, t, r, bottom, h, top, "#858a89", "metal", "#a7a598");
      for (const u of [l, r]) box(u - 0.072, t, u + 0.072, bottom, top - 0.04, top + 0.17, cap);
      for (const v of [t, bottom]) box(l, v - 0.072, r, v + 0.072, top - 0.04, top + 0.17, cap);
      for (let v = t + 2; v < bottom; v += 2) face("W", l).panel(v, v + 0.034, h, top, 0.035, "#616e71");
    }
    box(63.05, -180.46, 66.61, -176.04, 22.58, 23.64, trim);
    for (let i = 0; i < 2; i++) {
      const v = -173.4 + i * 2;
      box(74, v, 79.42, v + 1.47, 18.52, 20.51, "#b7b9b1");
      for (let j = 0; j < 5; j++) {
        const u = 74.57 + j * 1.06;
        fan(g, u, v + 0.73, 0.39, 20.51);
      }
    }

    function curtain(f, l, r, mint, cols) {
      const main = mint ? spandrel : ink,
        light = mint ? spandrel : ["#9cc4d8", "#a1c2d1"];
      const dx = (r - l) / cols;
      f.grid(l, r, -0.74, 3.83, cols, 3, 0.08, vision, "#b8c7c9", 0.075);
      f.projection(l, r, 3.8, 3.95, 0.04, 0.13, cap);
      for (let j = 0; j < 3; j++) {
        const y = 3.95 + j * 4.84;
        f.grid(l, r, y, y + 1.4, cols, 1, 0.09, main, trim, 0.055, "metal");
        f.grid(l, r, y + 1.4, y + 2.53, cols, 1, 0.091, light, trim, 0.053, "metal");
        f.grid(l, r, y + 2.53, y + 3.92, cols, 1, 0.092, main, trim, 0.052, "metal");
        f.grid(l, r, y + 3.92, y + 4.84, cols, 1, 0.093, main, trim, 0.054, "metal");
        for (let i = 0; i < cols; i++) {
          const x = l + i * dx;
          const opening = x + dx * 0.13;
          f.panel(opening, x + dx * 0.87, y + 2.51, y + 3.85, 0.132, "#16242d");
          f.panel(
            opening + 0.048,
            x + dx * 0.87 - 0.048,
            y + 2.56,
            y + 3.79,
            0.146,
            vision[(j * 5 + i) % 4],
            "glass",
          );
          if ((j * 5 + i) % 6 === 1)
            f.panel(opening + 0.05, x + dx * 0.87 - 0.05, y + 3.48, y + 3.78, 0.156, "#8fa3ad");
          for (const a of [x + dx * 0.13, x + dx * 0.87])
            f.panel(a - 0.022, a + 0.022, y, y + 4.83, 0.167, trim);
        }
      }
      f.projection(l, r, h - 0.07, h + 0.055, 0.02, 0.18, cap);
    }
    box(54.1, -171.04, 55.77, -162.89, -0.95, 18.47, "#5b808c", "metal", cap);
    curtain(face("W", 55.75), -186.82, -171.08, false, 6);
    curtain(face("W", 54.1), -171.03, -162.9, true, 3);
    curtain(face("W", 55.75), -162.85, -154.98, false, 3);
    for (const [dir, v] of [
      ["N", -171.04],
      ["S", -162.89],
    ])
      face(dir, v).grid(54.09, 55.79, 0, 18.48, 1, 12, 0.046, spandrel, trim, 0.056);
    // Corner stairwell glazing wraps onto the southern wall.
    const w = face("W", 55.58),
      south = face("S", -146.49);
    w.grid(-147.81, -146.45, 1.5, 15.36, 1, 15, 0.056, vision, cap, 0.072);
    south.grid(55.55, 56.74, 1.5, 15.36, 1, 15, 0.056, vision, cap, 0.072);
    w.panel(-154.19, -153.08, 0.1, 2.4, 0.08, "#d1bfa3");
    w.panel(-153.35, -153.2, 0.87, 0.96, 0.11, dark);

    const main = face("S", -146.57);
    curtain(main, 62.21, 71.62, true, 3);
    main.grid(71.62, 75.15, 0.1, 18.4, 3, 12, 0.056, vision, trim, 0.07);
    main.grid(75.51, 90.93, 0.3, 3.3, 10, 2, 0.058, vision);
    for (let i = 0; i < 3; i++) {
      const a = 75.94 + i * 5.22;
      main.grid(a, a + 4.04, 5.08, 13.99, 4, 5, 0.062, vision, "#a9b8b6", 0.058);
      main.panel(a, a + 4.04, 5.1, 5.8, 0.106, "#849eac");
      main.grid(a + 0.18, a + 3.86, 15.05, 16.85, 2, 1, 0.062, vision);
    }
    main.panel(92.17, 93.78, -0.28, 2.77, 0.052, "#999c98");
    const entrance = 67.01;
    main.doors(entrance, 4.35, 0.16, 2, 0.184);
    main.projection(62.66, 71.17, 3.08, 3.17, 0.06, 2.06, "#95aaac");
    for (let u = 62.69; u < 71.3; u += 1.42) main.projection(u, u + 0.078, 2.94, 3.11, 0.1, 2.21, trim);
    const approach = -143.3;
    box(63.67, -146.65, 70.46, -145.45, -0.65, 0.15, "#ada99e");
    ctx.addFloor(rect(63.67, -146.65, 70.46, -145.45), b.pad + 0.16, "Mathematics 3");
    steps(ctx, g, b.pad, 63.67, approach, 6.79, 2.16, 4, 0.15, false);
    for (const u of [63.69, 67.06, 70.45]) {
      const f = face("E", u);
      const y = ctx.ground(...worldXZ(u, approach)) - b.pad;
      for (const dh of [0.56, 0.93]) f.rail(-146.51, 0.16 + dh, -143.22, y + dh, 0.06, 0.045, cap);
      for (const v of [-146.44, -145.16, -143.41]) {
        const h0 = ctx.ground(...worldXZ(u, v)) - b.pad;
        g.column(u + 0.036, v, 0.024, h0 - 0.12, h0 + 0.93, cap, 6);
      }
    }
    // Keep service elevations conservative where photographs cover only a corner.
    for (const [direction, k, start, end] of [
      ["N", -191.86, 59.39, 93.29],
      ["E", 97.35, -190.58, -148.17],
    ]) {
      const f = face(direction, k),
        count = Math.round((end - start) / 3.63),
        step = (end - start) / count;
      for (let i = 0; i < count; i++)
        for (let level = direction === "E" ? 2 : 0; level < 4; level++) {
          const u = start + step * i + 0.34,
            y = 0.64 + level * 4.44;
          f.grid(u, u + step - 0.68, y, y + 2.3, 2, 2, 0.062, vision, trim, 0.073);
        }
    }
    for (const v of [-173.11, -170.13, -166.85, -163.62, -160.38]) {
      const floor = ctx.ground(...worldXZ(52.08, v)) - b.pad;
      const f = face("S", v);
      f.rail(51.41, floor + 0.76, 52.67, floor + 0.76, 0.05, 0.056, trim);
      for (const u of [51.41, 52.67]) g.column(u, v, 0.028, floor - 0.24, floor + 0.78, trim, 7);
      obstruction(ctx, 52.03, v, 0.37);
    }
    const lawn = face("W", 54.08);
    lawn.grid(-170.98, -162.92, -0.6, 3.74, 4, 3, 0.142, vision, trim, 0.073);
    for (const s of [-175.46, -158.7]) {
      const y = ctx.ground(...worldXZ(53.53, s)) - b.pad;
      for (const u of [53.39, 53.54, 53.69, 53.84])
        box(u, s - 1.56, u + 0.132, s + 1.56, y + 0.41, y + 0.48, "#956744");
      for (const z of [s - 1.17, s + 1.17]) box(53.4, z, 53.94, z + 0.13, y - 0.24, y + 0.41, dark);
      obstruction(ctx, 53.6, s, 0.54);
    }
    g.finish();
  }

  const lowerM4 = [
    [75.6, -123.62],
    [159, -123.62],
    [159, -106.72],
    [103.68, -106.72],
    [103.68, -94],
    [96, -94],
    [91, -96],
    [76, -111],
    [73.8, -117],
    [73.8, -121],
  ];

  function mathFour(ctx, g, b) {
    const { box, lid, face, column } = g;
    const low = ["#435861", "#465e67", "#405768", "#344e57"];
    const blue = ["#4689cf", "#4284cb", "#3f83c8", "#4287c4"];
    const steel = "#b8c3c8";
    const ground = (u, v) => (ctx.mathSiteDatum || ctx.ground)(...worldXZ(u, v)) - b.pad;
    const shed = ctx.world.buildings.find((p) => p.id === 182921021);
    if (shed) {
      const pad = shed.pad - b.pad;
      box(43.33, -110.58, 49.03, -102.5, pad - 0.42, pad + 3.43, "#9e9f97", "concrete", "#616870");
      box(43.19, -110.66, 49.17, -102.42, pad + 3.43, pad + 3.59, "#bbbcb5", "metal", "#72736b");
      for (const v of [-110.3, -106.49]) {
        const f = face("E", 49.03);
        f.panel(v, v + 3.42, pad + 0.16, pad + 2.89, 0.05, "#696e6a");
        for (let i = 0; i < 22; i++)
          f.panel(v + 0.02, v + 3.41, pad + 0.24 + i * 0.12, pad + 0.276 + i * 0.12, 0.07, "#929c98");
      }
    }
    // The old two-deck MC–DC span remains exclusive to the historical view.
    // Here the narrower M3 link crosses William Tutte Way at the third floor.
    box(71.7, -146.73, 75, -123.4, 8.48, 13.06, "#c9d0cf", "metal", "#808989");
    for (const [s, k] of [
      ["W", 71.7],
      ["E", 75],
    ]) {
      const f = face(s, k);
      f.grid(-146.59, -123.55, 9.17, 12.97, 12, 3, 0.048, ["#203c53", "#31495c", "#547789"], cap, 0.061);
      f.projection(-146.59, -123.55, 8.49, 8.63, 0.02, 0.16, "#8a9898");
    }
    for (const v of [-134.6, -125.2]) {
      column(73.36, v, 0.54, -0.97, 8.44, "#c4c1b4", 16);
      box(71.6, v - 0.38, 75.1, v + 0.38, 8.09, 8.54, "#889092");
      obstruction(ctx, 73.36, v, 0.57);
    }
    // A pair of unfinished levels behind the open west colonnade.
    for (let i = 0; i < lowerM4.length; i++) {
      const [u, v] = lowerM4[i],
        [x, z] = lowerM4[(i + 1) % lowerM4.length];
      const dx = x - u,
        dz = z - v,
        length = Math.hypot(dx, dz),
        n = Math.ceil(length / 1.78);
      const p = (t, y, o) => [u + dx * t + (o * dz) / length, v + dz * t - (o * dx) / length, y];
      const sheet = (a, c, h, k, offset, color, material) =>
        g.quad(p(a, h, offset), p(a, k, offset), p(c, k, offset), p(c, h, offset), color, material);
      sheet(0, 1, -1, 8.45, 0, "#899397");
      for (const y of [-0.42, 4.23]) {
        for (let j = 0; j < n; j++) {
          sheet(
            j / n + 0.048 / length,
            (j + 1) / n - 0.048 / length,
            y,
            y + 3.87,
            0.028,
            j % 11 === 4 ? "#6a756e" : "#24353e",
            "glass",
          );
          sheet(j / n, (j + 1) / n, y + 2.19, y + 2.26, 0.062, "#9b9f9b");
        }
        sheet(0, 1, y + 0.14, y + 0.23, 0.087, "#a94e40");
      }
    }
    for (const [u, v] of [
      [65.6, -122],
      [65.6, -114.3],
      [65.6, -106.6],
      [65.6, -98.9],
      [65.6, -91.2],
      [73.4, -91.2],
      [81.2, -91.2],
      [89, -91.2],
    ]) {
      column(u, v, 0.44, -1.2, 8.38, "#bfbbad");
      column(u, v, 0.461, 0.2, 2.56, "#c4693d");
      obstruction(ctx, u, v, 0.48);
    }
    box(64, -123.6, 148, -93.55, 8.3, 14.16, "#274050", "metal", "#9a9c91");
    box(64, -93.55, 96.2, -87, 8.3, 14.16, "#274050", "metal", "#9a9c91");
    box(63.94, -123.68, 148.09, -93.52, 8.25, 8.73, "#4b8abb");
    box(63.94, -93.52, 96.2, -86.92, 8.25, 8.73, "#4b8abb");
    // The projecting south wall has two storeys, leaving the DC gallery
    // visible between tall round piers. The west corner has a lower soffit.
    const under = face("S", -93.55);
    under.grid(96.24, 147.91, 8.4, 13.59, 33, 3, 0.042, low, "#8d9293", 0.079);
    face("E", 96.2).grid(-93.53, -87.09, 8.78, 14.04, 4, 3, 0.048, low, trim, 0.062);
    for (let u = 96.8; u < 148; u += 7.8) {
      column(u, -89.16, 0.47, -1.08, 14.09, "#beb6a7", 13);
      column(u, -89.16, 0.55, 13.75, 14.12, "#9e6251", 13);
      box(u - 0.18, -93.6, u + 0.18, -87.06, 13.7, 14.12, "#b4b0a8");
      obstruction(ctx, u, -89.16, 0.5);
    }
    box(96.03, -87.25, 148.01, -86.91, 13.74, 14.17, "#c7c8c2");
    box(63.87, -123.72, 148.13, -86.87, 14.09, 14.45, steel);
    box(64, -123.6, 148, -87, 14.45, 27.48, "#3f83c3");
    box(63.74, -123.88, 148.26, -86.72, 27.48, 27.71, "#547895", "metal", "#a0a4a2");
    function punched(f, x, y, w, h, index) {
      f.projection(x - w * 0.5 - 0.107, x + w * 0.5 + 0.107, y - 0.128, y + h + 0.106, 0.05, 0.13, "#b5bac2");
      f.panel(x - w * 0.5, x + w * 0.5, y, y + h, 0.19, "#273347");
      f.panel(
        x - w * 0.5 + 0.067,
        x + w * 0.5 - 0.067,
        y + 0.07,
        y + h - 0.07,
        0.204,
        index % 6 === 0 ? "#273849" : index % 5 === 3 ? "#4b667f" : "#678daf",
        "glass",
      );
      if (w > 1.8) f.panel(x - 0.038, x + 0.038, y, y + h, 0.222, steel);
      if (h > 3) f.panel(x - w * 0.5, x + w * 0.5, y + h * 0.72, y + h * 0.72 + 0.063, 0.223, "#82989f");
    }
    function wrap(f, l, r) {
      const count = Math.ceil((r - l) / 1.47);
      for (let i = 0; i < count; i++) {
        const x = l + (i * (r - l)) / count,
          end = l + ((i + 1) * (r - l)) / count;
        f.panel(x, end, 14.45, 27.47, 0.019, blue[i % 4]);
        f.panel(x, x + 0.024, 14.5, 27.47, 0.032, "#77a7cf");
        for (const h of [15.33, 20.08, 25.86]) {
          f.projection(x - 0.066, x + 0.066, h, h + 0.132, 0.023, 0.154, "#85969e");
        }
      }
      for (let i = 0; i < 11; i++) f.panel(l, r, 15.03 + i * 1.14, 15.047 + i * 1.14, 0.041, "#71a1cd");
    }
    for (const [direction, v] of [
      ["N", -123.6],
      ["S", -87],
    ]) {
      const f = face(direction, v);
      wrap(f, 64, 148);
      for (const [x, n, pitch] of [
        [65.27, 7, 3.04],
        [89.63, 19, 3.08],
      ]) {
        for (let i = 0; i < n; i++)
          for (const y of [16.63, 21.47]) {
            const double = i === 4 && n === 7;
            punched(f, x + i * pitch, y, double ? 2.44 : 1.34, 1.86, i);
          }
      }
      f.panel(85.24, 88.31, 14.49, 27.48, 0.24, "#1f2931");
      for (let i = 0; i < 4; i++) f.panel(85.24 + i * 0.99, 85.31 + i * 0.99, 14.49, 27.48, 0.27, steel);
      if (direction === "N") {
        f.panel(75.21, 148, 8.77, 14.06, 0.05, "#3f86cb");
        for (let i = 0; i < 16; i++) punched(f, 77.73 + i * 4.5, 9.01, 2.6, 4.58, i + 3);
        f.grid(64.21, 71.57, 8.78, 14.03, 5, 3, 0.12, low, "#829299", 0.074);
      } else {
        f.grid(64.12, 96.12, 8.78, 14.03, 19, 3, 0.09, low, trim, 0.065);
        // Short white return and exposed steel around the material opening.
        f.panel(64.25, 78.99, 14.47, 27.25, 0.251, "#d9d9d2");
        openBay(f, 73.16, 80.45, 14.65, 26.29);
        for (const u of [66.75, 70.42])
          for (const y of [16.57, 21.46])
            f.grid(u - 0.76, u + 0.76, y, y + 1.93, 1, 1, 0.306, low, "#494c50", 0.071);
        for (let u = 98; u < 147; u += 2.14) f.projection(u, u + 0.043, 14.45, 15.34, 0.07, 0.089, "#a0abae");
      }
    }
    // End-wall openings at the DC loading side are still being infilled
    // in the fall construction photos. White sheathing and bare metal studs.
    const end = face("E", 148);
    wrap(end, -123.6, -87);
    for (const v of [
      -121.51, -117.43, -114.57, -110.37, -107.37, -104.26, -101.1, -97.6, -94.44, -91.16, -88.3,
    ])
      for (const y of [16.63, 21.47]) punched(end, v, y, 1.29, 1.93, Math.floor(-v));
    function openBay(f, l, r, h, top) {
      f.panel(l, r, h, top, 0.29, "#22242b");
      for (let s = l; s < r; s += 0.52) f.projection(s, s + 0.048, h, top, 0.31, 0.091, steel);
      for (const y of [h + 0.19, top - 0.22]) f.projection(l, r, y, y + 0.093, 0.32, 0.094, steel);
    }
    end.panel(-123.43, -114.04, 14.47, 27.33, 0.243, "#dddeda");
    openBay(end, -115.9, -110.22, 19.92, 26.11);
    openBay(end, -122.85, -111.39, 14.62, 19.5);
    for (const v of [-121.39, -118.38]) {
      end.panel(v - 0.82, v + 0.82, 21.37, 23.45, 0.288, "#2a303b");
      if (v < -120) end.grid(v - 0.63, v + 0.63, 21.5, 23.29, 1, 1, 0.309, low, steel, 0.049);
    }
    for (let v = -123.55; v < -87; v += 4.5) end.projection(v, v + 0.082, 27.46, 28.47, 0.12, 0.098, steel);
    end.projection(-123.57, -87.12, 28.38, 28.48, 0.12, 0.098, steel);
    // Projecting glass return facing the service road, behind the fence.
    box(148.01, -123.58, 159.02, -106.7, 8.18, 13.78, "#303842", "metal", "#9ba29f");
    for (const [f, l, r] of [
      [face("E", 159.02), -123.58, -106.73],
      [face("N", -123.58), 148.5, 159.03],
    ]) {
      f.grid(l, r, 4.22, 13.73, Math.round((r - l) / 1.16), 3, 0.128, low, "#6e7d80", 0.093);
      f.projection(l, r, 3.62, 4.24, 0.06, 0.17, "#517fb5");
      f.projection(l, r, 13.67, 13.86, 0.07, 0.11, steel);
      for (let s = l; s < r; s += 2.84) f.projection(s, s + 0.05, 13.78, 14.87, 0.02, 0.06, "#ad987f");
      for (const y of [14.28, 14.84]) f.projection(l, r, y, y + 0.059, 0.09, 0.061, "#a2917d");
    }
    {
      const f = face("W", 64);
      wrap(f, -123.6, -87);
      for (const [i, v] of [-121.46, -116.8, -112.16, -107.5, -102.87, -95.8, -91.37].entries())
        for (const y of [16.63, 21.47]) punched(f, v, y, i === 1 ? 2.77 : 1.42, 1.88, i);
      f.grid(-123.57, -87.06, 8.75, 14.14, 20, 3, 0.075, low, "#83949d", 0.058);
      f.panel(-123.53, -87.09, 8.78, 10.23, 0.119, "#557782");
      for (let i = 0; i < 21; i++)
        f.panel(-123.6 + i * 1.83, -123.56 + i * 1.83, 8.75, 14.13, 0.15, "#596a71");
      f.panel(-123.53, -119.3, 8.74, 14.1, 0.188, "#212630");
      for (let j = 0; j < 5; j++)
        f.projection(-123.52, -119.29, 8.75 + j * 0.58, 8.84 + j * 0.58, 0.2, 0.064, "#bc9262");
    }
    // Roof lights in the deck, based on the 2026 overhead survey.
    for (const [x, v, w, d] of [
      [78, -116, 6, 6.4],
      [105.7, -115.8, 5.4, 6],
      [117.7, -116.8, 8.1, 6.2],
      [132, -115.6, 2.8, 11],
    ]) {
      box(x, v, x + w, v + d, 27.7, 27.98, "#808b8d", "metal", "#364551");
      for (let i = 0; i < w; i += 1.44) lid(x + i, v, x + i + 0.061, v + d, 28, "#c1c4c3");
    }
    // Keep mobile work platforms and screening on the site side of walks.
    for (const [u1, v1, u2, v2] of [
      [72.7, -92.25, 83, -92.25],
      [88, -92.25, 99, -92.25],
      [101.2, -101.5, 101.2, -94.3],
      [68.8, -116, 68.8, -105],
      [63.72, -124, 71.38, -124],
      [75.2, -124, 161.44, -124],
      [161.58, -124.34, 161.58, -116.11],
      [63.84, -123.87, 63.84, -103.32],
      [63.84, -98.95, 63.84, -90.12],
    ]) {
      const f = face(u1 === u2 ? "W" : "N", u1 === u2 ? u1 : v1);
      const l = u1 === u2 ? v1 : u1,
        r = u1 === u2 ? v2 : u2;
      const count = Math.ceil((r - l) / 3.02);
      for (let i = 0; i < count; i++) {
        const a = l + (i * (r - l)) / count,
          c = l + ((i + 1) * (r - l)) / count;
        const p = f.p((a + c) * 0.5, 0, 0),
          y = ground(p[0], p[1]);
        f.projection(a, c, y - 0.56, y + 0.38, 0, 0.37, "#aaa99f");
        const screen = u1 === 63.84 || u1 === 75.2 || u1 === 161.58;
        f.panel(a, c, y + 0.29, y + 1.89, 0.053, screen ? "#344a43" : "#273437");
        for (let h = 0.49; h < 1.88; h += 0.29) f.panel(a, c, y + h, y + h + 0.016, 0.061, "#6e807e");
        for (let s = a + 0.29; s < c; s += 0.34) f.panel(s, s + 0.017, y + 0.3, y + 1.89, 0.065, "#768581");
        f.projection(a, a + 0.04, y + 0.31, y + 2.08, 0.07, 0.05, trim);
        f.panel(a, c, y + 1.88, y + 1.93, 0.069, steel);
        if (u1 === 63.72) obstruction(ctx, p[0], p[1], 1.3);
      }
    }
    // White portable site office visible from General Services. Its position
    // and the movable fence sections represent the fall construction phase.
    const trailer = ground(163.67, -111.1);
    box(162.24, -115.06, 165.48, -107.28, trailer + 0.43, trailer + 3.54, "#d1d4d1");
    box(162.17, -115.13, 165.55, -107.21, trailer + 3.54, trailer + 3.68, "#b4b9b8");
    const office = face("E", 165.48);
    for (let z = -114.94; z < -107.36; z += 0.32)
      office.panel(z, z + 0.021, trailer + 0.51, trailer + 3.52, 0.02, "#9da4a1");
    office.panel(-114.39, -113.25, trailer + 0.43, trailer + 2.91, 0.046, "#9ca3aa");
    office.panel(-114.34, -113.3, trailer + 0.49, trailer + 2.86, 0.064, "#e1e0da");
    office.panel(-114.13, -113.57, trailer + 1.92, trailer + 2.55, 0.084, "#293b44", "glass");
    office.grid(-112.18, -110.33, trailer + 1.68, trailer + 2.63, 2, 1, 0.054, low, steel, 0.083);
    for (const v of [-114.44, -111.08, -107.96])
      box(162.53, v, 165.22, v + 0.28, trailer - 0.23, trailer + 0.45, "#5a5f5b");
    for (let i = 0; i < 3; i++)
      box(165.48, -114.88, 166.38 - 0.3 * i, -112.9, trailer + i * 0.14, trailer + (i + 1) * 0.14, "#989e9e");
    // Mobile lift seen between west columns, behind the contractor fence.
    {
      const u = 66.75,
        v = -117,
        y = ground(u, v),
        orange = "#d97832";
      box(u - 0.81, v - 1.51, u + 0.81, v + 1.52, y + 0.23, y + 0.85, orange);
      for (const x of [u - 0.74, u + 0.74])
        for (const z of [v - 1.08, v + 1.07])
          box(x - 0.155, z - 0.32, x + 0.155, z + 0.32, y - 0.06, y + 0.55, "#323a3c");
      for (const x of [u - 0.55, u + 0.52]) {
        const f = face("E", x);
        for (let i = 0; i < 3; i++) {
          const h = y + 0.88 + i * 0.61;
          f.rail(v - 1.21, h, v + 1.19, h + 0.61, 0.071, 0.113, "#909d9c");
          f.rail(v - 1.21, h + 0.61, v + 1.19, h, 0.071, 0.113, "#a5a19a");
        }
        for (const a of [v - 1.24, v, v + 1.23])
          f.projection(a, a + 0.079, y + 2.75, y + 3.82, 0, 0.091, orange);
        for (const h of [y + 3.3, y + 3.82]) f.projection(v - 1.26, v + 1.31, h, h + 0.068, 0, 0.091, orange);
      }
      box(u - 0.68, v - 1.29, u + 0.69, v + 1.34, y + 2.65, y + 2.83, orange);
      obstruction(ctx, u, v, 0.91);
    }
    // Existing M4 site collision IDs 1 and 2 are the hoist and pallet staging.
    for (let h = 1; h < 24; h += 3.1) {
      box(133.7, -86.96, 140.3, -84.86, h, h + 0.17, "#a89072");
      for (const u of [134, 137, 140]) {
        const s = face("S", -84.91);
        if (u < 140) {
          s.rail(u, h, u + 3, h + 3.1, 0.12, 0.055, steel);
          s.rail(u + 3, h, u, h + 3.1, 0.12, 0.055, steel);
          s.rail(u, h + 1, u + 3, h + 1, 0.15, 0.068, "#bc693e");
        }
        column(u, -84.91, 0.06, h - 1.2, h + 3.1, steel, 6);
        column(u, -86.89, 0.06, h - 1.2, h + 3.1, steel, 6);
        face("E", u).rail(-86.87, h, -84.88, h + 3.07, 0.07, 0.059, steel);
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = 146.3 + 3.44 * i;
      box(x, -104.6, x + 2.5, -102.58, 0, 1.87, "#b5b5b1");
      for (let j = 0; j < 8; j++)
        box(x - 0.04, -104.67, x + 2.54, -102.53, 0.21 * j, 0.21 * j + 0.03, "#7b817e");
    }
    g.finish();
  }

  function quantumNano(ctx, g, b) {
    const { box, face, lid } = g;
    const steel = "#c6ced0",
      grey = "#93999a";
    const clear = ["#274858", "#384f60", "#3e5964", "#526775"];
    const amber = ["#e2682a", "#da5824", "#bf4921", "#ea702d"];
    const glass = ["#7899b2", "#869fb4", "#849db1", "#7c9ab0", "#8da6bd"];
    function louvers(f, l, r, h, top, cols, color) {
      f.panel(l, r, h, top, 0.036, color);
      for (let i = h + 0.03; i < top; i += 0.126) f.panel(l, r, i, i + 0.038, 0.062, "#a2a5a4");
      for (let i = 0; i <= cols; i++) {
        const x = l + ((r - l) * i) / cols;
        f.panel(x - 0.037, x + 0.037, h, top, 0.088, steel);
      }
    }
    // Low shared cleanroom. The orange is light-filtering glass.
    const stone = "#6f696a";
    box(-51.56, 12.55, 16.29, 51.34, -2, 8.36, stone, "brick", "#8a9392");
    box(-35.88, 51.34, 16.27, 57.61, -2, 9.43, "#807f78", "concrete", "#818784");
    lid(-35.71, 51.49, 16.13, 57.49, 9.46, "#6f7359");
    for (const v of [51.38, 57.52]) box(-35.82, v - 0.073, 16.21, v + 0.073, 9.43, 9.66, cap);
    for (const u of [-9.42, -7.06, -4.7]) {
      box(u, 52.37, u + 1.92, 55.11, 9.46, 10.68, "#9a9e9d");
      fan(g, u + 0.92, 53.74, 0.68, 10.68);
    }
    box(-32.43, 57.61, -24.82, 61.36, -1.98, 9.43, "#878683", "concrete");
    const clean = face("W", -51.56);
    clean.grid(12.55, 19.99, -0.55, 8.4, 5, 4, 0.05, clear, "#7e8686", 0.07);
    const floorAt = (u, v) => ctx.ground(...worldXZ(u, v)) - b.pad;
    const sill = floorAt(-52.19, 16.31);
    clean.doors(16.31, 4.62, sill, 2, 0.14);
    box(-52.52, 13.52, -51.54, 19.13, sill - 0.36, sill + 0.026, "#b7b5ab");
    ctx.addFloor(rect(-52.54, 13.52, -51.55, 19.13), b.pad + sill + 0.026, "Quantum Nano Centre");
    clean.projection(13.46, 19.23, 2.94, 3.15, 0.17, 1.31, trim);
    clean.grid(20.02, 32.55, -0.56, 3.04, 7, 1, 0.046, amber, "#615d59", 0.076, "metal");
    clean.projection(19.9, 32.6, 3.04, 3.28, 0.02, 0.22, "#aba6a0");
    for (let i = 0; i < 29; i++) {
      const y = i * 0.31 - 0.65;
      const start = y < 3.17 ? 32.75 : 20.15;
      clean.panel(start, 51.28, y, y + 0.012, 0.018, "#9a9591");
      const count = Math.floor((51.28 - start) / 1.04);
      for (let j = 0; j < count; j++) {
        const a = start + j * 1.04;
        const id = (i * 37 + j * 13 + i * j * 3) % 89;
        if (id < 48) continue;
        clean.panel(
          a + 0.012,
          a + 1.025,
          y + 0.014,
          y + 0.303,
          0.027,
          ["#6b6563", "#787270", "#625e5f", "#89827c", "#665f5f", "#a39789"][id % 6],
        );
      }
    }
    box(-50.1, 20.22, -30.11, 50.12, 8.36, 11.48, "#8e9293", "metal", "#aaaead");
    lid(-49.97, 20.37, -30.25, 50.01, 11.5, "#707953");
    for (let i = 0; i < 100; i++) {
      const u = -49.9 + ((i * 143) % 211) * 0.089,
        v = 20.7 + ((i * 79) % 217) * 0.13;
      lid(u, v, u + 0.75, v + 0.48, 11.516, i % 2 ? "#7d865e" : "#656d50");
    }
    for (const u of [-49.99, -30.21]) box(u - 0.11, 20.23, u + 0.11, 50.12, 11.46, 11.68, steel);
    for (const v of [20.33, 50.03]) box(-50.1, v - 0.11, -30.11, v + 0.11, 11.45, 11.69, steel);
    // Loading side and covered doors at the south end of the west wall.
    const service = face("S", 51.34),
      end = face("W", -35.88);
    service.grid(-46.38, -44.61, -0.49, 2.63, 2, 2, 0.073, clear);
    service.doors(-42.9, 2.69, -0.39, 1, 0.11);
    service.panel(-40.61, -36.16, -0.59, 3.56, 0.048, "#384146");
    for (let y = 0.06; y < 3.49; y += 0.22) service.panel(-40.61, -36.16, y, y + 0.035, 0.064, "#566365");
    service.projection(-46.46, -35.8, 4.29, 5.21, 0.04, 5.06, "#41464b");
    service.projection(-50.61, -35.89, 5.15, 8.29, 0.038, 1.6, "#5d656d");
    for (let u = -50.55; u < -35.97; u += 0.27) service.panel(u, u + 0.063, 5.2, 8.29, 1.696, "#374351");
    for (let v = 51.47; v < 57.56; v += 0.24) end.panel(v, v + 0.062, 5.21, 9.42, 0.071, "#5f6668");
    for (const u of [-46.3, -41.03, -36.51]) {
      const y = floorAt(u, 55.84);
      g.column(u, 55.84, 0.083, y - 0.27, 4.36, trim);
      obstruction(ctx, u, 55.84, 0.135);
    }
    // Planted island and bollards by the service-road crossing.
    const bedY = floorAt(-55.07, 30.1);
    box(-57.86, 22.16, -54.32, 36.56, bedY - 0.28, bedY + 0.17, "#5e6361", "concrete", "#433d2c");
    for (let i = 0; i < 23; i++) {
      const x = -57.13 + (i % 3) * 1.04 + 0.22 * Math.sin(i * 7),
        v = 22.89 + Math.floor(i / 3) * 1.77 + 0.58 * Math.cos(i * 8);
      const scale = 0.67 + 0.3 * Math.cos(i * 1.72),
        h = bedY + 0.82 + 0.58 * scale;
      const point = (j, f, y) => [
        x + Math.cos((j * Math.PI) / 4) * f * scale,
        v + Math.sin((j * Math.PI) / 4) * f * scale,
        y + Math.sin(13 * i + j * 8) * 0.12,
      ];
      for (let j = 0; j < 8; j++) {
        const c = point(j, 0.24, h + 0.26),
          a = point(j, 1.21, h - 0.51),
          d = point(j + 1, 1.21, h - 0.51);
        g.quad(
          a,
          d,
          point(j + 1, 0.24, h + 0.26),
          c,
          ["#547348", "#6c823c", "#566b35", "#57663a"][(i + j) % 4],
        );
        g.quad(a, d, point(j + 1, 0.59, bedY + 0.1), point(j, 0.59, bedY + 0.1), "#384e35");
        const shade = ["#536944", "#4d6b38", "#657f46", "#697046", "#3e6732"];
        for (let k = 0; k < 5; k++) {
          const theta = j + 0.13 + k * 0.19,
            sway = Math.sin(i * 3.1 + k * j * 2.8);
          const h0 = h - 0.31 + 0.42 * sway,
            rad = 0.64 + k * 0.16;
          const w = point(theta, rad, h0);
          g.quad(
            w,
            point(theta - 0.13, rad + 0.21, h0 + 0.07),
            point(theta + 0.05, rad + 0.36, h0 + 0.22),
            point(theta + 0.16, rad + 0.19, h0 + 0.15),
            shade[(j + k + i) % 5],
          );
        }
      }
      obstruction(ctx, x, v, 0.61);
    }
    for (const v of [37.25, 38.48, 39.71]) {
      const y = floorAt(-54.19, v);
      g.column(-54.19, v, 0.122, y - 0.15, y + 0.92, steel);
      obstruction(ctx, -54.19, v, 0.13);
    }
    louvers(face("W", -50.1), 20.27, 50.04, 8.42, 11.47, 13, "#696f73");
    louvers(face("S", 50.12), -50.03, -30.15, 8.42, 11.47, 9, "#747878");
    face("S", 57.61).grid(-24.77, 10.77, 0.15, 3.45, 17, 2, 0.08, clear);
    face("S", 61.36).doors(-28.8, 4, 0.03, 2, 0.08);
    // One-storey west terrace and projecting IQC glass bar.
    box(-78.61, -4.67, -61.73, 12.51, -1.16, 5.53, "#b8ad9f", "concrete", "#878883");
    const terrace = face("S", 12.51);
    terrace.grid(-78.59, -61.72, -0.19, 5.5, 10, 3, 0.025, clear, "#3c5359", 0.074);
    terrace.grid(-78.52, -61.93, -0.45, 3.15, 10, 1, 0.089, amber, "#654d43", 0.061, "metal");
    face("W", -78.61).grid(-4.57, 12.41, -0.34, 5.36, 10, 3, 0.034, clear, "#394952", 0.083);
    face("N", -4.67).grid(-78.54, -61.72, -0.29, 5.36, 10, 3, 0.045, clear, "#394952", 0.083);
    terrace.panel(-78.59, -61.72, 5.07, 5.52, 0.131, "#35414b");
    for (let i = 0; i <= 10; i++)
      terrace.projection(-78.61 + i * 1.68, -78.56 + i * 1.68, 5.49, 6.54, 0.02, 0.051, trim);
    terrace.panel(-78.6, -61.72, 6.44, 6.51, 0.087, dark);
    box(-61.75, -8.81, -41.61, 12.52, -1.42, 9.2, "#405969");
    box(-41.61, -8.81, 0.23, 12.52, -1.42, 20.61, "#4c6878");
    box(0.22, -3.72, 12.5, 20.31, -1.42, 20.54, "#536277");
    box(-24.81, 12.53, 0.22, 20.29, -1.49, 20.6, "#4b606e");
    box(12.46, 6, 18.89, 20.35, -1.2, 9.42, "#696f6c", "concrete");
    face("E", 18.89).grid(6.06, 20.33, -0.32, 9.34, 9, 4, 0.05, clear);
    face("E", 18.89).doors(12.8, 4.29, 0.025, 2, 0.15);
    face("E", 18.89).projection(7.73, 17.53, 3.11, 3.33, 0.17, 0.95, trim);
    face("W", -61.75).grid(-8.85, 12.44, -0.51, 9.21, 13, 4, 0.086, clear, grey);
    face("S", 12.52).grid(-61.71, -24.82, -0.36, 9.2, 22, 4, 0.089, clear, "#555f65", 0.083);
    for (const u of [-60.08, -50.71, -41.34, -31.97])
      box(u, 11.95, u + 0.6, 12.75, -0.94, 9.27, "#b4afa4", "concrete");
    face("N", -8.81).grid(-61.69, -41.62, 0.06, 9.22, 12, 4, 0.023, clear, grey);
    face("N", -8.81).grid(-41.53, 0.24, -0.41, 20.6, 25, 9, 0.043, clear, grey);
    box(-64.32, -8.84, -41.59, 12.58, 9.21, 26.16, "#3b5366", "metal", "#9f9f96");
    for (const [u, t, v, z] of [
      [-64.36, -8.9, -41.58, -8.75],
      [-64.37, -8.81, -64.21, 12.58],
      [-41.59, -4.1, 12.41, -3.89],
      [12.33, -3.92, 12.49, 20.34],
      [-64.29, 12.44, -24.83, 12.58],
      [-24.82, 20.21, 12.44, 20.35],
    ])
      box(u, t, v, z, 26.1, 26.44, steel);
    box(-56.43, -8.39, -53.95, -4.56, 26.16, 27.19, "#808888");
    for (let i = 0; i < 6; i++) lid(-56.26, -8.19 + i * 0.58, -54.05, -7.82 + i * 0.58, 27.22, "#586169");
    for (const [u, v, h] of [
      [-48.31, -30.42, 9.32],
      [-22.03, -7.24, 27.16],
    ]) {
      box(u, 15.87, v, 19.72, h - 1.11, h, "#687779", "metal", "#a8b7b9");
      for (let x = u + 0.15; x < v; x += 1.23) lid(x, 15.91, x + 0.057, 19.71, h + 0.035, "#e1e0d7");
    }
    box(-41.59, -3.96, 12.48, 12.59, 9.21, 26.16, "#33424b", "metal", "#9a9c97");
    box(-24.79, 12.59, 12.45, 20.34, 9.21, 26.16, "#465866", "metal", "#989990");
    // Alternating vertical strips continue around the IQC cantilever.
    function iqc(f, l, r, pairs, levels = 4) {
      const width = (r - l) / pairs;
      for (let i = 0; i < pairs; i++) {
        const x = l + i * width;
        const y = levels * 4.23 + 9.2;
        f.grid(
          x,
          x + width * 0.55,
          9.23,
          y,
          1,
          levels * 2,
          0.043,
          ["#7797a8", "#8da8b9", "#82a5b5"],
          "#728189",
          0.039,
          "metal",
        );
        f.grid(
          x + width * 0.55,
          x + width,
          9.23,
          y,
          1,
          levels * 2,
          0.046,
          ["#263447", "#1b3346", "#3c5669"],
          "#36495a",
          0.042,
          "metal",
        );
        for (let j = 0; j < 2; j++) {
          const h = 10.04 + 4.23 * j;
          f.panel(x + width * 0.57, x + width * 0.98, h, h + 2.1, 0.096, clear[(i + 3 * j) % 4], "glass");
          if ((j + i) % 3 === 2) f.panel(x + width * 0.58, x + width * 0.97, h, h + 0.34, 0.13, dark);
        }
        f.projection(x, x + 0.056, 9.21, y, 0.071, 0.13, "#27394a");
      }
      f.projection(l, r, 9.15, 9.29, 0.01, 0.16, "#697780");
      f.projection(l, r, 9.2 + 4.23 * levels, 9.31 + 4.23 * levels, 0.01, 0.16, trim);
    }
    iqc(face("W", -64.32), -8.84, 12.58, 11);
    iqc(face("N", -8.84), -64.32, -41.58, 12);
    iqc(face("S", 12.58), -64.33, -47.12, 9);
    iqc(face("S", 12.59), -47.13, -24.8, 12, 3);
    iqc(face("E", 12.5), -3.65, 20.35, 12, 3);
    face("S", 12.59).panel(-47.09, -24.79, 21.95, 26.16, 0.087, "#232f3b");
    for (let i = 0; i < 20; i++)
      face("S", 12.59).panel(-47.09, -24.8, 22 + i * 0.206, 22.05 + i * 0.206, 0.112, "#4d565e");
    // Five stacked floors hang behind the paired steel exoskeleton. The two
    // inclined pieces meeting each horizontal run share endpoints in elevation.
    box(-29.78, 20.06, 16.25, 46.73, 8.26, 34.06, "#778d9c", "metal", null);
    roofWithWells(
      g,
      -29.78,
      20.06,
      16.25,
      46.73,
      34.06,
      [[-22.72, 25.86, 8.91, 40.34, 32.25, "#818383"]],
      "#aaaca6",
      "#a3aaa6",
    );
    box(1.76, 46.71, 8.69, 48.28, 9.37, 34.05, "#a8afb2");
    box(8.62, 46.72, 12.36, 50.65, 9.38, 34.04, "#9ca8af");
    face("S", 50.65).grid(8.75, 12.26, 10.22, 33.99, 3, 9, 0.044, clear);
    function lattice(f, l, r, n) {
      const pitch = (r - l) / (n - 0.35),
        hw = pitch * 0.197;
      const bottom = 9.56,
        dy = 4.82;
      f.grid(l, r, 8.42, 34.04, n * 7, 5, 0.041, glass, "#536978", 0.038);
      for (let j = 1; j < 5; j++)
        for (let i = 1; i < n * 7; i += 4) {
          const x = l + ((r - l) * i) / (n * 7),
            y = 8.65 + j * 5.13;
          f.panel(x, x + 0.98, y, y + 0.48, 0.092, "#567184");
          f.panel(x + 0.039, x + 0.94, y + 0.073, y + 0.454, 0.108, "#8fa5b4", "glass");
        }
      function girder(a, y, c, z) {
        for (const depth of [0.49, 1.01]) f.rail(a, y, c, z, depth, 0.17, steel);
      }
      function joint(x, y) {
        f.projection(x - 0.126, x + 0.126, y - 0.135, y + 0.135, 0.1, 1.03, "#9ca6a9");
        f.panel(x - 0.075, x + 0.075, y - 0.081, y + 0.081, 1.14, cap);
      }
      for (let row = 0; row <= 5; row++) {
        const y = bottom + (5 - row) * dy;
        const even = row % 2 === 0;
        for (let i = 0; i < n; i++) {
          const x = l + pitch * (0.325 + i),
            a = x - hw,
            c = x + hw;
          if (even) {
            girder(a, y, c, y);
            joint(a, y);
            joint(c, y);
          } else {
            const left = x - pitch * 0.5 + hw,
              right = x + pitch * 0.5 - hw;
            girder(a, y + dy, left, y);
            girder(c, y + dy, right, y);
            if (row < 5) {
              girder(a, y - dy, left, y);
              girder(c, y - dy, right, y);
            }
            if (i < n - 1) girder(right, y, left + pitch, y);
            joint(right, y);
            joint(left, y);
          }
        }
      }
    }
    lattice(face("W", -29.78), 20.07, 46.71, 3);
    lattice(face("S", 46.73), -29.77, 16.24, 5);
    lattice(face("E", 16.25), 20.4, 46.71, 3);
    face("E", 16.25).grid(20.38, 46.68, -0.36, 8.39, 16, 4, 0.045, clear);
    face("N", 20.06).grid(-29.74, 16.22, 20.52, 34, 28, 4, 0.052, glass);
    // Twin three-stack banks with lateral returns and adjoining ducts.
    for (const x of [-20.65, 3.11]) {
      box(x, 30.01, x + 4.21, 37.31, 32.24, 35.18, "#aeb4b0");
      box(x + 0.25, 30.25, x + 1.78, 37, 35.18, 35.77, steel);
      for (let i = 0; i < 3; i++) {
        const v = 31.45 + 2.31 * i;
        g.column(x + 2.84, v, 0.84, 35.12, 37.19, cap, 12);
        fan(g, x + 2.84, v, 0.84, 37.16);
      }
    }
    for (const l of [-15.76, -6.35]) {
      box(l, 26.73, l + 8.92, 34.95, 32.23, 34.42, "#9da59f", "metal", "#cfcec1");
      box(l, 34.73, l + 8.92, 35.72, 33.02, 34.13, "#c1c3b7");
      for (let i = 0; i < 3; i++) {
        const x = l + 1.54 + i * 2.83;
        g.column(x, 29.37, 0.89, 34.4, 37.45, cap);
        fan(g, x, 29.37, 0.86, 37.43);
      }
    }
    for (const v of [35.8, 38.9]) box(-20.64, v, 6.21, v + 0.52, 32.48, 33.08, "#a7b8ba");
    g.finish();
  }

  // South of the atrium entrances the west and east roof steps are offset.
  // Both reach the third level at v=-27.6. The west link crosses over a path.
  const dcTerraces = [
    { side: "W", l: 157.72, r: 169.63, split: -43.48 },
    { side: "E", l: 211.84, r: 224.35, split: -38.44 },
  ];
  function prepareDavis(ctx, dc) {
    const { buildings, areas } = ctx.world;
    const template = buildings.find((p) => p.id === "dc-spine-roof");
    if (!template) return;
    function volume(id, l, t, r, b, minHeight, height) {
      const ring = rect(l, t, r, b);
      const part = buildings.find((p) => p.id === id);
      if (part) Object.assign(part, { ring, minHeight, height });
      else buildings.push({ ...template, id, ring, minHeight, height });
    }
    const cut = (...args) => {
      const ring = rect(...args);
      dc.voids.push(ring);
      dc.renderVoids.push(ring);
    };
    dc.height = 11.6;
    volume("dc-spine-roof", 169.6, -106.5, 182.73, 13.9, 11.56, 16.05);
    volume("dc-east-spine", 197.62, -106.5, 211.82, 13.9, 11.56, 16.05);
    for (const { l, r, side, split } of dcTerraces) {
      cut(l - 0.3, -52.35, r + 0.3, -27.6);
      volume("dc-lower-" + side, l, -52.08, r, split, 0, 4.2);
      volume("dc-middle-" + side, l, split, r, -27.6, 0, 7.76);
    }
    cut(130.36, -35.2, 157.73, -31.39);
    volume("dc-west-link", 130.59, -34.99, 157.85, -31.8, 4.15, 7.95);
    volume("dc-west-door-canopy", 166.15, -62.28, 169.72, -57.72, 3.18, 3.52);
    volume("dc-east-door-canopy", 211.69, -62.28, 215.19, -57.72, 3.18, 3.52);
    volume("dc-east-transom", 211.78, -62.35, 211.97, -57.65, 2.48, 3.21);
    volume("dc-west-transom", 169.44, -62.35, 169.62, -57.65, 2.48, 3.21);
    // Keep a continuous floor beneath the stair galleries while stopping
    // the third-person camera at the underside of each first landing.
    volume("dc-west-gallery-landing", 170.41, -65.6, 173.12, -54.15, 3.53, 3.84);
    volume("dc-east-gallery-landing", 208.28, -65.6, 210.99, -54.15, 3.53, 3.84);
    areas.push({
      type: "plaza",
      name: "",
      hardscape: true,
      tint: "#ada49c",
      ring: [
        [211.79, -67.1],
        [235.58, -72],
        [240.6, -72],
        [240.6, -54.05],
        [233.12, -54.05],
        [230.02, -52],
        [211.8, -52],
      ].map((p) => worldXZ(...p)),
    });
  }

  function davis(ctx, g, building) {
    const { box, face, lid, column, quad } = g;
    const red = "#ba2540",
      gold = "#edb644",
      plaster = "#c9bda8",
      bronze = "#a59783";
    const vision = ["#254654", "#2f505b", "#3c6066", "#364f55"];
    const base = (u, v) => ctx.ground(...worldXZ(u, v)) - building.pad;
    // Two high strips flank a pair of recessed flat roofs. Light-coloured
    // rooftop duct returns continue the curved pipes in the existing atrium.
    for (const [l, r] of [
      [174.41, 182.73],
      [197.62, 206.69],
    ]) {
      box(l, -106.52, r, 13.88, 11.59, 16.02, "#92978c", "metal", "#918f86");
      for (const u of [l + 0.04, r - 0.04]) box(u - 0.076, -106.52, u + 0.076, 13.88, 16, 16.19, "#abb1a3");
      for (const v of [-105.9, -102.12, -66.78, -53.6, 9.1, 13.7])
        box(l, v - 0.069, r, v + 0.069, 16.02, 16.155, "#b5b4a8");
      for (const v of [-102.6, -78.1, -48.9, -29.2, -9.2, 10.6]) {
        const x = l < 190 ? l + 1.76 : r - 1.76;
        box(x - 0.75, v - 0.71, x + 0.75, v + 0.71, 16.015, 17.04, "#a5acaa", "metal", "#c1c4bc");
      }
    }
    box(182.68, -66.8, 197.66, -53.59, 11.72, 16.03, "#8d8d83", "metal", "#969588");
    for (const v of [-66.73, -53.66]) box(182.78, v - 0.081, 197.56, v + 0.081, 16.03, 16.19, cap);
    for (const [t, b] of [
      [-106.51, -66.8],
      [-53.57, 13.83],
    ]) {
      lid(182.72, t, 197.63, b, 11.69, "#82847b");
      for (let v = t + 3.2; v < b - 1; v += 4.7) lid(182.76, v, 197.6, v + 0.025, 11.706, "#626e66");
    }
    for (const [u, v] of [
      [188.4, -96.3],
      [192.1, -90.4],
      [188.9, -78.7],
      [194.2, -46.8],
    ]) {
      box(u - 0.26, v - 0.36, u + 0.26, v + 0.36, 11.67, 12.11, "#8d9491", "metal", "#d8d9cf");
    }
    // Tinted windows in the stair-stepped wings, bronze ribbing and rolled
    // corners. Roof changes come from the surface raster and the orthophoto.
    const levels = [
      [0, 4.19],
      [4.18, 7.8],
      [7.79, 11.65],
    ];
    for (const { side, l, r, split } of dcTerraces) {
      const outer = side === "E" ? r : l;
      const projected = face(side, outer);
      const starts = [-52.08, split, -27.6];
      for (let i = 0; i < 3; i++) {
        const t = starts[i],
          b = starts[i + 1] || -24;
        const [y, h] = levels[i],
          sill = y + (i ? 0.49 : 0.16);
        const direction = side === "E" ? 1 : -1,
          radius = i < 2 ? 0.47 : 0;
        const a = l + (direction < 0 ? radius : 0),
          c = r - (direction > 0 ? radius : 0);
        const lip = h - (i ? 1.38 : 1.57),
          front = face("N", t);
        if (i < 2) {
          const baseLevel = i ? y : -1.32;
          box(a, t, c, -27.46, baseLevel, h, plaster, "concrete", "#77796f");
          box(
            direction > 0 ? c : l,
            t + radius,
            direction > 0 ? r : a,
            -27.46,
            baseLevel,
            h,
            plaster,
            "concrete",
            "#77796f",
          );
          const centre = outer - direction * radius;
          function arc(level, off, k) {
            const angle = (Math.PI * k) / 10;
            return [
              centre + direction * (radius + off) * Math.sin(angle),
              t + radius - (radius + off) * Math.cos(angle),
              level,
            ];
          }
          for (let k = 0; k < 5; k++) {
            const segment = (y1, y2, off, color) =>
              quad(arc(y1, off, k), arc(y2, off, k), arc(y2, off, k + 1), arc(y1, off, k + 1), color);
            segment(baseLevel, lip, 0, plaster);
            segment(lip, h - 0.13, 0.05, bronze);
            segment(h - 0.16, h + 0.01, 0.098, "#364143");
            for (let level = lip + 0.03; level < h - 0.18; level += 0.101)
              segment(level, level + 0.036, 0.065, "#756e62");
            const axis = [centre, t + radius, h];
            quad(axis, arc(h, 0.068, k), arc(h, 0.068, k + 1), axis, "#646863");
          }
        } else {
          front.panel(l, r, y, h, 0.005, plaster, "concrete");
        }
        function band(f, lo, hi) {
          f.panel(lo, hi, lip, h - 0.13, 0.05, bronze);
          for (let v = lip + 0.03; v < h - 0.18; v += 0.101) {
            f.panel(lo, hi, v, v + 0.034, 0.064, "#756e62");
            f.panel(lo, hi, v + 0.034, v + 0.054, 0.067, "#beb6a3");
          }
          f.projection(lo, hi, h - 0.16, h + 0.01, 0.013, 0.085, "#364143");
          f.panel(lo, hi, lip - 0.06, lip, 0.04, "#e0dbcc");
        }
        band(front, a, c);
        if (i < 2) band(projected, t + radius, -27.65);
        for (const [a, c] of side === "E"
          ? [
              [l + 0.45, l + 3.28],
              [l + 4.19, l + 6.98],
              [l + 7.81, r - 0.68],
            ]
          : [
              [l + 1.95, l + 3.45],
              [l + 4.78, l + 6.35],
              [l + 7.74, r - 1.55],
            ])
          front.grid(a, c, sill, lip - 0.057, Math.round((c - a) / 1.28), 1, 0.058, vision, "#a9b3af", 0.052);
        if (i === 0) {
          projected.grid(t + 1.09, t + 5.48, sill, lip - 0.062, 3, 1, 0.053, vision, trim, 0.063);
          for (let v = t + 0.48; v < b - 0.15; v += 0.78)
            projected.panel(v, v + 0.019, 0, lip, 0.03, "#99917e");
        } else if (i === 1) {
          for (let v = t + 0.77; v < b - 2.02; v += 4.68)
            projected.grid(
              v,
              Math.min(v + 2.72, b - 0.26),
              y + 0.49,
              lip - 0.055,
              2,
              1,
              0.051,
              vision,
              trim,
              0.063,
            );
        }
      }
      // Red bicycle stands line both sides of the entrance plazas.
      const racks =
        side === "E"
          ? [
              [215.8, 220.8, -53.15],
              [222.5, 228.7, -53.2],
              [216.35, 222.6, -65.3],
              [223.5, 229.7, -67.1],
            ]
          : [
              [149.24, 154.76, -65],
              [155.8, 160.18, -65.03],
              [156.9, 161.7, -53.2],
              [163.55, 166.5, -53.19],
            ];
      for (const [a, c, v] of racks) {
        const y = base((a + c) * 0.5, v);
        for (const z of [v - 0.36, v + 0.36]) box(a, z - 0.026, c, z + 0.026, y - 0.088, y + 0.06, "#9e2d32");
        box(a, v - 0.024, c, v + 0.024, y + 0.49, y + 0.55, red);
        for (let u = a; u < c; u += 0.95) {
          const rack = face("E", u);
          for (const d of [-0.36, 0.36]) rack.rail(v + d, y + 0.032, v, y + 0.53, 0, 0.027, red);
          obstruction(ctx, u, v, 0.27);
        }
      }
    }

    // The western breezeway passes below an enclosed upper link.
    box(130.59, -34.99, 157.88, -31.79, 4.15, 7.95, "#8e8b79", "metal", "#737669");
    for (const [dir, v] of [
      ["S", -31.79],
      ["N", -34.99],
    ]) {
      const f = face(dir, v);
      f.grid(130.65, 157.82, 4.86, 6.97, 15, 1, 0.035, vision, trim, 0.084);
      for (let y = 7.05; y < 7.91; y += 0.13) f.panel(130.65, 157.87, y, y + 0.025, 0.036, "#696b5d");
      f.projection(130.58, 157.88, 7.84, 8, 0.015, 0.09, trim);
    }

    for (const d of [-1, 1]) {
      const x = d < 0 ? 169.6 : 211.8;
      const direction = d < 0 ? "W" : "E",
        f = face(direction, x);
      // The curtain wall is transparent. Add visible gallery decks, dark
      // spandrels and yellow guardrails behind it, keeping the arcade clear.
      for (const v of [-91.73, -81.97, -74.3, -47.91, -38.44, -29.36, -18.04, -9.37, 0.23]) {
        f.panel(v, v + 1.47, 0.05, 10.54, -0.09, "#364047");
        const arc = (t) => [x - d * (d < 0 ? 4.86 : 5.19) * (1 - Math.cos(t)), 10.5 + 5.5 * Math.sin(t)];
        for (let k = 0; k < 8; k++) {
          const [a, h] = arc((k * Math.PI) / 16),
            [b, y] = arc(((k + 1) * Math.PI) / 16);
          quad(
            [a - d * 0.09, v, h - 0.07],
            [a - d * 0.09, v + 1.47, h - 0.07],
            [b - d * 0.09, v + 1.47, y - 0.07],
            [b - d * 0.09, v, y - 0.07],
            "#364047",
          );
        }
      }
      for (const h of [3.84, 7.56, 11.22]) {
        f.projection(-65.6, -54.15, h - 0.31, h, -3.52, 2.71, "#828b81");
        f.panel(-65.58, -54.16, h - 0.19, h - 0.095, -0.79, "#b8b9a8");
        f.rail(-65.57, h + 0.95, -54.19, h + 0.95, -0.88, 0.055, gold);
        for (let v = -65.5; v < -54.08; v += 1.61) f.rail(v, h, v, h + 0.96, -0.88, 0.031, gold);
      }
      // Stairs visible through both glass facades. These upper galleries
      // are a visual layer over the existing playable ground-floor hall.
      for (let j = 0; j < 2; j++) {
        const y = 3.85 + j * 3.72;
        for (const dh of [0, 0.47, 0.96]) {
          f.rail(-64.51, y + 3.71 + dh, -56.1, y + dh, -1.71, dh ? 0.052 : 0.24, dh ? gold : "#8f947b");
        }
        for (let i = 0; i < 8; i++) {
          const a = -64.49 + i * 1.19,
            h = y + 3.69 - i * 0.523;
          f.rail(a, h, a, h + 0.96, -1.71, 0.039, gold);
        }
        for (let i = 0; i < 20; i++) {
          const a = -64.49 + i * 0.42,
            h = y + 3.7 - i * 0.185;
          f.projection(a, a + 0.42, h - 0.19, h, -3.28, 1.51, "#898e81");
        }
      }
      // Canopy braced by tie rods. Fixed sidelights flank the 4.6 m aisle.
      f.projection(-62.39, -57.61, 3.19, 3.41, 0.01, 3.48, red);
      f.projection(-62.32, -57.68, 3.415, 3.502, 0.07, 3.35, "#9e7d74");
      f.projection(-62.35, -57.65, 2.48, 2.64, 0.03, 0.14, "#2d373d");
      f.grid(-62.33, -57.67, 2.65, 3.19, 4, 1, 0.031, ["#233946"], dark);
      for (const v of [-63.43, -56.57]) {
        f.doors(v, 2.18, 0.04, 1, 0.33);
        f.projection(v - 1.14, v + 1.14, 2.91, 3.36, 0.24, 0.21, "#26353b");
      }
      for (const z of [-62.37, -57.63]) {
        const post = x + d * 3.24;
        column(post, z, 0.104, -0.15, 3.35, red);
        column(post, z, 0.168, -0.16, 0.18, "#a89982");
        obstruction(ctx, post, z, 0.14);
        const sx = x + d * 0.6;
        column(sx, z, 0.166, -0.09, 9.42, red);
        obstruction(ctx, sx, z, 0.17);
        const rod = face("S", z);
        rod.rail(sx, 5.85, post, 3.44, 0.06, 0.101, red);
        rod.rail(sx, 7.8, sx + d * 1.53, 7.8, 0.046, 0.081, red);
        rod.rail(sx, 8.55, sx + d * 1.53, 7.82, 0.014, 0.025, "#79332e");
        for (const [u, h] of [
          [sx, 5.86],
          [post, 3.51],
        ]) {
          box(u - 0.14, z - 0.105, u + 0.14, z + 0.105, h - 0.128, h + 0.128, red);
          rod.panel(u - 0.069, u + 0.069, h - 0.067, h + 0.067, 0.119, "#84343c");
        }
        for (const h of [5.82, 7.76, 8.5, 9.25]) column(sx, z, 0.182, h, h + 0.075, red);
      }
      const mast = d < 0 ? 159.1 : 222.56,
        v = -55.73;
      column(mast, v, 0.184, -0.3, 9.58, red);
      column(mast, v, 0.308, -0.3, 0.29, "#9a9385");
      column(mast, v, 0.208, 9.38, 9.84, "#92293d", 14);
      obstruction(ctx, mast, v, 0.26);
      const lamp = face("N", v);
      lamp.rail(mast, 7.42, mast - d * 2.29, 7.42, 0.034, 0.082, red);
      lamp.rail(mast, 8.43, mast - d * 2.23, 7.47, 0.011, 0.021, "#883b3c");
      box(mast - d * 2.35 - 0.127, v - 0.09, mast - d * 2.35 + 0.127, v + 0.09, 7.37, 7.47, "#ede4c9");
    }
    g.finish();
  }

  function build(ctx) {
    const T = ctx.THREE;
    const standard = (color, roughness, metalness, map = null) =>
      new T.MeshStandardMaterial({
        color,
        roughness,
        metalness,
        map,
        side: T.DoubleSide,
        vertexColors: true,
      });
    const palette = {
      glass: standard("#ffffff", 0.26, 0.16),
      brick: standard("#ffffff", 0.88, 0.0, surface(T, "brick")),
      concrete: standard("#ffffff", 0.93, 0.0, surface(T, "concrete")),
      metal: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    };
    const builders = { MC: mathComputer, M3: mathThree, M4: mathFour, QNC: quantumNano, DC: davis };
    for (const [code, model] of Object.entries(builders)) {
      const b = originOf(ctx, code);
      if (b) model(ctx, batch(ctx, code, b.pad, palette), b);
    }
  }
  window.WaterlooMath = { prepare, build };
})();
