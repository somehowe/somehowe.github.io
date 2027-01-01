// In-place running gait. Lengths are metres, time is seconds, and Y is up.
const tau = Math.PI * 2, period = .74, stride = 2.79;
const ground = -.90, leg = .445;
const {sin, cos, sqrt, hypot} = Math;
const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x);
const mix = (a, b, f) => a + f*(b-a);

// The sole moves at ground speed during contact. The pivot migrates from
// heel to forefoot so the heel can lift without the toe sliding.
function planted(u) {
  const angle = .13*(1-smooth(u/.05)) - .94*smooth((u-.158)/.162);
  const pivot = angle > 0 ? -.06 : .18;
  return [.283 - u*stride + pivot*(1-cos(angle)) - .083*sin(angle),
          ground - pivot*sin(angle) + .083*cos(angle), angle];
}

// Phase, ankle X/Y and shoe pitch in flight. The two outer tangents match
// the velocity of the planted foot at release and at the next heel strike.
const arc = [
  [.32, ...planted(.32)],
  [.393, -.568, -.495, -1.21], [.47, -.552, -.336, -1.28],
  [.548, -.466, -.246, -1.17], [.64, -.295, -.278, -.98],
  [.73, -.072, -.379, -.69], [.81, .166, -.480, -.40],
  [.90, .366, -.671, -.025], [.949, .378, -.762, .116],
  [1, ...planted(0)]
];
function foot(u) {
  if (u <= .32) return planted(u);
  let i = 0;
  while (arc[i+1][0] < u) i++;
  const p=arc[i-1], a=arc[i], b=arc[i+1], q=arc[i+2];
  const dt=b[0]-a[0], f=(u-a[0])/dt;
  return [1,2,3].map(k => {
    const m = i===0 ? (k===1 ? -stride : 0) : (b[k]-p[k])/(b[0]-p[0]);
    const n = i===arc.length-2 ? (k===1 ? -stride : 0) : (q[k]-a[k])/(q[0]-a[0]);
    return mix(a[k], b[k], smooth(f)) + dt*f*(1-f)*((1-f)*m-f*n);
  });
}

function pose(u, side, height) {
  const twist = cos(tau*(u+.11));
  const hip = [.028*twist, height, side*.084];
  const [x,y,pitch] = foot(u);
  const ankle = [x,y,side*.084];
  // Intersect two circles to keep both leg segments rigid. Pick the
  // forward knee position, including during the tucked recovery phase.
  const dx = x-hip[0], dy = y-height;
  const bend = sqrt(Math.max(0,leg*leg/(dx*dx+dy*dy)-.25));
  const knee = [hip[0]+dx*.5-dy*bend, height+dy*.5+dx*bend, side*.084];
  const swing = -cos(tau*(u+.075));
  const upper = -.28 + .84*swing, lower = upper + 1.59 + .29*swing + .09*sin(tau*u);
  const shoulder = [.102-.058*twist, height+.515, side*.171];
  const elbow = [shoulder[0]+.312*sin(upper), shoulder[1]-.312*cos(upper), side*.216];
  const inward = .035+.095*smooth(swing);
  const length = sqrt(.266**2-inward*inward);
  const wrist = [elbow[0]+length*sin(lower), elbow[1]-length*cos(lower), elbow[2]-side*inward];
  const fist = [wrist[0]+.07*sin(lower), wrist[1]-.07*cos(lower), wrist[2]-side*.022];
  return {hip, knee, ankle, pitch, shoulder, elbow, wrist, fist};
}

// Sweep a variable-radius profile around a moving bone. The tangent frame
// stays continuous through the entire stride, so every point rides the skin.
const thigh = [.081,.091,.087,.081,.074,.062,.052,.05];
const shin = [.049,.049,.055,.052,.043,.035,.028,.026];
const upperArm = [.060,.061,.052,.051,.044,.033];
const forearm = [.033,.041,.039,.034,.027,.023];
function limb(g, start, end, profile, n, energy) {
  const dx=end[0]-start[0],dy=end[1]-start[1],dz=end[2]-start[2];
  const len=hypot(dx,dy), depth=dz/hypot(len,dz), flat=sqrt(1-depth*depth);
  const a=dx/len,b=dy/len;
  for (let i=0;i<n;i++) {
    const f=g.rand(), step=f*(profile.length-1), j=step|0;
    const r=mix(profile[j],profile[j+1],step-j), theta=tau*g.rand();
    const x=r*cos(theta), z=r*sin(theta)*.92;
    g.dot(start[0]+f*dx-b*x-a*depth*z, start[1]+f*dy+a*x-b*depth*z,
          start[2]+f*dz+flat*z, energy*(.55+.78*Math.abs(x/r)));
  }
}

