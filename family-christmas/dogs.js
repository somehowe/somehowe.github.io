import * as T from './three.module.min.js';

const {PI, sin, cos, exp, abs, pow, min, max, sqrt} = Math;
const tau = 2*PI, V=(...a)=>new T.Vector3(...a);
const clamp=x=>min(1,max(0,x));
const sq=x=>x*x;
const bump=(x,w)=>exp(-sq(x/w));
const C=h=>h?.isColor?h:new T.Color(h);
const tint=(a,b,t)=>C(a).clone().lerp(C(b),clamp(t));

// Interpolate rings of a sculpt. Each row specifies the level, two centre
// coordinates and two radii. Tangents are continuous between adjacent rings.
function section(rows,t) {
  const u=clamp(t)*(rows.length-1), i=min(rows.length-2,Math.floor(u));
  const a=rows[max(0,i-1)], b=rows[i], c=rows[i+1], d=rows[min(rows.length-1,i+2)];
  const f=u-i,f2=f*f,f3=f2*f;
  return b.map((v,k)=>v+(c[k]-v)*(3*f2-2*f3)+.5*((c[k]-a[k])*(f3-2*f2+f)+(d[k]-v)*(f3-f2)));
}

export function createDog(style) {
  const feisty=style==='sunny';
  const fur=C(feisty?0xa74624:0xfff6e1), honey=C(feisty?0x63270f:0xf4bd68);
  const wheat=C(feisty?0xdd7636:0xffe7ab), cream=C(feisty?0xf2ab62:0xfffcee);
  const ivory=C(feisty?0xffd096:0xfffef8), tawny=C(feisty?0x6d2914:0xc59c6c);
  const lip=C(0x2a1b1a), edge=C(0x1c1717), shadow=C(0x522513);
  let seed=feisty?5889:7608;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rng=()=>2*rand()-1;
  const out=new T.Group(), batches=new Map(), q=new T.Quaternion(), translation=V();
  let scale=1;
  const space=(p)=>p.multiplyScalar(scale).applyQuaternion(q).add(translation);
  const small=new T.SphereGeometry(1,12,8), smooth=new T.SphereGeometry(1,24,16);
  function batch(key) {
    if(!batches.has(key))batches.set(key,{p:[],n:[],c:[],i:[]});
    return batches.get(key);
  }
  function vertex(b,p,n,col) {
    space(p); n.applyQuaternion(q);
    b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);b.c.push(col.r,col.g,col.b);
  }
  function add(geo,c,x=0,y=0,z=0,w=1,h=1,d=1,finish='coat',rx=0,ry=0,rz=0) {
    const b=batch(finish), o=b.p.length/3, color=C(c), scale=V(w,h,d);
    const quat=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)), offset=V(x,y,z);
    const {position,normal}=geo.attributes;
    for(let j=0;j<position.count;j++)vertex(b,
      V().fromBufferAttribute(position,j).multiply(scale).applyQuaternion(quat).add(offset),
      V().fromBufferAttribute(normal,j).divide(scale).normalize().applyQuaternion(quat),color);
    for(const i of geo.index.array)b.i.push(i+o);
  }
  function oval(c,x,y,z,w,h=w,d=w,...rest) {
    add(max(w,h,d)>.075||rest[0]==='eye'||rest[0]==='tooth'?smooth:small,c,x,y,z,w,h,d,...rest);
  }
  function thread(c,r,points,finish='coat'){
    const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
    add(new T.TubeGeometry(curve,points.length*3,r,6,false),c,0,0,0,1,1,1,finish);
  }
  // The same continuous surface drives the skin, its painted markings
  // and the direction of the guard hairs. Positive angles run toward +X.
  function loft(rows,paint,options={}) {
    const {alongZ=false,edit,ring=36,steps=3,finish='coat'}=options;
    const b=batch(finish), o=b.p.length/3, count=(rows.length-1)*steps;
    function at(a,t){
      const [l,x,v,w,d]=section(rows,t), W=sin(a)*max(.0001,w),D=cos(a)*max(.0001,d);
      const p=alongZ?V(x+W,v+D,l):V(x+W,l,v+D);
      if(edit)edit(p,a,t);
      return p;
    }
    function normal(a,t) {
      const u=at(a+.004,t).sub(at(a-.004,t)),v=at(a,t+.0008).sub(at(a,t-.0008));
      return (alongZ?v.cross(u):u.cross(v)).normalize();
    }
    const color=(p,a,t)=>typeof paint==='function'?paint(p,a,t):C(paint);
    for(let j=0;j<=count;j++)for(let i=0;i<ring;i++){
      const t=j/count,a=tau*i/ring,p=at(a,t),c=color(p,a,t);
      vertex(b,p,normal(a,t),c);
      if(j===count)continue;
      const k=o+j*ring+i,l=o+j*ring+(i+1)%ring;
      if(alongZ)b.i.push(k,k+ring,l,l,k+ring,l+ring);
      else b.i.push(k,l,k+ring,l,l+ring,k+ring);
    }
    return {at,normal,color,alongZ};
  }
  // Tapered, light-catching strands with the root normal of the underlying
  // coat. Locks follow the contour, then lift away and fall under gravity.
  function comb(s,n,from,to,length,width,lift,drop,flow=()=>0,arc=PI,offset=0){
    const b=batch('coat');
    for(let j=0;j<n;j++){
      const a=offset+arc*rng(),t=from+rand()*(to-from);
      const dir=flow(a,t),l=length*(.57+.72*rand()),w=width*(.18+.82*rand()**2);
      const raised=lift*(.32+.83*rand()),sag=drop*(.5+.76*rand());
      const p=s.at(a,t),n0=s.normal(a,t),c=s.color(p,a,t).clone().multiplyScalar(.81+rand()*.38);
      const bend=rng()*.13,twist=rng()*.094,phase=rand()*tau;
      const o=b.p.length/3;
      for(let k=0;k<=4;k++){
        const f=k*.25,v=min(.99,max(.025,t-l*f)),u=a+(dir+bend)*f+twist*sin(f*6+phase)*f;
        const pt=s.at(u,v),norm=n0.clone().lerp(s.normal(u,v),.75*f).normalize();
        const across=s.at(u+.008,v).sub(pt).normalize();
        pt.addScaledVector(norm,raised*(sin(f*2.5)+.19*f)-.0007);
        pt.y=max(.006-translation.y,pt.y-sag*f*f);
        const color=c.clone().multiplyScalar(.912+.18*f);
        for(const sign of [-1,1]){
          vertex(b,pt.clone().addScaledVector(across,w*sign*(1-f*f)),
            norm.clone().addScaledVector(across,.19*sign).normalize(),color);
        }
        const id=o+2*k;
        if(k>0) {
          if(s.alongZ)b.i.push(id-2,id-1,id,id-1,id+1,id);
          else b.i.push(id-2,id,id-1,id-1,id,id+1);
        }
      }
    }
  }
  const ripple=(a,t)=>.005*(sin(23*a+sin(13*t))+.44*sin(37*a+7*t));
  function wave(p,a,t) {
    const r=ripple(a,t)*sin(PI*t);
    p.x+=sin(a)*r;p.z+=cos(a)*r;
  }

  // A seated retriever carries its weight over folded haunches. The brisket
  // leans forward above the front feet, with a long fringe down each flank.
  const size=feisty?1:.655;
  function slender(p,a,t) {
    wave(p,a,t);
    if(!feisty) {
      const k=clamp((1.27-p.y)/.58);
      p.z=p.z*(1-.187*k)-.023*k;
    }
  }
  function legFur(x) {
    return (p,a,t)=>{
      wave(p,a,t);
      if(!feisty) p.x=x+(p.x-x)*.704;
    };
  }
  const body=loft([
    [.037,0,-.425,.02,.02],[.062,0,-.409,.213*size,.24],
    [.168,0,-.381,.312*size,.336],[.367,0,-.292,.331*size,.425],
    [.569,0,-.205,.353*size,.536],[.761,0,-.114,.388*size,.532],
    [.98,0,-.045,.391*size,.463],[1.152,0,.009,.338*size,.349],
    [1.286,0,.049,.27*size,.262],[1.431,0,.093,.249*size,.251],
    [1.546,0,.139,.237*size,.221],[1.645,0,.153,.172*size,.167],
    [1.711,0,.153,.006,.006]
  ],(p,a,t)=>{
    const chest=clamp((cos(a)-.42)*1.9)*bump(p.y-.92,.48);
    const col=tint(fur,cream,chest);
    return col.multiplyScalar((.92+.086*cos(11*a+2*sin(8*t)))*(.77+.23*clamp(p.y/.54))*(1-.29*bump(p.y-1.355,.15)));
  },{edit:slender,ring:64,steps:4});
  comb(body,1200,.26,.94,.088,.013,.024,.057,(a,t)=>.34*sin(a)*sin(17*t));
  comb(body,1100,.42,.65,.063,.009,.029,.048,(a,t)=>.43*sin(a)*sin(14*t),1.45);
  comb(body,440,.77,.951,.086,.013,.043,.062,(a,t)=>.39*sin(a)*cos(15*t));

  for(const s of [-1,1]){
    const x=s*(feisty?.341:.219), base=-.04+s*(feisty?.024:-.035);
    const rear=loft([
      [.037,x,-.329,.014,.021],[.07,x,-.358,.119,.207],
      [.193,x,-.336,.164,.276],[.341,x,-.29,.165,.287],
      [.511,x*.91,-.249,.163,.244],[.628,x*.8,-.217,.106,.158],[.687,x*.62,-.192,.014,.041]
    ],(p,a)=>tint(honey,wheat,.61+.19*cos(a)).multiplyScalar(.8+.2*clamp(p.y/.5)),{edit:legFur(x)});
    comb(rear,270,.22,.9,.144,.014,.023,.068);
    const fore=s*(feisty?.207:.129), z=.268+s*(feisty?.013:-.061);
    const leg=loft([
      [.061,fore*1.06,z,.04,.046],[.135,fore*1.06,z,.097,.111],[.235,fore*1.03,z-.034,.092,.094],
      [.425,fore,z-.08,.097,.12],[.579,fore,z-.114,.11,.138],
      [.727,fore*1.04,z-.135,.139,.175],[.915,fore*1.02,.064,.161,.22],
      [1.073,fore*.88,.012,.153,.191],[1.173,fore*.72,.02,.064,.084],[1.211,fore*.6,.018,.012,.013]
    ],(p,a)=>tint(wheat,fur,clamp(p.y-.21)+.3*(1-cos(a))).multiplyScalar(.95-.13*bump(p.y-.64,.21)),{edit:legFur(fore)});
    comb(leg,230,.23,.86,.102,.006,.009,.023);
    comb(leg,170,.38,.77,.092,.012,.036,.067,()=>0,1.42,PI);
    // Four toes meet on the planted pad. The short outer digits splay.
    function paw(px,pz,k){
      const tuft=loft([
        [.003,px,pz,.089*k,.114*k],[.028,px,pz,.118*k,.145*k],[.095,px,pz-.019,.117*k,.13*k],
        [.16*k,px,pz-.042,.094*k,.089*k],[.192*k,px,pz-.062,.045*k,.043*k],[.2*k,px,pz-.064,.01,.01]
      ],(p)=>tint(fur,wheat,.55+.35*p.y),{ring:24,steps:2});
      comb(tuft,66,.46,.89,.26,.006,.005,.012);
      for(let j=0;j<4;j++){
        const u=(j-1.5)/1.5, xx=px+u*.088*k,zz=pz+(.129-.041*u*u)*k,r=(1-.13*u*u)*k;
        oval(tint(fur,wheat,.28),xx,.052*r,zz,.044*r,.052*r,.073*r,'coat',0,u*.19);
        oval(tint(wheat,cream,.27),xx,.058*r,zz-.004,.043*r,.055*r,.076*r,'coat',0,u*.19);
        oval(0x8b694c,xx+.012*u,.029*r,zz+.06*r,.009*r,.012*r,.019*r,'coat',.27,u*.14);
      }
    }
    paw(x*1.11,base,feisty?.88:.722);paw(fore*1.07,z+.066,feisty?1:.767);
  }
  if(feisty){
    // Bondi's feathered tail sweeps round one hip.
    const tail=loft([
      [-.68,.18,.263,.01,.01],[-.61,.326,.169,.105,.102],
      [-.469,.428,.123,.129,.111],[-.19,.51,.105,.116,.089],
      [.043,.557,.105,.106,.082],[.221,.536,.092,.088,.074],
      [.327,.479,.064,.057,.048],[.4,.389,.039,.011,.01]
    ],(p,a,t)=>tint(fur,cream,t*.77+.13*cos(a)),{alongZ:true,ring:28});
    comb(tail,490,.051,.92,-.111,.009,.023,.018,()=>0,1.84);
  }else{
    // Rosie's fine tail starts inside the haunch, lies low and curls up at the tip.
    const path=[
      [-.492,-.047,.422,.056],[-.612,-.101,.367,.051],[-.630,-.222,.288,.045],
      [-.545,-.336,.207,.039],[-.358,-.403,.163,.034],[-.181,-.482,.136,.030],
      [-.034,-.595,.116,.026],[.060,-.671,.086,.023],[.136,-.690,.045,.020],
      [.218,-.644,.025,.017],[.269,-.56,.023,.014],[.260,-.508,.048,.011],
      [.222,-.521,.076,.008],[.207,-.553,.068,0]
    ].map(([z,x,y,r])=>[z,x,y,r,r]);
    // Keep each ring perpendicular to the spine, even where it doubles back.
    const center=t=>{const [z,x,y]=section(path,t);return V(x,y,z)};
    const steps=5,firstRing=1/((path.length-1)*steps);
    const tail=loft(path,(p,a,t)=>tint(wheat,0xe4a78a,.18+.58*t+.07*cos(a)),{
      alongZ:true,ring:20,steps,edit:(p,a,t)=>{
        // Match the first two rings inside the rump to avoid pinching the root.
        const u=max(firstRing,t);
        const tangent=center(u+.001).sub(center(u-.001)).normalize();
        const across=V(0,1,0).cross(tangent).normalize(),up=tangent.cross(across);
        const origin=center(t),x=p.x-origin.x,y=p.y-origin.y;
        p.copy(origin).addScaledVector(across,x).addScaledVector(up,y);
      }
    });
    comb(tail,490,.081,.94,.03,.002,.0017,.001);
  }

  // A leather collar with binding, brass loops and an engraved paw charm.
  const collar=feisty?0x153e79:0xec4c86, trim=feisty?0x457ebb:0xffaabd;
  const band=(y,d)=>[y,0,.054,.286*size+d,.291+d];
  loft([band(1.231,-.012),band(1.238,.008),band(1.247,.012),band(1.263,.013),
    band(1.303,.013),band(1.32,.012),band(1.328,.008),band(1.334,-.013)],
    (p,a,t)=>tint(collar,trim,.56*(bump(t-.268,.052)+bump(t-.705,.052))),
    {edit:(p,a)=>{p.y-=.044*cos(a)},steps:3,ring:54,finish:'hide'});
  const brass=0xe7a341;
  thread(brass,.008,[[0,1.228,.356],[0,1.205,.386],[0,1.17,.406],[0,1.151,.419]],'metal');
  add(new T.TorusGeometry(.026,.006,6,18),brass,0,1.161,.417,1,1,1,'metal',.34);
  oval(0xf4b747,0,1.088,.452,.069,.069,.013,'metal',.34);
  add(new T.TorusGeometry(.063,.005,6,28),0xffdd85,0,1.088,.452,1,1,1,'metal',.34);
  oval(0x945217,0,1.072,.472,.023,.016,.003,'hide',.34);
  for(const u of [-1.5,-.5,.5,1.5])oval(0x945217,u*.021,1.107-.008*u*u,.464+.003*u*u,.008,.011,.003,'hide',.34,0,-u*.23);

  // The skull, stop and brows are a continuous surface. Sculpt the orbits
  // back into the head so the lids can wrap around the eye.
  q.setFromEuler(new T.Euler(feisty?-.15:-.113,feisty?-.065:.149,feisty?-.105:.185));
  translation.set(0,feisty?1.715:1.743,.17);
  scale=1.11;
  const hw=feisty?1:.792;
  const skull=loft([
    [-.277,0,-.003,.015,.02],[-.239,0,.018,.132,.169],[-.185,0,.017,.212,.213],
    [-.114,0,.006,.267,.252],[-.04,0,-.009,.278,.264],[.034,0,-.014,.271,.273],
    [.089,0,-.016,.273,.277],[.16,0,-.026,.266,.251],[.218,0,-.029,.229,.205],
    [.265,0,-.038,.158,.15],[.283,0,-.032,.095,.102],[.29,0,-.027,.042,.05],[.292,0,-.021,.003,.003]
  ],(p,a,t)=>{
    const x=abs(p.x)/hw,y=p.y,front=clamp(cos(a)*1.8);
    let c=tint(fur,wheat,.95*bump(x-.126,.073)*bump(y-.114,.054)*front);
    c=tint(c,cream,front*.81*bump(y+.177,.098));
    c=tint(c,tawny,front*.93*bump(x-.139,.084)*bump(y-.045,.057));
    c=tint(c,shadow,front*.8*bump(x-.132,.06)*bump(y-.041,.029));
    return c.multiplyScalar(.98-.18*bump(t-.2,.17)-.19*bump(cos(a),.5));
  },{ring:86,steps:5,edit:(p,a,t)=>{
    const x=abs(p.x),y=p.y,front=clamp(cos(a)*1.8);
    p.z+=front*(.014*bump(x-.124,.098)*bump(y-.103,.043)
      -.025*bump(x-.135,.08)*bump(y-.044,.043)
      -.006*bump(x,.024)*bump(y-.172,.115)+.012*bump(x-.17,.084)*bump(y+.032,.05));
    p.x*=hw;
  }});
  comb(skull,780,.12,.87,.059,.005,.005,.009,a=>.14*sin(a));
  comb(skull,470,.15,.59,.091,.008,.017,.043,a=>.24*sin(a),1.7,PI);
  for(const s of [-1,1]){
    // Each ear hangs forward from the temple, with a rolled edge, a deep
    // running fold, and longer coppery waves along the tapering tip.
    const e=s*hw;
    const ear=loft([
      [-.243,e*.293,.098,.006,.009],[-.224,e*.31,.102,.038,.063],
      [-.178,e*.326,.098,.061,.109],[-.104,e*.336,.078,.074,.149],
      [-.021,e*.326,.045,.071,.161],[.064,e*.305,.008,.063,.154],
      [.133,e*.273,-.02,.066,.128],[.179,e*.243,-.029,.059,.089],
      [.19,e*.214,-.048,.01,.014]
    ],(p,a,t)=>{
      const ridges=sin(7*a+2.5*sin(t*4));
      return tint(honey,feisty?fur:wheat,.23+.48*t+.12*ridges)
        .multiplyScalar((feisty?.78:.94)+.17*t+.09*ridges-.18*max(0,-s*sin(a)));
    },{ring:46,steps:4,edit:(p,a,t)=>{
      p.y+=s*.016*t-.043*(1-t);
      p.x+=s*(.014*sin(5*a+2.4*sin(t*5))+.005*sin(12*a-4*t))*sin(t*PI);
      p.z+=.01*sin(9*a+4*t)*sin(t*PI);
      if(!feisty) {
        p.y+=.043*t+.024;
        p.z=.065+(p.z-.065)*.847;
        p.x+=s*.036*(1-t);
      }
    }});
    comb(ear,610,.085,.96,.127,.006,.009,.034,(a,t)=>.25*s*sin(10*t));
    comb(ear,180,.122,.56,.211,.007,.016,.061,(a,t)=>.34*s*cos(8*t));

    // Almond-shaped domes. Place amber pigment around a deep black pupil,
    // then a pair of small reflected highlights under the upper eyelid.
    if(!feisty) {
      // Open, glossy and round, with a warm edge below the pupil.
      const x=s*.115;
      oval(edge,x,.059,.215,.065,.069,.049,'eye',0,s*.47,.032*s);
      oval(0x754426,x+.007*s,.058,.232,.056,.061,.044,'eye',0,s*.47);
      oval(0x120f14,x+.011*s,.064,.244,.051,.052,.041,'eye',0,s*.47);
      oval(0xfffef9,x-.011+.012*s,.084,.281,.014,.015,.009,'glint');
      oval(0xffebcf,x+.023,.049,.275,.006,.007,.006,'glint');
      thread(0xc79655,.008,[[s*.064,.139,.238],[s*.103,.162,.199],[s*.141,.161,.163],[s*.157,.148,.142]]);
      continue;
    }
    // A taut brow and a curled bridge accentuate Bondi’s scrunch.
    const rise=s>0?.02:0;
    thread(0x632410,.014,[[s*.064,.096,.256],[s*.104,.113+rise,.243],
      [s*.152,.131+rise,.214],[s*.191,.118+rise,.17]]);
    thread(0xdc813f,.009,[[s*.075,.106,.254],[s*.117,.129+rise,.244],
      [s*.159,.142+rise,.214],[s*.188,.132+rise,.164]]);
    const eye=(x,y,z)=>V(s*(.133*hw+x),.053+y+.137*x,.226+z-.59*x);
    const radius=.058*hw;
    const crown=(x,y)=>.025-.017*sq(x/radius)-.008*sq(y/.031);
    const b=batch('eye'),o=b.p.length/3;
    for(let j=0;j<=16;j++)for(let i=0;i<=28;i++){
      const u=i/14-1,v=j/8-1,x=radius*u, h=pow(max(.0006,1-u*u),.697), y=(v>0?.04:.034)*v*h;
      const z=crown(x,y),r=sqrt(sq(x+.005)+sq(y-.002));
      const iris=tint(0x392318,0x9c5525,clamp(-y/.022)*.76);
      const pigment=tint(0x0c0b0d,iris,(r-.017)/.005);
      const c=tint(pigment,0x151112,max((r-.031)/.006,(abs(v)-.715)/.116));
      const normal=V(s*(.59+.66*u),.49*v*h,1).normalize();
      vertex(b,eye(x,y,z),normal,c);
      const k=o+j*29+i;
      if(i<28&&j<16){
        if(s>0)b.i.push(k,k+1,k+29,k+1,k+30,k+29);
        else b.i.push(k,k+29,k+1,k+1,k+29,k+30);
      }
    }
    for(const j of [1,-1]){
      const path=[];
      for(let i=-6;i<=6;i++){
        const x=radius*i/6,y=(j>0?.04:-.034)*pow(1-sq(i/6),.697);
        path.push(eye(x,y,crown(x,y)).toArray());
      }
      thread(j>0?edge:lip,j>0?.005:.0036,path,'hide');
    }
    for(const [x,y,r] of [[-.005-.011*s,.01,.008],[.01*s,-.008,.0035]]){
      const p=eye(x,y,crown(x,y)+.001);
      oval(0xfff9ed,p.x,p.y,p.z,r,r*.94,r*.77,'glint');
    }
  }
  const gap=feisty?.091:.099;
  const snout=(p,a,t)=>{
    if(!feisty) {
      p.x*=.85-.26*clamp((p.z-.18)/.24);
      p.z+=.077*clamp((p.z-.214)/.252);
    }
  };
  // The mandible slopes gently up at the corner of the mouth.
  loft([
    [.089,0,-.146,.116,.029],[.2,0,-.151,.181,.053],
    [.291,0,-.177-gap*.45,.152,.041],[.377,0,-.188-gap*.81,.127,.042],
    [.424,0,-.189-gap,.104,.036],[.455,0,-.185-gap,.062,.024],[.464,0,-.185-gap,.001,.001]
  ],(p,a)=>tint(ivory,lip,clamp(2*(cos(a)+.05))).multiplyScalar(.84),{alongZ:true,edit:snout});
  loft([
    [.156,0,-.11,.12,.03],[.226,0,-.116,.165,.025],
    [.31,0,-.139-gap*.25,.133,.021+gap*.28],[.381,0,-.158-gap*.41,.122,.021+gap*.46],
    [.436,0,-.167-gap*.46,.107,.014+gap*.5],[.459,0,-.166-gap*.46,.074,.012+gap*.35],[.464,0,-.164-gap*.42,.01,.004]
  ],0x291619,{alongZ:true,edit:snout,finish:'hide'});
  if(!feisty){
    loft([
      [-.343,0,.488,.003,.004],[-.337,0,.493,.038,.01],[-.32,0,.495,.064,.015],
      [-.293,0,.49,.074,.018],[-.256,0,.472,.075,.033],[-.218,0,.448,.079,.052],
      [-.196,0,.427,.072,.052],[-.185,0,.402,.059,.024],[-.181,0,.391,.004,.004]
    ],(p,a,t)=>tint(0xff8a98,0xc23351,t*.93+.23*bump(p.x,.006)),{
      finish:'hide',edit:(p,a,t)=>{p.z-=.006*bump(p.x,.01)*sin(t*PI)*cos(a);p.z+=.082;p.x=p.x*.774+.047*(1-t);p.y-=.044*(1-t)}});
  }
  const muzzle=loft([
    [.084,0,-.032,.15,.108],[.162,0,-.023,.192,.123],
    [.217,0,-.047,.163,.113],[.26,0,-.062,.139,.103],
    [.327,0,-.069,.143,.1],[.394,0,-.073,.15,.099],
    [.433,0,-.08,.142,.094],[.468,0,-.094,.117,.077],
    [.482,0,-.117,.078,.046],[.488,0,-.119,.004,.002]
  ],(p,a,t)=>{
    const top=clamp(2*(cos(a)-.38));
    let color=tint(fur,cream,.36+.61*clamp(t*1.6)-top*(feisty?.36:.65));
    color=tint(color,ivory,.54*bump(p.y+.094,.06)*t);
    return tint(color,lip,clamp((-cos(a)-.39)*3.7)*clamp((t-.25)*5));
  },{alongZ:true,ring:58,steps:4,edit:(p,a,t)=>{
    p.x*=(1-.21*clamp(cos(a))*bump(t-.38,.25));
    snout(p,a,t);
    if(feisty)p.y+=.034*clamp(-cos(a))*clamp((t-.29)/.38);
    else p.y+=.025*clamp(-cos(a))*t;
    p.y+=.011*bump(p.x,.034)*max(0,-cos(a))*t;
    p.z-=.014*bump(p.x,.024)*t;
    p.y+=.022*max(0,-cos(a))*bump(t-.3,.16);
  }});
  comb(muzzle,360,.41,.94,.064,.003,.003,.003,a=>.09*sin(a));
  if(feisty){
    // Scalloped gums follow the turn of the muzzle. Each tooth grows from its
    // own socket, with longer curved canines framing the smaller incisors.
    const enamel=0xfffdf4;
    const canine=(x,y,z,s,length,dir)=>{
      const rows=[[0,.017],[.18,.019],[.41,.017],[.72,.01],[.94,.005],[1,0]].map(([u,r])=>
        [y+dir*length*u,x+s*.006*u,z-.014*u*u,r,r*.93]);
      loft(dir<0?rows.reverse():rows,enamel,{ring:16,steps:2,finish:'tooth'});
    };
    for(const s of [-1,1]){
      thread(0xd35761,.018,[[0,-.139,.466],[s*.059,-.142,.458],[s*.105,-.13,.425],
        [s*.121,-.127,.391],[s*.131,-.124,.351],[s*.143,-.114,.313]],'hide');
      thread(0xac3d50,.013,[[0,-.241,.457],[s*.059,-.24,.448],[s*.102,-.218,.413],
        [s*.118,-.203,.371],[s*.134,-.185,.313]],'hide');
      for(let i=0;i<3;i++){
        const dx=.014+i*.027;
        oval(enamel,s*dx,-.162+.003*i,.474-.007*i,.0147,.026,.012,'tooth',-.13,s*.15*i);
        oval(enamel,s*(dx-.002),-.226+.001*i,.46-.005*i,.013,.019,.012,'tooth',.051,s*.15*i);
      }
      canine(.098*s,-.138,.441,s,.074,-1);
      canine(.084*s,-.228,.438,s,.045,1);
      for(let i=0;i<4;i++){
        const z=.397-.028*i;
        oval(enamel,s*(.123+.006*i),-.145+.005*i,z,.014,.024,.013,'tooth');
        oval(enamel,s*(.112+.008*i),-.207+.011*i,z,.013,.02,.012,'tooth');
      }
    }
  }
  for(const s of [-1,1]){
    const smile=feisty?[[s*.004,-.125,.477],[s*.055,-.133,.467],[s*.113,-.117,.421],
      [s*.141,-.103,.356],[s*.162,-.108,.288],[s*.184,-.089,.216]]:
      [[s*.004,-.134,.544],[s*.048,-.149,.522],[s*.08,-.137,.469],
      [s*.091,-.119,.369],[s*.13,-.109,.272],[s*.159,-.079,.196]];
    thread(lip,.007,smile,'hide');
    for(let i=0;i<14;i++){
      const a=s*(1.55+.18*(i%3)+.075*rng()),t=.58+.061*(i%5)+.02*rng();
      const p=muzzle.at(a,t).addScaledVector(muzzle.normal(a,t),.001);
      oval(tint(cream,tawny,.78),p.x,p.y,p.z,.002+rand()*.0022);
      if(feisty&&i<5)thread(0xfbe4bc,.00074,[p.toArray(),[p.x+s*.058,p.y+.002,p.z-.014],
        [p.x+s*(.085+rand()*.065),p.y-.011-.031*rand(),p.z-.031-.036*rand()]]);
    }
  }
  if(!feisty){
    for(const s of [-1,1])for(let k=-1;k<=1;k++){
      const p=muzzle.at(s*(1.36+k*.28),.724);
      thread(0x937452,.00161,[p.toArray(),
        [p.x+s*.065,p.y+.022,p.z+.007],[p.x+s*.15,p.y+.031-k*.024,p.z-.01],
        [p.x+s*(.218-.044*abs(k)),p.y+.005-k*.043,p.z-.038]]);
    }
  }
  // A tapered nose leather with small specular highlights.
  const leather=feisty?0x2d2726:0x694338, rim=feisty?0x161617:0x392529;
  loft([
    [-.121,0,.468,.006,.008],[-.109,0,.471,.036,.036],
    [-.083,0,.476,.074,.05],[-.059,0,.478,.092,.055],
    [-.033,0,.471,.094,.055],[-.014,0,.456,.078,.049],
    [-.009,0,.452,.047,.03],[-.007,0,.449,.005,.004]
  ],(p,a,t)=>tint(rim,leather,bump(t-.48,.34)*bump(p.x,.076)*(.78+.16*rand())),
    {finish:'hide',ring:48,steps:4,edit:(p,a,t)=>{
      p.z-=.006*bump(p.x,.006)*clamp(cos(a));
      if(!feisty){p.z+=.077;p.x*=.749;p.y+=.008;}
      p.y+=.006*sq(sin(a))*sin(t*PI);
    }});
  if(feisty)for(const s of [-1,1]){
    oval(0x100d0e,s*.05,-.059,.521,.023,.013,.006,'hide',-.16,s*.43,s*.26);
    thread(rim,.004,[[s*.03,-.067,.526],[s*.051,-.074,.52],[s*.068,-.072,.506],[s*.083,-.068,.495]],'hide');
  }
  else {
    for(const s of [-1,1])oval(0x17141c,s*.036,-.051,.599,.017,.011,.007,'hide',-.16,s*.43,s*.26);
    oval(0xf0c8b7,-.018,-.027,.601,.012,.005,.003,'hide');
  }
  if(feisty)thread(rim,.003,[[0,-.085,.522],[0,-.109,.507],[0,-.127,.474],[0,-.151,.465]],'hide');
  for(const [kind,b] of batches){
    const geo=new T.BufferGeometry();
    for(const [name,values] of [['position',b.p],['normal',b.n],['color',b.c]])
      geo.setAttribute(name,new T.Float32BufferAttribute(values,3));
    geo.setIndex(b.i);
    const [specular,shininess]=({coat:[0x0d0906,8],hide:[0x2e2522,21],metal:[0x9d8261,52],eye:[0x78716b,74],tooth:[0xbbad91,42]})[kind]||[];
    const material=kind==='glint'?new T.MeshBasicMaterial({vertexColors:true}):
      new T.MeshPhongMaterial({vertexColors:true,specular,shininess,side:kind==='coat'?T.DoubleSide:T.FrontSide});
    out.add(new T.Mesh(geo,material));
  }
  return out;
}
