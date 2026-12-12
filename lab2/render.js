import { random } from './shapes.js';

const vertex = `
precision highp float;
attribute vec4 aStart, aEnd, aSeed;
uniform vec3 uX, uY, uZ, uColor, uLight;
uniform vec2 uScale, uCenter, uHit;
uniform float uTime, uMorph, uRing, uDpr, uStrength, uGlow, uWind, uAmplitude;
varying mediump vec3 vColor;
void main(){
  float phase = aSeed.w;
  float m = smoothstep(0.,1.,clamp((uMorph-.16*phase)*1.2,0.,1.));
  vec4 samplePoint = mix(aStart, aEnd, m);
  vec3 p = samplePoint.xyz;
  // Offset particles along their own path during a change of topology.
  float transit = m * (1. - m) * 4.;
  p += aSeed.xyz * (.46*transit);
  float w = dot(p,vec3(5.7,3.4,-2.2)) + uTime*.94;
  float w2 = uTime*.6 + dot(p, vec3(-4.,2.,4.));
  p += uAmplitude*vec3(sin(w), cos(w2), cos(w));
  vec3 q = vec3(dot(p,uX),dot(p,uY),dot(p,uZ));
  float angle = uWind * (4.6 * length(q.xy) + q.z);
  q.xy = mat2(cos(angle),sin(angle),-sin(angle),cos(angle)) * q.xy;
  q.y *= 1. - .55*uWind;
  vec2 projected = q.xy / (1. - q.z*.155);
  vec2 ray = projected - uHit;
  float gap = length(ray) - uRing;
  float shock = max(0., 1.-uRing*.4)*exp(-60.*gap*gap);
  projected += ray * (.14*shock/(length(ray)+.03));
  gl_Position = vec4(uCenter + uScale * projected,0.,1.);
  float front = smoothstep(-.44,.49,q.z);
  float sparkle = pow(.5+.5*sin(phase*100.+uTime*(1.2+phase*1.2)),6.);
  float strand = .5+.5*cos(w*1.77 + 4.*p.y);
  float value = samplePoint.w * (.69+.35*strand+.9*sparkle);
  float size = .62+.63*phase+.3*front;
  float star = smoothstep(.974,1.,phase);
  float haze = mix(1.,24.+20.*aSeed.x,uGlow);
  float pixels = (size + star*1.52) * 1.27 * uDpr * haze;
  gl_PointSize = max(1.2,pixels);
  float depth = .19+.81*front;
  float energy = value*depth*(1.+shock*2.2+star)*(1.+transit*.52);
  energy *= 1.14*uStrength;
  float white = clamp(front*.52 + strand*.34 + star*.55 + .18*value-.24,0.,1.);
  vColor = mix(uColor,uLight,white*white) * energy;
  vColor *= mix(1.,.044,uGlow);
}`;
const fragment = `
precision mediump float;
varying mediump vec3 vColor;
void main(){
  vec2 p = gl_PointCoord*2.-1.;
  float alpha = max(0.,1.-dot(p,p));
  gl_FragColor = vec4(vColor, max(max(vColor.r, vColor.g),vColor.b))*alpha*alpha;
}`;

export function gpu(canvas, count) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
    depth: false,
    premultipliedAlpha: true,
  });
  if (!gl) return;
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);
  // Composite the additive framebuffer over the distant stars on the page.
  const locations = {};
  for (const key of [
    'X',
    'Y',
    'Z',
    'Scale',
    'Center',
    'Hit',
    'Time',
    'Morph',
    'Ring',
    'Dpr',
    'Color',
    'Light',
    'Strength',
    'Glow',
    'Wind',
    'Amplitude',
  ])
    locations[key] = gl.getUniformLocation(program, 'u' + key);
  const rand = random(151);
  const seed = new Float32Array(4 * count);
  for (let k = 0; k < seed.length; k += 4) {
    seed[k] = 2 * rand() - 1;
    seed[k + 1] = 2 * rand() - 1;
    seed[k + 2] = 2 * rand() - 1;
    seed[k + 3] = rand();
  }
  // Keep one attribute buffer for each end of a transition. A settled scene
  // can read both attributes from the same buffer without another GPU upload.
  const buffers = [gl.createBuffer(), gl.createBuffer()];
  const locs = ['Start', 'End', 'Seed'].map((name) => gl.getAttribLocation(program, 'a' + name));
  for (const loc of locs) gl.enableVertexAttribArray(loc);
  function bind(loc, buffer, array) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    if (array) gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
  }
  bind(locs[2], gl.createBuffer(), seed);
  const u = locations;
  let oldStart,
    oldEnd,
    current = 0;
  return ({
    from,
    to,
    X,
    Y,
    Z,
    zoom,
    cx,
    cy,
    wind = 0,
    amplitude = 0.019,
    hit,
    t,
    m,
    ring,
    dpr,
    color,
    light,
    power,
    n,
  }) => {
    if (oldStart !== from || oldEnd !== to) {
      if (from === oldEnd && oldStart !== oldEnd) current = 1 - current;
      bind(locs[0], buffers[current], from === oldEnd || from === oldStart ? null : from);
      if (from === to) bind(locs[1], buffers[current]);
      else bind(locs[1], buffers[1 - current], to);
      oldStart = from;
      oldEnd = to;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3fv(u.X, X);
    gl.uniform3fv(u.Y, Y);
    gl.uniform3fv(u.Z, Z);
    gl.uniform3fv(u.Color, color);
    gl.uniform3fv(u.Light, light);
    gl.uniform2f(u.Scale, (2 * zoom) / canvas.width, (2 * zoom) / canvas.height);
    gl.uniform2f(u.Center, (2 * cx) / canvas.width - 1, 1 - (2 * cy) / canvas.height);
    gl.uniform2fv(u.Hit, hit);
    gl.uniform1f(u.Time, t);
    gl.uniform1f(u.Morph, m);
    gl.uniform1f(u.Ring, ring);
    gl.uniform1f(u.Dpr, dpr);
    gl.uniform1f(u.Strength, power);
    gl.uniform1f(u.Wind, wind);
    gl.uniform1f(u.Amplitude, amplitude);
    gl.uniform1f(u.Glow, 0);
    gl.drawArrays(gl.POINTS, 0, n);
    // Sparse, wide kernels provide a halo that follows the actual geometry.
    gl.uniform1f(u.Glow, 1);
    gl.drawArrays(gl.POINTS, 0, Math.floor(n / 36));
  };
}

