// Local surface samples stay fixed while their coordinate frames move.
// This keeps edges coherent as the sculptures rotate.
const { sin, cos, sqrt, PI } = Math;
const tau = PI * 2;

function cloud(build) {
  const p = [];
  let seed = 3211;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function point(x, y, z, energy = 1) {
    p.push(x, y, z, energy * (.54 + .92 * rand()));
  }
  function line(a, b, n, energy = 1, fuzz = .012) {
    for (let i = 0; i < n; i++) {
      const t = (i + rand()) / n;
      point(...a.map((v,j) => v + (b[j]-v)*t + (rand()-.5)*fuzz), energy);
    }
  }
  function circle(x, y, z, radius, n, energy = 1, width = .012) {
    for (let j = 0; j < n; j++) {
      const a = (j + rand())*tau/n, r = radius + width*(rand()-.5);
      point(x + r*cos(a), y + r*sin(a), z, energy);
    }
  }
  function box(x, y, z, w, h, d, density, power) {
    const size = [w,h,d], middle = [x,y,z];
    for (let i = 0; i < 3; i++) for (const a of [-1,1]) for (const b of [-1,1]) {
      const lo = middle.slice();
      lo[i] -= size[i]/2;
      lo[(i+1)%3] += a*size[(i+1)%3]/2;
      lo[(i+2)%3] += b*size[(i+2)%3]/2;
      const hi = lo.slice();
      hi[i] += size[i];
      line(lo, hi, Math.ceil(size[i]*density), power);
    }
  }
  build({point, line, circle, box, rand});
  return Float32Array.from(p);
}

// Yaw, then pitch, then roll in the image plane.
function draw(g, p, yaw, pitch, roll, x = 0, y = 0, z = 0, power = 1) {
  const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
  const e = cos(roll), f = sin(roll);
  for (let i = 0; i < p.length; i += 4) {
    const u = a*p[i] + b*p[i+2], v = a*p[i+2] - b*p[i];
    const h = c*p[i+1] - d*v;
    g.dot(x + e*u - f*h, y + f*u + e*h, z + d*p[i+1] + c*v, p[i+3]*power);
  }
}

const watch = cloud(({point, line, circle, box, rand}) => {
  circle(0,0,.10,.676,730,1,.032);
  circle(0,0,.10,.625,420,.78);
  circle(0,0,-.1,.676,425,.5);
  for (let i = 0; i < 1150; i++) {
    const a = tau*rand();
    point(.675*cos(a), .675*sin(a), .2*rand()-.1, .47);
  }
  for (let j = 0; j < 60; j++) {
    const a = tau*j/60, major = j%5 === 0;
    const marker = r => [r*cos(a),r*sin(a),.11];
    line(marker(.588), marker(major ? .475 : .546), major ? 26 : 7, major ? 1.3 : .8);
  }
  circle(0,0,.142,.037,85,1.3,.035);
  circle(0,-.278,.108,.125,155,.62);
  for (let i = 0; i < 12; i++) {
    point(.10*cos(tau*i/12), -.278+.10*sin(tau*i/12), .12, 1.75);
  }
  // Winding crown, bow and side pusher
  circle(0,.796,0,.123,260,.85,.032);
  box(0,.737,0,.178,.096,.11,181,.87);
  for (let i=0;i<230;i++) {
    const h = .68+.083*rand(), w = .14*(rand()-.5);
    point(.71*(h+w),.71*(h-w), .105*(rand()-.5), .89);
  }
});
export function zetamac(g,t) {
  const a = -.28 - .08*sin(.81*t), b = -.33 + .14*sin(.5*t);
  draw(g,watch,b,0,a,0,-.108);
  function hand(cx,cy,r,phase,n) {
    const p = length => {
      const x = (cx + length*sin(phase))*cos(b) + .135*sin(b);
      const y = cy + length*cos(phase);
      return [x*cos(a) - y*sin(a), x*sin(a) + y*cos(a)-.108,
              .135*cos(b) - (cx+length*sin(phase))*sin(b)];
    };
    g.line(p(-r*.22),p(r),n,1.36);
  }
  hand(0,0,.527,.65+t*.69,192);
  hand(0,-.278,.094,2+t*.12,40);
}

