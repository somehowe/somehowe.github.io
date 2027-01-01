// The raised dollar, dotted border and reeded rim share one local frame.
// Keep each sample attached to the coin as the light moves across its edge.
const {sin, cos, PI} = Math;
const coin = (() => {
  const points = [];
  let seed = 1971;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function point(x, y, z, power) {
    points.push(x, y, z, power * (.53 + .94 * rand()));
  }
  function ring(r, z, n, strength, width=.01) {
    for (let i=0; i<n; i++) {
      const a = 2*PI*(i+rand())/n, radius = r + width*(rand()-.5);
      point(radius*cos(a), radius*sin(a), z, strength);
    }
  }
  ring(.77,.085,860,1,.028);
  ring(.77,-.085,570,.61);
  ring(.663,.09,530,.68);
  for (let i=0; i<112; i++) {
    const a = 2*PI*i/112;
    for (let k=0; k<11; k++) {
      const z = .17*((k+rand())/11-.5);
      point(.776*cos(a), .776*sin(a), z, .59);
    }
    if (i%2===0) {
      for (let j=0; j<6; j++)
        point(.713*cos(a)+.022*(rand()-.5), .713*sin(a)+.022*(rand()-.5), .09, .88);
    }
  }
  for (let i=0; i<1024; i++) {
    const a = 2*PI*rand(), r = .652*Math.sqrt(rand());
    point(r*cos(a), r*sin(a), .083, .19);
  }
  // Each half of the S is a pair of cubic arcs. Mirror through the origin
  // so the two meet with the same tangent at the center.
  function arc(a, b, c, d, n) {
    for (let i=0; i<n; i++) {
      const u = (i+rand())/n, v = 1-u;
      const coord = k => v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*c[k]+u*u*u*d[k];
      const x = coord(0), y = coord(1);
      for (const side of [-1,1]) {
        const angle = 2*PI*rand(), r = .043*Math.sqrt(rand());
        point(side*x + r*cos(angle), side*y + r*sin(angle), .095+.036*rand(), 1.26);
      }
    }
  }
  arc([.26,.23],[.193,.444],[-.269,.418],[-.269,.196],355);
  arc([-.269,.196],[-.269,.069],[-.127,.029],[0,0],219);
  for (let i=0; i<465; i++)
    point(.056*(rand()-.5), 1.033*(rand()-.5), .132, 1.01);
  return Float32Array.from(points);
})();

export function revenue(g,t) {
  const yaw = -.43 + .24*sin(.92*t), pitch = .17 + .095*sin(.8*t);
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  const lift = .034*sin(1.16*t), lx = cos(1.22*t), ly = sin(1.22*t);
  for (let i=0; i<coin.length; i+=4) {
    const x = coin[i], y = coin[i+1], z = coin[i+2];
    const d = cy*z - sy*x;
    const shine = Math.max(0, (lx*x + ly*y - .66)*8);
    g.dot(cy*x + sy*z, lift + cp*y - sp*d, sp*y + cp*d, coin[i+3]*(1+1.3*shine));
  }
}
