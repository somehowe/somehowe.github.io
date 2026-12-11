/* Georeferenced central campus additions. See survey/central.md for evidence. */
(() => {
  "use strict";

  // One indexed mesh per local group. Each quad keeps a hard normal at its edges.
  function localMesh(THREE, scene, name, landmark, map = null) {
    const positions = [],
      uv = [],
      colours = [],
      glazing = [],
      index = [],
      palette = new Map();
    const glass = new Set([
      "#547282",
      "#628997",
      "#698f9f",
      "#436371",
      "#6991a0",
      "#7897a1",
      "#5c8891",
      "#5c818b",
      "#547884",
      "#57828e",
      "#628b91",
      "#365361",
      "#2f5054",
      "#285054",
      "#769298",
    ]);
    function quad(a, b, c, d, colour) {
      const i = positions.length / 3;
      if (!palette.has(colour)) palette.set(colour, new THREE.Color(colour).toArray());
      const rgb = palette.get(colour);
      if (landmark) {
        const g = glass.has(colour) ? 1 : 0;
        glazing.push(g, g, g, g);
      }
      if (map) {
        const ux = b[0] - a[0],
          uz = b[2] - a[2],
          width = Math.max(0.001, Math.hypot(ux, uz));
        for (const p of [a, b, c, d])
          uv.push(((p[0] - a[0]) * ux + (p[2] - a[2]) * uz) / (1.28 * width), p[1] / 1.28);
      }
      positions.push(...a, ...b, ...c, ...d);
      colours.push(...rgb, ...rgb, ...rgb, ...rgb);
      index.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    function prism(low, high, colour) {
      quad(low[3], low[2], low[1], low[0], colour);
      quad(high[0], high[1], high[2], high[3], colour);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        quad(low[i], low[j], high[j], high[i], colour);
      }
    }
    function box(x, y, z, w, h, d, colour, angle = 0) {
      const s = Math.sin(angle),
        c = Math.cos(angle);
      const plane = (v) =>
        [
          [1, 1],
          [1, -1],
          [-1, -1],
          [-1, 1],
        ].map(([u, t]) => [x + (w * c * u + d * s * t) / 2, y + v, z + (d * c * t - w * s * u) / 2]);
      prism(plane(-h / 2), plane(h / 2), colour);
    }
    function bar(a, b, width, colour) {
      const dir = new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize();
      const u = (Math.abs(dir.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0))
        .cross(dir)
        .normalize();
      const v = dir.clone().cross(u);
      const cap = (p) =>
        [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ].map(([s, t]) =>
          new THREE.Vector3()
            .fromArray(p)
            .addScaledVector(u, (width * s) / 2)
            .addScaledVector(v, (width * t) / 2)
            .toArray(),
        );
      prism(cap(a), cap(b), colour);
    }
    function finish() {
      if (!positions.length) return;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
      if (landmark) geometry.setAttribute("glazing", new THREE.Float32BufferAttribute(glazing, 1));
      if (map) geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const material = new THREE.MeshStandardMaterial({
        map,
        side: THREE.DoubleSide,
        vertexColors: true,
        roughness: 0.82,
        metalness: 0.018,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      if (landmark) mesh.userData.landmark = landmark;
      scene.add(mesh);
    }
    return { box, bar, quad, finish };
  }

  // Local x follows the facade, +z faces out. Keep all placement in campus metres.
  function frame(batch, x0, y0, z0, yaw) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    function pt(x, y, z) {
      return [x0 + c * x + s * z, y0 + y, z0 - s * x + c * z];
    }
    function box(x, y, z, w, h, d, colour, rotation = 0) {
      batch.box(...pt(x, y, z), w, h, d, colour, yaw + rotation);
    }
    function quad(a, b, c, d, colour) {
      batch.quad(pt(...a), pt(...b), pt(...c), pt(...d), colour);
    }
    function panel(x1, x2, y1, y2, z, colour) {
      quad([x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z], colour);
    }
    function bar(a, b, width, colour) {
      batch.bar(pt(...a), pt(...b), width, colour);
    }
    return { pt, box, bar, panel, quad };
  }

  // Project gravel, paving and furniture onto the terrain. Keep paths free at
  // both ends and at the transverse brick path between the two pairs of tables.
  function artsQuad(world, ground, batch, obstacles, addFloor) {
    const b = world.buildings.find((b) => b.short === "DP" && !b.part);
    const path = world.paths.find((p) => p.id === 572462128);
    if (!b || !path) return;
    const [[x0, z0], [x1, z1]] = path.points;
    const span = Math.hypot(x1 - x0, z1 - z0),
      yaw = Math.atan2(x1 - x0, z1 - z0);
    const axis = frame(batch, x0, 0, z0, yaw);
    function grade(pt) {
      return ground(pt[0], pt[2]);
    }
    function block(pt, radius) {
      obstacles.push({ x: pt[0], z: pt[2], radius });
    }
    const brush = (x, z, dy = 0.032) => {
      const p = axis.pt(x, 0, z);
      p[1] = grade(p) + dy;
      return p;
    };
    function stripe(l, r, s, t, colour, dy) {
      batch.quad(brush(l, s, dy), brush(l, t, dy), brush(r, t, dy), brush(r, s, dy), colour);
    }
    const width = Math.min(path.width || 2.4, 2.21);
    const rainbow = ["#7a43a5", "#2492ce", "#469954", "#ffce20", "#f17e32", "#ca2f3c"];
    // The campus photos show a chevron at one end. Its exact length and
    // the spacing of the expansion joints are inferred from the path width.
    const start = 12.19,
      end = span - 3.47;
    function border(x) {
      return start + 1.908 + 1.16 * (1 - (2 * Math.abs(x)) / width);
    }
    for (let i = 0; i < 6; i++) {
      const l = width * (i / 6 - 0.5),
        r = width * ((i + 1) / 6 - 0.5);
      batch.quad(
        brush(l, border(l)),
        brush(l, start + 3.111),
        brush(r, start + 3.111),
        brush(r, border(r)),
        rainbow[i],
      );
    }
    for (let s = start + 3.111; s < end; s += 2.65) {
      const t = Math.min(s + 2.65, end);
      for (let i = 0; i < 6; i++) {
        const l = width * (i / 6 - 0.5),
          r = width * ((i + 1) / 6 - 0.5);
        stripe(l, r, s, t, rainbow[i]);
      }
      stripe(-width / 2, width / 2, s, s + 0.012, "#7d746b", 0.036);
    }
    const arrow = ["#302e31", "#844b3b", "#83cadc", "#eea8c0", "#eee7df", "#f6d844"];
    for (let n = 0; n < arrow.length; n++) {
      const s = start + 0.318 * (arrow.length - n - 1),
        t = s + 0.318;
      for (const side of [-1, 1]) {
        const edge = (side * width) / 2;
        const cell = [brush(0, s + 1.16), brush(edge, s), brush(edge, t), brush(0, t + 1.16)];
        batch.quad(...(side < 0 ? cell : cell.reverse()), arrow[n]);
      }
    }
    batch.quad(
      brush(-width / 2, start),
      brush(0, start + 1.16),
      brush(width / 2, start),
      brush(0, start),
      "#f6d844",
    );

    for (let i = 0; i < 32; i++) {
      const p = (j, r) =>
        brush(r * Math.cos((j * Math.PI) / 16), start + 0.445 + r * Math.sin((j * Math.PI) / 16), 0.051);
      batch.quad(p(i, 0.204), p(i + 1, 0.204), p(i + 1, 0.246), p(i, 0.246), "#753596");
    }
    function table(x, s, t) {
      const mid = (s + t) / 2,
        L = t - s;
      const centre = axis.pt(x, 0, mid);
      const { box } = frame(batch, centre[0], grade(centre), centre[2], yaw);
      const frameColour = "#efb922";
      // Gray timber planks with inset yellow brackets beneath the seats.
      const wood = ["#a39a8b", "#a59e92", "#958c80", "#b8ae9b"];
      for (let i = 0; i < 7; i++) box((i - 3) * 0.107, 0.78, 0, 0.098, 0.056, L, wood[i % 4]);
      for (const side of [-1, 1]) {
        for (let i = -1; i <= 1; i++) box(side * 0.696 + i * 0.094, 0.462, 0, 0.087, 0.055, L, wood[(i + 2) % 4]);
        box(side * 0.696, 0.399, 0, 0.12, 0.079, L - 0.16, frameColour);
      }
      const supports = Math.max(2, Math.ceil(L / 1.86));
      for (let i = 0; i < supports; i++) {
        const z = (L - 0.6) * (i / (supports - 1) - 0.5);
        box(0, 0.7, z, 0.73, 0.106, 0.1, frameColour);
        box(0, 0.337, z, 1.62, 0.089, 0.1, frameColour);
        for (const side of [-1, 1]) {
          box(side * 0.28, 0.395, z, 0.09, 0.612, 0.1, frameColour);
          box(side * 0.69, 0.163, z, 0.085, 0.445, 0.1, frameColour);
        }
      }
      // The gaps between consecutive picnic tables are also pedestrian aisles.
      // Use individual rows of blockers so a single large radius cannot close them.
      const count = Math.ceil(L / 0.62);
      for (let i = 0; i < count; i++) {
        const z = s + ((i + 0.5) * L) / count;
        for (const dx of [-0.565, 0, 0.565]) block(axis.pt(x + dx, 0, z), 0.28);
      }
    }
    for (const side of [-1, 1]) {
      for (const [s, t] of [
        [13.88, 16.63],
        [17.48, 22.68],
        [23.9, 29.16],
        [30.12, 32.89],
      ])
        table(side * 2.22, s, t);
    }

    for (const side of [-1, 1]) {
      const x1 = 3.147 * side,
        x2 = 4.85 * side;
      for (let z = start + 0.61; z < end - 0.37; z += 1.12) {
        stripe(x1, x2, z, Math.min(z + 1.12, end - 0.37), "#66533c", 0.039);
      }
      grasses(
        axis,
        Math.min(x1, x2),
        Math.max(x1, x2),
        start + 0.61,
        end - 0.37,
        (x, z) => brush(x, z, 0.038)[1],
        6.4,
        0.311,
      );
    }
    // The plinth parallels Two Row Path, distinct from the slightly skewed deck.
    const location = [209.15, 216.89],
      angle = 2.217;
    const elevation = ground(...location);
    const plinth = frame(batch, location[0], elevation, location[1], angle);
    plinth.box(0, 0.243, 0, 8.39, 0.708, 0.434, "#bfb9ab");
    plinth.box(0, 0.587, 0, 8.42, 0.064, 0.448, "#cdc7b9");
    for (let t = -2.1; t <= 2.11; t += 2.1) plinth.box(t, 0.28, 0, 0.013, 0.59, 0.436, "#948f84");
    plinth.box(0, 0.642, 0, 8.03, 0.066, 0.196, "#464442");
    plinth.box(-1.113, 1.736, 0, 5.61, 0.023, 0.095, "#2d2a27");
    for (let i = 0; i <= 5; i++) plinth.box(-3.875 + i * 1.08, 1.736, 0, 0.015, 0.102, 0.066, "#595553");
    for (let x = -3.92; x <= 3.92; x += 0.54) block(plinth.pt(x, 0, 0), 0.29);
    waterlooLetters((a, b, c, d) => plinth.quad(a, b, c, d, "#191818"));

    const deckBase = ground(195.32, 219.13) - 0.094;
    const deck = frame(batch, 195.32, deckBase, 218.28, -0.144);
    const northEdge = (x) => -5.45 - 0.291 * x;
    const southEdge = (x) => 6.12 - 0.155 * x;
    const left = -5.419;
    const right = 5.4;
    const outline = [
      [left, northEdge(left)],
      [right, northEdge(right)],
      [right, southEdge(right)],
      [left, southEdge(left)],
    ];
    // Close the visible gap under the board ends on the low side of the lawn.
    for (let i = 0; i < outline.length; i++) {
      const [a, b] = outline[i],
        [c, d] = outline[(i + 1) % outline.length];
      deck.quad([a, 0.012, b], [c, 0.012, d], [c, -0.42, d], [a, -0.42, b], "#72634f");
    }
    addFloor?.(
      outline.map(([x, z]) => {
        const [east, , south] = deck.pt(x, 0, z);
        return [east, south];
      }),
      deckBase + 0.143,
      "Arts Quad terrace",
    );
    // Parallel planks cut back to the angled northern walk.
    for (let i = 0; i < 88; i++) {
      const x = -5.36 + i * 0.123;
      const start = northEdge(x),
        end = southEdge(x);
      deck.box(
        x,
        0.069,
        (start + end) / 2,
        0.117,
        0.148,
        end - start,
        ["#9e917f", "#a69681", "#958671", "#a7937b", "#a08c72"][i % 5],
      );
    }
    deck.box(5.525, -0.105, -0.55, 0.322, 0.598, 12.37, "#c4bbaa");
    deck.box(5.54, 0.2, -0.55, 0.352, 0.061, 12.37, "#dbd6c8");
    // Two concrete end walls with yellow insets frame the triangle of lawn
    // behind the sign. Keep the full length of Two Row Path clear.
    function seatWall(outline) {
      const centre = outline.reduce(([x, z], [u, v]) => [x + u / 4, z + v / 4], [0, 0]);
      const height = ground(...centre) + 0.448;
      const lip = outline.map(([x, z]) => [x, height, z]);
      for (let i = 0; i < 4; i++) {
        const a = lip[i],
          b = lip[(i + 1) % 4];
        batch.quad(a, b, [b[0], height - 0.86, b[2]], [a[0], height - 0.86, a[2]], "#b2ab9c");
        const count = Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.55);
        for (let j = 0; j < count; j++) {
          const t = (j + 0.5) / count;
          block([a[0] * (1 - t) + b[0] * t, 0, a[2] * (1 - t) + b[2] * t], 0.12);
        }
      }
      batch.quad(...lip, "#d0c9bb");
      const inset = lip.map(([x, y, z]) => [
        x * 0.705 + centre[0] * 0.295,
        y + 0.015,
        z * 0.705 + centre[1] * 0.295,
      ]);
      batch.quad(...inset, "#edc61d");
      block([centre[0], 0, centre[1]], 0.7);
    }
    seatWall([
      [201.92, 211.26],
      [205.19, 211.09],
      [205.78, 210.02],
      [203.83, 207.67],
    ]);
    seatWall([
      [213.09, 226.67],
      [217.54, 226.78],
      [216.78, 224.54],
      [215.96, 223.46],
    ]);
    function chair(x, z, angle) {
      const { box, bar, pt } = frame(batch, x, deckBase + 0.143, z, angle);
      const white = "#e9dabe";
      for (let i = -3; i <= 3; i++) {
        const xx = i * 0.073,
          yy = (0.039 * i * i) / 3;
        bar([xx, 0.29, -0.21], [xx, 1.01 - yy, -0.5], 0.065, white);
      }
      for (let i = 0; i < 6; i++) box(0, 0.35 + 0.02 * i, -0.18 + 0.087 * i, 0.61, 0.05, 0.081, white);
      for (const side of [-1, 1]) {
        box(0.328 * side, 0.625, 0, 0.124, 0.055, 0.64, white);
        box(0.31 * side, 0.297, 0.175, 0.055, 0.59, 0.094, white);
        bar([0.28 * side, 0.033, -0.48], [0.28 * side, 0.427, 0.272], 0.081, white);
      }
      block(pt(0, 0, 0), 0.38);
    }
    function umbrella(x, z, rotation) {
      const { box, bar, pt, quad } = frame(batch, x, deckBase + 0.143, z, rotation);
      const black = "#343130";
      box(0, 0.035, 0, 0.64, 0.07, 0.64, "#736e64");
      box(0, 1.823, 0, 0.094, 3.59, 0.094, black);
      box(0, 3.448, 0, 0.185, 0.104, 0.185, black);
      box(0, 2.51, 0, 0.161, 0.12, 0.161, "#474138");
      block(pt(0, 0, 0), 0.16);
      // Square tensile fabric. The perimeter curves in toward the centre
      // between tips and the corners rise gently toward the canopy peak.
      const point = (side, step, t) => {
        const angle = (side * Math.PI) / 2;
        const u = step / 4 - 1,
          v = 1 - 0.081 * (1 - u * u);
        return [
          (u * Math.cos(angle) + v * Math.sin(angle)) * 2.233 * t,
          3.638 - 1.021 * t - 0.105 * (1 - u * u) * t,
          (v * Math.cos(angle) - u * Math.sin(angle)) * 2.233 * t,
        ];
      };
      for (let side = 0; side < 4; side++) {
        for (let i = 0; i < 8; i++) {
          const a = (t) => point(side, i, t),
            b = (t) => point(side, i + 1, t);
          quad(a(0), a(0.67), b(0.67), b(0), "#ffcf21");
          quad(a(0.67), a(1), b(1), b(0.67), i % 4 === 0 ? "#ffce20" : "#ffcb18");
        }
        const mid = point(side, 0, 0.61);
        mid[1] -= 0.084;
        const tip = point(side, 0, 1);
        tip[1] -= 0.028;
        bar([0, 3.44, 0], mid, 0.044, black);
        bar(mid, tip, 0.044, black);
        bar([0, 2.51, 0], mid, 0.04, black);
        bar([0, 3.427, 0], point(side, 4, 1), 0.029, black);
      }
    }
    for (const [x, z] of [
      [192.08, 218.63],
      [197.29, 215.12],
      [198.18, 220.34],
    ]) {
      umbrella(x, z, -0.144);
      for (let i = 0; i < 4; i++) {
        const theta = (i * Math.PI) / 2 + 0.41;
        chair(x + 1.375 * Math.sin(theta), z + 1.375 * Math.cos(theta), Math.PI + theta);
      }
    }
    for (const [x, z] of [
      [205.8, 212.21],
      [212.92, 221.9],
      [183.92, 231.23],
      [173.32, 228.5],
      [164.84, 227.55],
    ]) {
      const lamp = frame(batch, x, ground(x, z), z, 0);
      const black = "#222625";
      lamp.box(0, 1.956, 0, 0.083, 3.55, 0.083, black);
      lamp.box(0, 0.279, 0, 0.222, 0.11, 0.222, black);
      for (let i = 0; i < 12; i++) {
        const p = (j, r, y) => [r * Math.cos((j * Math.PI) / 6), y, r * Math.sin((j * Math.PI) / 6)];
        lamp.quad(
          p(i, 0.232, -0.11),
          p(i + 1, 0.232, -0.11),
          p(i + 1, 0.223, 0.247),
          p(i, 0.223, 0.247),
          "#b9b3a5",
        );
        lamp.quad(p(i, 0.223, 0.247), p(i + 1, 0.223, 0.247), [0, 0.247, 0], [0, 0.247, 0], "#ccc6b6");
        lamp.quad(p(i, 0.32, 4.115), p(i + 1, 0.32, 4.115), p(i + 1, 0.246, 3.99), p(i, 0.246, 3.99), black);
        lamp.quad(p(i, 0.32, 4.115), p(i + 1, 0.32, 4.115), [0, 4.128, 0], [0, 4.128, 0], black);
        lamp.quad(p(i, 0.246, 3.99), p(i + 1, 0.246, 3.99), [0, 3.98, 0], [0, 3.98, 0], "#eee5ce");
        if (i % 3 === 0) lamp.bar([0, 3.67, 0], p(i, 0.236, 3.995), 0.023, black);
      }
      block([x, 0, z], 0.214);
    }
    // Low slatted benches at the planted edge east of the Porter ramp.
    for (const [x, z] of [
      [160.06, 223.74],
      [164.37, 221.76],
    ]) {
      const seat = frame(batch, x, ground(x, z), z, 0.457);
      for (let i = 0; i < 6; i++) {
        const tint = ["#999184", "#a9a091", "#a79a8c"][i % 3];
        seat.box(0, 0.449, -0.211 + i * 0.088, 2.158, 0.053, 0.081, tint);
        if (i < 4) seat.box(0, 0.628 + i * 0.092, -0.272 - i * 0.019, 2.158, 0.082, 0.061, tint);
      }
      for (const side of [-1, 1]) {
        const u = 0.78 * side;
        seat.box(u, 0.214, 0, 0.169, 0.427, 0.391, "#a29a8b");
        seat.bar([u, 0.409, -0.235], [u, 0.963, -0.358], 0.059, "#514e42");
      }
      for (let i = -1; i <= 1; i++) block(seat.pt(i * 0.729, 0, 0), 0.318);
    }
  }

  /**
   * Freestanding letters at the Arts Quad. The counters on R, A and O go
   * all the way through the sign. No downloaded font, bitmap or wordmark.
   * emit() takes four surface corners [x, y, z] in sign-local metres.
   */
  function waterlooLetters(emit) {
    const widths = {
      W: 1.29,
      A: 1.01,
      T: 0.85,
      E: 0.71,
      R: 0.88,
      L: 0.72,
      O: 1.0,
      U: 0.91,
      N: 0.92,
      I: 0.24,
      V: 1.01,
      S: 0.82,
      Y: 0.93,
      F: 0.73,
      " ": 0.4,
    };
    function line(word, x0, bottom, height, depth, spacing) {
      for (const letter of word) {
        const width = widths[letter];
        const p = (x, y, side) => [x0 + x * width * height, bottom + y * height, side * depth * 0.5];
        // Rectangle or skewed stroke between two pairs of endpoints.
        function stroke(a, b, c, d) {
          const front = [a, b, c, d].map((q) => p(q[0], q[1], 1));
          const back = [a, b, c, d].map((q) => p(q[0], q[1], -1));
          emit(...front);
          emit(...back.slice().reverse());
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            emit(front[j], front[i], back[i], back[j]);
          }
        }
        function rect(x, y, w, h) {
          stroke([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
        }
        function strut(x0, x1, y0, y1, w) {
          stroke([x0, y0], [x0 + w, y0], [x1 + w, y1], [x1, y1]);
        }
        function curve(x, y, a, b, from, to, dx, dy, count) {
          const ring = (q, inner) => [x + (a - inner * dx) * Math.cos(q), y + (b - inner * dy) * Math.sin(q)];
          for (let i = 0; i < count; i++) {
            const start = from + ((to - from) * i) / count,
              end = from + ((to - from) * (i + 1)) / count;
            stroke(ring(start, 0), ring(end, 0), ring(end, 1), ring(start, 1));
          }
        }
        const pi = Math.PI;
        switch (letter) {
          case "W":
            strut(0.19, 0, 0, 1, 0.162);
            strut(0.203, 0.42, 0, 1, 0.162);
            strut(0.635, 0.42, 0, 1, 0.162);
            strut(0.645, 0.838, 0, 1, 0.162);
            break;
          case "A":
            strut(0, 0.391, 0, 1, 0.218);
            strut(0.782, 0.391, 0, 1, 0.218);
            rect(0.24, 0.195, 0.52, 0.17);
            break;
          case "V":
            strut(0.38, 0, 0, 1, 0.23);
            strut(0.39, 0.77, 0, 1, 0.23);
            break;
          case "T":
            rect(0, 0.808, 1, 0.192);
            rect(0.374, 0, 0.252, 0.82);
            break;
          case "I":
            rect(0, 0, 1, 1);
            break;
          case "E":
          case "F":
            rect(0, 0, 0.275, 1);
            rect(0.275, 0.82, 0.725, 0.18);
            rect(0.275, 0.421, 0.642, 0.178);
            if (letter === "E") rect(0.275, 0, 0.725, 0.18);
            break;
          case "L":
            rect(0, 0, 0.288, 1);
            rect(0.288, 0, 0.712, 0.184);
            break;
          case "R":
            rect(0, 0, 0.235, 1);
            rect(0.235, 0.824, 0.353, 0.176);
            rect(0.235, 0.375, 0.353, 0.176);
            curve(0.588, 0.6875, 0.405, 0.3125, -pi / 2, pi / 2, 0.24, 0.176, 10);
            strut(0.725, 0.39, 0, 0.48, 0.27);
            break;
          case "O":
            curve(0.5, 0.5, 0.5, 0.503, 0, pi * 2, 0.207, 0.18, 24);
            break;
          case "U":
            rect(0, 0.408, 0.232, 0.592);
            rect(0.768, 0.408, 0.232, 0.592);
            curve(0.5, 0.408, 0.5, 0.408, pi, 2 * pi, 0.232, 0.19, 12);
            break;
          case "N":
            rect(0, 0, 0.226, 1);
            rect(0.774, 0, 0.226, 1);
            strut(0.767, 0.008, 0, 1, 0.225);
            break;
          case "Y":
            strut(0.38, 0, 0.38, 1, 0.245);
            strut(0.38, 0.755, 0.38, 1, 0.245);
            rect(0.38, 0, 0.245, 0.43);
            break;
          case "S":
            curve(0.5, 0.72, 0.478, 0.28, 0.22, pi * 1.5, 0.241, 0.17, 12);
            curve(0.5, 0.303, 0.49, 0.303, -pi + 0.22, pi * 0.5, 0.241, 0.17, 12);
            break;
        }
        x0 += height * (width + spacing);
      }
    }
    const width = 1.002 * (Array.from("WATERLOO").reduce((sum, k) => sum + widths[k], 0) + 7 * 0.088);
    line("WATERLOO", -width / 2, 0.662, 1.002, 0.118, 0.088);
    line("UNIVERSITY OF", -width / 2 + 0.038, 1.782, 0.386, 0.076, 0.301);
  }

  function prepare({ world, ground }) {
    preparePac(world);
    const centre = world.buildings.find((b) => b.id === 130348900);
    if (centre?.ring.length === 12) {
      centre.skipRendering = true;
      centre.renderHeight = 19.04 - centre.pad;
    }
    const porter = world.buildings.find((b) => b.short === "DP" && !b.part);
    world.paths = world.paths.map((p) =>
      p.id === 145079162
        ? { ...p, width: 6.75 }
        : p.id === 145079163
          ? { ...p, width: 8.21 }
          : p.id === 145079158
            ? { ...p, width: 4.98 }
            : p.id === 648586631
              ? { ...p, surface: "paving_stones" }
              : p,
    );
    world.areas = [...world.areas];
    if (!porter) return;
    // The DEM samples span both the lower loading dock and elevated quad.
    // Use the landing, not the median of the four corners, for front steps.
    const base = ground(158.24, 227.92);
    const parts = [513745232, 1028136266, 1028136267, 1028136268];
    for (const b of world.buildings) {
      if (b === porter || parts.includes(b.id)) b.pad = base;
    }
    // Only open the doorway arc under the projecting porch. The remainder
    // of the library still uses its mapped solid footprint.
    const { pt } = frame(null, 140.16, 0, 196.35, 0.459);
    porter.voids = [
      ...(porter.voids || []),
      [
        [-3.56, 21.35],
        [3.56, 21.35],
        [3.56, 26],
        [-3.56, 26],
      ].map(([x, z]) => {
        const p = pt(x, 0, z);
        return [p[0], p[2]];
      }),
    ];

    function pave(ring, tint, name = "") {
      world.areas.push({ type: name === "Arts Quad" ? "courtyard" : "plaza", name, tint, hardscape: true, ring });
    }
    // The campus path ends at the north jamb of TC's projecting entrance.
    if (centre?.ring.length === 12) {
      pave([centre.ring[4], [239.79, 283.77], [244.02, 293.09], centre.ring[5]], "#918e88");
    }
    const circle = Array.from({ length: 32 }, (_, i) => [
      -85.02 + 8.59 * Math.cos((i * Math.PI) / 16),
      -132.8 + 8.59 * Math.sin((i * Math.PI) / 16),
    ]);
    pave(circle, "#956849", "Indigenous Gathering Circle");
    pave(
      [
        [-114.78, -137.91],
        [-97.29, -102.73],
        [-78.52, -68.08],
        [-81.01, -65.35],
        [-117.82, -135.58],
      ],
      "#bbc0b5",
    );
    pave(
      [
        [-176.1, -29.3],
        [-170.52, -40.53],
        [-155.36, -35.81],
        [-161.51, -24.76],
      ],
      "#bcb5a6",
    );
    pave(
      [
        [-170.2, -43.32],
        [-152.82, -38.14],
        [-150.16, -46.25],
        [-144.2, -44.64],
        [-148.13, -30.01],
        [-166.24, -35.12],
        [-172.16, -24.64],
        [-177.93, -26.28],
      ],
      "#bcb5a6",
    );
    // Saplings and mature trees visible on either side of the stairs, plus
    // the younger Arts Quad allee. Crown sizes are estimates from photographs.
    world.streetTrees = [
      [136.22, 229.99, 0, 9.6, 1.72],
      [142.08, 226.35, 0, 10.1, 1.81],
      [145.91, 225.59, 1, 8.1, 1.42],
      [158.81, 218.94, 0, 8.2, 1.71],
      [162.72, 217.56, 1, 8.9, 1.81],
      [169.34, 213.01, 0, 10.8, 1.9],
      ...[-1, 1].flatMap((side) =>
        [15.02, 20.62, 25.61, 31.22].map((t, i) => [
          179.08 + t * 0.149 + side * 3.841,
          218.75 + t * 0.989 - side * 0.576,
          1,
          3.91 + 0.39 * (i % 3),
          1.32,
        ]),
      ),
      ...(world.streetTrees || []),
    ];
    pave(
      [
        [142, 226],
        [165.93, 214.3],
        [169.4, 220.4],
        [180, 215.8],
        [182.8, 229.94],
        [181.04, 230.2],
        [183.54, 252.18],
        [177.2, 254.79],
        [174.53, 255.97],
        [165.56, 258.18],
        [158, 247],
        [154.11, 237.7],
        [147.2, 241],
      ],
      "#c6bdb0",
      "Arts Quad",
    );
    pave(
      [
        [176.61, 230.32],
        [185.0, 230.52],
        [188.19, 251.6],
        [180.09, 254.44],
      ],
      "#d3c9b7",
      "Arts Quad",
    );
    pave(
      [
        [188.51, 214.19],
        [199.23, 209.49],
        [202, 226.67],
        [190.32, 226.47],
      ],
      "#beb3a1",
    );
  }

  function library(ctx) {
    const { world, ground, scene, THREE, addFloor, obstacles } = ctx;
    const dp = world.buildings.find((b) => b.short === "DP" && !b.part);
    const tower = world.buildings.find((b) => b.id === 513745232);
    if (!dp || !tower) return;
    const batch = localMesh(THREE, scene, "Dana Porter Library • precast tower and arcades", "DP");
    const paper = "#e1ded4",
      seam = "#635d58",
      shade = "#908778",
      edge = "#b7b3a5",
      sill = "#9e998e";
    const stone = ["#e3e1d8", "#efede5", "#dcdcd4", "#e7e6de", "#ecebe2"];
    const panes = ["#547282", "#628997", "#698f9f", "#436371", "#6991a0", "#7897a1"];
    const base = dp.pad;
    function survey(b) {
      const [x, z] = b.ring.reduce(([x, z], [p, q]) => [x + p / 4, z + q / 4], [0, 0]);
      const [a, c, d] = b.ring;
      let [u, v] = b === tower ? [a, c] : [c, d];
      const angle = Math.atan2(u[1] - v[1], v[0] - u[0]);
      const width = Math.hypot(u[0] - v[0], u[1] - v[1]);
      const depth = b === tower ? Math.hypot(d[0] - c[0], d[1] - c[1]) : Math.hypot(c[0] - a[0], c[1] - a[1]);
      const axis = frame(batch, x, base, z, angle);
      function facade(side) {
        const widthHere = side % 2 ? depth : width;
        const offset = (side % 2 ? width : depth) / 2;
        const yaw = angle + (side * Math.PI) / 2;
        return {
          ...frame(batch, x + Math.sin(yaw) * offset, base, z + Math.cos(yaw) * offset, yaw),
          width: widthHere,
        };
      }
      return { ...axis, facade, angle, width, depth };
    }
    const podium = survey(dp),
      stacks = survey(tower);
    const level = 12.88,
      pitch = 3.62,
      roof = level + 6 * pitch;
    // The 4th storey is the inset dark neck below the six full upper rows.
    podium.box(0, -2.97, 0, podium.width, 7.86, podium.depth, "#908678");
    podium.box(0, 1.01, 0, podium.width + 0.12, 0.17, podium.depth + 0.12, "#bbb5a6");
    podium.box(0, 3.31, 0, podium.width - 8.3, 4.48, podium.depth - 8.3, "#46595d");
    podium.box(0, 5.42, 0, podium.width, 0.32, podium.depth, "#c3b8a6");
    podium.box(0, 7.05, 0, podium.width - 0.61, 3.18, podium.depth - 0.61, "#514e48");
    podium.box(0, 8.88, 0, podium.width + 0.07, 0.91, podium.depth + 0.07, "#393638");
    stacks.box(0, 11.052, 0, 28.1, 3.46, 28.72, "#393535");
    for (let i = 0; i < 4; i++) {
      const { quad, width } = podium.facade(i);
      const half = width / 2;
      quad(
        [-half, 9.348, 0],
        [half, 9.348, 0],
        [half - 10.08, 10.48, -10.08],
        [-half + 10.08, 10.48, -10.08],
        "#494645",
      );
    }
    stacks.box(0, level - 0.2, 0, stacks.width, 0.42, stacks.depth, "#938e84");
    stacks.box(0, level + pitch * 3, 0, stacks.width - 0.54, 6 * pitch, stacks.depth - 0.54, "#625e59");
    stacks.box(0, roof - 0.12, 0, stacks.width, 0.26, stacks.depth, "#c8c4b9");
    stacks.box(0, roof + 0.015, 0, stacks.width - 0.6, 0.058, stacks.depth - 0.6, "#a5a295");
    for (let side = 0; side < 4; side++) {
      const { box, panel, width } = stacks.facade(side);
      const step = width / 24;
      for (let i = 0; i < 24; i++) {
        const x = step * (i + 0.5) - width / 2;
        // A continuous dark recess between projecting white sandwich panels.
        panel(x - step * 0.19, x + step * 0.19, level, roof, -0.228, "#a09c94");
        for (let row = 0; row < 6; row++) {
          const y = level + row * pitch;
          panel(x - 0.218, x + 0.218, y + 1.05, y + 2.91, -0.202, "#3e4242");
          panel(x - 0.192, x + 0.192, y + 1.12, y + 2.84, -0.187, panes[(i + row * 3 + side * 2) % panes.length]);
          panel(x - 0.194, x + 0.194, y + 2.84, y + 2.96, -0.186, "#737169");
          if ((i + 3 * row + side) % 9 === 2) panel(x - 0.188, x + 0.188, y + 2.42, y + 2.83, -0.171, "#999889");
        }
      }
      // Each panel is separated by a horizontal shadow joint, only on the
      // projecting face. The sleeves around the glazing have staggered joints.
      for (let column = 0; column <= 24; column++) {
        const x = column * step - width / 2;
        const corner = column === 0 || column === 24;
        const mid = x + (corner ? (column === 0 ? 1 : -1) * step * 0.165 : 0);
        const w = step * (corner ? 0.343 : 0.677);
        box(mid, level + 3 * pitch, -0.083, w, 6 * pitch, 0.412, seam);
        for (let row = 0; row < 6; row++) {
          const colour = stone[(column * 17 + row * 13 + side) % stone.length];
          panel(
            mid - w / 2,
            mid + w / 2,
            level + row * pitch + 0.026,
            level + (row + 1) * pitch - 0.025,
            0.13,
            colour,
          );
        }
      }
      box(0, roof + 0.11, -0.04, width, 0.17, 0.32, paper);
      for (let j = 0; j < 16; j++) {
        const x = (j - 7.5) * 1.69;
        panel(x - 0.788, x + 0.788, 10.8, 12.91, -2.05, panes[(j + side) % 4]);
      }
    }
    // 2024 orthophoto. Cross-shaped service penthouse and two sloping lights.
    stacks.box(0, roof + 2.11, 0, 9, 4.21, 18.3, "#736861");
    stacks.box(0, roof + 2.11, 0, 17.8, 4.21, 8.45, "#80736b");
    stacks.box(0, roof + 4.25, 0, 9.3, 0.22, 18.54, "#b9b1a4");
    stacks.box(0, roof + 4.27, 0, 18.05, 0.23, 8.68, "#b9b1a4");
    for (const s of [-1, 1]) {
      const a = 8.83 * s,
        b = 11.35 * s,
        top = roof + 4.31,
        low = roof + 0.46;
      stacks.quad([a, top, -4.2], [b, low, -4.2], [b, low, 4.2], [a, top, 4.2], "#769298");
      for (let i = 0; i <= 8; i++) {
        const z = (i - 4) * 1.05;
        stacks.bar([a, top + 0.03, z], [b, low, z], 0.095, "#9a9990");
      }
      for (const z of [-4.21, 4.21]) stacks.quad([a, top, z], [b, low, z], [a, low, z], [a, low, z], shade);
    }
    for (let i = 0; i < 12; i++) {
      const p = (t) => [5.04 * Math.cos((t * Math.PI) / 6), roof + 4.64, 5.04 * Math.sin((t * Math.PI) / 6)];
      stacks.bar(p(i), p(i + 1), 0.1, sill);
    }
    stacks.box(-11.4, roof + 0.55, -11.75, 3.55, 1.08, 2.9, "#958e84");
    stacks.box(-11.4, roof + 1.12, -11.75, 3.7, 0.13, 3.08, "#d1ccbd");
    stacks.box(0, roof + 0.9, 10.6, 3.43, 1.8, 3.23, "#756a61");
    stacks.box(0, roof + 6.76, 0, 0.108, 5.18, 0.108, "#676561");
    for (const s of [-1, 1]) stacks.bar([0, roof + 8.89, 0], [5 * s, roof + 4.64, 0], 0.028, "#595852");

    function guard(f, x1, x2, z, lower = 1.1) {
      const len = x2 - x1;
      const count = Math.ceil(len / 1.95);
      const mid = (x1 + x2) / 2;
      const silver = "#a2aaa9";
      for (let i = 0; i <= count; i++)
        f.box(x1 + (len * i) / count, lower + 0.566, z, 0.058, 1.136, 0.055, silver);
      for (let i = 1; i < count * 10; i++)
        if (i % 10) f.box(x1 + (len * i) / (count * 10), lower + 0.48, z, 0.021, 0.789, 0.022, "#939d9c");
      for (const h of [0.11, 0.87, 1.11]) f.box(mid, lower + h, z, len + 0.045, 0.048, 0.061, silver);
    }
    for (let side = 0; side < 4; side++) {
      const face = podium.facade(side);
      const { box, quad, panel, width } = face;
      const step = width / 36;
      for (let i = 0; i < 36; i++) {
        const x = (i + 0.5) * step - width / 2;
        panel(x - 0.23, x + 0.23, 5.56, 8.46, -0.223, panes[(i + side * 3) % 6]);
        panel(x - 0.21, x + 0.21, 5.6, 6.121, -0.201, "#627177");
        panel(x - 0.22, x + 0.22, 6.121, 6.153, -0.191, seam);
      }
      for (let i = 0; i <= 36; i++) {
        let x = i * step - width / 2;
        const widthHere = i === 0 || i === 36 ? 0.465 : 0.95;
        if (i === 0) x += 0.232;
        if (i === 36) x -= 0.232;
        box(x, 6.998, -0.075, widthHere, 2.881, 0.43, stone[(i + side) % 5]);
      }
      box(0, 5.565, 0.079, width + 0.09, 0.178, 0.192, edge);
      for (let i = 1; i < 70; i++)
        panel(width * (i / 70 - 0.5) - 0.015, width * (i / 70 - 0.5) + 0.015, 8.461, 9.3, 0.049, "#2e2d2b");
      const bay = width / 5;
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * bay;
        const r = bay / 2 - 0.54;
        // Ruled concrete vault. The high outer opening curves into a lower
        // semicircular reveal against the inner glazing, about four metres in.
        function rim(i, back) {
          const angle = (Math.PI * i) / 18;
          return [x - r * Math.cos(angle), 1.83 + (back ? 2.52 : 3.37) * Math.sin(angle), back ? -4.01 : 0];
        }
        for (let i = 0; i < 18; i++) {
          const a = rim(i, false),
            b = rim(i + 1, false),
            c = rim(i + 1, true),
            d = rim(i, true);
          quad(a, b, [b[0], 5.32, 0], [a[0], 5.32, 0], "#ddd6c6");
          quad(a, d, c, b, "#c3b7a5");
          quad(d, c, [c[0], 5.71, -4.01], [d[0], 5.71, -4.01], "#8f8272");
        }
        box(x - bay / 2 + 0.27, 3.173, -2, 0.54, 4.17, 4, "#cac0ae");
        box(x + bay / 2 - 0.27, 3.173, -2, 0.54, 4.17, 4, "#cac0ae");

        for (let n = 0; n < 6; n++) {
          const x0 = x - r + (2 * r * n) / 6;
          panel(x0, x0 + r / 3, 1.13, 5.59, -4.07, panes[(j + side + n) % 5]);
          box(x0, 2.72, -4.018, 0.055, 3.18, 0.092, "#bfc3b9");
        }
        box(x, 3.35, -4.013, 2 * r, 0.073, 0.096, "#bbc0b7");
        box(x, 1.23, -4.015, 2 * r, 0.075, 0.1, edge);
      }
      if (side === 0) {
        for (const s of [-1, 1]) {
          const u = s * 1.245;
          panel(u - 1.15, u + 1.15, 1.14, 3.58, -3.956, "#365361");
          box(u, 3.59, -3.867, 2.42, 0.159, 0.171, paper);
          box(u, 1.19, -3.844, 2.42, 0.095, 0.14, edge);
          for (const dx of [-1.16, 0, 1.16]) box(u + dx, 2.361, -3.84, 0.084, 2.45, 0.126, "#c9c7ba");
          for (const dx of [-0.115, 0.115]) box(u + dx, 2.29, -3.74, 0.032, 0.61, 0.05, "#b7bbba");
        }
        guard(face, -width / 2, -4.12, -0.1);
        guard(face, 4.12, width / 2, -0.1);
        porterRamp(face, base, ground, addFloor, obstacles);
        box(0, 0.58, 0.668, 8.25, 0.82, 1.374, "#b6af9e");
        const floor = [
          [-3.62, -3.75],
          [3.62, -3.75],
          [3.62, 1.22],
          [-3.62, 1.22],
        ].map(([x, z]) => {
          const p = face.pt(x, 0, z);
          return [p[0], p[2]];
        });
        if (addFloor) addFloor(floor, base + 1.096, "Dana Porter Library porch");
      } else guard(face, -width / 2, width / 2, -0.12);
    }
    batch.finish();
  }

  // An accessible turn links the upper library porch with the lower approach.
  // Share the same profile for the visible surface, rails and walkable bands.
  function porterRamp(face, base, ground, addFloor, obstacles) {
    const { pt, box, bar, quad } = face;
    function sample(x, z) {
      const p = pt(x, 0, z);
      return ground(p[0], p[2]) - base;
    }
    function floor(x1, x2, z1, z2, y) {
      const ring = [
        [x1, z1],
        [x2, z1],
        [x2, z2],
        [x1, z2],
      ].map(([x, z]) => {
        const p = pt(x, 0, z);
        return [p[0], p[2]];
      });
      addFloor?.(ring, base + y, "Dana Porter Library ramp");
    }
    const turn = 14.43,
      far = 16.36,
      front = 2.13,
      back = 0.23,
      landing = 5.84;
    const top = 1.096,
      bottom = sample((turn + far) / 2, landing) + 0.018;
    const middle = (top - bottom) * 0.155 + bottom;
    const wall = "#aaa69c",
      rail = "#afbbba";
    function ramp(x1, x2, z1, z2, y1, y2, cross) {
      const topAt = (x, z) => y1 + (y2 - y1) * (cross ? (z - z1) / (z2 - z1) : (x - x1) / (x2 - x1));
      const p = (x, z, h = 0) => [x, topAt(x, z) + h, z];
      const ring = [p(x1, z1), p(x1, z2), p(x2, z2), p(x2, z1)];
      quad(...ring, "#c6bfb3");
      for (let i = 0; i < 4; i++) {
        const a = ring[i],
          b = ring[(i + 1) % 4];
        quad(a, b, [b[0], -1.78, b[2]], [a[0], -1.78, a[2]], wall);
      }
      const n = Math.max(1, Math.ceil(Math.abs(y2 - y1) / 0.041));
      for (let i = 0; i < n; i++) {
        const f = i / n,
          g = (i + 1) / n;
        const x = (a) => x1 + (x2 - x1) * a,
          z = (a) => z1 + (z2 - z1) * a;
        floor(
          cross ? x1 : x(f),
          cross ? x2 : x(g),
          cross ? z(f) : z1,
          cross ? z(g) : z2,
          y1 + ((y2 - y1) * (f + g)) / 2,
        );
      }
    }
    function guard(x1, x2, z1, z2, y1, y2) {
      const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 1.56);
      const p = (f, h) => [x1 + f * (x2 - x1), y1 + f * (y2 - y1) + h, z1 + f * (z2 - z1)];
      for (const h of [0.098, 0.633, 0.951]) bar(p(0, h), p(1, h), 0.049, rail);
      for (let i = 0; i <= n; i++) {
        const [x, y, z] = p(i / n, 0.486);
        box(x, y, z, 0.058, 0.978, 0.058, "#939d9b");
      }
      for (let i = 0; i <= 2 * n; i++) {
        const [x, y, z] = pt(...p(i / (2 * n), 0.1));
        obstacles.push({ x, z, radius: 0.079 });
      }
    }
    ramp(3.48, 4.73, back, front, top, top, false);
    ramp(4.73, turn, back, front, top, middle, false);
    ramp(turn, far, back, front, middle, middle, false);
    ramp(turn, far, front, landing, middle, bottom, true);
    guard(4.73, turn, front, front, top, middle);
    guard(4.73, turn, back, back, top, middle);
    guard(turn, far, back, back, middle, middle);
    guard(far, far, back, front, middle, middle);
    for (const x of [turn, far]) guard(x, x, front, landing, middle, bottom);
    // Retaining walls below the trees screen the sunken edge of the podium.
    for (const [left, right, depth, height] of [
      [-24, -4.66, 4.91, 0.22],
      [4.79, 14.27, 5.36, 0.235],
      [16.57, 24.43, 5.36, 0.215],
    ]) {
      const z0 = left === 4.79 ? front + 0.047 : 0.049;
      box((left + right) / 2, height - 0.944, (z0 + depth) / 2, right - left, 1.88, depth - z0, "#726044");
      for (const x of [left, right]) box(x, height - 0.66, (z0 + depth) / 2, 0.121, 1.516, depth - z0, wall);
      box((left + right) / 2, height - 0.672, depth, right - left, 1.531, 0.141, wall);
      box((left + right) / 2, height + 0.114, depth, right - left + 0.13, 0.091, 0.204, "#c4bca7");
      floor(left, right, z0, depth, height);
      grasses(face, left, right, z0, depth, () => height, 1.2, 0.255);
    }
  }

  // Small mixed border of ornamental grass. Keep the blades local to their bed,
  // with the same clump positions on every visit.
  function grasses(face, x1, x2, z1, z2, grade, density, height) {
    let seed = 346;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const palette = ["#83863b", "#757934", "#658043", "#455f33", "#9b9d55", "#97964d"];
    const n = (x2 - x1) * (z2 - z1) * density;
    for (let i = 0; i < n; i++) {
      const x = x1 + 0.13 + (x2 - x1 - 0.26) * random(),
        z = z1 + 0.13 + (z2 - z1 - 0.26) * random(),
        y = grade(x, z);
      const h = height * (0.67 + 0.66 * random());
      for (let j = 0; j < 7; j++) {
        const angle = (j + random()) * 0.898;
        const vx = Math.sin(angle),
          vz = Math.cos(angle);
        const p = (r, l, up) => [x + vx * r - vz * l, y + up, z + vz * r + vx * l];
        const r = (0.25 + random() * 0.82) * h;
        const tip = p(r, 0, h * (1.378 - r * 0.897));
        face.quad(
          p(0.034, -0.037, -0.026),
          p(0.034, 0.037, -0.026),
          tip,
          tip,
          palette[(i + 2 * j) % palette.length],
        );
      }
    }
  }

  // Shared entrance seen across BMH Green. Its doors line up with the mapped
  // spur to the eastern curtain wall, independent of the repeated fin spacing.
  function studentLife({ THREE, scene, world, ground, obstacles, stairs }) {
    const slc = world.buildings.find((b) => b.short === "SLC" && !b.part);
    const pac = world.buildings.find((b) => b.short === "PAC" && !b.part);
    const wing = world.buildings.find((b) => b.id === 1027588310);
    const walk = world.paths.find((p) => p.id === 648586631);
    if (!slc || !pac || !wing || !walk) return;
    const batch = localMesh(THREE, scene, "SLC and PAC • shared entrance", "SLC");
    const [a, b] = wing.ring.slice(12, 14).reverse();
    const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const yaw = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const start = walk.points[0];
    const entry = (start[0] - a[0]) * Math.cos(yaw) - (start[1] - a[1]) * Math.sin(yaw);
    const f = frame(batch, a[0], slc.pad, a[1], yaw);
    const { pt, panel, box, bar } = f;
    const dark = "#283637",
      mullion = "#d6e1da",
      shell = "#c0bcb0";
    const base = ground(...start) - slc.pad;
    const upper = 11.56,
      soffit = 5.78,
      slope = (x) => Math.min(0, (x - (entry - 7.1)) * 0.05);
    const count = 104;
    const step = length / count;
    const blue = ["#5c8891", "#5c818b", "#547884", "#57828e", "#628b91"];
    function strip(x1, x2, y1, y2, z, colour) {
      f.quad(
        [x1, y1 + slope(x1), z],
        [x2, y1 + slope(x2), z],
        [x2, y2 + slope(x2), z],
        [x1, y2 + slope(x1), z],
        colour,
      );
    }
    for (let i = 0; i < count; i++) {
      const x = i * step,
        y = slope(x);
      // Pale spandrel glass above and below a continuous band of vision panels.
      panel(x, x + step, soffit + y, upper, 0.544, blue[(i * 13) % blue.length]);
      strip(x, x + step, soffit, soffit + 0.86, 0.557, "#b6cec7");
      panel(x, x + step, upper - 1.76, upper, 0.557, "#aac8be");
      panel(x, x + step, upper - 1.81, upper - 1.76, 0.56, dark);
      strip(x, x + step, soffit + 0.85, soffit + 0.897, 0.573, dark);
      if (i % 3 === 0) {
        const dx = Math.max(-0.79, Math.min(0.79, (entry - x) * 0.059));
        bar([x + 0.22, upper - 2.3, 0.567], [x + 0.22 + dx, upper - 3.51, 0.567], 0.032, "#f3ddaa");
      }
      box(x, (soffit + y + upper) / 2, 0.69, 0.067, upper - soffit - y, 0.369, mullion);
      box(x + 0.043, (soffit + y + upper) / 2, 0.714, 0.019, upper - soffit - y, 0.27, "#758b83");
      {
        const at = x + step * 0.5;
        const q = pt(at, 0, 0.5);
        const y0 = ground(q[0], q[2]) - slc.pad;
        panel(x, x + step, Math.min(-1.5, y0), soffit + y, 0.315, "#364847");
        panel(x + 0.03, x + step - 0.03, y0 + 0.09, soffit + y - 0.13, 0.362, blue[(i + 2) % blue.length]);
        box(x, (soffit + y - 1.5) / 2, 0.385, 0.045, soffit + y + 1.5, 0.089, dark);
        strip(x, x + step, soffit - 2.37, soffit - 2.32, 0.38, dark);
        panel(x, x + step, y0 + 0.87, y0 + 1.065, 0.38, "#778f84");
        if (i % 3 === 0) {
          const dx = Math.max(-0.93, Math.min(0.93, (entry - x) * 0.08));
          bar([x + 0.05, soffit + y - 0.48, 0.397], [x + 0.05 + dx, soffit + y - 1.209, 0.397], 0.021, "#b7b696");
        }
        panel(x, x + step, y0 + 0.095, y0 + 0.139, 0.389, dark);
      }
    }
    box(length / 2, upper - 0.045, 0.59, length, 0.19, 0.647, mullion);
    const bay = step * 6;
    for (let i = -7; i <= 11; i++) {
      const x = entry + (i - 0.5) * bay;
      if (x < 0 || x >= length) continue;
      const h = soffit + slope(x);
      const q = pt(x, 0, 0.792);
      const floor = ground(q[0], q[2]) - slc.pad;
      box(x, (h + floor - 0.61) * 0.5, 0.639, 0.464, h - floor + 0.61, 0.638, shell);
      box(x + 0.191, (h + floor - 0.61) * 0.5, 0.961, 0.069, h - floor + 0.61, 0.023, "#a39c8e");
      for (let j = 1; j < 4; j++) {
        const y = j * 1.216 + floor;
        if (y < h - 0.1) panel(x - 0.232, x + 0.232, y, y + 0.012, 0.964, "#958c7f");
      }
      box(x + 0.41, h - 0.212, 0.975, 0.083, 0.034, 0.893, "#cfcfc4");
      obstacles.push({ x: q[0], z: q[2], radius: 0.261 });
    }
    for (const [x1, x2] of [
      [0, entry - 7.1],
      [entry - 7.1, length],
    ]) {
      strip(x1, x2, soffit - 0.166, soffit - 0.066, 1.154, "#dbdfda");
      strip(x1, x2, soffit - 0.065, soffit + 0.034, 1.154, "#838e88");
      const a = soffit + slope(x1) - 0.158,
        b = soffit + slope(x2) - 0.158;
      f.quad([x1, a, 0.17], [x2, b, 0.17], [x2, b, 1.154], [x1, a, 1.154], "#85837b");
    }
    // The solid charcoal box and broad sill stand forward of the curtain wall.
    function entrance(x, y) {
      box(x, y + 1.401, 0.522, 3.078, 2.826, 0.27, "#232727");
      box(x, y + 2.749, 0.967, 3.137, 0.278, 1.345, "#3d4142");
      box(x, y + 2.856, 1.612, 3.191, 0.047, 0.078, "#898c88");
      for (const s of [-1, 1]) {
        box(x + 1.499 * s, y + 1.378, 0.924, 0.152, 2.84, 1.312, "#353838");
        const u = x + 0.491 * s;
        panel(u - 0.476, u + 0.476, y + 0.081, y + 2.274, 0.749, "#285054");
        box(u, y + 2.316, 0.78, 0.995, 0.078, 0.105, "#6e7778");
        box(u, y + 0.061, 0.775, 0.99, 0.08, 0.101, "#6c7475");
        box(u, y + 1.078, 0.773, 0.985, 0.036, 0.095, "#959f99");
        box(x + s * 0.966, y + 1.161, 0.794, 0.067, 2.271, 0.08, "#888f8b");
        box(x + s * 0.036, y + 1.161, 0.794, 0.045, 2.271, 0.08, "#888f8b");
        box(x + s * 0.131, y + 1.209, 0.861, 0.029, 0.526, 0.066, "#cac6b9");
        box(x + s * 0.649, y + 1.092, 0.84, 0.184, 0.064, 0.028, "#d0a644");
      }
    }
    entrance(entry, base);
    // The second set of doors sits closer to the PAC end, beyond the pylon.
    const second = entry + 6 * bay;
    const at = pt(second, 0, 1.13);
    entrance(second, ground(at[0], at[2]) - slc.pad);
    // A pale bench sits between the portal and the next concrete support.
    const u = entry + bay,
      benchPoint = pt(u, 0, 1.047);
    const floor = ground(benchPoint[0], benchPoint[2]) - slc.pad;
    for (let i = 0; i < 5; i++) {
      box(u, floor + 0.452, 0.976 + i * 0.103, 2.35, 0.068, 0.087, "#c5b6a4");
      box(u, floor + 0.51 + i * 0.097, 0.914, 2.35, 0.074, 0.066, "#c5b6a4");
    }
    for (const s of [-1, 1]) {
      box(u + 0.951 * s, floor + 0.211, 1.171, 0.084, 0.456, 0.351, "#a39f98");
      box(u + 1.091 * s, floor + 0.612, 1.171, 0.053, 0.076, 0.511, "#cecbc0");
      obstacles.push({ x: pt(u + 0.68 * s, 0, 1.164)[0], z: pt(u + 0.68 * s, 0, 1.164)[2], radius: 0.361 });
    }
    // A narrow strip of dark pavers follows the curtain wall.
    for (let i = 0; i < length; i++) {
      const tile = (x, z) => {
        const p = pt(x, 0, z);
        p[1] = ground(p[0], p[2]) + 0.025;
        return p;
      };
      const next = Math.min(i + 1, length);
      const a = tile(i, 3.01),
        b = tile(next, 3.01);
      batch.quad(a, b, [b[0], b[1] - 0.481, b[2]], [a[0], a[1] - 0.481, a[2]], "#969283");
      batch.quad(tile(i, 0.4), tile(i, 3.01), tile(next, 3.01), tile(next, 0.4), i % 2 ? "#acaca1" : "#a9a99d");
    }
    for (const y of [1, 4]) bar([6.1, y, 0.394], [12.5, 5 - y, 0.394], 0.187, "#afbfb7");
    // The 2026 roof image shows the louvre screen and four mechanical banks.
    const screen = frame(batch, -128.09, slc.pad, -105.93, -0.29);
    screen.box(0, 13.423, 0, 9.77, 3.859, 9.392, "#31373a");
    for (let i = 0; i < 25; i++) screen.box(0, 11.78 + i * 0.144, 0, 9.878, 0.043, 9.485, "#495054");
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 1.998;
      screen.box(u, 15.465, 0, 1.591, 0.22, 6.89, "#7e8682");
      for (let j = 0; j < 11; j++) screen.box(u, 15.61, (j - 5) * 0.573, 1.25, 0.047, 0.447, "#394341");
    }
    batch.finish();

    const south = localMesh(THREE, scene, "PAC • Ring Road south entrance and plaza", "PAC");
    pacShell(THREE, scene, pac, south);
    const link = world.buildings.find((b) => b.id === 1027588311);
    if (link) {
      const [[x, z], [xx, zz]] = link.ring,
        width = Math.hypot(xx - x, zz - z);
      const bridge = frame(south, x, link.pad + link.minHeight, z, Math.atan2(z - zz, xx - x));
      bridge.box(width / 2, 1.292, -1.124, width, 2.58, 2.227, "#d1d7d4");
      bridge.box(width / 2, 2.681, -1.124, width, 0.339, 2.4, "#e5e4d8");
      bridge.box(width / 2, 0.217, -1.124, width, 0.435, 2.42, "#c4c6bf");
      for (const z of [0.041, -2.291]) {
        bridge.panel(0, width, 0.417, 2.526, z, "#2f5054");
        for (let i = 0; i <= 26; i++) bridge.box((i * width) / 26, 1.491, z, 0.073, 2.108, 0.114, "#cfdbd8");
      }
    }
    const run = stairs.runs.find((step) => step.id === 145079162);
    if (!run) return;
    const y = run.y + run.rise;
    const door = frame(south, -165.29, y, -41.58, -0.287);
    door.box(0, -0.152, -0.262, 7.016, 0.293, 1.118, "#c5bdad");
    door.box(0, 1.67, -0.363, 6.731, 3.507, 0.399, "#6c5b4e");
    door.box(0, 3.492, 0.763, 7.358, 0.834, 2.89, "#766352");
    door.box(0, 3.935, 0.763, 7.44, 0.076, 2.925, "#c8c5b6");
    for (let i = 0; i < 23; i++) door.box((i - 11) * 0.312, 3.512, 2.214, 0.021, 0.79, 0.022, "#4c4038");
    door.panel(-2.874, 2.874, 0.018, 3.069, -0.083, "#2f5054");
    for (let i = -3; i <= 3; i++) door.box(i * 0.943, 1.57, -0.018, 0.063, 3.041, 0.127, "#cfcdc0");
    for (let h of [0.09, 2.415, 3.068]) door.box(0, h, 0.001, 5.813, 0.065, 0.128, "#bbb9af");
    door.box(0, 1.124, 0.033, 5.846, 0.481, 0.161, "#992e31");
    for (const side of [-1, 1]) {
      door.bar([side * 2.962, 1.034, 0.29], [side * 2.962, 1.289 - run.rise, run.span + 0.02], 0.059, "#bbbdb7");
      for (let i = 1; i < 5; i++) {
        const f = i / 5;
        door.box(side * 2.962, 0.611 - run.rise * f, 0.25 + run.span * f, 0.054, 1.15, 0.054, "#aeb3b0");
      }
    }
    // Retaining walls on the lower landing and the green bank between flights.
    door.box(8.244, -1.29, 4.807, 9.412, 1.712, 0.273, "#b9b1a2");
    door.box(8.244, -0.411, 4.807, 9.514, 0.093, 0.341, "#d4cabb");
    for (const x of [12.937, 3.551]) {
      door.quad([x, -0.406, 4.88], [x, -2.221, 4.88], [x, -2.221, -0.334], [x, 0.111, -0.334], "#a99f8e");
      door.bar([x, -0.406, 4.88], [x, 0.111, -0.334], 0.116, "#d1c4b3");
    }
    const slopeAt = (x, z) => 0.108 - 0.117 * z;
    const p = (x, z) => [x, slopeAt(x, z), z];
    door.quad(p(3.49, -0.31), p(3.49, 4.66), p(12.82, 4.66), p(12.82, -0.31), "#485f35");
    grasses(door, 3.56, 12.77, -0.3, 4.58, slopeAt, 5.2, 0.23);
    for (const [s, e, ys, ye] of [
      [0, 4.71, 0.8, -1.15],
      [4.71, 9.18, -1.15, -1.15],
      [9.18, 15.6, -1.15, -2.89],
    ]) {
      const u = -4.36;
      door.quad([u, ys, s], [u, ye, e], [u, ye - 1.33, e], [u, ys - 1.33, s], "#aaa295");
      door.bar([u, ys, s], [u, ye, e], 0.22, "#c6beac");
    }
    south.finish();
  }

  // PAC roof sections are in local metres above the campus datum (331.88 m).
  // Keep the opaque base and all collision data attached to the OSM polygon.
  function preparePac(world) {
    const pac = world.buildings.find((b) => b.id === 43250596);
    if (!pac) return;
    const link = world.buildings.find((b) => b.id === 1027588311);
    if (link) link.skipRendering = true;
    const parapet = 6.59 - pac.pad;
    pac.renderHeight = parapet;
    for (const b of world.buildings) {
      if (!Number.isInteger(b.id) || b.id < 1029165514 || b.id > 1029165526) continue;
      b.renderBottom = parapet;
      // Our mesh supplies the pitched surfaces. Retain the upper envelope of
      // each section for airborne followers, which sample these same volumes.
      b.skipRendering = true;
      const cap =
        b.id === 1029165526
          ? 16.52
          : b.id >= 1029165522
            ? 19.25
            : b.id >= 1029165518
              ? 14.4
              : b.id === 1029165514
                ? 7.63
                : 6.65;
      b.renderHeight = b.height = cap - pac.pad;
    }
  }

  // Generate a small neutral running-bond texture and tint it by wall.
  function masonry(THREE) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const g = canvas.getContext("2d");
    g.fillStyle = "#b5b4b2";
    g.fillRect(0, 0, 256, 256);
    let seed = 42323;
    for (let i = 0; i < 16; i++)
      for (let j = -1; j < 6; j++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const v = 210 + (seed % 40),
          x = ((j + (i % 2) * 0.5) * 256) / 6;
        g.fillStyle = "rgb(" + v + "," + (v - 2) + "," + (v - 5) + ")";
        g.fillRect(x, i * 16, 41.17, 14.5);
        g.fillStyle = "#ffffff55";
        g.fillRect(x, i * 16, 41.17, 1.25);
      }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  function pacShell(THREE, scene, pac, south) {
    const brick = localMesh(THREE, scene, "PAC • buff and brown masonry", null, masonry(THREE));
    const x0 = -165.29,
      z0 = -41.58,
      yaw = -0.287;
    const roof = frame(south, x0, 0, z0, yaw),
      wall = frame(brick, x0, 0, z0, yaw);
    const { quad, bar, box } = roof;
    const limestone = "#baaf97",
      zinc = "#ced0c9",
      dark = "#474a48";
    const base = 6.65;
    // The brick volume follows the outside edge of the existing footprint.
    for (let i = 0; i < pac.ring.length; i++) {
      const a = pac.ring[i],
        b = pac.ring[(i + 1) % pac.ring.length];
      const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const u = (a[1] - b[1]) / len,
        v = (b[0] - a[0]) / len;
      const p = (q, h) => [q[0] - u * 0.084, h, q[1] - v * 0.084];
      const h = i >= 16 && i <= 20 ? 7.63 : base;
      brick.quad(p(a, -3.22), p(b, -3.22), p(b, h), p(a, h), "#8a6550");
      south.bar(p(a, h), p(b, h), 0.141, "#ada898");
    }
    // The north wing has a flat roof. Constrain it to the original wing corners.
    const at = (i) => [pac.ring[i][0], 7.63, pac.ring[i][1]];
    quad(
      [-45.78, 16.49, -59.92],
      [-0.02, 16.49, -59.92],
      [-0.02, 16.49, -13.97],
      [-45.78, 16.49, -13.97],
      "#d5d1c5",
    );
    south.quad(at(17), at(18), at(19), at(20), "#7a7971");
    for (const z of [-14.05, -59.9]) box(-22.7, 16.54, z, 44.12, 0.18, 0.21, "#bcb5a5");
    for (const x of [-45.54, -0.08]) box(x, 16.57, -36.89, 0.17, 0.19, 45.78, "#cfc9c0");
    // Longitudinal section. The gym has shallow east/west pitches, steep
    // north/south slopes and short flat eaves. Sampled at one-metre intervals.
    function pitched(side, half, run, slope, high, low, paint) {
      const start = side % 2 ? 22.52 : 22.72;
      const point = (x, z, y) => {
        const angle = (side * Math.PI) / 2;
        return [
          -22.78 + x * Math.cos(angle) + (z + start) * Math.sin(angle),
          y,
          -36.76 + (z + start) * Math.cos(angle) - x * Math.sin(angle),
        ];
      };
      const sheet = (u, v, w, a, b) =>
        quad(point(-w, u, a), point(w, u, a), point(w, v, b), point(-w, v, b), paint);
      const face = (u, lower, upper, colour) =>
        quad(point(-half, u, lower), point(half, u, lower), point(half, u, upper), point(-half, u, upper), colour);
      sheet(0, slope, half, high, low);
      face(0, high - 0.14, 16.55, "#dfddd1");
      face(run, low - 0.24, low, zinc);
      if (run > slope) sheet(slope, run, half, low, low);
      wall.quad(
        point(-half, run, base),
        point(half, run, base),
        point(half, run, low - 0.21),
        point(-half, run, low - 0.21),
        "#855f49",
      );
      for (let i = 0; i <= 38; i++) {
        const x = half * (i / 19 - 1);
        bar(point(x, 0, high + 0.029), point(x, slope, low + 0.029), 0.049, side === 1 ? "#858681" : "#575856");
        bar(point(x, 0, high), point(x, 0, 16.58), 0.042, "#c5c2b6");
      }
      for (const sign of [-1, 1]) {
        const p = (z, h) => point(sign * half, z, h);
        wall.quad(p(0, base), p(slope, base), p(slope, low), p(0, high), "#87604c");
        if (run > slope) wall.quad(p(slope, base), p(run, base), p(run, low), p(slope, low), "#805c47");
        bar(p(0, high), p(slope, low), 0.165, zinc);
      }
    }
    pitched(0, 18.47, 16.48, 13.01, 14.29, 7.95, "#535655");
    pitched(1, 18.63, 11.85, 11.85, 14.19, 12.08, "#969690");
    pitched(2, 18.1, 14.15, 14.15, 14.43, 7.73, "#494948");
    pitched(3, 18.73, 11.47, 11.47, 14.18, 12.15, "#494a47");
    for (const x of [-45.37, -0.24])
      for (const z of [-59.13, -14.26]) {
        const sx = x < -1 ? -1 : 1,
          sz = z < -20 ? -1 : 1;
        // Four full-height corner towers, with folded, grey hip roofs below.
        box(x, 12.84, z, 4.17, 12.62, 4.17, limestone);
        box(x, 19.18, z, 4.28, 0.15, 4.28, "#dbd4c5");
        box(x, 19.25, z, 3.91, 0.061, 3.91, "#958d80");
        const map = (u, h, v) => [x + u * sx, h, z + v * sz];
        for (let i = -3; i <= 3; i++) {
          const t = i * 0.58;
          bar(map(t, 13.28, 2.092), map(t, 19.17, 2.092), 0.046, "#a8967a");
          bar(map(2.092, 13.28, t), map(2.092, 19.17, t), 0.046, "#a8967a");
        }
        for (const cross of [true, false]) {
          const p = (x, y, z) => (cross ? map(z, y, x) : map(x, y, z));
          const a = p(-2.09, 13.48, 2.07),
            b = p(2.079, 13.48, 2.07);
          const c = p(8, 6.71, 8),
            d = p(-2.09, 6.71, 8);
          quad(a, b, c, d, "#515957");
          bar(a, d, 0.317, limestone);
          bar(b, c, 0.103, dark);
          bar(c, d, 0.122, "#8b8d84");
          for (let i = 1; i <= 5; i++) {
            const t = i / 6;
            bar(
              p(-2.09, t * 6.79 + 6.735, 8 - t * 5.93),
              p(8 - t * 5.92, t * 6.79 + 6.735, 8 - t * 5.93),
              0.026,
              "#67706d",
            );
          }
          wall.quad(a, d, p(-2.09, 6.62, 2.08), a, "#87604c");
        }
      }
    // Four square roof monitors on the east side of the field house.
    for (let i = 0; i < 4; i++) {
      const z = -43.09 + 5.33 * i;
      box(14.33, 7.67, z, 3.1, 2.21, 3.12, "#bab7aa");
      box(14.33, 8.8, z, 3.19, 0.19, 3.19, "#d2ccbf");
      box(14.33, 8.905, z, 1.997, 0.092, 1.992, "#928f83");
    }
    // A low foundation wall skirts the planting bed below the south face.
    box(-23.02, -0.45, 2.44, 36.49, 1.16, 0.185, "#96785f");
    box(-23.02, 0.156, 2.44, 36.54, 0.083, 0.197, "#ab9983");
    brick.finish();
  }

  // Brook McIlroy's Gathering Circle on BMH Green. Four overlapping roof
  // courses surround an open oculus. All surface colours are authored here.
  function gatheringCircle(ctx) {
    const { THREE, scene, world, ground, obstacles, addFloor } = ctx;
    if (!world.buildings.some((b) => b.short === "SLC" && !b.part)) return;
    const batch = localMesh(THREE, scene, "BMH Green • Indigenous Gathering Circle");
    const x = -85.02,
      z = -132.8,
      tau = 2 * Math.PI;
    const base = ground(x, z) + 0.14;
    const p = (a, r, h) => [x + r * Math.sin(a), base + h, z + r * Math.cos(a)];
    const ring = Array.from({ length: 48 }, (_, i) => p((tau * i) / 48, 8.56, 0));

    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      batch.quad(a, b, [x, base, z], [x, base, z], "#94634b");
      batch.quad(
        a,
        b,
        [b[0], ground(b[0], b[2]) - 0.12, b[2]],
        [a[0], ground(a[0], a[2]) - 0.12, a[2]],
        "#77533f",
      );
    }
    addFloor?.(
      ring.map(([x, y, z]) => [x, z]),
      base,
      "Indigenous Gathering Circle",
    );
    // A shallow transition keeps both open sides accessible across DEM samples.
    for (const side of [-1, 1]) {
      const corner = (d, dz) => [x + side * d, z + dz];
      const to = ground(...corner(11.45, 0)) + 0.016;
      const at = (d) => base + 0.008 + ((to - base - 0.008) * (d - 8.39)) / (11.45 - 8.39);
      const p = (d, dz) => [x + side * d, at(d), z + dz];
      batch.quad(p(8.39, -0.96), p(8.39, 0.96), p(11.45, 0.96), p(11.45, -0.96), "#9d9385");
      for (let i = 0; i < 8; i++) {
        const a = 8.39 + i * 0.3825,
          b = a + 0.3825;
        addFloor?.(
          [corner(a, -0.96), corner(a, 0.96), corner(b, 0.96), corner(b, -0.96)],
          at((a + b) / 2),
          "Indigenous Gathering Circle",
        );
      }
    }
    const cedar = "#d9c4a5";
    function post([x, y, z], height, r) {
      const at = (i, h) => [x + Math.cos((i * tau) / 10) * r, h, z + Math.sin((i * tau) / 10) * r];
      for (let i = 0; i < 10; i++) {
        batch.quad(
          at(i, y + 0.06),
          at(i, y + height),
          at(i + 1, y + height),
          at(i + 1, y + 0.06),
          i % 2 ? cedar : "#dec9aa",
        );
      }
      batch.box(x, y + 0.045, z, r * 1.25, 0.11, r * 1.25, "#53514a");
      obstacles.push({ x, z, radius: r });
    }
    // Warm scarlet/copper panels around the interior, greener around the eaves.
    const tiles = [
      ["#317b7c", "#9db190", "#397f80", "#87a998", "#447877", "#739679", "#c9bc8b", "#b45947"],
      ["#659690", "#77a391", "#50827a", "#9caa77", "#a5b794", "#ca9958", "#c3553b", "#939d6a"],
      ["#9b7056", "#ba5c40", "#c35739", "#97a069", "#cc7652", "#b49462", "#409570", "#b6ac84"],
      ["#bf6648", "#ae533c", "#a45137", "#c9794c", "#965a48", "#60997a", "#ba6a40", "#ca9176"],
    ];
    const angle = (i) => ((i + 0.5) * tau) / 16;
    const lift = (a) => 1.38 * Math.pow(Math.abs(Math.sin(a)), 4);
    const rafter = (a, r, tier, dh) => p(a, r, 3.09 + (8.86 - r) * 0.263 + 0.135 * tier + lift(a) + dh);
    for (let i = 0; i < 16; i++) {
      const a = angle(i),
        b = angle(i + 1);
      post(p(a, 7.73, 0), 3.13 + lift(a), 0.203);
      post(p(a, 3.63, 0), 4.88 + lift(a), 0.185);
      const eave = rafter(a, 8.86, 0, -0.12);
      const ridge = rafter(a, 3.05, 3, -0.135);
      batch.bar(eave, ridge, 0.227, "#a38765");
      batch.bar(rafter(a, 7.73, 0, -0.17), rafter(b, 7.73, 0, -0.17), 0.181, cedar);
      for (let level = 0; level < 4; level++) {
        const radius = 8.86 - 1.43 * level;
        const a0 = rafter(a, radius, level, 0),
          b0 = rafter(b, radius, level, 0);
        const a1 = rafter(a, radius - 1.61, level, 0),
          b1 = rafter(b, radius - 1.61, level, 0);
        const below = (pt) => [pt[0], pt[1] - 0.115, pt[2]];
        batch.bar(below(a0), below(b0), 0.12, i % 4 === 3 ? cedar : "#b19c50");
        if (i % 4 === 3) continue;
        batch.quad(below(a0), below(b0), below(b1), below(a1), "#a88b66");
        batch.quad(a0, b0, b1, a1, "#655642");
        const columns = 7 - level;
        function tile(u, v) {
          const s = u / columns,
            t = v / 3;
          return a0.map(
            (q, j) =>
              ((1 - s) * q + s * b0[j]) * (1 - t) + ((1 - s) * a1[j] + s * b1[j]) * t + (j === 1 ? 0.016 : 0),
          );
        }
        function enamel(u, v, seed) {
          const palette = tiles[level],
            shade = palette[seed % palette.length];
          const clip = (x, y) => tile(Math.min(columns, Math.max(0, x)), Math.min(3, Math.max(0, y)));
          batch.quad(clip(u - 0.489, v), clip(u, v + 0.489), clip(u + 0.489, v), clip(u, v - 0.489), shade);
        }
        for (let v = 0; v <= 3; v++)
          for (let u = 0; u <= columns; u++) {
            enamel(u, v, 5 * i + 3 * u + 9 * v + level);
            if (v < 3 && u < columns) enamel(u + 0.5, v + 0.5, 13 * i + u + v * 5 + level);
          }
      }
    }
    const pole = [-95.12, 0, -128.19];
    pole[1] = ground(pole[0], pole[2]);
    post(pole, 7.13, 0.174);
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) * tau) / 4,
        point = p(a, 5.92, 0);
      const table = frame(batch, point[0], point[1], point[2], a);
      for (const z of [-0.752, 0, 0.752]) {
        const h = z ? 0.441 : 0.763;
        for (let k = -1; k <= 1; k++)
          table.box(0, h, z + k * (z ? 0.105 : 0.254), 2.68, 0.066, z ? 0.095 : 0.242, "#af8960");
        for (const x of [-1.05, 1.05]) table.box(x, h / 2, z, 0.067, h, 0.067, "#39352e");
      }
      for (const dx of [-0.94, 0, 0.94]) {
        const [x, y, z] = table.pt(dx, 0, 0);
        obstacles.push({ x, z, radius: 0.755 });
      }
    }
    batch.finish();
  }

  // The Tatham end wall and east gallery are prominent in the Arts Quad
  // sightline. Elevations below use the same datum as the PAC sections.
  function tatham({ scene, THREE, world, ground }) {
    const building = world.buildings.find((b) => b.id === 130348900);
    if (!building || building.ring.length !== 12) return;
    const brick = localMesh(THREE, scene, "Tatham Centre • red brick", null, masonry(THREE));
    const batch = localMesh(THREE, scene, "Tatham Centre • gallery and office windows", "TC");
    const ring = building.ring;
    const roof = 15.02,
      sill = 6.35,
      trim = "#c8cec9";
    const glass = ["#547884", "#547282", "#628997", "#547884", "#436371"];
    const outline = ring.map(([x, z]) => new THREE.Vector2(x, z));
    const top = (i) => [ring[i][0], roof, ring[i][1]];
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(outline, [])) {
      batch.quad(top(a), top(b), top(c), top(c), "#837e73");
    }
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [xx, zz] = ring[(i + 1) % ring.length];
      const angle = Math.atan2(z - zz, xx - x);
      const length = Math.hypot(xx - x, zz - z);
      const { panel, box, pt } = frame(batch, x, 0, z, angle);
      const wall = frame(brick, x, 0, z, angle);
      wall.panel(0, length, 1.22, roof, 0, "#a25a49");
      box(length * 0.5, roof - 0.025, 0.007, length + 0.034, 0.149, 0.137, "#bbbbb5");
      function curtain(a, b, base, high, cols, frost = false) {
        const step = (b - a) / cols;
        if (step <= 0) return;
        for (let k = 0; k < cols; k++) {
          const x0 = a + k * step,
            x1 = x0 + step;
          panel(x0, x1, base, high, -0.047, frost ? "#6991a0" : glass[(3 * k + i) % 5]);
          if (!frost && k % 3 === 1) panel(x0, x0 + step * 0.22, base, high, -0.061, "#aac0bd");
          box(x0, (base + high) / 2, -0.096, 0.067, high - base, 0.127, frost ? "#536363" : trim);
        }
        box(b - 0.029, (base + high) / 2, -0.096, 0.067, high - base, 0.127, trim);
        if (!frost) {
          for (const h of [base + 0.035, base + 0.857, 10.34, 10.82, 14.16, high - 0.037]) {
            if (h >= base && h < high) box((a + b) / 2, h, -0.102, b - a, 0.067, 0.098, trim);
          }
        }
      }
      function windowRow(base, spans) {
        for (const [a, w] of spans) {
          const b = a + w;
          if (b > length + 0.15) continue;
          panel(a, b, base, base + 0.976, -0.047, glass[Math.round(w * 7 + a) % 5]);
          for (const y of [base, base + 0.976]) box((a + b) / 2, y, -0.081, w + 0.069, 0.061, 0.136, trim);
          for (const x0 of [a, a + 0.379, b]) box(x0, base + 0.484, -0.098, 0.066, 0.993, 0.105, trim);
          if (w > 3) box((a + b) / 2, base + 0.484, -0.098, 0.083, 0.993, 0.105, trim);
        }
      }
      curtain(0, length, 1.43, sill, Math.max(1, Math.round(length / 1.37)), true);
      box(length * 0.5, sill, -0.07, length, 0.062, 0.117, "#6b635b");
      if (i === 0) {
        curtain(length * 0.325, length, sill, roof, 7);
      } else if (i === 1) {
        // North corner, longitudinal gallery and elevated stair lantern.
        curtain(0, 1.05, sill, roof, 1);
        windowRow(11.39, [
          [3.13, 4.21],
          [8.12, 2.12],
          [11.07, 2.12],
        ]);
        windowRow(7.55, [
          [2.75, 1.97],
          [5.6, 2.07],
          [8.24, 1.89],
          [10.24, 2.15],
          [13.17, 1.87],
          [15.93, 1.75],
        ]);
        curtain(14.24, 26.2, 10.19, roof, 10);
        curtain(18.42, length, sill, 10.19, 28);
        windowRow(11.39, [
          [26.71, 2.16],
          [29.64, 2.12],
          [32.68, 4.33],
          [38, 2.15],
          [41.3, 2.33],
          [44.75, 4.23],
          [49.17, 2.02],
          [53.11, 1.89],
        ]);
        box(15.94, 16.318, 2.13, 3.437, 2.61, 4.29, "#bfc3bd");
        curtain(14.24, 17.66, roof, 17.67, 3);
        for (let j = 0; j < 14; j++) box(14.206, 16.316, 0.147 + j * 0.311, 0.055, 2.52, 0.017, "#9aa199");
        // Low interleaved hedges along the gallery. Use overlapping,
        // bevelled crowns so the ground stays visible below the foliage.
        const gold = ["#8d8833", "#a29b39", "#bbb451", "#858a36"];
        const wine = ["#57423b", "#674237", "#693935", "#613e36"];
        for (const [start, end, offset, shades] of [
          [1.2, 11.4, 1.15, wine],
          [12, 51.9, 1.35, gold],
          [4, 14.3, 5.3, gold],
          [15.1, 28.6, 5.4, wine],
          [29.6, 41.1, 5.2, gold],
          [42.3, 49, 5.2, wine],
        ]) {
          for (let u = start; u < end; u += 0.74) {
            const v = -offset + 0.09 * Math.sin(u * 17);
            const p = pt(u, 0, v);
            const h = ground(p[0], p[2]) + 0.68 + 0.084 * Math.sin(u * 9);
            const point = (k, top) => {
              const a = (Math.PI * k) / 3 + u;
              const r = top ? 0.43 : 0.66;
              return pt(u + r * Math.cos(a), h - (top ? 0 : 0.62), v + r * Math.sin(a));
            };
            for (let k = 0; k < 6; k++) {
              batch.quad(
                point(k, false),
                point(k + 1, false),
                point(k + 1, true),
                point(k, true),
                shades[(k + Math.floor(u)) % 4],
              );
            }
            for (const k of [1, 4]) {
              batch.quad(
                point(k, true),
                point(k + 1, true),
                point(k + 2, true),
                point(k + 3, true),
                shades[(k + Math.floor(u)) % 3],
              );
            }
          }
        }
      } else if (i >= 2 && i <= 5) {
        curtain(0, length, sill, roof, Math.max(2, Math.round(length / 1.32)));
        if (i === 4) {
          const centre = 1.615,
            p = pt(centre, 0, -0.2);
          const y = ground(p[0], p[2]);
          for (const sign of [-1, 1]) {
            const x0 = centre + 0.467 * sign;
            box(x0, y + 1.191, -0.219, 0.943, 2.411, 0.145, trim);
            panel(x0 - 0.373, x0 + 0.373, y + 0.187, y + 2.24, -0.299, "#2f5054");
            panel(x0 - 0.373, x0 + 0.373, y + 0.187, y + 1.507, -0.315, "#e0bc38");
            box(x0 - 0.294 * sign, y + 1.129, -0.337, 0.041, 0.501, 0.054, "#d5d1bd");
          }
        }
      } else if (i === 6) {
        curtain(length - 1.62, length, sill, roof, 2);
        windowRow(11.39, [
          [1.2, 2.18],
          [4.68, 4.32],
          [10.41, 2.11],
          [13.09, 2.09],
          [16.63, 2.27],
          [19.84, 2.36],
        ]);
        windowRow(7.55, [
          [1.57, 2.12],
          [5.2, 2.11],
          [9.46, 2.18],
          [11.68, 2.2],
          [13.94, 2.23],
          [16.2, 2.14],
          [18.38, 2.11],
          [20.53, 1.9],
        ]);
      } else if (i === 11) {
        // Broad brick return at the north end, visible along the Pride path.
        windowRow(7.55, [
          [1.23, 2.18],
          [4.51, 2.22],
          [8.04, 2.63],
        ]);
        windowRow(11.39, [
          [1.23, 2.18],
          [4.51, 2.22],
          [8.04, 2.63],
        ]);
      } else if (i === 8 || i === 9) {
        curtain(0, length, 6.35, 10.5, Math.round(length / 1.42));
        for (let u = 1; u < length - 2.3; u += 4.016) windowRow(11.39, [[u, 2.23]]);
      }
    }
    const [x, z] = ring[10],
      [xx, zz] = ring[8];
    const length = Math.hypot(xx - x, zz - z);
    const upper = frame(batch, x, 0, z, Math.atan2(z - zz, xx - x));
    upper.box(length / 2, 16.948, -5.18, length, 3.927, 10.13, "#c1c5c1");
    upper.box(length / 2, 18.93, -5.18, length + 0.16, 0.169, 10.26, "#cfcdc4");
    upper.box(length / 2, 19.04, -5.18, length - 0.23, 0.091, 9.91, "#77766b");
    for (let i = 0; i < 107; i++)
      upper.box(((i + 0.5) * length) / 107, 16.931, -0.103, 0.029, 3.845, 0.045, "#a7aaa7");
    brick.finish();
    batch.finish();
  }

  function build(ctx) {
    tatham(ctx);
    library(ctx);
    studentLife(ctx);
    gatheringCircle(ctx);
    const quad = localMesh(ctx.THREE, ctx.scene, "Arts Quad • Progress Pride walkway and Waterloo sign");
    artsQuad(ctx.world, ctx.ground, quad, ctx.obstacles, ctx.addFloor);
    quad.finish();
  }
  window.WaterlooCentral = { prepare, build, pacShell: true };
})();
