// Metres, Y up. The athlete faces +X. The palms stay planted throughout.
const {cos,sin,hypot,sqrt,PI} = Math;
const ground=-1.09;
const mix=(a,b,u)=>a+(b-a)*u;

// Find the circle where the upper arm and forearm meet, then bend the
// elbow out and back. Both segments keep their length at every depth.
function elbow(wrist,shoulder,side) {
  const d=shoulder.map((v,i)=>v-wrist[i]), length=hypot(...d);
  const axis=d.map(v=>v/length), out=[-.69,0,.87*side];
  const dot=axis[0]*out[0]+axis[2]*out[2];
  const normal=out.map((v,i)=>v-dot*axis[i]);
  const along=(length*length+.272**2-.315**2)/(2*length);
  const scale=sqrt(Math.max(0,.272**2-along**2))/hypot(...normal);
  return wrist.map((v,i)=>v+along*axis[i]+scale*normal[i]);
}

const upper=[.068,.066,.06,.056,.054,.045,.036];
const lower=[.036,.044,.042,.035,.028,.025];
const thigh=[.082,.087,.084,.074,.061,.054,.05];
const calf=[.05,.048,.054,.055,.042,.032,.026,.024];

// Sweep a muscle profile around a bone. Projecting a fixed horizontal
// vector onto the cross-section avoids a discontinuity at vertical.
function limb(g,a,b,profile,n,light){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
  const len=hypot(x,y,z),yz=hypot(y,z);
  const ux=yz/len,uy=-x*y/(len*yz),uz=-x*z/(len*yz);
  const vy=z/yz,vz=-y/yz;
  for(let i=0;i<n;i++){
    const u=g.rand(),p=u*(profile.length-1),j=Math.floor(p);
    const r=mix(profile[j],profile[j+1],p-j),theta=2*PI*g.rand();
    const h=cos(theta)*r, w=sin(theta)*r*.93;
    g.dot(a[0]+u*x+ux*h,a[1]+u*y+uy*h+vy*w,a[2]+u*z+uz*h+vz*w,
          light*(.46+.72*Math.abs(sin(theta))));
  }
}

// Distance from shoulders, offset, depth, half-width.
const trunk=[
  [-.047,0,.052,.096],[.006,0,.11,.198],[.094,.019,.136,.197],
  [.21,.01,.118,.165],[.32,.007,.098,.133],[.43,-.01,.101,.147],
  [.515,-.02,.116,.156],[.585,-.021,.082,.139]
];

export function handstand(g,t){
  const phase=(t/3.2+.305)%1;
  // Controlled descent, short pause, faster press and a stable lockout.
  const u=Math.max(0,Math.min(1,phase<.46?phase/.46:(.86-phase)/.35));
  const depth=.5-.5*cos(PI*u);
  const x=.012+.158*depth,y=ground+.629-.311*depth;
  const lean=.018+.188*depth, c=cos(lean),s=sin(lean);
  const body=(f,h,z)=>[x+c*f-s*h,y+s*f+c*h,z];
  for(let i=0;i<2500;i++){
    const p=g.rand()*(trunk.length-1),k=p|0,a=trunk[k],b=trunk[k+1],v=p-k;
    const angle=g.rand()*2*PI, front=cos(angle),side=sin(angle);
    const f=mix(a[1],b[1],v)+front*mix(a[2],b[2],v);
    const h=mix(a[0],b[0],v);
    g.dot(x+c*f-s*h,y+s*f+c*h,side*mix(a[3],b[3],v),.37+.74*side*side);
  }

  // Neck, skull, jaw and nose. The crown barely clears the ground.
  g.tube(body(0,-.015,0),body(.027,-.119,0),.068,.06,315,.75);
  g.ball(body(.044,-.191,0),[.096,.12,.089],665,.83);
  g.ball(body(.093,-.148,0),[.065,.071,.07],206,.56);
  g.ball(body(.157,-.18,0),[.019,.022,.017],36,.97);
  for(const side of [-1,1]){
    const shoulder=body(0,0,.182*side),wrist=[0,ground+.054,.296*side];
    const joint=elbow(wrist,shoulder,side);
    g.ball(shoulder,[.071,.069,.072],260,.8);
    limb(g,shoulder,joint,upper,585,1);
    g.ball(joint,[.039,.039,.039],110,.8);
    limb(g,joint,wrist,lower,460,1.06);
    g.tube(wrist,[.011,ground+.023,wrist[2]],.026,.029,92,.78);
    g.ball([.029,ground+.02,wrist[2]],[.063,.02,.046],147,1.07);
    for(let j=-2;j<=2;j++){
      const z=wrist[2]+j*.017*side;
      g.line([.056,ground+.016,z],[.149-.012*j*j,ground+.005,z+.014*j*side],18,.91);
    }

    const hip=body(-.017,.506,.084*side),knee=body(.011,.947,.067*side);
    const ankle=body(-.019,1.384,.05*side);
    limb(g,hip,knee,thigh,885,.84);
    g.ball(knee,[.051,.051,.048],123,.68);
    limb(g,knee,ankle,calf,688,.93);
    const heel=body(-.064,1.425,.05*side),toe=body(.067,1.556,.055*side);
    g.ball(heel,[.037,.04,.036],124,.78);
    g.tube(ankle,toe,.036,.034,242,.89);
    g.tube(heel,toe,.033,.036,235,.84);
    g.ball(toe,[.032,.028,.041],104,.74);
  }

  // A fading dust plane makes the contact points legible while orbiting.
  for(let i=0;i<1120;i++){
    const z=1.32*(2*g.rand()-1), d=2*g.rand()-1;
    g.dot(.46*d,ground-.012*g.rand(),z,.52*(1-(z/1.32)**2)*(1-d*d));
  }
}
