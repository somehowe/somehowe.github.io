// A family of swept surfaces. Bake the local frame and the ambient term once.
// During the interaction only the orientation and lighting change.
const { sin, cos, hypot, PI } = Math,
  TAU = 2 * PI;

const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (v) => {
  const r = hypot(...v) || 1;
  return v.map((x) => x / r);
};
function lathe(mode) {
  const knots = mode === 1;
  function axis(t) {
    if (knots)
      return [
        (sin(t) + 2 * sin(2 * t)) * 0.345,
        (cos(t) - 2 * cos(2 * t) + 0.43) * 0.345,
        -sin(3 * t) * 0.46,
      ];
    const r = 0.79 + 0.084 * cos(3 * t + 0.1);
    return [r * cos(t), r * sin(t), 0.245 * sin(3 * t + 0.2)];
  }
  const arc = Array.from({ length: 36 }, (_, i) => axis((TAU * i) / 36));
  function ring(t) {
    const p = axis(t),
      w = norm(minus(axis(t + 0.001), axis(t - 0.001)));
    const u = norm(cross(w, [0, 0, 1])),
      v = cross(u, w);
    const radius = knots ? 0.265 + 0.046 * cos(3 * t) : 0.385 + 0.088 * sin(3 * t + 0.5);
    const twist = knots ? 1.5 * t + 0.54 * sin(3 * t) : 1.5 * t + 0.67;
    const rotation = u.map((x, i) => x * cos(twist) + v[i] * sin(twist));
    const other = u.map((x, i) => -x * sin(twist) + v[i] * cos(twist));
    return (a) => {
      const exp = knots ? 0.47 : 0.46;
      const s = (x) => Math.sign(x) * Math.abs(x) ** exp;
      const rx = s(cos(a)) * radius * (knots ? 1 : 1.16);
      const ry = s(sin(a)) * radius * (knots ? 0.88 : 0.46);
      return p.map((x, i) => x + rx * rotation[i] + ry * other[i]);
    };
  }
  const N = knots ? 158 : 104,
    M = 64;
  const vert = new Float32Array(N * (M + 1) * 6 * 9),
    faces = new Uint16Array(N * M * 5 * 6);
  let index = 0,
    idx = 0;
  for (let i = 0; i < N; i++) {
    const t = (TAU * i) / N,
      r = ring(t),
      r0 = ring(t - 0.002),
      r1 = ring(t + 0.002);
    const center = axis(t),
      head = norm(minus(axis(t + 0.001), axis(t - 0.001)));
    for (let j = 0; j <= M; j++) {
      const a = (TAU * j) / M;
      const p = r(a),
        tangent = minus(r1(a), r0(a)),
        radial = minus(r(a + 0.002), r(a - 0.002));
      const n = norm(cross(tangent, radial));
      let ao = 0;
      for (const q of arc) {
        const x = q[0] - p[0],
          y = q[1] - p[1],
          z = q[2] - p[2],
          r = x * x + y * y + z * z;
        const d = x * n[0] + y * n[1] + z * n[2];
        if (d > 0) ao += d / (0.125 + r) ** 1.5;
      }
      const scale = Math.min(0.014, (((TAU / N) * hypot(...tangent)) / 0.004) * 0.21);
      const k = index / 9;
      for (const [s, side, bevel] of [
        [0, -1, -1],
        [0.982, -1, -1],
        [1, -0.56, 0],
        [1, 0.56, 0],
        [0.982, 1, 1],
        [0, 1, 1],
      ]) {
        const v = norm(n.map((x, k) => x + head[k] * bevel * 1.7));
        vert.set(
          center.map((x, k) => x + (p[k] - x) * s + head[k] * scale * side),
          index,
        );
        vert.set(v, index + 3);
        vert[index + 6] = i / N;
        vert[index + 7] = j / M;
        vert[index + 8] = Math.exp(-ao * 0.078) * (0.07 + 0.93 * s) * (1 - 0.24 * Math.abs(bevel));
        index += 9;
      }
      if (j === M) continue;
      for (let l = k; l < k + 5; l++) {
        faces.set([l, l + 6, l + 7, l, l + 7, l + 1], idx);
        idx += 6;
      }
    }
  }
  return { vert, faces };
}

const vertex = `
attribute vec3 point,normal,uv;
uniform vec3 angles;
uniform vec2 scale;
varying vec3 N,V,U;
void main(){
 vec3 s=sin(angles),c=cos(angles);
 mat3 X=mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
 mat3 Y=mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);
 mat3 Z=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);
 mat3 R=Z*X*Y;
 vec3 p=R*point;
 float w=1.-p.z*.122;
 gl_Position=vec4(p.xy*scale,-p.z*.4,w);
 N=R*normal;U=uv;V=p;
}
`;
const fragment = `

precision highp float;
varying vec3 N,V,U;

void main(){
 vec3 n=normalize(N), eye=normalize(vec3(0,0,8.2)-V);
 vec3 l=normalize(vec3(-.46,.81,.64));
 vec3 N1=n;
 float facing=clamp(dot(n,eye),0.,1.);
 float rim=pow(1.-facing,3.);
 float wrap=.5+.5*dot(n,l);
 float direct=clamp(dot(N1,l),0.,1.);
 float lum=clamp((.24+.76*pow(wrap,1.7)+.26*direct)*U.z,0.,1.4);
 float highlight=pow(max(0.,dot(reflect(-eye,N1),l)),23.)*.73;
 float window=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.55,.8,.2)))),11.);
 float sheen=pow(clamp(dot(N1,normalize(vec3(-.8,.85,.28))),0.,1.),7.);
 vec3 dark=vec3(.004,.019,.15), mid=vec3(.022,.184,1.), light=vec3(.31,.63,1.);
 vec3 color=mix(dark,mid,smoothstep(.12,.8,lum));
 color=mix(color,light,smoothstep(.75,1.39,lum)*.87);

 color+=(.25+.75*lum)*vec3(.71,.84,1.)*(.85*highlight+.23*window+.49*sheen+.19*rim);
 color+=.042*vec3(.34,.63,1.)*sin(9.0*V.x+3.7*V.y);
 color+=vec3(.018*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5));
 gl_FragColor=vec4(color,1.);
}
`;
export function setupStudy(canvas, mode = 1) {
  const gl = canvas.getContext('webgl', {
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
    depth: true,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  function shader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  shader(gl.VERTEX_SHADER, vertex);
  shader(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const models = [];
  let current = -1,
    faceCount = 0;
  const vb = gl.createBuffer(),
    ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  ['point', 'normal', 'uv'].forEach((key, i) => {
    const loc = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 36, i * 12);
  });
  const [angles, scale] = ['angles', 'scale'].map((k) => gl.getUniformLocation(program, k));
  gl.clearColor(0, 0, 0, 0);
  return (a, b, c, z = 0.72, which = mode) => {
    if (which !== current) {
      const { vert, faces } = (models[which] ??= lathe(which));
      gl.bufferData(gl.ARRAY_BUFFER, vert, gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
      current = which;
      faceCount = faces.length;
    }
    const w = canvas.width,
      h = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(angles, a, b, c);
    gl.uniform2f(scale, (z * Math.min(w, h)) / w, (z * Math.min(w, h)) / h);

    gl.drawElements(gl.TRIANGLES, faceCount, gl.UNSIGNED_SHORT, 0);
  };
}
