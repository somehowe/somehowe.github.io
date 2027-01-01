const { sin, cos, sqrt, PI, hypot } = Math;
const point = (a,b,f) => a.map((x,i)=>x+(b[i]-x)*f);

// Intersect the two limb-length spheres and choose the elbow that flares
// outwards. Both hands stay on the bar through the entire curved press.
function elbow(s,h,side){
  const d=h.map((v,i)=>v-s[i]), len=hypot(...d);
  const dir=d.map(v=>v/len), bend=[.52,-.94,side*.83];
  const along=bend.reduce((v,x,i)=>v+x*dir[i],0);
  const normal=bend.map((x,i)=>x-along*dir[i]);
  const first=(len*len+.33**2-.34**2)/(2*len);
  const r=sqrt(Math.max(0,.33**2-first**2))/hypot(...normal);
  return s.map((v,i)=>v+dir[i]*first+normal[i]*r);
}

function body(g) {
  // A slightly arched torso with broad shoulders, tapered waist and hips.
  const profile=[
    [-.48,-.156,.089,.134],[-.415,-.143,.125,.206],
    [-.32,-.136,.143,.184],[-.21,-.137,.129,.161],
    [-.034,-.156,.097,.126],[.123,-.185,.104,.148],[.23,-.183,.088,.133]
  ];
  for(let j=1;j<profile.length;j++) {
    const a=profile[j-1],b=profile[j];
    for(let k=0;k<420;k++) {
      const f=g.rand(),angle=2*PI*g.rand();
      g.dot(a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f+(a[2]+(b[2]-a[2])*f)*cos(angle),
            (a[3]+(b[3]-a[3])*f)*sin(angle),.83);
    }
  }
  g.tube([-.59,-.17,0],[-.45,-.15,0],.066,.079,225,.65);
  g.ball([-.666,-.156,0],[.119,.112,.092],1060,1.14);
  g.ball([-.617,-.096,0],[.087,.048,.068],275,.86);
  g.ball([-.652,-.045,0],[.023,.027,.017],44,1);
  for(const side of [-1,1]){
    const hip=[.139,-.181,.084*side], knee=[.554,-.23,.255*side], ankle=[.512,-.665,.298*side];
    g.tube(hip,knee,.109,.064,1050,.8);
    g.ball(knee,[.064,.069,.064],230,.83);
    const calf=point(knee,ankle,.34);
    g.tube(knee,calf,.054,.069,400,.78);
    g.tube(calf,ankle,.069,.033,540,.86);
    g.ball([.585,-.709,.303*side],[.142,.049,.059],380,.96);
    g.tube(ankle,[.615,-.71,.3*side],.044,.054,120);
  }
}

function seat(g){
  for (const z of [-.15,.15]) {
    for (const y of [-.285,-.35]) g.line([-.838,y,z],[.335,y,z],210,.98);
    for (const x of [-.838,.335]) g.line([x,-.285,z],[x,-.35,z],16,.8);
  }
  for(const x of [-.704,.22]){
    g.tube([x,-.35,0],[x,-.735,0],.028,.03,360,.87);
    g.tube([x,-.743,-.245],[x,-.743,.245],.023,.023,395,.86);
  }
  for(let i=0;i<1300;i++){
    const x=2*g.rand()-1;
    g.dot(x*1.38,-.768+g.rand()*.006,(g.rand()-.5)*1.18,.25*(1-x*x));
  }
}

function bar(g,x,y,weight) {
  let remaining=(weight-45)/2, offset=.674;
  const load=[];
  for (const lb of [45,35,25,10,5,2.5,1.25]) {
    const width=.02+.032*Math.sqrt(lb/45);
    while(remaining>=lb && offset+width<1.08){
      load.push([offset+width/2,.065+.157*Math.sqrt(lb/45),width]);
      remaining-=lb;
      offset+=width+.013;
    }
  }
  g.tube([x,y,-1.09],[x,y,1.09],.014,.014,1600,1.12);
  for(const side of [-1,1]){
    g.tube([x,y,side*.645],[x,y,side*1.09],.025,.025,425,.96);
    for(const [z,r,w] of load) {
      const center=side*z;
      g.tube([x,y,center-w/2],[x,y,center+w/2],r,r,470,1.1);
      for(let i=0;i<460;i++){
        const angle=g.rand()*2*PI, rad=i<105?r:r*sqrt(g.rand());
        g.dot(x+rad*cos(angle), y+rad*sin(angle), center+side*w/2, i<105?1.2:.54);
      }
    }
  }
}
export function bench(g,t,weight=245) {
  const phase=(t/3.65+.24)%1;
  const f=phase<.48 ? 1-phase/.48 : Math.max(0,Math.min(1,(phase-.53)/.35));
  const lift=.5-.5*cos(PI*f);
  const x=-.231-.174*sin(lift*PI/2),y=.036+.453*lift;
  seat(g);
  body(g);
  for(const side of [-1,1]) {
    const shoulder=[-.39,-.15,.185*side],hand=[x,y,.365*side];
    const joint=elbow(shoulder,hand,side);
    const muscle=point(shoulder,joint,.45);
    g.ball(shoulder,[.096,.094,.088],388,.86);
    g.tube(shoulder,muscle,.078,.068,411,.92);
    g.tube(muscle,joint,.068,.041,380,.95);
    g.ball(joint,[.044,.044,.042],108);
    g.tube(joint,hand,.055,.031,790,1.01);
    g.ball(hand,[.046,.049,.04],210,1.1);
  }
  bar(g,x,y,weight);
}