// Opposite faces add to seven. Sample the rounded edges separately from
// the face interiors so that even the die in the distance has a clear rim.
const faces = [1,6,2,5,3,4].map((value,face) => cloud(({point,rand}) => {
  const axis = Math.floor(face/2), sign = face%2 ? -1 : 1;
  function place(u,v,h,bright) {
    const r = .3, x = Math.max(-r, Math.min(r,u)), y = Math.max(-r,Math.min(r,v));
    const l = .07/Math.hypot(u-x,v-y,.07);
    const a = x+(u-x)*l, b = y+(v-y)*l, c = sign*(.30+.07*l+h);
    if (axis===0) point(c,b,a,bright);
    if (axis===1) point(a,c,b,bright);
    if (axis===2) point(a,b,c,bright);
  }
  for (let i=0;i<158;i++) {
    const a = rand()*.7-.35, b = (.336+.023*rand())*(i%2?1:-1);
    if (i%4<2) place(a,b,0,.84);
    else place(b,a,0,.84);
  }
  for (let i=0;i<137;i++) place(rand()*.71-.355,rand()*.71-.355,0,.22);
  const pips = [];
  if (value%2) pips.push([0,0]);
  if (value>=2) pips.push([-1,1],[1,-1]);
  if (value>=4) pips.push([1,1],[-1,-1]);
  if (value===6) pips.push([1,0],[-1,0]);
  for (const [u,v] of pips) for (let i=0;i<67;i++) {
    const a = rand()*tau, r = .058*sqrt(rand());
    place(.194*u+r*cos(a),.194*v+r*sin(a),.009,1.42);
  }
}));
export function probability(g,t) {
  for (const sign of [-1,1]) {
    const yaw = sign*(.57+t*.305), pitch = .44+.29*sin(.64*t+sign), roll = sign*(.32+.23*sin(.82*t));
    const normals = [-sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
    for (let f=0; f<6; f++) {
      const front = normals[f >> 1]*(f%2?-1:1);
      draw(g,faces[f],yaw,pitch,roll, sign*.607,sign*(.154+.035*cos(1.4*t)),sign*-.08,
           .055+.97*Math.min(1,Math.max(0,front*3.8)));
    }
  }
}

const terminal = cloud(({box,line,point,rand}) => {
  box(0,.04,-.02,1.18,1.19,.84,103,.80);
  box(0,-.595,-.045,1.035,.09,.72,65,.51);
  box(0,.144,.437,.997,.722,.066,84,.89);
  box(0,.144,.476,.875,.6,.012,68,.60);
  line([.065,-.345,.411],[.455,-.345,.411],105,1.15);
  line([-.452,-.34,.414],[-.394,-.34,.414],29,1.5);
  for (let i = 0; i<9; i++) {
    line([.594,.47,.18-.05*i],[.594,.26,.18-.05*i],17,.82);
  }
  box(0,-.565,.795,1.385,.092,.435,75,.74);
  for (let j=0;j<4;j++) for (let k=0;k<13;k++) {
    const x = .099*(k-6), z = .668+.09*j;
    line([x-.032,-.5,z],[x+.032,-.5,z],9,.85);
  }
  line([-.32,.254,.49],[-.185,.146,.49],85,1.43);
  line([-.185,.146,.49],[-.32,.038,.49],85,1.43);
  for (let i=0;i<765;i++) {
    const x = rand()*1.18-.59, y = rand()*1.19-.555, z = rand()*.84-.44;
    if (i%2) point(x,.635,z,.30);
    else point(.59,y,z,.31);
  }
});
const cursor = cloud(({line})=>line([-.104,.036,.495],[.04,.036,.495],75,1.42));
export function contests(g,t) {
  const yaw = -.37+.11*sin(.65*t), pitch = .233+.037*cos(t*.73);
  draw(g,terminal,yaw,pitch,0,0,.045);
  draw(g,cursor,yaw,pitch,0,0,.045,0,.025+Math.min(1,Math.max(0,.5+3*cos(t*5))));
}

function spread(sign, u, v) {
  return [sign*1.008*u, .234*sin(2.57*u)+.012*v, .646*v];
}
const binding = cloud(({line,point,rand}) => {
  for (const side of [-1,1]) {
    for (let i=0;i<1490;i++) {
      const edge = i<700;
      const u = i<285 ? 1 : rand();
      const v = i>=285 && edge ? i%2 ? 1 : -1 : 2*rand()-1;
      const [x,y,z] = spread(side,u,v);
      point(x, y-(edge?.155*rand():0),z,edge?.69:.30);
    }
    for (let row=0;row<8;row++) {
      for (let j=0;j<41;j++) {
        const u = .112+.75*rand(), v = .67-.189*row;
        point(...spread(side,u,v),.7);
      }
    }
    for(let j=0; j<370; j++) {
      const u = j<140 ? 1 : rand(), v = j<140 ? 2*rand()-1 : j%2 ? 1 : -1;
      point(side*u*1.06,.10*u-.172,v*.697,1);
    }
  }
  line([0,-.11,-.661],[0,-.11,.661],135,.67);
});
export function books(g,t) {
  const pitch = .55+.052*cos(.57*t), y = -.197;
  draw(g,binding,0,pitch,0,0,y);
  // A flexible sheet curls progressively from the spine to its free edge.
  const f = ((t/4.75+.42)%1), a = PI*(.5-.5*cos(PI*f));
  for(let i=0;i<1450;i++) {
    const u = i<270 ? 1 : g.rand(), v = i>=270 && i<675 ? i%2 ? 1 : -1 : g.rand()*2-1;
    const angle = a-.48*u*sin(a)+.10*v*sin(a);
    const [x,h,z] = spread(1,u,v);
    const height = h*(1-.89*sin(a)) + .93*x*sin(angle);
    g.dot(x*cos(angle), y+height*cos(pitch)-z*sin(pitch), height*sin(pitch)+z*cos(pitch),
          i<675 ? 1.06 : .39);
  }
}

const rocket = cloud(({line,point,circle,rand}) => {
  const radius = x => .288*sqrt(Math.max(0,1-((x+.10)/1.15)**2))*(1-.27*Math.max(0,x));
  for (let i=0;i<2510;i++) {
    const x = 1.676*rand()-.635, a = tau*rand(), r = radius(x);
    const y = r*cos(a), z = r*sin(a);
    const window = (x-.29)**2 + y*y < .134**2 && z>0;
    point(x,y,z,window?.02:.29+.39*cos(a)**4+.19*rand());
  }
  for(const x of [-.635,-.57,-.49,.68]) {
    for(let j=0;j<149;j++) {
      const a = tau*rand();
      point(x,radius(x)*cos(a),radius(x)*sin(a),.87);
    }
  }
  circle(.29,0,.255,.123,243,1.21,.031);
  for(const a of [0,tau/3,2*tau/3]) {
    const fin = (x,r)=>[x,r*cos(a),r*sin(a)];
    const tip = fin(-.895,.494);
    line(fin(-.2,.28),tip,151,.99);
    line(fin(-.635,.22),tip,83,.99);
    for(let j=0;j<282;j++) {
      const u=rand(), v=rand();
      point(...fin(-.2-.695*u-.435*(1-u)*v,.28+.214*u-.06*(1-u)*v),.51);
    }
  }
  for(let j=0;j<410;j++) {
    const a=tau*rand(), u=rand(), r=.119+.07*u;
    point(-.635-.126*u,r*cos(a),r*sin(a),.89);
  }
});
export function projects(g,t) {
  const angle=.505+.045*cos(t*.86), pitch=.22*sin(t*.74)+.12;
  draw(g,rocket,0,pitch,angle,.135,.064);
  for(let i=0;i<1040;i++) {
    const f=(g.rand()+t*(1.34+g.rand()*.41))%1, a=tau*g.rand();
    const width=(1-.84*f)*.156*sqrt(g.rand());
    const x=-.769-.692*f, y=width*cos(a);
    g.dot(.135+x*cos(angle)-y*sin(angle),.064+x*sin(angle)+y*cos(angle),width*sin(a),
          (1-f)*1.54);
  }
}