// Software path for devices where WebGL is unavailable or the context is lost.
// Accumulate light in a flat buffer, then map the density to a gradient.
export function software(canvas) {
  const ctx = canvas.getContext('2d');
  const halo = document.createElement('canvas'),
    blur = halo.getContext('2d');
  let pixels, field;
  return ({
    from,
    to,
    X,
    Y,
    Z,
    zoom,
    cx,
    cy,
    wind = 0,
    amplitude = 0.019,
    hit,
    t,
    m,
    ring,
    dpr,
    color,
    light,
    n,
    power,
  }) => {
    const w = canvas.width,
      h = canvas.height;
    if (!pixels || pixels.width !== w || pixels.height !== h) {
      pixels = ctx.createImageData(w, h);
      field = new Float32Array(w * h);
      halo.width = Math.ceil(w / 9);
      halo.height = Math.ceil(h / 9);
      blur.imageSmoothingQuality = 'high';
    }
    const image = pixels.data;
    image.fill(0);
    field.fill(0);
    const mix = m * m * (3 - 2 * m),
      s = 1 - mix,
      transit = mix * s * 1.75;
    const strength = power * 1.24 * dpr * dpr;
    for (let i = 0; i < n * 4; i += 4) {
      let x = from[i] * s + to[i] * mix;
      let y = from[i + 1] * s + to[i + 1] * mix;
      let z = from[i + 2] * s + to[i + 2] * mix;
      if (transit > 0) {
        x += transit * ((i % 172) / 86 - 1);
        y += transit * ((i % 116) / 58 - 1);
        z += transit * ((i % 92) / 46 - 1);
      }
      const wave = 5.7 * x + 3.4 * y - 2.2 * z + t * 0.94;
      x += amplitude * Math.sin(wave);
      y += amplitude * Math.cos(t * 0.6 - 4 * x + 2 * y + 4 * z);
      const depth = x * Z[0] + y * Z[1] + z * Z[2],
        proj = 1 / (1 - 0.155 * depth);
      let u = (x * X[0] + y * X[1] + z * X[2]) * proj;
      let v = (x * Y[0] + y * Y[1] + z * Y[2]) * proj;
      if (wind > 0) {
        const angle = wind * ((4.6 * Math.sqrt(u * u + v * v)) / proj + depth);
        const cos = Math.cos(angle),
          sin = Math.sin(angle),
          nextU = cos * u - sin * v;
        v = (cos * v + sin * u) * (1 - 0.55 * wind);
        u = nextU;
      }
      let shock = 0;
      if (ring < 2.5) {
        const a = u - hit[0],
          b = v - hit[1],
          r = Math.sqrt(a * a + b * b);
        shock = (1 - ring * 0.4) * Math.exp(-60 * (r - ring) ** 2);
        u += (a * 0.14 * shock) / (r + 0.03);
        v += (b * 0.14 * shock) / (r + 0.03);
      }
      const px = cx + u * zoom,
        py = cy - v * zoom;
      if (px < 1 || py < 1 || px > w - 2 || py > h - 2) continue;
      const j = px | 0,
        k = py | 0,
        fx = px - j,
        fy = py - k,
        offset = j + k * w;
      const front = Math.min(1, Math.max(0, depth * 1.2 + 0.48));
      const intensity =
        (from[i + 3] * s + to[i + 3] * mix) *
        strength *
        (0.22 + 0.78 * front) *
        (0.78 + 0.5 * (Math.sin(i + t * 1.44) ** 2) ** 2 + 2 * shock);
      field[offset] += intensity * (1 - fx) * (1 - fy);
      field[offset + 1] += intensity * fx * (1 - fy);
      field[offset + w] += intensity * (1 - fx) * fy;
      field[offset + w + 1] += intensity * fx * fy;
    }
    for (let j = 0; j < field.length; j++) {
      const e = field[j];
      if (e < 0.004) continue;
      const idx = j * 4,
        high = Math.min(1, e * 0.54),
        low = 1 - high;
      const scale = Math.min(255, 255 * e);
      image[idx] = 255 * (color[0] * low + light[0] * high);
      image[idx + 1] = 255 * (color[1] * low + light[1] * high);
      image[idx + 2] = 255 * (color[2] * low + light[2] * high);
      image[idx + 3] = scale;
    }
    ctx.putImageData(pixels, 0, 0);
    blur.clearRect(0, 0, halo.width, halo.height);
    blur.drawImage(canvas, 0, 0, halo.width, halo.height);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.58;
    ctx.drawImage(halo, 0, 0, w, h);
    ctx.restore();
  };
}