function shoe(g, {ankle:[x,y,z], pitch}, power) {
  const a=cos(pitch), b=sin(pitch);
  for (let i=0;i<425;i++) {
    const f=g.rand(), theta=tau*g.rand();
    const u=-.06+f*.24, sole=i<126;
    const h=.03+.065*(1-smooth((f-.18)/.50));
    const v=sole ? -.083 : -.071+h*(.5+.5*cos(theta));
    const w=(.045+.01*f)*Math.min(1,sqrt(11*f*(1-f)))*(sole ? (i%2?1:-1) : sin(theta));
    g.dot(x+a*u-b*v, y+b*u+a*v, z+w, power*(sole ? 1.32 : .77));
  }
}

const trunk = [
  // height above hip, centre, depth, half width
  [-.088, -.016,.06,.11], [-.037,-.013,.119,.16], [.064,.001,.119,.16],
  [.174,.025,.096,.137], [.257,.048,.104,.145], [.400,.081,.138,.184],
  [.476,.094,.128,.198], [.527,.105,.102,.183], [.575,.109,.071,.083]
];
function torso(g, h, twist) {
  for (let i=0;i<2900;i++) {
    const s=g.rand()*(trunk.length-1), k=s|0, f=s-k, l=trunk[k], r=trunk[k+1];
    const y=mix(l[0],r[0],f), angle=tau*g.rand(), front=cos(angle);
    const x=mix(l[1],r[1],f)+front*mix(l[2],r[2],f);
    const z=sin(angle)*mix(l[3],r[3],f);
    const rotation=twist*(.32-.65*smooth((y-.02)/.49));
    g.dot(x+rotation*z, h+y, z, .44+.61*front*front);
  }
  const skull=h+.733, x=.162;
  g.tube([.11,h+.53,0],[x-.017,skull-.04,0],.069,.060,483,1.08);
  g.ball([x,skull,0],[.102,.12,.088],800,.76);
  g.ball([x+.048,skull-.038,0],[.067,.075,.071],260,.58);
  g.ball([x+.115,skull-.009,0],[.021,.022,.019],55,.93);
  g.ball([x+.080,skull-.087,0],[.030,.027,.043],83,.74);
}

export function run(g, t) {
  const phase=(t/period+.825)%1, h=.003-.044*cos(2*tau*(phase-.127));
  torso(g,h,cos(tau*(phase+.11)));
  for (const side of [-1,1]) {
    const u=(phase+(side < 0 ? .5 : 0))%1;
    const p=pose(u,side,h), power=side < 0 ? .82 : 1.00;
    limb(g,p.hip,p.knee,thigh,1130,power);
    limb(g,p.knee,p.ankle,shin,795,power);
    g.ball(p.knee,[.053,.055,.05],180,power*.65);
    shoe(g,p,power);
    g.ball(p.shoulder,[.068,.068,.062],277,power*.72);
    limb(g,p.shoulder,p.elbow,upperArm,590,power);
    g.ball(p.elbow,[.034,.037,.034],98,power*.72);
    limb(g,p.elbow,p.wrist,forearm,415,power);
    g.tube(p.wrist,p.fist,.023,.036,122,power*.83);
    g.ball(p.fist,[.044,.047,.037],182,power*.86);
    // Fine glints shed by the shoes and shoulders.
    for (let i=0;i<233;i++) {
      const point=i<142 ? p.ankle : p.shoulder;
      const age=(g.rand()+t*2.4)%1, spread=.018+age*.065;
      g.dot(point[0]-.71*age,point[1]+spread*(g.rand()-.5),
            point[2]+spread*(g.rand()-.5),power*.80*(1-age));
    }
  }
  for (let i=0;i<1060;i++) {
    const x=1.75-((g.rand()*3.5+t*stride/period)%3.5), z=(g.rand()-.5)*.52;
    const fade=1-smooth(Math.abs(x)/1.74);
    g.dot(x,ground-.01*g.rand(),z,(i%6===0 ? .84 : .30)*fade);
  }
}
