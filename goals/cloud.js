// Point-based 3D projection, with stable surface samples from frame to frame.
// Rendering to a light field lets all seven canvases share one animation loop.
const {sin,cos,sqrt,hypot} = Math;
const tau = Math.PI * 2;
export function cloud() {
  let index, seed, w, h, field, zoom, cx, cy, sy, cp, sp, time, gain, ring, hx, hy;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function dot(x,y,z,power=1) {
    // Use a separate hash for scintillation, independent of geometry sampling.
    const phase = ((Math.imul(++index, 747796405) >>> 0) / 4294967296);
    const z1 = cy*z - sy*x;
    const depth = z1*cp + sp*y;
    const perspective = zoom / (1 - .1*depth);
    let px = cx + (cy*x + sy*z)*perspective;
    let py = h*.5 - (cp*y - sp*z1)*perspective;
    if (ring < 3) {
      const dx = (px-hx)/zoom, dy = (py-hy)/zoom;
      const r = sqrt(dx*dx + dy*dy);
      const wave = Math.exp(-80*(r-ring)**2)*(1-ring/3);
      const offset = wave*.135*zoom/(r+.03);
      px += dx*offset;
      py += dy*offset;
      power *= 1 + 2*wave;
    }
    if (px < 0 || py < 0 || px >= w-1 || py >= h-1) return;
    const i=px|0, j=py|0, ax=px-i, ay=py-j, k=i+j*w;
    const pulse=.5+.5*sin(phase*127 + time*(1.5+phase));
    const val=power*gain*(.76 + .44*Math.max(-.85,Math.min(1,depth*1.8)))*
      (.46 + .9*pulse*pulse*pulse*pulse + (phase>.966?1.45:0));
    field[k] += val*(1-ax)*(1-ay);
    field[k+1] += val*ax*(1-ay);
    field[k+w] += val*ay*(1-ax);
    field[k+w+1] += val*ax*ay;
  }
  function line(a,b,n,power=1) {
    for (let i=0;i<n;i++) {
      const f=(i+rand())/n;
      dot(a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),a[2]+f*(b[2]-a[2]),power);
    }
  }
  function ball([x,y,z],[rx,ry,rz],n,power=1) {
    for (let i=0;i<n;i++) {
      const v=2*rand()-1, r=sqrt(1-v*v), a=tau*rand();
      dot(x+rx*r*cos(a),y+ry*v,z+rz*r*sin(a),power);
    }
  }
  function tube(a,b,r1,r2,n,power=1) {
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const len=hypot(x,y,z)||1;
    x/=len; y/=len; z/=len;
    // Choose an orthogonal basis for the cross section.
    const lenXZ=hypot(x,z), ux=lenXZ?z/lenXZ:1, uz=lenXZ?-x/lenXZ:0;
    const vx=y*uz, vy=z*ux-x*uz, vz=-y*ux;
    for(let i=0;i<n;i++){
      const f=rand(), angle=tau*rand(), r=r1+f*(r2-r1);
      const c=r*cos(angle),s=r*sin(angle),d=f*len;
      dot(a[0]+x*d+ux*c+vx*s, a[1]+y*d+vy*s, a[2]+z*d+uz*c+vz*s,power);
    }
  }
  const g={dot,rand,ball,tube,line};
  return function render(scene,t,image,view) {
    w=image.width; h=image.height;
    if(!field || field.length!==w*h) field=new Float32Array(w*h);
    else field.fill(0);
    index=0; seed=78965; time=t;
    cy=cos(view.yaw); sy=sin(view.yaw); cp=cos(view.pitch); sp=sin(view.pitch);
    zoom=Math.min(h/view.height,w/view.width);
    cx=w/2+(view.offset || 0)*zoom;
    gain=view.power*(zoom/150)**1.8;
    ring=view.ring??4; hx=view.hx; hy=view.hy;
    scene(g,t);
    const [r,g0,b]=view.color;
    const data=image.data;
    data.fill(0);
    for(let k=0;k<field.length;k++){
      const e=field[k];
      if(e<.003) continue;
      const hi=Math.min(1,e*.54), low=1-hi;
      const j=4*k;
      data[j]=r*low+233*hi;
      data[j+1]=g0*low+247*hi;
      data[j+2]=b*low+255*hi;
      data[j+3]=Math.min(255,e*261);
    }
  };
}
