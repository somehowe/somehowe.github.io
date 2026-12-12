// Dana Porter Library. Dimensions and bay counts follow the Waterloo Explorer
// survey. The landscape and the cut planes are illustrative, not floor plans.
let serial = 0;

export function setupArchitecture(root) {
  const ns = 'dp' + ++serial + '-';
  const blue = '#1745ec',
    deep = '#123bd7',
    paper = '#f8f9f6';
  const low = '#e3e9fd',
    pale = '#f0f3fc',
    tint = '#a6bafb';
  const pat = (name) => 'url(#' + ns + name + ')';
  const n = (x) => +x.toFixed(3);
  let seed = 819;
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const c = Math.cos(0.608),
    s = Math.sin(0.608),
    h = Math.sin(0.44),
    up = Math.cos(0.44);
  // Orthographic projection in metres. Positive z points towards the porch.
  function point(x, z, y = 0) {
    return [c * x - s * z, h * (s * x + c * z) - up * y];
  }
  const P = (...a) =>
    point(...a)
      .map(n)
      .join(' ');
  let buf = '';
  const put = (v) => {
    buf += v;
  };
  function group(str = '') {
    put('<g ' + str + '>');
  }
  const end = () => put('</g>');
  function path(d, fill = 'none', stroke = blue, w = 0.085, extra = '') {
    put(
      '<path d="' +
        d +
        '" fill="' +
        fill +
        '" stroke="' +
        stroke +
        '" stroke-width="' +
        w +
        '" ' +
        extra +
        '/>',
    );
  }
  const ring = (verts) => 'M' + verts.map((v) => P(...v)).join('L') + 'Z';
  const poly = (verts, ...rest) => path(ring(verts), ...rest);
  const line = (a, b, color = blue, w = 0.08, ex = '') =>
    path('M' + P(...a) + 'L' + P(...b), 'none', color, w, ex);
  function rect(x, y, w, h, fill, stroke = 'none', sw = 0.07) {
    put(
      '<rect x="' +
        n(x) +
        '" y="' +
        n(y) +
        '" width="' +
        n(w) +
        '" height="' +
        n(h) +
        '" fill="' +
        fill +
        '" stroke="' +
        stroke +
        '" stroke-width="' +
        sw +
        '"/>',
    );
  }
  function circle(x, y, r, fill, stroke = 'none', w = 0.06) {
    put(
      '<circle cx="' +
        n(x) +
        '" cy="' +
        n(y) +
        '" r="' +
        n(r) +
        '" fill="' +
        fill +
        '" stroke="' +
        stroke +
        '" stroke-width="' +
        w +
        '"/>',
    );
  }
  function plane(y = 0) {
    group('transform="matrix(' + [c, h * s, -s, h * c, 0, -up * y].join(' ') + ')"');
  }
  function face(side, d, width = 2 * d) {
    const p = side ? point(d, width / 2) : point(-width / 2, d);
    group('transform="matrix(' + [side ? s : c, side ? -h * c : h * s, 0, -up, ...p].join(' ') + ')"');
  }
  function quad(x, z, w, d, y, col, stroke = blue, lw = 0.084) {
    poly(
      [
        [x, z, y],
        [x + w, z, y],
        [x + w, z + d, y],
        [x, z + d, y],
      ],
      col,
      stroke,
      lw,
    );
  }
  function block(x, z, w, d, y, height, front = paper, right = blue, top = paper, sw = 0.09) {
    const X = x + w,
      Z = z + d,
      Y = y + height;
    poly(
      [
        [x, Z, y],
        [X, Z, y],
        [X, Z, Y],
        [x, Z, Y],
      ],
      front,
      blue,
      sw,
    );
    poly(
      [
        [X, z, y],
        [X, Z, y],
        [X, Z, Y],
        [X, z, Y],
      ],
      right,
      blue,
      sw,
    );
    quad(x, z, w, d, Y, top, blue, sw);
  }
  const slab = (w, y, thick, front = paper, right = blue, top = paper) =>
    block(-w / 2, -w / 2, w, w, y, thick, front, right, top);
  const use = (id, x, y) => put('<use href="#' + ns + id + '" x="' + n(x) + '" y="' + n(y) + '"/>');
  put('<defs>');
  for (const [name, t, weight, ink, bg, angle] of [
    ['hatch', 0.46, 0.075, blue, paper, 36],
    ['fine', 0.34, 0.046, blue, paper, -38],
    ['shadow', 0.43, 0.07, paper, blue, 40],
    ['metal', 0.26, 0.065, blue, low, 10],
    ['lawn', 0.47, 0.075, tint, paper, 63],
  ]) {
    put(
      '<pattern id="' +
        ns +
        name +
        '" patternUnits="userSpaceOnUse" width="' +
        t +
        '" height="' +
        t +
        '" patternTransform="rotate(' +
        angle +
        ')">',
    );
    rect(0, 0, t, t, bg);
    rect(0, 0, weight, t, ink);
    put('</pattern>');
  }
  for (const [name, d, r, color] of [
    ['dots', 0.46, 0.086, blue],
    ['softdots', 0.51, 0.075, '#819ff8'],
    ['shade', 0.63, 0.111, blue],
  ]) {
    put(
      '<pattern id="' + ns + name + '" patternUnits="userSpaceOnUse" width="' + d + '" height="' + d + '">',
    );
    circle(d / 2, d / 2, r, color);
    put('</pattern>');
  }
  put(
    '<filter id="' +
      ns +
      'blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.15"/></filter>',
  );
  put('<clipPath id="' + ns + 'site"><circle cx="0" cy="0" r="41.98"/></clipPath>');
  const pitch = 3.62,
    W = 33.1;
  for (const side of [0, 1]) {
    const w = W / 24;
    group('id="' + ns + 'bay' + side + '"');
    rect(0, 0, w, pitch, side ? blue : paper);
    rect(0.31, 0, 0.69, pitch, side ? deep : low);
    rect(0.31, 0, 0.19, pitch, side ? deep : pat('metal'));
    rect(0.49, 0.86, 0.47, 2.12, side ? deep : blue);
    rect(0.51, 0.95, 0.123, 1.9, side ? paper : '#7796ff');
    rect(0.64, 1, 0.27, 0.13, side ? tint : paper);
    rect(0.99, 0, 0.068, pitch, side ? paper : blue);
    rect(0.1, 0.085, 0.87, 0.048, side ? tint : blue);
    rect(0.08, 0.123, 0.06, 3.38, side ? tint : paper);
    if (side) rect(0.15, 0.124, 0.11, 3.39, '#668bfb');
    if (!side) rect(0.25, 0.08, 0.055, 3.51, blue);
    end();
    group('id="' + ns + 'arch' + side + '"');
    rect(0, 1, 9.85, 4.54, side ? blue : paper);
    // Recessed, ribbed vault behind a precast arched spandrel.
    path('M.45 1.05V1.7A4.475 3.46 0 0 0 9.4 1.7V1.05Z', side ? deep : blue, side ? tint : blue, 0.085);
    path('M.54 1.08V1.65Q1.6 5.94 6.72 4.67Q2.1 5.12 .92 1.08Z', tint, 'none');
    for (let i = 0; i < 6; i++) {
      const x = 0.96 + 1.39 * i,
        y = 1.7 + Math.sqrt(1 - ((x - 4.93) / 4.43) ** 2) * 2.48;
      rect(x, 1.13, 0.064, y - 1.13, tint);
      rect(x + 0.11, 1.32, 0.23, y - 1.5, side ? '#4264e6' : '#577cfa');
    }
    rect(1.45, 3.17, 6.92, 0.084, tint);
    rect(0.19, 1.12, 0.13, 1.61, side ? tint : blue);
    end();
  }
  put('</defs>');
  const definitions = buf;
  buf = '';
  function tree(x, z, H, variant = 0) {
    const [px, py] = point(x, z);
    group('transform="translate(' + n(px) + ' ' + n(py) + ') scale(' + n(H / 9) + ')"');
    const w = variant === 1 ? 1.55 : 2.63;
    path('M-.19 0L-.15-2.45L-1.25-4.84L-.04-2.98L.7-6.7L.15-3.03L1.68-5.4L.14-2.47L.23 0Z', blue, blue, 0.06);
    // Irregular foliage cut from a closed scalloped contour.
    function cluster(X, Y, rx, ry, fill, stroke) {
      let d = '';
      const k = 34,
        t = rand() * 6;
      for (let j = 0; j < k; j++) {
        const a = (Math.PI * 2 * j) / k,
          r = 0.93 + 0.075 * Math.cos(5 * a + t) + 0.14 * rand();
        d += (j ? 'L' : 'M') + n(X + rx * r * Math.cos(a)) + ' ' + n(Y + ry * r * Math.sin(a));
      }
      path(d + 'Z', fill, stroke, 0.085);
    }
    cluster(0.24, -5.56, w, 3.14, blue, blue);
    cluster(-0.46, -6.37, w * 0.86, 3.07, paper, blue);
    cluster(-0.26, -6.05, w * 0.8, 2.85, pat('dots'), 'none');
    cluster(w * 0.47, -5.39, w * 0.58, 2.01, blue, blue);
    let shade = '',
      light = '';
    for (let j = 0; j < 90; j++) {
      const a = rand() * Math.PI * 2,
        r = Math.sqrt(rand()),
        u = w * r * Math.cos(a),
        v = 3 * r * Math.sin(a);
      const mark =
        'M' + n(u) + ' ' + n(-6 + v) + 'l' + n(0.04 + 0.12 * rand()) + ' ' + n(-0.05 - 0.14 * rand());
      if (u > 0.01) light += mark;
      else shade += mark;
    }
    path(shade, 'none', blue, 0.105);
    path(light, 'none', paper, 0.115);
    path('M.02-2.5L.2-5.61M.12-4.24L1.25-5.51M.01-3.21L-.79-4.6', 'none', paper, 0.085);
    end();
  }
  function human(x, z) {
    const [u, v] = point(x, z);
    group('transform="translate(' + n(u) + ' ' + n(v) + ')"');
    path('M-.2-.05L1.55-.31L.25.03Z', tint, tint, 0.065);
    circle(0, -1.51, 0.165, blue);
    path(
      'M-.15-1.27L.13-1.27L.25-.75L.12-.66L.27 0L.12 0L-.07-.61L-.25 0L-.36 0L-.2-.76L-.32-.73Z',
      blue,
      blue,
      0.05,
    );
    end();
  }
  function lamp(x, z) {
    const [u, v] = point(x, z);
    rect(u - 0.067, v - 4.3, 0.134, 4.3, blue);
    path('M' + n(u - 0.47) + ' ' + n(v - 4.7) + 'h.94l-.37.65h-.2Z', paper, blue, 0.092);
    rect(u - 0.53, v - 4.8, 1.06, 0.18, blue);
  }
  function bench(x, z) {
    for (const t of [0.33, 2.72]) block(x + t, z, 0.12, 0.6, 0, 0.58, blue);
    block(x, z, 3.27, 0.68, 0.51, 0.13, paper, blue, paper);
    for (let k = 1; k < 4; k++) line([x, z + k * 0.16, 0.65], [x + 3.27, z + k * 0.16, 0.65], blue, 0.05);
  }
  function parasol(x, z) {
    const rim = [];
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      rim.push([x + 1.82 * Math.cos(a), z + 1.82 * Math.sin(a), 2.42]);
    }
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI * i) / 2;
      const X = x + 1.22 * Math.cos(a),
        Z = z + 1.22 * Math.sin(a);
      block(X - 0.19, Z - 0.19, 0.38, 0.38, 0.07, 0.48, paper, blue, low, 0.068);
    }
    plane(0.8);
    circle(x, z, 0.83, paper, blue, 0.125);
    end();
    line([x, z, 0], [x, z, 3.1], blue, 0.14);
    for (const i of [5, 4, 6, 3, 7, 2, 0, 1])
      poly([[x, z, 3.04], rim[i], rim[(i + 1) % 8]], i % 2 ? paper : blue, blue, 0.072);
  }
  function goose(x, z) {
    const [u, v] = point(x, z);
    group('transform="translate(' + n(u) + ' ' + n(v) + ')"');
    path('M.58-.34Q-.08.05-.44-.27L-.48-.61L-.66-.67Q-.36-.87-.33-.34Q.07-.52.58-.34Z', blue, blue, 0.07);
    path('M-.13-.22L-.2 0M.06-.21L.13-.03', 'none', blue, 0.07);
    end();
  }
  // Graded line weights on the ground keep the tower in silhouette.
  const grove = [
    [-33, -17, 10.8, 0],
    [-36, -11, 8.3, 0],
    [-32, -8, 12.4, 1],
    [-31, 5, 8.1, 1],
    [12, -32, 9.4, 0],
    [17, -31, 11.6, 1],
    [24, -27, 9.9, 0],
    [30, -17, 9.2, 1],
    [34, -11, 9.2, 0],
    [32, -7, 6.8, 0],
    [35, 4.2, 10.1, 1],
    [-18, 27.2, 8.7, 1],
    [-11.5, 27.3, 7.4, 1],
    [11, 27.8, 7.9, 1],
    [19.6, 27.7, 8.6, 1],
    [-26, 25.1, 6.9, 0],
    [26.8, 23.5, 9.2, 0],
  ];
  const lawn = () => {
    plane();
    circle(0, 0, 42.45, pat('softdots'));
    circle(0, 0, 41.3, pat('lawn'));
    circle(0, 0, 39.3, 'none', tint, 0.14);
    circle(0, 0, 38, paper);
    circle(0, 0, 36.4, pat('softdots'));
    path(
      'M-42 5 A42 42 0 0 1-7-41.5M15-39A42 42 0 0 1 41.1-8M41 9A42 42 0 0 1 1 42M-11 40.6A42 42 0 0 1-41 9',
      'none',
      blue,
      0.13,
    );
    path(
      'M-42-5A42 42 0 0 1 41 -9M-37 20A42 42 0 0 0 40 13',
      'none',
      tint,
      0.17,
      'stroke-dasharray=".28 .43"',
    );
    group('clip-path="' + pat('site') + '"');
    const axes = [
      'M-26-25H25V24H-26Z',
      'M-35 25H35',
      'M0-43V-20',
      'M-43 0H43',
      'M0 23V43',
      'M-26 20L-28 34',
      'M23 24L38 28',
      'M0 31L25 36',
      'M-30 34L0 30',
      'M-34-28L-22-22',
      'M24-22L35-28',
    ];
    for (let i = 0; i < axes.length; i++)
      path(axes[i], 'none', tint, [7, 5, 3, 3.5, 8.2, 3, 2.7, 2.5, 2.9, 3.5, 3][i] + 0.33);
    for (let i = 0; i < axes.length; i++)
      path(axes[i], 'none', paper, [7, 5, 3, 3.5, 8.2, 3, 2.7, 2.5, 2.9, 3.5, 3][i]);
    for (let i = 28; i <= 42; i += 0.92) rect(-3.5, i, 7, 0.087, tint);
    path('M-42 0H42M0 26V43', 'none', tint, 0.09, 'stroke-dasharray=".67 .58"');
    end();
    for (let i = 0; i < 40; i++) {
      const t = rand() * Math.PI * 2,
        x = 41.95 * Math.cos(t),
        z = 41.95 * Math.sin(t);
      if (Math.min(Math.abs(x), Math.abs(z)) < 5) continue;
      circle(x, z, 0.1 + rand() * 0.27, blue);
    }
    // The thinner plane beyond the lawn is deliberately open.
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16;
      if (i % 4 === 0) continue;
      path(
        'M' +
          n(42.9 * Math.cos(a)) +
          ' ' +
          n(42.9 * Math.sin(a)) +
          'L' +
          n(43.7 * Math.cos(a)) +
          ' ' +
          n(43.7 * Math.sin(a)),
        'none',
        blue,
        0.11,
      );
    }
    end();
    group('filter="' + pat('blur') + '" opacity=".19"');
    quad(-24.6, -24.6, 52.4, 51, 0, blue, 'none');
    poly(
      [
        [7, -27],
        [29, -29],
        [37, -21],
        [37, 5],
        [26, 9],
        [11, 13],
      ],
      blue,
      'none',
    );
    end();
    plane();
    path('M-17-26L18-31L31-28L37-15V7L30 19H23L20-15Z', pat('shade'), 'none');
    path('M-24-24H28V25H-23Z', blue, 'none', 0, 'opacity=".11"');
    for (const [x, z, H] of grove) {
      const u = x + H * 0.25,
        v = z - H * 0.19;
      put(
        '<ellipse cx="' +
          n(u) +
          '" cy="' +
          n(v) +
          '" rx="' +
          n(H * 0.45) +
          '" ry="' +
          n(H * 0.17) +
          '" transform="rotate(-34 ' +
          n(u) +
          ' ' +
          n(v) +
          ')" fill="' +
          pat('shade') +
          '"/>',
      );
    }
    end();
  };
  const lowTrees = grove.slice(0, 7),
    highTrees = grove.slice(7);
  lawn();
  for (const t of lowTrees) tree(...t);

  // Five curved vaults per face, continuous parapet, glazed setback and
  // a sloped perimeter roof below the library stacks.
  slab(49.35, 0, 1.07, pat('fine'), blue, paper);
  for (const side of [0, 1]) {
    face(side, 24.625);
    for (let i = 0; i < 5; ++i) use('arch' + side, i * 9.85, 0);
    for (let j = 0; j < 36; j++) {
      const x = (j * 49.25) / 36;
      rect(x, 5.53, 1.385, 2.98, side ? blue : paper);
      rect(x + 0.3, 5.61, 0.54, 2.83, side ? deep : blue);
      rect(x + 0.32, 6.11, 0.5, 0.073, tint);
      rect(x + 0.85, 5.66, 0.19, 2.77, side ? paper : pat('metal'));
      rect(x + 0.2, 5.63, 0.062, 2.81, side ? tint : blue);
    }
    rect(0, 8.44, 49.25, 0.9, side ? deep : blue);
    for (let i = 0; i < 70; i++) rect((i * 49.25) / 70, 8.5, 0.047, 0.74, tint);
    for (const y of [1.14, 5.43, 8.46, 9.29]) rect(0, y, 49.25, 0.11, side ? tint : blue);
    // Outline ironwork is interrupted at the stair.
    for (let i = 0; i <= 122; i++) {
      const x = (i * 49.25) / 122;
      if (!side && Math.abs(x - 24.625) < 4.05) continue;
      rect(x, 1.12, i % 5 === 0 ? 0.103 : 0.055, 1.04, paper);
    }
    for (const y of [1.19, 2.05, 2.24]) {
      rect(0, y, side ? 49.25 : 20.5, 0.084, paper);
      if (!side) rect(28.76, y, 20.5, 0.084, paper);
    }
    if (!side) {
      rect(22.05, 1.1, 5.15, 2.68, blue, paper, 0.1);
      for (let i = 1; i < 4; i++) rect(22.05 + i * 1.29, 1.1, 0.078, 2.68, paper);
      for (let i = 0; i < 2; i++) rect(24.44 + i * 0.33, 2.1, 0.07, 0.48, paper);
    }
    end();
  }
  const R = 24.64,
    r = 14.16;
  quad(-R, -R, 2 * R, 2 * R, 9.34, paper);
  for (let side = 0; side < 4; side++) {
    const corner = (u, v, y) =>
      [
        [u, v, y],
        [v, -u, y],
        [-u, -v, y],
        [-v, u, y],
      ][side];
    poly(
      [corner(-R, R, 9.36), corner(R, R, 9.36), corner(r, r, 10.52), corner(-r, r, 10.52)],
      [pat('hatch'), pat('shadow'), low, pat('fine')][side],
    );
    for (let k = -10; k <= 10; k++) {
      const a = k / 11;
      line(corner(a * R, R, 9.36), corner(a * r, r, 10.52), side === 1 ? paper : blue, 0.067);
    }
    line(corner(-R, R, 9.38), corner(R, R, 9.38), blue, 0.18);
  }
  slab(28.42, 10.39, 2.5, blue, deep, low);
  for (const side of [0, 1]) {
    face(side, 14.23);
    for (let k = 0; k < 16; k++) {
      rect(k * 1.776, 10.47, 0.085, 2.21, paper);
      rect(k * 1.776 + 0.15, 10.53, 0.24, 1.89, '#416af5');
    }
    rect(0, 12.16, 28.42, 0.1, tint);
    end();
  }
  slab(32.96, 12.44, 0.45, blue, blue, paper);

  // Plaza furniture, porch steps, slatted seats, planted strips and a ramp.
  for (let k = 0; k < 7; k++)
    block(-4.06, 24.65 + k * 0.44, 8.12, 0.44, 0, (1.08 * (7 - k)) / 7, paper, blue, paper, 0.072);
  for (const x of [-3.87, 3.87]) {
    for (const j of [0, 3, 6])
      line([x, 24.8 + j * 0.44, 1 - j * 0.15], [x, 24.8 + j * 0.44, 2.1 - j * 0.15], blue, 0.1);
    line([x, 24.8, 2.1], [x, 27.63, 1.16], blue, 0.125);
  }
  poly(
    [
      [4, 24.65, 1.1],
      [17, 24.65, 0.05],
      [17, 26.1, 0.05],
      [4, 26.1, 1.1],
    ],
    low,
  );
  for (let i = 4; i < 18; i++)
    line([i, 26.1, 1.1 - (i - 4) * 0.08], [i, 26.1, 2.05 - (i - 4) * 0.08], blue, 0.082);
  line([4, 26.1, 2.05], [17, 26.1, 1.01], blue, 0.09);
  for (const x of [-21.3, 7.4]) block(x, 26.82, 13.96, 1.04, 0, 0.37, paper, blue, pat('dots'));
  for (const t of highTrees.sort((a, b) => a[1] - b[1])) tree(...t);
  for (const x of [-6.55, 6.55]) lamp(x, 28.8);
  lamp(29, -1.1);
  lamp(-25, 18.3);
  bench(-15.9, 29.6);
  bench(13.3, 30.14);
  bench(9.5, 30.14);
  parasol(32.4, 10.2);
  parasol(31.4, 14.6);
  parasol(30.2, 19);
  for (const f of [
    [0.85, 28.8],
    [-0.4, 28.55],
    [-1.35, 33],
    [16.9, 29.6],
    [27, 6.2],
    [27.54, 7.15],
    [-21.8, 24.7],
    [-23.1, 25.9],
    [2.3, 39],
  ])
    human(...f);
  for (const g of [
    [-8.6, 36.3],
    [-7.1, 35.6],
    [-6.17, 37.2],
  ])
    goose(...g);
  // Perspective-independent section graphics for the upper stack plates.
  const base = buf;
  buf = '';
  function cutPlane(y) {
    quad(-16.42, -16.42, 32.84, 32.84, y, paper);
    plane(y);
    rect(-16.1, -16.1, 32.2, 32.2, pale, blue, 0.06);
    rect(-14.2, -14.2, 28.4, 28.4, paper, tint, 0.08);
    for (let i = 0; i < 6; i++) {
      const e = i * 5 - 12.5;
      rect(e - 0.28, -15.7, 0.56, 31.4, pat('dots'));
      rect(-15.7, e - 0.28, 31.4, 0.56, pat('dots'));
    }
    rect(-4.5, -4.5, 9, 9, paper, blue, 0.06);
    for (const v of [5, 9.5, 14]) {
      rect(-13.8, v, 27.8, 0.22, pat('fine'));
      rect(v, -13.8, 0.22, 27.8, pat('fine'));
    }
    for (let j = 0; j < 7; j++) {
      rect(14.73, -15.3 + j * 5, 0.43, 0.43, blue);
      rect(-15.3 + j * 5, 14.73, 0.43, 0.43, blue);
    }
    end();
  }
  const elevation = 12.89;
  const slices = [];
  for (let floor = 0; floor < 6; floor++) {
    const y = elevation + floor * pitch;
    cutPlane(y + pitch - 0.04);
    for (const side of [0, 1]) {
      face(side, W / 2);
      for (let i = 0; i < 24; i++) {
        const x = (i * W) / 24;
        use('bay' + side, x, y);
        if ((i + 3 * floor + side) % 9 === 2) rect(x + 0.5, y + 2.45, 0.45, 0.39, tint);
      }
      rect(0, y + pitch - 0.1, W, 0.105, side ? deep : blue);
      rect(0, y, W, 0.07, side ? paper : blue);
      rect(0, y, 0.07, pitch, blue);
      rect(W - 0.06, y, 0.075, pitch, blue);
      end();
    }
    slices.push(buf);
    buf = '';
  }
  // Shallow parapet and cross-shaped roof plant, paired sloping rooflights,
  // perimeter ridges and the mast braced to the top of the plant room.
  const y = elevation + 6 * pitch;
  slab(W + 0.23, y, 0.42, paper, blue, paper);
  quad(-16.01, -16.01, 32.02, 32.02, y + 0.46, pat('softdots'));
  for (let j = 0; j <= 14; j++) {
    const d = -15.8 + j * 2.25;
    line([-15.9, d, y + 0.47], [15.9, d, y + 0.47], tint, 0.055);
    line([d, -15.9, y + 0.47], [d, 15.9, y + 0.47], tint, 0.055);
  }
  poly(
    [
      [-9, -4, y + 0.51],
      [-4.55, -9.2, y + 0.51],
      [0.1, -11, y + 0.51],
      [10, -6, y + 0.51],
      [13, 2, y + 0.51],
      [7, 8, y + 0.51],
      [2, 10, y + 0.51],
    ],
    pat('hatch'),
    'none',
  );
  block(-14.2, -11.8, 3.5, 3, y + 0.48, 1.24, paper, blue, paper);
  for (let i = 0; i < 6; i++)
    line([-13.9 + i * 0.51, -11.6, y + 1.78], [-13.9 + i * 0.51, -9, y + 1.78], blue, 0.14);
  const cross = [
    [-4.5, -9.1],
    [4.5, -9.1],
    [4.5, -4.23],
    [8.9, -4.23],
    [8.9, 4.23],
    [4.5, 4.23],
    [4.5, 9.1],
    [-4.5, 9.1],
    [-4.5, 4.23],
    [-8.9, 4.23],
    [-8.9, -4.23],
    [-4.5, -4.23],
  ];
  const top = y + 4.56;
  for (const i of [1, 3, 4, 5, 6, 8]) {
    const a = cross[i],
      b = cross[i + 1];
    poly(
      [
        [...a, y + 0.46],
        [...b, y + 0.46],
        [...b, top],
        [...a, top],
      ],
      i % 2 ? blue : pat('fine'),
    );
    if (i === 6)
      for (let j = 0; j < 12; j++)
        line([-4.11 + j * 0.74, 9.1, y + 0.52], [-4.11 + j * 0.74, 9.1, top], blue, 0.068);
  }
  for (const side of [-1, 1]) {
    const a = side * 8.9,
      b = side * 11.48;
    poly(
      [
        [a, 4.23, top],
        [b, 4.23, y + 0.46],
        [a, 4.23, y + 0.46],
      ],
      paper,
    );
    poly(
      [
        [a, -4.23, top],
        [a, 4.23, top],
        [b, 4.23, y + 0.46],
        [b, -4.23, y + 0.46],
      ],
      blue,
    );
    for (let j = 0; j <= 8; j++) {
      const z = -4.2 + 1.05 * j;
      line([a, z, top], [b, z, y + 0.46], paper, 0.105);
    }
  }
  poly(
    cross.map(([x, z]) => [x, z, top]),
    paper,
    blue,
    0.12,
  );
  poly(
    cross.map(([x, z]) => [x * 0.956, z * 0.956, top + 0.13]),
    pat('softdots'),
  );
  block(-1.67, 9.2, 3.33, 3, y + 0.46, 1.66, pat('hatch'), blue, paper);
  for (let j = 0; j < 8; j++)
    line([-1.32, 9.58 + j * 0.28, y + 2.13], [1.32, 9.58 + j * 0.28, y + 2.13], blue, 0.07);
  plane(top + 0.37);
  circle(0, 0, 5, 'none', blue, 0.13);
  circle(0, 0, 0.98, blue);
  end();
  for (const d of [-5, 5]) line([0, 0, y + 8.89], [d, 0, top + 0.31], blue, 0.078);
  line([0, 0, top], [0, 0, y + 9.46], blue, 0.15);
  const [ax, ay] = point(0, 0, y + 9.46);
  circle(ax, ay, 0.19, blue);
  slices.push(buf);
  buf = '';

  // Each floor and its section cap are translated as a single unit.
  const markup = slices
    .map(
      (svg, i) =>
        '<g data-plate="' +
        i +
        '"><path fill="none" stroke="' +
        blue +
        '" stroke-width=".089" stroke-dasharray=".42 .39"/>' +
        svg +
        '</g>',
    )
    .join('');
  root.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 560" role="img" aria-label="Dana Porter Library, University of Waterloo, in blue ink" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:100%" stroke-linejoin="round" stroke-linecap="round">' +
    definitions +
    '<g>' +
    base +
    markup +
    '</g></svg>';
  const drawing = root.firstElementChild.lastElementChild;
  const layers = Array.from(drawing.querySelectorAll('[data-plate]'));
  let previous = -1;
  function setExplode(amount) {
    const value = Math.min(1, Math.max(0, Number(amount) || 0));
    if (value === previous) return;
    previous = value;
    const scale = 6.75 - 0.55 * value;
    drawing.setAttribute('transform', 'translate(300 ' + n(354 + 58 * value) + ') scale(' + n(scale) + ')');
    let last = 0;
    for (const [i, layer] of layers.entries()) {
      const rise = (i < 6 ? 3.65 + i * 2.85 : 24.1) * value;
      layer.setAttribute('transform', 'translate(0 ' + n(-up * rise) + ')');
      const z = elevation + i * pitch;
      const guide = layer.firstElementChild;
      guide.setAttribute(
        'd',
        value <= 0.005
          ? ''
          : [-1, 1].map((x) => 'M' + P((x * W) / 2, W / 2, z) + 'v' + n((rise - last) * up)).join('') +
              'M' +
              P(W / 2, -W / 2, z) +
              'v' +
              n((rise - last) * up),
      );
      last = rise;
    }
  }
  setExplode(0);
  return { setExplode };
}
