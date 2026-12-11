// East campus survey. Coordinates are the simulator's ENU metres with +Z south.
// Sources and uncertainties are listed in survey/east.md.
(() => {
  "use strict";

  const ID = {
    e5: 51125806,
    workshop: 1029165529,
    annex: 1029165528,
    e3Link: 1029073380,
    pse: 382735686,
    e6Link: 1029165527,
    rch: 43250607,
    cmh: 382872689,
    tower: 709818275,
    commons: 657099617,
    eby: 45845764,
    beck: 143668849,
    grand: 143668848,
    courts: [145078340, 145078401, 145078448, 145078454],
  };

  function prepare({ world, buildings }) {
    const lookup = new Map(buildings.map((b) => [Number(b.id), b]));
    const eng = lookup.get(ID.pse),
      link = lookup.get(ID.e6Link);
    if (eng && link && eng.ring.length === 13) {
      // The outer OSM outline includes an elevated passage over the service road.
      // Retain the separate bridge way for overhead clearance and flight collision.
      eng.ring = eng.ring.filter((_, i) => i < 3 || i > 5);
      eng.bounds = [
        Math.min(...eng.ring.map((p) => p[0])),
        Math.min(...eng.ring.map((p) => p[1])),
        Math.max(...eng.ring.map((p) => p[0])),
        Math.max(...eng.ring.map((p) => p[1])),
      ];
      eng.aliases = [
        ...new Set([
          ...(eng.aliases || []),
          "PSE",
          "Pearl Sullivan Engineering Building",
          "Engineering 7",
          "E7",
        ]),
      ];
      eng.renderHeight = 33.2;
    }
    // Preserve the original collision solids, elevation samples and navigation ids.
    // Only replace facades when all the matching components are present.
    const dimensions = new Map([
      [ID.e3Link, 14.02],
      [ID.e6Link, 12.98],
      [ID.workshop, 26.1],
      [ID.annex, 8.75],
      [ID.eby, 36.7],
      [ID.beck, 36.7],
      [ID.grand, 5.44],
      [ID.courts[0], 10.31],
      [ID.courts[1], 10.1],
      [ID.courts[2], 8.45],
      [ID.courts[3], 9.45],
      [ID.tower, 45.77],
      [ID.commons, 5.92],
      [ID.rch, 8.3],
      [1028424111, 6.42],
      [1028424112, 12.84],
    ]);
    for (const [id, height] of dimensions) {
      const b = lookup.get(id);
      if (!b) continue;
      b.height = height;
      if (id === ID.eby || id === ID.beck) b.renderHeight = 40;
      if (id === ID.e3Link || id === ID.e6Link) b.minHeight = height - 4.92;
    }
    const replace = [
      ID.rch,
      1028424111,
      1028424112,
      ID.eby,
      ID.beck,
      ID.grand,
      ...ID.courts,
      ID.e3Link,
      ID.e6Link,
    ];
    if (lookup.has(ID.workshop) && lookup.has(ID.annex)) {
      replace.push(ID.e5, ID.workshop, ID.annex);
      lookup.get(ID.workshop).renderHeight = 31.8;
    }
    for (const id of replace) if (lookup.has(id)) lookup.get(id).skipRendering = true;
    const steps = world.paths.find((p) => p.id === 182090042);
    if (steps) steps.width = 8.2;
    const millarSteps = world.paths.find((p) => p.id === 709818271);
    if (millarSteps) {
      // The north stair way includes the landing to a wall node. Reserve
      // the last 2.4 m for that landing so neither railing runs into brick.
      millarSteps.points = [[619.07, 123.19], ...millarSteps.points.slice(1)];
      millarSteps.width = 4.15;
    }
    world.areas.push(
      ...[
        // Ground apron at the CMH rail-side entrance and Engineering sign.
        [
          [611.6, 121.1],
          [621.55, 116.8],
          [625.48, 126.8],
          [621.2, 131.86],
          [612.6, 126.61],
        ],
        [
          [308.8, -205.24],
          [292.3, -196.79],
          [289.3, -202.49],
          [305.7, -211.11],
        ],
        [
          [310.42, -211.22],
          [343.66, -229.13],
          [346.66, -223.4],
          [312.91, -205.38],
        ],
      ].map((ring) => ({ type: "plaza", name: "", hardscape: true, ring })),
    );

    // The campus-wide HRDEM tree filter omits the entire UWP construction
    // zone. Restore retained clusters in the original courts and around
    // the towers without planting in the new residence construction site.
    if (world.canopyPeaks)
      world.canopyPeaks.push(
        [740, -10, 15.7],
        [597, -7, 9.8],
        [562, -4, 7.3],
        [574, 7, 12.1],
        [608, 7, 12.2],
        [667, 7, 7.5],
        [617, 9, 12.3],
        [728, 9, 9.7],
        [749, 9, 7.3],
        [689, 14, 10.5],
        [733, 21, 8.8],
        [622, 23, 14.1],
        [712, 33, 14.5],
        [718, 36, 14.7],
        [750, 38, 13.5],
        [633, 41, 14.7],
        [584, 42, 10.9],
        [602, 45, 11.3],
        [665, 45, 7.8],
        [587, 51, 9.1],
        [741, 53, 13],
        [749, 54, 13.6],
        [684, 55, 11.1],
        [643, 56, 7.6],
        [622, 61, 6.1],
        [709, 72, 14.1],
        [643, 77, 8.6],
        [585, 88, 9.1],
        [730, 98, 13.4],
        [608, 101, 8.8],
        [721, 105, 8.9],
        [706, 111, 12.6],
        [734, 113, 11.4],
        [748, 126, 11.1],
        [770, 143, 12.3],
        [741, 152, 11.6],
        [732, 158, 12.7],
        [724, 160, 15.2],
        [755, 172, 15.5],
        [761, 173, 15.5],
        [700, 174, 15.2],
        [742, 174, 13.3],
        [653, 178, 8.3],
        [708, 180, 12.4],
        [751, 181, 13.9],
        [721, 199, 11.8],
        [772, 207, 12.3],
        [763, 210, 11.9],
        [761, 216, 11.8],
        [749, 217, 11.8],
      );
  }

  // Indexed, flat-shaded batches. Every face owns its normals at hard edges.
  // Adjacent triangles share their vertices, bench tops and frames do not create
  // individual Three objects. Buildings are independently frustum culled.
  function batch(ctx, name, code) {
    const T = ctx.THREE,
      p = [],
      c = [],
      index = [],
      gl = [],
      uv = [],
      colors = new Map();
    function vertex(v, color) {
      let rgb = colors.get(color);
      if (!rgb) {
        const shade = new T.Color(color);
        rgb = [Math.round(shade.r * 255), Math.round(shade.g * 255), Math.round(shade.b * 255)];
        colors.set(color, rgb);
      }
      p.push(...v);
      c.push(...rgb);
      gl.push(vision.has(color) ? 1 : pyramid.has(color) ? 0.36 : 0);
    }
    function tri(a, b, d, color) {
      const i = p.length / 3;
      vertex(a, color);
      vertex(b, color);
      vertex(d, color);
      index.push(i, i + 1, i + 2);
      uv.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.5);
    }
    function quad(a, b, d, e, color) {
      const i = p.length / 3;
      vertex(a, color);
      vertex(b, color);
      vertex(d, color);
      vertex(e, color);
      index.push(i, i + 1, i + 2, i, i + 2, i + 3);
      if (masonry.has(color)) {
        const len = Math.hypot(e[0] - a[0], e[2] - a[2]);
        uv.push(0, a[1] / 2.48, 0, b[1] / 2.48, len / 2.48, d[1] / 2.48, len / 2.48, e[1] / 2.48);
      } else uv.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5);
    }
    function solid(lo, hi, color) {
      for (let i = 0; i < 4; i++) quad(lo[i], hi[i], hi[(i + 1) % 4], lo[(i + 1) % 4], color);
      quad(...lo, color);
      quad(hi[3], hi[2], hi[1], hi[0], color);
    }
    function box([x, y, z], w, h, d, angle, color) {
      const cs = Math.cos(angle),
        sn = Math.sin(angle);
      const v = [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ].map(([i, j]) => [
        x + 0.5 * (cs * w * i + sn * d * j),
        y - h / 2,
        z + 0.5 * (cs * d * j - sn * w * i),
      ]);
      solid(
        v,
        v.map(([a, b, f]) => [a, b + h, f]),
        color,
      );
    }
    function bar(a, b, width, color) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz),
        horizontal = Math.hypot(dx, dz);
      if (len < 0.0001) return;
      if (horizontal < 0.0001) return box([a[0], (a[1] + b[1]) / 2, a[2]], width, len, width, 0, color);
      const u = [dz / horizontal, 0, -dx / horizontal],
        v = [(-dx * dy) / (horizontal * len), horizontal / len, (-dz * dy) / (horizontal * len)];
      const end = (q) =>
        [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ].map(([i, j]) => q.map((x, k) => x + width * 0.5 * (u[k] * i + v[k] * j)));
      solid(end(a), end(b), color);
    }
    function shell(ring, bottom, top, wall, roof) {
      const points = ring.map(([x, z]) => new T.Vector2(x, z));
      const low = ring.map(([x, z]) => [x, bottom, z]),
        high = ring.map(([x, z]) => [x, top, z]);
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        quad(low[i], high[i], high[j], low[j], wall);
      }
      for (const [i, j, k] of T.ShapeUtils.triangulateShape(points, [])) {
        tri(low[i], low[j], low[k], wall);
        tri(high[k], high[j], high[i], roof);
      }
    }
    function finish() {
      if (!index.length) return;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute("color", new T.BufferAttribute(new Uint8Array(c), 3, true));
      const brickwork = code === "RCH" || code === "CMH" || code === "UWP";
      if (brickwork) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setAttribute("glazing", new T.Float32BufferAttribute(gl, 1));
      g.setIndex(index);
      g.computeVertexNormals();
      g.computeBoundingSphere();
      const mesh = new T.Mesh(
        g,
        new T.MeshStandardMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          roughness: brickwork ? 0.88 : 0.53,
          map: brickwork ? ctx.eastCourses : null,
          metalness: brickwork ? 0.01 : 0.12,
        }),
      );
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData = { landmark: code, triangles: index.length / 3 };
      ctx.scene.add(mesh);
      return mesh;
    }
    return { box, bar, tri, quad, shell, finish };
  }

  // University photos show dark upper spandrel panels and bright, slightly
  // reflective vision glass. Material masks are kept separate from the hue.
  const vision = new Set([
    0x375865, 0x425f6c, 0x395a67, 0x47636c, 0x405f69, 0x41636c, 0x364e5b, 0x486675, 0x3c5d6a, 0x577685,
    0x445e68, 0x6f94a7, 0x7096a5, 0x415964, 0x40525a, 0x586562, 0x71818a, 0x475659, 0x5c726e, 0x91a7a5,
    0x354a51, 0x526673, 0x586f78, 0x7b8887, 0x9aa6a3, 0x91a8ae, 0x718888, 0x8ba5b4, 0x90b1bf, 0xa9c0cf,
  ]);
  const pyramid = new Set([
    0x7793a4, 0x91a9b7, 0xcbd7d9, 0xaabfc6, 0x859daa, 0x9db1ba, 0xd2dfe3, 0xb4c5cb, 0x7b96a9, 0x92aab5,
    0xc6d8e0, 0xafc1c7, 0x87a5b3, 0xa5b9c5, 0xdce3e5, 0xb6c8d0,
  ]);
  const masonry = new Set([0x88594c, 0xd4b18a, 0x805146, 0x76584a, 0xd3c89d, 0xa98b75]);

  function courses(T) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const paint = canvas.getContext("2d");
    paint.fillStyle = "#c1beb8";
    paint.fillRect(0, 0, 512, 512);
    let seed = 37;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const h = 16,
      w = 512 / 11;
    for (let y = 0; y < 32; y++)
      for (let x = -1; x < 11; x++) {
        const a = (x + 0.5 * (y % 2)) * w,
          v = 203 + Math.floor(random() * 52);
        paint.fillStyle = "rgb(" + [v, v - 2, v - 3] + ")";
        paint.fillRect(a, y * h, w - 1.2, h - 1.6);
        paint.fillStyle = "rgba(49,37,29,.24)";
        paint.fillRect(a, y * h, w - 1.4, 1.2);
        paint.fillStyle = "rgba(255,255,255,.17)";
        paint.fillRect(a, y * h + h - 2.7, w - 1.4, 1.1);
      }
    paint.fillStyle = "#fff";
    paint.fillRect(252, 252, 8, 8);
    const texture = new T.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }

  // A wall's longitudinal axis follows the mapped edge. Distances are metres
  // from its first node. Depth is positive towards the street.
  function walls(ring, batch, base) {
    const area = ring.reduce((s, [x, z], i) => {
      const [x2, z2] = ring[(i + 1) % ring.length];
      return s + x * z2 - z * x2;
    }, 0);
    return ring.map(([x, z], index) => {
      const [x1, z1] = ring[(index + 1) % ring.length];
      const length = Math.hypot(x1 - x, z1 - z);
      const dx = (x1 - x) / length,
        dz = (z1 - z) / length;
      const side = area > 0 ? 1 : -1;
      const nx = dz * side,
        nz = -dx * side;
      function point(u, y, depth = 0) {
        return [x + u * dx + depth * nx, base + y, z + u * dz + depth * nz];
      }
      function face(u, y, width, height, depth, color) {
        const a = u - width / 2,
          b = u + width / 2,
          c = y - height / 2,
          d = y + height / 2;
        batch.quad(point(a, c, depth), point(a, d, depth), point(b, d, depth), point(b, c, depth), color);
      }
      function box(u, y, width, height, depth, out, color) {
        batch.box(point(u, y, out), width, height, depth, -Math.atan2(dz, dx), color);
      }
      function bar(u1, y1, d1, u2, y2, d2, width, color) {
        batch.bar(point(u1, y1, d1), point(u2, y2, d2), width, color);
      }
      return { index, base, length, dx, dz, nx, nz, side, point, face, box, bar, batch };
    });
  }

  // Pale frit covers the recessed grey-blue glazing. The two diagonals on
  // each module change the density of the white dots, not the wall normal.
  function frit(w, start, end, bottom, top, floors, columns, depth = 0.11) {
    const a = (end - start) / columns,
      h = (top - bottom) / floors;
    const hues = [
      [0x7793a4, 0x91a9b7, 0xcbd7d9, 0xaabfc6],
      [0x859daa, 0x9db1ba, 0xd2dfe3, 0xb4c5cb],
      [0x7b96a9, 0x92aab5, 0xc6d8e0, 0xafc1c7],
      [0x87a5b3, 0xa5b9c5, 0xdce3e5, 0xb6c8d0],
    ];
    for (let row = 0; row < floors; row++) {
      const y = bottom + row * h;
      for (let col = 0; col < columns; col++) {
        const x = start + col * a;
        const c = hues[(row * 17 + col * 7 + Math.floor(0.5 * col)) % hues.length];
        const v = [
          w.point(x, y, depth),
          w.point(x + a, y, depth),
          w.point(x + a, y + h, depth),
          w.point(x, y + h, depth),
        ];
        const mid = w.point(x + a / 2, y + h / 2, depth);
        for (let side = 0; side < 4; side++) w.batch.tri(v[side], v[(side + 1) % 4], mid, c[side]);
      }
    }
    for (let i = 1; i < floors; i++) {
      w.face((start + end) / 2, bottom + i * h, end - start, 0.065, depth + 0.017, 0x6b7b85);
      w.face((start + end) / 2, bottom + i * h + 0.04, end - start, 0.023, depth + 0.026, 0xe2e6e3);
    }
    for (let i = 1; i < 2 * columns; i++) {
      w.face(start + (i * a) / 2, (bottom + top) / 2, 0.034, top - bottom, depth + 0.03, 0x728691);
    }
    w.box((start + end) / 2, bottom, end - start, 0.135, 0.24, depth, 0xd3dcdf);
  }

  // Visually transparent glass with deep transoms and spandrel caps. The
  // slight changes in pane colour also drive the campus reflection shader.
  function glazing(w, left, right, bottom, top, bays, rows, depth = 0.09) {
    const pitch = (right - left) / bays,
      step = (top - bottom) / rows,
      span = right - left;
    const shades = [0x375865, 0x425f6c, 0x395a67, 0x47636c, 0x405f69];
    for (let i = 0; i < bays; i++) {
      const u = left + pitch * (i + 0.5);
      for (let r = 0; r < rows; r++) {
        const seed = i * 19 + r * 7 + Math.floor(i / 4);
        const y = bottom + step * (r + 0.5);
        w.face(u, y, pitch, step, depth, shades[seed % shades.length]);
        w.face(u, y + step * 0.38, pitch, step * 0.18, depth + 0.01, 0x33474d);
        if (seed % 9 < 3) w.face(u, y + step * 0.38, pitch * 0.79, 0.055, depth + 0.023, 0xbfc2a5);
      }
    }
    for (let i = 0; i <= bays; i++) {
      w.face(left + i * pitch, (bottom + top) / 2, 0.086, top - bottom, depth + 0.035, 0x263b42);
      w.face(left + i * pitch - 0.012, (bottom + top) / 2, 0.038, top - bottom, depth + 0.045, 0xa4b4b8);
    }
    for (let r = 0; r <= rows; r++) {
      const y = bottom + r * step;
      w.box(left + span / 2, y, span, 0.1, 0.1, depth + 0.053, 0x9caeb4);
      if (r < rows) w.face(left + span / 2, y + 0.3 * step, span, 0.047, depth + 0.067, 0x93a8ae);
    }
  }

  function doors(w, x, y, pairs, depth = 0.28) {
    const width = 2.02 * pairs,
      start = x - width / 2,
      trim = 0xc5d0cd;
    w.face(x, y + 1.24, width + 0.18, 2.48, depth, 0x263940);
    for (let i = 0; i < pairs * 2; i++) {
      const u = start + (i + 0.5) * 1.01;
      w.face(u, y + 1.22, 0.97, 2.33, depth + 0.033, 0x41636c);
      w.box(u - 0.505, y + 1.23, 0.075, 2.42, 0.095, depth + 0.065, trim);
      w.box(u, y + 1.04, 1, 0.108, 0.07, depth + 0.073, trim);
      w.box(u + (i % 2 ? -0.37 : 0.37), y + 1.115, 0.036, 0.56, 0.056, depth + 0.14, 0xe6e6d8);
    }
    w.box(x + width / 2, y + 1.23, 0.075, 2.42, 0.095, depth + 0.065, trim);
    w.box(x, y + 0.1, width, 0.2, 0.1, depth + 0.09, 0x9baaaa);
    w.box(x, y + 2.45, width + 0.17, 0.1, 0.135, depth + 0.1, trim);
  }

  // Ring shadows and ducts on the two E5 fan wells and the northern CMH chillers.
  function fan(w, u, y, d, r, blades = 8) {
    const outer = [],
      inner = [];
    for (let i = 0; i < 24; i++) {
      const phi = (i * Math.PI) / 12;
      outer.push(w.point(u + r * Math.cos(phi), y, d + r * Math.sin(phi)));
      inner.push(w.point(u + 0.91 * r * Math.cos(phi), y + 0.1, d + 0.91 * r * Math.sin(phi)));
    }
    for (let i = 0; i < 24; i++) {
      w.batch.quad(outer[i], inner[i], inner[(i + 1) % 24], outer[(i + 1) % 24], 0xb1b4ad);
      w.batch.tri(inner[i], inner[(i + 1) % 24], w.point(u, y + 0.096, d), 0x353f43);
    }
    for (let i = 0; i < blades; i++) {
      const a = (i * 2 * Math.PI) / blades;
      w.batch.tri(
        w.point(u, y + 0.12, d),
        w.point(u + r * 0.84 * Math.cos(a), y + 0.12, d + r * 0.84 * Math.sin(a)),
        w.point(u + r * 0.79 * Math.cos(a + 0.46), y + 0.12, d + r * 0.79 * Math.sin(a + 0.46)),
        0x858c89,
      );
    }
  }

  function engineeringSign(ctx, w) {
    const u = w.length / 2,
      width = w.length - 0.7;
    // The lettering is painted procedurally. The reflective field is actual
    // glazing driven by the same view-dependent reflections as the windows.
    w.box(u, 4.36, width + 0.2, 8.72, 0.44, 0.18, 0x30363c);
    for (let i = 0; i < 8; i++) {
      const x = u - width / 2 + ((i + 0.5) * width) / 8;
      for (let j = 0; j < 4; j++) {
        const color = [0x718888, 0x8ba5b4, 0x90b1bf, 0xa9c0cf][j];
        w.face(x, 1.085 + j * 1.03, width / 8 - 0.016, 1.018, 0.44, color);
      }
      w.face(x, 6.15, 0.028, 2.94, 0.425, 0x22282c);
    }
    w.box(u, 0.05, width, 1.02, 1.3, 0.96, 0xb2b2a5);
    for (let x = u - width / 2 + 0.45; x < u + width / 2; x += 1.03) {
      const [px, , pz] = w.point(x, 0, 1.05);
      ctx.obstacles.push({ x: px, z: pz, radius: 0.57 });
    }
    w.box(u, 0.58, width - 0.12, 0.048, 0.58, 0.85, 0x586241);
    for (let i = 0; i < 3; i++) {
      w.box(u + (width / 3) * (i - 1), 0.55, width / 3 - 0.45, 0.085, 0.46, 1.46, 0x996e52);
    }
    const T = ctx.THREE;
    const canvas = document.createElement("canvas");
    canvas.width = 1536;
    canvas.height = 512;
    const g = canvas.getContext("2d");
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "800 192px Arial, sans-serif";
    for (const [label, y, h] of [
      ["WATERLOO", 143, 1],
      ["ENGINEERING", 360, 0.76],
    ]) {
      const sx = 1400 / g.measureText(label).width;
      g.save();
      g.translate(768, y);
      g.scale(sx, h);
      g.fillStyle = "rgba(15,20,22,.48)";
      g.fillText(label, 5, 7);
      g.fillStyle = "#474749";
      g.fillText(label, 0, 0);
      g.restore();
    }
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const sign = new T.Mesh(
      new T.PlaneGeometry(width, 4.12),
      new T.MeshStandardMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        roughness: 0.7,
      }),
    );
    sign.name = "Waterloo Engineering mirrored lettering";
    sign.position.set(...w.point(u, 2.64, 0.48));
    sign.rotation.y = Math.atan2(w.nx, w.nz);
    ctx.scene.add(sign);
  }

  function glazedLink(ctx, batch, bridge, curved) {
    if (!bridge) return;
    const base = bridge.pad,
      a = bridge.minHeight,
      b = bridge.height;
    const edges = walls(bridge.ring, batch, base);
    batch.shell(bridge.ring, base + a, base + b, 0x5b6b75, 0xaaa8a2);
    for (const w of edges) {
      if (curved ? [0, 5, 11, 12].includes(w.index) : [2, 4].includes(w.index)) continue;
      const n = Math.max(2, Math.round(w.length / 1.48));
      glazing(w, 0, w.length, a + 0.23, b - 0.19, n, 1, 0.075);
      for (const y of [a + 0.54, b - 0.47]) w.face(w.length / 2, y, w.length, 0.53, 0.18, 0x4e6570);
      for (let i = 0; i < n; i++) w.face((w.length * i) / n, (b + a) / 2, 0.078, b - a, 0.207, 0xb4c1c2);
      for (const y of [a + 0.07, b - 0.075])
        w.box(w.length / 2, y, w.length + 0.04, 0.15, 0.27, 0.08, 0xd4dbda);
    }
    if (curved) {
      // Piers near the bend and on the west approach avoid the rail ROW.
      for (const [x, z] of [
        [334.62, -92.66],
        [323.6, -81.72],
        [290.2, -55.34],
      ]) {
        const y = ctx.ground(x, z),
          r = 0.68;
        const ring = Array.from({ length: 12 }, (_, i) => [
          x + r * Math.cos((i * Math.PI) / 6),
          z + r * Math.sin((i * Math.PI) / 6),
        ]);
        batch.shell(ring, y - 0.32, base + a + 0.03, 0xa09e94, 0xa09e94);
        ctx.obstacles.push({ x, z, radius: r });
      }
    }
  }

  function engineeringFive(ctx, get) {
    const building = get(ID.workshop),
      annex = get(ID.annex);
    if (!building || !annex) return;
    const b = batch(ctx, "Engineering 5 • workshop, glass wall and truss", "E5");
    const base = building.pad,
      h = 26.1;
    const edges = walls(building.ring, b, base);
    const stairs = ctx.stairs.runs.find((s) => s.id === 182090042);
    const level = stairs ? stairs.y + stairs.rise - base : 2.8;
    const link = get(ID.e3Link);
    const top = link ? link.pad + link.height - base : 11.8;
    const westSouth = edges[3],
      westNorth = edges[4];
    b.shell(building.ring, base - 2, base + h, 0x52646d, 0xaaa9a2);
    // The taller workshop glazing on the right aligns with the elevated link.
    // Eight frit modules north of the entrance. Six to the south.
    for (const w of edges) {
      const right = w === westSouth,
        north = w === westNorth;
      const y = right || w.index === 2 ? top : 7.9;
      const columns = right ? 6 : north ? 8 : Math.max(2, Math.round(w.length / 6.4));
      frit(w, 0, w.length, y, h - 0.13, right || w.index === 2 ? 8 : 10, columns);
      glazing(w, 0, w.length, -0.22, y, Math.round(w.length / 1.52), right || w.index === 2 ? 3 : 2);
      w.box(w.length / 2, h - 0.04, w.length, 0.14, 0.27, 0.09, 0xd3d6d4);
      if (right || w.index === 2) {
        w.face(w.length / 2, top - 0.49, w.length, 0.92, 0.22, 0x536c79);
        w.face(w.length / 2, top - 4.03, w.length, 0.76, 0.22, 0x607987);
        for (let m = 0.1; m < w.length; m += 1.49) w.face(m, top - 2.16, 0.069, 4.23, 0.24, 0xc2ced0);
      }
    }
    // Double-height showcase cut into the frit. Both photographs show a
    // column on the south side of the recess over the main flight of steps.
    const w = westSouth,
      x = w.length - 5.04,
      bottom = top + 0.1,
      upper = top + (h - 0.13 - top) * 0.5;
    w.box(x, (bottom + upper) / 2, 10.25, upper - bottom, 0.32, 0.19, 0x26343d);
    glazing(w, x - 4.63, x + 4.72, bottom + 0.15, upper - 0.8, 6, 2, 0.38);
    w.box(x - 1.82, (upper + bottom) / 2, 0.5, upper - bottom, 0.45, 0.61, 0xa9a495);
    w.box(x, upper - 0.12, 10.4, 0.15, 0.55, 0.44, 0x22282f);
    w.box(x, bottom - 0.03, 10.4, 0.12, 0.67, 0.42, 0xdbe2de);
    for (const side of [-1, 1])
      w.box(x + side * 5.11, (bottom + upper) / 2, 0.17, upper - bottom + 0.12, 0.67, 0.42, 0x303d47);
    doors(w, w.length - 1.42, level, 1, 0.35);
    doors(westNorth, 1.3, level, 1, 0.35);
    if (stairs) {
      const p = w.point(w.length - 0.04, level, 1.35);
      b.box([p[0], p[1] - 0.18, p[2]], stairs.width + 0.6, 0.34, 2.9, -Math.atan2(w.dz, w.dx), 0xb6b3a9);
      const floor = [
        [-4.3, 0],
        [4.3, 0],
        [4.3, 2.8],
        [-4.3, 2.8],
      ].map(([u, d]) => {
        const [x, , z] = w.point(w.length + u, level, d);
        return [x, z];
      });
      ctx.addFloor(floor, base + level, "Engineering 5 landing");
      for (const side of [-1, 1]) {
        const edge = side * (stairs.width / 2 + 0.15);
        const pos = (s, dy) => [
          stairs.x + s * stairs.dx - stairs.dz * edge,
          stairs.y + (stairs.rise * s) / stairs.span + dy,
          stairs.z + s * stairs.dz + stairs.dx * edge,
        ];
        b.bar(pos(0, 0.19), pos(stairs.span, 0.19), 0.35, 0xb3b1a6);
      }
    }
    // Low intake near the west approach. The clear glazed upper band
    // continues above the vertical louvres.
    westNorth.box(17.32, 1.13, 9.22, 3.3, 0.64, 0.42, 0x383f42);
    for (let j = 0; j < 39; j++) {
      westNorth.box(12.94 + 0.23 * j, 1.12, 0.045, 3.23, 0.08, 0.772, 0x747878);
    }
    westNorth.box(17.32, 2.82, 9.29, 0.11, 0.78, 0.44, 0x8b9798);

    // Mechanical screen with two roof fans, visibly set back from the west.
    w.box(w.length - 4.9, h + 2.82, 66, 5.66, 17.7, -13.5, 0x574f4e);
    w.box(w.length - 4.9, h + 5.72, 66.15, 0.17, 17.85, -13.5, 0xa6a69c);
    for (let k = 0; k < 32; k++)
      w.box(w.length - 37 + k * 2.03, h + 2.82, 0.055, 5.63, 0.08, -4.62, 0x777575);
    for (let k = 0; k < 2; k++) {
      const u = w.length + 8 + k * 6.2;
      w.box(u, h + 6.18, 5.76, 0.96, 7.1, -9.4, 0x50585a);
      fan(w, u, h + 6.68, -9.4, 2.38);
    }
    b.shell(annex.ring, base - 1, base + 8.75, 0x393b3d, 0x696b63);
    const end = walls(annex.ring, b, base);
    glazing(end[3], 0, end[3].length, 0, 4.8, 9, 1);
    engineeringSign(ctx, end[0]);
    glazedLink(ctx, b, link, true);
    b.finish();
  }

  function pearlSullivan(ctx, get) {
    const building = get(ID.pse);
    if (!building || building.ring.length !== 10) return;
    const b = batch(ctx, "Pearl Sullivan Engineering • atrium, frit and E6 link", "E7");
    const base = building.pad,
      h = 31.07;
    b.shell(building.ring, base - 1.3, base + h, 0x57717c, 0xa6a59e);
    const wallsP = walls(building.ring, b, base);
    // Recessed atrium between the two higher slabs. The principal entrances
    // are on the two axes of the internal street, facing the mapped walkways.
    for (const w of wallsP) {
      const n = w.index,
        mid = w.length * 0.5;
      if (n === 7) continue; // party wall above E5
      if (n === 8 || n === 6) {
        glazing(w, 0, w.length, -0.1, h - 0.26, 9, 7);
        for (let j = 1; j <= 6; j++) {
          w.face(mid, j * 4.65, w.length, 0.44, 0.21, 0x416574);
          w.face(mid, j * 4.65 + 0.23, w.length, 0.08, 0.22, 0x95bac4);
        }
        const entrance = mid + (n === 8 ? 0.2 : -0.3);
        doors(w, entrance, 0.07, 2);
        w.box(entrance, 3.23, 6.3, 0.135, 1.99, 0.96, 0x4e5b60);
        for (const k of [-1, 1])
          w.bar(entrance + k * 2.77, 3.2, 1.9, entrance + k * 2.77, 4.4, 0.16, 0.048, 0x9eb1b7);
      } else {
        const first = 4.25;
        const modules = n === 0 || n === 4 ? 4 : Math.max(1, Math.round(w.length / 7.46));
        frit(w, 0, w.length, first, h - 0.18, 12, modules);
        glazing(w, 0, w.length, -0.28, first, Math.max(3, Math.round(w.length / 1.48)), 1);
        if (n === 1) {
          const opening = 10.55;
          glazing(w, opening - 1.58, opening + 1.58, first, h - 4.9, 2, 5, 0.23);
          doors(w, opening, 0.03, 2);
        }
        if (n === 4 || n === 3) {
          const width = n === 4 ? 14.8 : 18.2;
          for (const high of [18.65, 23.35])
            glazing(
              w,
              mid - width * 0.5,
              mid + width * 0.5,
              high,
              high + 3.44,
              Math.round(width / 1.54),
              1,
              0.23,
            );
        }
      }
      w.box(mid, h - 0.08, w.length + 0.05, 0.17, 0.27, 0.095, 0xe0e2dc);
    }

    // The aerial shows eight bands spanning the atrium roof, between the
    // longer rooftop screens. Group each clerestory into one recessed opening.
    const spine = wallsP[8],
      roof = wallsP[0];
    spine.box(spine.length / 2, h + 1.1, 13.56, 2.19, 65.91, -32.85, 0x929595);
    for (let i = 0; i < 8; i++) {
      const d = -3.97 - i * 8.14;
      spine.box(spine.length / 2, h + 2.85, 11.75, 1.52, 3.44, d, 0x6e797d);
      spine.box(spine.length / 2, h + 3.68, 11.62, 0.1, 3.28, d, 0x91a8ae);
      for (let j = 0; j < 3; j++) spine.box(2.1 + j * 4.87, h + 3.76, 0.086, 0.105, 3.39, d, 0xbbc1be);
    }
    roof.box(14.15, h + 2.74, 20.4, 5.48, 73.3, -45, 0x8f9090);
    roof.box(14.15, h + 5.53, 20.55, 0.14, 73.45, -45, 0xbdbcb4);
    roof.box(19.3, h + 5.83, 1.68, 0.53, 1.6, -68.1, 0x888c88);
    glazedLink(ctx, b, get(ID.e6Link), false);
    b.finish();

    // Terminal-side shelter. Feet follow the site grade, roof caps follow the
    // street alignment. Roof extents were estimated from the April 2026 aerial.
    const s = batch(ctx, "Engineering north plaza • bike shelter", "E7");
    const front = walls(
      [
        [311.3, -211.1],
        [343.45, -228.35],
        [345.83, -223.91],
        [313.68, -206.66],
      ],
      s,
      base,
    )[0];
    const len = front.length,
      rise = 3.34;
    for (const d of [0, -4.8]) front.box(len / 2, rise, len, 0.18, 0.2, d, 0x343d42);
    for (let i = 0; i <= 6; i++) {
      const x = 0.25 + ((len - 0.5) * i) / 6;
      for (const d of [0, -4.76]) {
        const [a, , z] = front.point(x, 0, d);
        const start = ctx.ground(a, z) - base;
        front.box(x, (rise + start) / 2, 0.19, rise - start + 0.06, 0.19, d, 0x3f4c4f);
        front.box(x, start + 0.13, 0.37, 0.32, 0.37, d, 0x96978c);
        ctx.obstacles.push({ x: a, z, radius: 0.14 });
      }
      front.box(x, rise - 0.095, 0.17, 0.22, 5.02, -2.38, 0x2f3b3e);
    }
    for (let i = 0; i < 24; i++) {
      const x = ((i + 0.5) * len) / 24;
      front.box(x, rise + 0.054, len / 24 - 0.035, 0.058, 4.84, -2.4, i % 2 ? 0x7f979b : 0x8aa0a2);
      front.box(x - len / 48, rise + 0.14, 0.053, 0.12, 4.94, -2.4, 0x425157);
      if (i >= 1 && i <= 3) continue; // Leave through passage to atrium clear.
      for (const d of [-1.2, -3.66]) {
        const [a, , z] = front.point(x, 0, d);
        const y = ctx.ground(a, z) - base;
        for (const k of [-0.32, 0.32]) front.box(x, y + 0.38, 0.048, 0.79, 0.048, d + k, 0x838e8d);
        front.box(x, y + 0.77, 0.048, 0.047, 0.69, d, 0x7c8b8d);
      }
    }
    s.finish();
  }

  const brick = 0x88594c,
    buff = 0xd4b18a,
    rchBrick = 0x805146;

  function cmhWindow(w, u, y, seed, width = 1.36, depth = 0.063) {
    const colors = [0x364e5b, 0x486675, 0x3c5d6a, 0x577685, 0x445e68];
    w.face(u, y, width + 0.19, 2.28, depth, 0x4e403a);
    w.face(u, y, width + 0.03, 2.15, depth + 0.015, 0xb7bdba);
    w.face(u, y, width - 0.09, 2.05, depth + 0.03, colors[seed % 5]);
    if (seed % 9 < 3) {
      const h = 0.27 + (seed % 3) * 0.4;
      w.face(u, y + 1.02 - h / 2, width - 0.11, h, depth + 0.046, 0xb9b9ad);
    }
    w.face(u, y - 0.43, width, 0.066, depth + 0.066, 0xc4c4bd);
    w.box(u, y - 1.12, width + 0.21, 0.065, 0.25, depth + 0.12, 0xbdb6a6);
  }

  function millar(ctx, get) {
    const t = get(ID.tower),
      p = get(ID.commons);
    if (!t || !p) return;
    const b = batch(ctx, "Claudette Millar Hall • eleven residential levels", "CMH");
    const base = t.pad,
      h = 42.5,
      first = 6.18,
      rise = 3.19;
    const volume = walls(t.ring, b, base),
      podium = walls(p.ring, b, base);
    b.shell(t.ring, base - 2, base + h, brick, 0x918f88);
    b.shell(p.ring, base - 2, base + 7, buff, 0x838781);

    // The two narrow end faces have two stacks of inset windows, flanked
    // on the stepped returns by lighter brick and a vertical metal strip.
    for (const w of volume) {
      const n = w.index,
        L = w.length;
      let columns = [13, 35, 20, 28].includes(n) ? 2 : [22, 26].includes(n) ? 5 : n === 6 ? 19 : 0;
      const outer = [1, 2, 3, 9, 10, 11, 15, 16, 17, 31, 32, 33].includes(n);
      const cap = [4, 5, 7, 8, 18, 19, 29, 30].includes(n);
      if (outer || cap) {
        w.face(L / 2, (h + first) / 2, L + 0.025, h - first, 0.023, outer ? buff : 0xa7a8ad);
        if ([1, 3, 9, 11, 15, 17, 31, 33].includes(n)) columns = 1;
      }
      if (n === 22 || n === 26 || n === 6) {
        const span = n === 6 ? L * 0.69 : L * 0.64;
        const center = n === 6 ? L / 2 : n === 22 ? L * 0.32 : L * 0.68;
        w.face(center, (h + first) / 2, span, h - first, 0.02, buff);
      }
      for (let i = 0; i < columns; i++) {
        const x = (L * (i + 0.5)) / columns;
        if (n === 6 && Math.abs(x - L * 0.5) < 4.8) continue;
        for (let r = 0; r < 11; r++) {
          cmhWindow(w, x, first + 1.78 + r * rise, i * 17 + r * 7 + n, columns === 1 ? 1.04 : 1.38);
        }
      }
      if (n === 24 || n === 6) {
        const strip = n === 24 ? 7.8 : 8.25;
        glazing(w, L * 0.5 - strip * 0.5, L * 0.5 + strip * 0.5, first, h - 0.38, 5, 11, 0.16);
        for (let i = 0; i < 5; i++)
          w.face(
            L * 0.5 + (strip * (i - 2)) / 5,
            (first + h) / 2,
            strip / 5 - 0.11,
            h - first - 0.66,
            0.35,
            i % 2 ? 0x6f94a7 : 0x7096a5,
          );
        for (let j = 0; j <= 11; j++) w.face(L * 0.5, first + 0.05 + j * rise, strip, 0.1, 0.38, 0xbdc6c7);
      }
      for (let j = 2; j <= 10; j += 2)
        w.face(L / 2, first + j * rise, L, 0.067, 0.048, outer ? 0xdac4aa : 0x654036);
      w.box(L / 2, h, L + 0.02, 0.13, 0.22, 0.04, 0x575554);
      if (n === 6) continue;
      if ([13, 35, 24].includes(n))
        glazing(w, L * 0.13, L * 0.87, 0.6, first - 0.14, Math.round(L / 1.75), 1);
      if ([20, 22, 26, 28].includes(n)) {
        for (let i = 0; i < columns; i++) {
          const u = (L * (i + 0.5)) / columns;
          w.face(u, 2.69, 1.55, 4.39, 0.11, 0x415964);
          w.face(u, 3.41, 1.57, 0.089, 0.13, 0xb4bab7);
        }
      }
    }
    // The taller mass sits on the track side of the commons. The northeast
    // wall of the low amenity wing is punctuated by glazing and louvres.
    for (const w of podium) {
      if (w.index < 7) continue;
      const x = w.length * 0.5;
      w.face(x, 2.56, w.length, 8.85, 0.033, brick);
      if (w.length > 11) {
        glazing(w, 1.3, w.length - 1.3, 0.12, 5.99, Math.ceil((w.length - 2.6) / 1.88), 2);
        if (w.index === 11) doors(w, w.length * 0.2, 0.44, 1);
      }
      w.box(x, 6.98, w.length + 0.04, 0.15, 0.29, 0.022, 0x9d9d99);
    }
    const front = volume[35],
      stair = ctx.stairs.runs.find((s) => s.id === 709818271);
    const y = stair ? stair.y - base : 1.49;
    const canopyY = y + 3.87;
    front.box(4.15, canopyY, 23.65, 1.22, 4.12, 0.45, 0x9da4b1);
    front.box(4.15, canopyY - 0.63, 23.52, 0.09, 3.98, 0.45, 0x454748);
    for (let i = 0; i < 15; i++) front.face(4.15 - 11.6 + 1.61 * i, canopyY, 0.031, 1.2, 2.522, 0x737986);
    const pier = front.point(-7.13, 0, 0.17);
    front.box(-7.13, (canopyY - 1.54) / 2, 0.47, canopyY + 0.46, 0.5, 0.17, 0xada99e);
    ctx.obstacles.push({ x: pier[0], z: pier[2], radius: 0.26 });
    const landing = [
      [618.63, 121.15],
      [621.57, 120.71],
      [623.85, 125.75],
      [622.76, 127.22],
      [619.36, 125.25],
    ];
    b.shell(landing, base - 1, base + y + 0.012, 0xaaa495, 0xc6c1b5);
    ctx.addFloor(landing, base + y + 0.012, "Claudette Millar Hall entrance");
    b.bar([619.39, base + y + 1, 125.24], [622.75, base + y + 1, 127.19], 0.059, 0x65716e);
    for (let i = 0; i <= 3; i++) {
      b.box([619.39 + 1.12 * i, base + y + 0.5, 125.24 + 0.65 * i], 0.055, 1.04, 0.055, 0, 0x65716e);
    }
    const threshold = volume[32].length / 2;
    doors(volume[32], threshold, y, 1, 0.22);
    volume[32].face(threshold, y + 2.78, 2.3, 0.51, 0.19, 0x3c5d6a);
    volume[32].face(threshold, y + 3.05, 2.34, 0.082, 0.22, 0xb7bdba);
    const n = volume[6];
    n.box(31.6, 44.18, 32.7, 3.5, 14.8, -10.2, 0x8e8f8b);
    n.box(31.6, 45.95, 32.9, 0.12, 14.9, -10.2, 0xaba9a3);
    n.box(31.6, 46.72, 8.65, 1.57, 6.21, -10.2, 0xadada7);
    n.box(31.6, 47.55, 8.85, 0.15, 6.4, -10.2, 0x999990);
    // Two rows of roof heat rejection units by the north stair.
    for (const x of [9, 12.45]) {
      n.box(x, 43.32, 3, 1.59, 7.92, -10.11, 0x7d8584);
      for (let i = 0; i < 4; i++) fan(n, x, 44.13, -7.16 - i * 1.96, 0.79, 6);
    }
    b.finish();
  }

  function tower(ctx, t) {
    const b = batch(ctx, t.name + " • ribbon windows and ribbed sidewalls", "UWP");
    const base = t.pad,
      h = 36.7,
      level = (h - 0.55) / 13;
    const edges = walls(t.ring, b, base);
    b.shell(t.ring, base - 2, base + h, 0x76584a, 0x888882);
    for (const w of edges) {
      const n = w.index,
        L = w.length;
      if (L < 3) {
        w.face(L / 2, h / 2, L, h, 0.035, 0xceba9b);
        continue;
      }
      const width = L > 19 ? L - 3.35 : L;
      for (let levelNo = 0; levelNo < 13; levelNo++) {
        const y = 0.7 + levelNo * level;
        w.face(L / 2, y + 1.47, width, 1.55, 0.05, 0x394244);
        w.face(L / 2, y + 0.66, width, 0.12, 0.062, 0xb3aba0);
        const count = Math.max(2, Math.round(width / 1.19));
        for (let i = 0; i < count; i++) {
          const x = (L - width) / 2 + (width * (i + 0.5)) / count;
          const tint = [0xc4c3bb, 0x526673, 0x586f78, 0xbdb8a9, 0x7b8887, 0x9aa6a3][
            (n + i * 7 + levelNo * 11) % 6
          ];
          w.face(x, y + 1.43, width / count - 0.057, 1.35, 0.068, tint);
        }
        w.face(L / 2, y + 2.3, width, 0.2, 0.078, 0x4c3d36);
      }
      if (L > 19) {
        for (const x of [0.835, L - 0.835]) w.box(x, h * 0.5, 1.74, h, 0.36, 0.06, 0xd8c3a5);
      }
      if (n === 5 || n === 15) {
        for (const x of [1.25, L - 1.25]) w.box(x, h * 0.495, 2.52, h + 0.35, 0.46, 0.14, 0xd8c3a5);
        w.box(L / 2, h - 0.49, L, 1.01, 0.4, 0.12, 0xd8c3a5);
      }
      w.box(L / 2, h - 0.04, L + 0.09, 0.13, 0.28, 0.04, 0x676258);
    }
    // Roof plant rooms in the April orthophoto occupy a centred, almost
    // square rectangle. The 14th level is not another full band of apartments.
    edges[0].box(edges[0].length / 2, h + 1.57, 15.82, 3.2, 14.72, -13, 0x77736b);
    edges[0].box(edges[0].length / 2, h + 3.22, 16, 0.12, 14.86, -13, 0x929086);
    edges[0].box(edges[0].length / 2, h + 3.58, 1.03, 0.68, 0.97, -13, 0xb6b8b0);
    b.finish();
  }

  function court(ctx, t, grand = false) {
    const b = batch(ctx, t.name, "UWP");
    const base = t.pad,
      h = t.height;
    const edges = walls(t.ring, b, base);
    b.shell(t.ring, base - 5, base + h, grand ? 0xa98b75 : 0xd3c89d, 0x88847c);
    for (const w of edges) {
      const n = w.index,
        L = w.length;
      w.face(L / 2, h - 0.11, L, 0.22, 0.037, 0xe3d6ae);
      if (L < 4.5) continue;
      if (grand) {
        if (L > 10) {
          glazing(w, 0.42, L - 0.42, 0.24, 3.61, Math.round(L / 1.78), 1);
          if (n === 2) doors(w, L / 2, 0.11, 1);
        }
        continue;
      }
      // Courts have long blind returns and a small number of windows in
      // groups on occupied sides. Avoid filling every short return.
      if (L < 8.25) continue;
      const bays = Math.max(2, Math.round((L - 1.5) / 3.16));
      for (let i = 0; i < bays; i++) {
        const x = 1 + ((L - 2) * (i + 0.5)) / bays;
        const width = i % 3 === 1 ? 1.86 : 1.22;
        for (let floor = 0; floor < 3; floor++) {
          const y = 0.4 + ((floor + 0.48) * (h - 0.65)) / 3;
          const shade = [0x40525a, 0x586562, 0x71818a, 0x475659][(n + i + floor * 3) % 4];
          w.face(x, y, width + 0.15, 1.45, 0.036, 0xe2dbc7);
          w.face(x, y, width, 1.28, 0.061, shade);
          if (width > 1.4) w.face(x, y, 0.054, 1.31, 0.082, 0xded8c7);
        }
      }
    }
    b.finish();
  }

  function coutts(ctx, get) {
    const main = get(ID.rch),
      drum = get(1028424112);
    if (!main || !drum) return;
    const b = batch(ctx, "Coutts Lecture Hall • north approach and raised drum", "RCH");
    const base = main.pad,
      h = 6.42;
    const wallsR = walls(main.ring, b, base);
    b.shell(main.ring, base - 3.4, base + h, rchBrick, 0x797874);
    b.shell(drum.ring, base + h, base + 8.33, 0x87796c, 0x85837e);
    const core = [...drum.ring.slice(3, 11), drum.ring[11], drum.ring[12], drum.ring[1], drum.ring[2]];
    b.shell(core, base + 8.33, base + 12.84, 0xb6b3a9, 0x8e8d87);
    const roof = walls(core, b, base);
    for (const w of roof) w.box(w.length / 2, 12.89, w.length + 0.04, 0.14, 0.22, 0.045, 0xd6d5c9);
    const wing = wallsR[18],
      end = wallsR[14],
      lobby = wallsR[16];
    wing.box(2, h + 0.13, 4.3, 0.25, 4.43, -19, 0xa8a9a2);
    fan(wing, 2, h + 0.27, -19, 1.83, 12);

    // The theatre side drops below the west entrance terrace. The descending
    // stair is already in the campus path network. Use the actual stair grade
    // to anchor the lower doors so there is no riser across the threshold.
    const stair = ctx.stairs.runs.find((s) => s.id === 182950660);
    const low = stair ? stair.y + stair.rise - base : -2.2;
    const u = wing.length - 5.23;
    glazing(wing, u - 5.2, u + 5.17, low, low + 2.96, 9, 1, 0.13);
    doors(wing, u, low, 1);
    wing.box(u, (low + 3 + h) / 2, 10.6, h - low - 3, 1.15, 0.5, 0xc5c1b3);
    for (let k = 1; k < 4; k++)
      wing.face(u - 5.3 + 2.65 * k, (low + 3 + h) / 2, 0.029, h - low - 3, 1.09, 0xa8a79f);
    for (let k = 1; k < 3; k++) wing.face(u, low + 3 + ((h - low - 3) * k) / 3, 10.62, 0.034, 1.1, 0xa3a196);
    wing.box(u, h, 10.74, 0.13, 1.26, 0.49, 0xddd9ca);

    function light(w, x) {
      w.face(x, h - 2.06, 1.06, 4.13, 0.047, 0x3f3936);
      w.face(x, h - 2.97, 0.99, 2.23, 0.074, 0xc7c6ba);
      w.face(x, h - 2.97, 0.904, 2.12, 0.102, 0x5c726e);
      w.box(x, h - 4.13, 1.22, 0.083, 0.29, 0.109, 0xbeb6a5);
      w.box(x, h - 2.97, 0.048, 2.16, 0.076, 0.126, 0xb5b1a5);
    }
    for (const x of [4.53, 7.62, 10.71, 13.8]) light(wing, x);
    for (const x of [1.84, 4.68, 7.52]) light(end, x);
    for (const w of [wing, end, lobby]) {
      w.box(w.length / 2, h - 0.02, w.length + 0.06, 0.094, 0.19, 0.05, 0x5e5049);
      w.face(w.length / 2, 1.48, w.length, 0.063, 0.125, 0x664239);
    }
    // South bay nearest the vestibule completes the group of four slits
    // beside the older separately modelled doors, masonry and planting.
    const south = wallsR[29];
    south.box(south.length / 2, (h + 8.04) / 2, south.length, 8.04 - h, 1.25, -0.55, rchBrick);
    south.face(22.75, 6.945, 0.96, 2.19, 0.26, 0x515c59);
    south.face(22.75, 4.64, 0.72, 2.48, 0.27, 0x91a7a5);
    south.box(22.75, 3.4, 0.84, 0.06, 0.08, 0.31, 0xd0d6c9);

    const bench = wing.point(5.3, 0, 0.68);
    const deck = ctx.ground(bench[0], bench[2]) - base + 0.16;
    wing.box(3.62, deck - 0.31, 7.24, 0.62, 1.5, 0.714, 0xaaa398);
    const paving = [
      [0, 0],
      [7.24, 0],
      [7.24, 1.47],
      [0, 1.47],
    ].map(([x, d]) => {
      const [u, , v] = wing.point(x, deck, d);
      return [u, v];
    });
    ctx.addFloor(paving, base + deck, "Coutts bench");
    for (const x of [4.5, 6.1]) {
      wing.box(x, deck + 0.16, 0.14, 0.39, 0.4, 0.65, 0x49443f);
      const [a, , z] = wing.point(x, 0, 0.65);
      ctx.obstacles.push({ x: a, z, radius: 0.21 });
    }
    for (const d of [0.44, 0.56, 0.68, 0.8]) wing.box(5.3, deck + 0.4, 2.48, 0.07, 0.112, d, 0x855e43);

    // Top approach and short second flight at the north vestibule.
    const start = 6.35,
      finish = end.length,
      steps = 8;
    const corner = end.point(start, 0, 1.13),
      y0 = ctx.ground(corner[0], corner[2]) - base;
    const top = y0 + steps * 0.16;
    for (let i = 0; i < steps; i++) {
      const dx = (finish - start) / steps,
        x = start + dx * i,
        y = y0 + (i + 1) * 0.16;
      end.box(x + dx / 2, (y + y0 - 0.54) / 2, dx, y - y0 + 0.54, 2.11, 1.095, 0xb3ab9c);
      const ring = [
        [x, 0.045],
        [x + dx, 0.045],
        [x + dx, 2.145],
        [x, 2.145],
      ].map(([a, d]) => {
        const [x, , z] = end.point(a, 0, d);
        return [x, z];
      });
      ctx.addFloor(ring, base + y, "Coutts upper entrance");
    }
    for (const d of [0.18, 2.1]) {
      for (let i = 0; i <= 3; i++) {
        const dx = ((finish - start) * i) / 3,
          y = y0 + ((top - y0) * i) / 3;
        end.box(start + dx, y + 0.53, 0.054, 1.02, 0.054, d, 0x343635);
      }
      end.bar(start, y0 + 1.04, d, finish, top + 1.04, d, 0.06, 0x343635);
    }
    const side = wallsR[15];
    side.face(side.length / 2, top + 1.21, 1.68, 2.51, 0.076, 0x354a51);
    for (const x of [0.17, 0.96, 1.74]) side.box(x, top + 1.26, 0.062, 2.53, 0.07, 0.11, 0xa7a99f);
    const mid = lobby.length * 0.61;
    glazing(lobby, mid - 1.88, mid + 1.88, top + 0.03, h - 0.97, 3, 1, 0.1);
    lobby.face(mid, h - 0.52, 3.8, 0.92, 0.16, 0x554b45);
    lobby.box(0.48, h - 0.3, 2.44, 0.6, 1.56, -0.54, 0x4d4740);
    b.finish();
  }

  function build(ctx) {
    const lookup = new Map(ctx.buildings.map((b) => [Number(b.id), b]));
    const get = (id) => lookup.get(id);
    ctx.eastCourses = courses(ctx.THREE);
    engineeringFive(ctx, get);
    pearlSullivan(ctx, get);
    millar(ctx, get);
    coutts(ctx, get);
    for (const id of [ID.eby, ID.beck]) if (get(id)) tower(ctx, get(id));
    if (get(ID.grand)) court(ctx, get(ID.grand), true);
    for (const id of ID.courts) if (get(id)) court(ctx, get(id));
  }
  window.WaterlooEast = { prepare, build };
})();
