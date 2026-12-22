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
  const fur=C(feisty?0x6e321d:0xfff6e1), honey=C(feisty?0x401e19:0xf4bd68);
  const wheat=C(feisty?0x9b5131:0xffe7ab), cream=C(feisty?0xc68d64:0xfffcee);
  const ivory=C(feisty?0xe1bf9b:0xfffef8), tawny=C(feisty?0x462519:0xc59c6c);
  const silver=0xc4bdb4;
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
      const raised=lift*(.22+.67*rand()),sag=drop*(.54+.57*rand());
      const p=s.at(a,t),n0=s.normal(a,t),c=s.color(p,a,t).clone().multiplyScalar(.866+rand()*.29);
      const bend=rng()*.062,twist=rng()*.047,phase=rand()*tau;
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
          if(s.alongZ===(length>0))b.i.push(id-2,id-1,id,id-1,id+1,id);
          else b.i.push(id-2,id,id-1,id-1,id,id+1);
        }
      }
    }
  }
  const ripple=(a,t)=>.005*(sin(23*a+sin(13*t))+.44*sin(37*a+7*t));
  // Short, fine guard hairs lie over the longer feathering. Each one shares
  // the existing coat draw call and needs only a single tapered triangle.
  function guard(surface,count,base,span,low,high,length,drift){
    const b=batch('coat'),fleck=feisty?C(silver):ivory;
    for(let i=0;i<count;i++){
      const a=base+span*rng(),t=low+(high-low)*rand(),p=surface.at(a,t);
      const across=surface.at(a+.003,t).sub(p).normalize();
      const down=surface.at(a,t-.009).sub(p).normalize();
      const n=down.clone().cross(across).normalize();
      const tip=p.clone().addScaledVector(down,length*(.48+.75*rand()))
        .addScaledVector(across,length*(drift+.107*rng()))
        .addScaledVector(n,length*(.124+.323*rand()));
      const c=surface.color(p,a,t).clone();
      const highlight=rand();
      tip.y=max(.007-translation.y,tip.y);
      c.lerp(fleck,(feisty?.135:.49)*highlight**4).multiplyScalar(.69+.49*highlight);
      const w=.00065+rand()*.00166,k=b.p.length/3;
      p.addScaledVector(n,.00032);
      vertex(b,p.clone().addScaledVector(across,-w),n.clone(),c);
      vertex(b,tip,n.clone().addScaledVector(across,.186).normalize(),c.clone().multiplyScalar(1.14));
      vertex(b,p.clone().addScaledVector(across,w),n,c);
      b.i.push(k,k+1,k+2);
    }
  }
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
    let col=tint(fur,cream,chest);
    if(feisty)col=tint(col,silver,.39*chest*bump(p.y-1.04,.193)*(.79+.21*sin(31*a+t*5)));
    return col.multiplyScalar((.92+.086*cos(11*a+2*sin(8*t)))*(.77+.23*clamp(p.y/.54))*(1-.29*bump(p.y-1.355,.15)));
  },{edit:slender,ring:64,steps:4});
  comb(body,1400,.26,.94,.088,.009,.018,.057,(a,t)=>.16*sin(a)*sin(14*t));
  comb(body,1260,.42,.67,.073,.006,.023,.043,(a,t)=>.23*sin(a)*sin(11*t),1.45);
  comb(body,440,.77,.951,.086,.011,.036,.062,(a,t)=>.23*sin(a)*cos(15*t));

  const haunches=[];
  for(const s of [-1,1]){
    const x=s*(feisty?.341:.219), base=-.04+s*(feisty?.024:-.035);
    const rear=loft([
      [.037,x,-.329,.014,.021],[.07,x,-.358,.119,.207],
      [.193,x,-.336,.164,.276],[.341,x,-.29,.165,.287],
      [.511,x*.91,-.249,.163,.244],[.628,x*.8,-.217,.106,.158],[.687,x*.62,-.192,.014,.041]
    ],(p,a)=>tint(honey,wheat,.61+.19*cos(a)).multiplyScalar(.8+.2*clamp(p.y/.5)),{edit:legFur(x)});
    haunches.push(rear);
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
  for(const s of [-1,1]){
    guard(body,1260,s*1.59,1.071,.203,.735,.073,s*.134);
    guard(haunches[s>0?1:0],690,s*1.51,1.4,.236,.939,.053,s*.077);
  }
  // The first part of either tail sits deep inside the croup. Transport an
  // orthonormal frame along the spine to keep cross sections round in bends.
  function tailSweep(points, radial, paint, steps, ring) {
    const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    path.arcLengthDivisions=480;
    const {normals,binormals}=path.computeFrenetFrames(steps,false);
    const at=(a,t)=>{
      const f=clamp(t)*steps, j=min(steps-1,Math.floor(f));
      const axis=normals[j].clone().lerp(normals[j+1],f-j);
      const cross=binormals[j].clone().lerp(binormals[j+1],f-j);
      const r=radial(clamp(t));
      return path.getPointAt(clamp(t)).addScaledVector(axis,r*cos(a)).addScaledVector(cross,r*sin(a));
    };
    const normal=(a,t)=>{
      const around=at(a+.005,t).sub(at(a-.005,t));
      const along=at(a,t+.0007).sub(at(a,t-.0007));
      return around.cross(along).normalize();
    };
    const b=batch('coat'), start=b.p.length/3;
    for(let i=0;i<=steps;i++)for(let j=0;j<ring;j++){
      const t=i/steps,a=j*tau/ring,p=at(a,t);
      vertex(b,p,normal(a,t),paint(p,a,t));
      if(i<steps){
        const l=start+i*ring+j,r=start+i*ring+(j+1)%ring;
        b.i.push(l,r,l+ring,r,r+ring,l+ring);
      }
    }
    // Close the buried end with the adjoining body vertex. The root and the
    // torso also belong to one connected component of the indexed mesh.
    const anchor=12*64+33,tip=start+ring*steps;
    for(let j=0;j<ring;j++){
      const k=(j+1)%ring;
      b.i.push(anchor,start+k,start+j);
      if(j&&j+1<ring)b.i.push(tip,tip+j,tip+j+1);
    }
    return {at,normal,color:paint,alongZ:false};
  }
  if(feisty){
    const tail=tailSweep([
      [.041,.387,-.429],[.085,.321,-.659],[.214,.22,-.741],[.397,.156,-.602],
      [.513,.123,-.34],[.545,.112,-.058],[.56,.099,.127],[.504,.083,.297],
      [.348,.051,.424],[.223,.029,.487]
    ],t=>.011+.071*(1-t)+.052*bump(t-.49,.263),
    (p,a,t)=>tint(fur,cream,.16+.44*t+.103*cos(a)),78,28);
    comb(tail,650,.083,.937,-.111,.009,.019,.013,()=>0);
  }else{
    // Rosie's pale fringe blends into a bare, subtly ringed, pink-taupe tail.
    const ringlet=t=>.5+.5*cos(tau*(39*t+7*t*t));
    const tail=tailSweep([
      [.01,.386,-.363],[.028,.363,-.514],[.078,.295,-.644],
      [.226,.198,-.659],[.339,.145,-.512],[.348,.105,-.305],
      [.385,.064,-.109],[.489,.046,.018],[.698,.043,.09],
      [.828,.102,.048],[.836,.229,-.012],[.754,.298,-.035],
      [.661,.276,-.018],[.632,.219,.009]
    ],t=>(.008+.044*(1-t)+.036*bump(t,.153))*
      (1-.034*ringlet(t))*(.071+.929*clamp((1-t)*82)),
    (p,a,t)=>{
      const pink=tint(0xb57866,0xf7b8aa,.29+.52*t+.096*cos(a));
      return tint(cream,pink,clamp((t-.133)*8)).multiplyScalar(.985-.162*ringlet(t)**3);
    },288,18);
    comb(tail,118,.116,.196,-.054,.004,.006,.004);
    // Sparse individual blond hairs along the ridges. Leave the pink skin
    // visible all the way along the curl.
    const fuzz={...tail,color:(p,a,t)=>tint(tail.color(p,a,t),wheat,.55+.18*cos(13*a+32*t))};
    comb(fuzz,710,.169,.954,-.017,.00145,.0067,.0015,a=>.166*sin(5*a));
    comb(fuzz,220,.163,.46,-.022,.00163,.009,.0023);
  }

  // A leather collar with binding, brass loops and an engraved paw charm.
  const collar=feisty?0x153e79:0xec4c86, trim=feisty?0x457ebb:0xffaabd;
  const band=(y,d)=>[y,0,.054,.286*size+d,.291+d];
  loft([band(1.231,-.012),band(1.238,.008),band(1.247,.012),band(1.263,.013),
    band(1.303,.013),band(1.32,.012),band(1.328,.008),band(1.334,-.013)],
    (p,a,t)=>tint(collar,trim,.56*(bump(t-.268,.052)+bump(t-.705,.052))),
    {edit:(p,a)=>{p.y-=.044*cos(a)},steps:3,ring:54,finish:'hide'});
  const brass=0xe7a341;
  thread(brass,.008,[[0,1.228,.347],[0,1.205,.379],[0,1.17,.406],[0,1.151,.419]],'metal');
  add(new T.TorusGeometry(.026,.006,6,18),brass,0,1.161,.417,1,1,1,'metal',-.34);
  oval(0xf4b747,0,1.088,.452,.069,.069,.013,'metal',-.34);
  add(new T.TorusGeometry(.063,.005,6,28),0xffdd85,0,1.088,.452,1,1,1,'metal',-.34);
  oval(0x945217,0,1.072,.472,.023,.016,.003,'hide',-.34);
  for(const u of [-1.5,-.5,.5,1.5])oval(0x945217,u*.021,1.107-.008*u*u,.461+.003*u*u,.008,.011,.003,'hide',-.34,0,-u*.23);

  // The skull, stop and brows are a continuous surface. Sculpt the orbits
  // back into the head so the lids can wrap around the eye.
  q.setFromEuler(new T.Euler(feisty?-.15:-.113,feisty?-.065:.149,feisty?-.105:.185));
  translation.set(0,feisty?1.866:1.789,feisty?.206:.179);
  scale=feisty?1.724:1.332;
  const hw=feisty?1:.792;
  const arch=(x,s)=>feisty?.116+.24*(x-.12)+.012*s-.91*sq(x-.14):
    .128+.012*s-2.77*sq(x-.129);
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
    const brow=arch(x,Math.sign(p.x));
    const muscle=bump(x-.137,.066)*front;
    c=tint(c,honey,muscle*.61*bump(y-brow+.011,.014));
    c=tint(c,wheat,muscle*.93*bump(y-brow-.009,.025));
    c=tint(c,cream,.42*front*bump(x,.047)*bump(y-.103,.121));
    if(feisty){
      c=tint(c,silver,.69*muscle*bump(y-brow-.018,.024));
      c=tint(c,silver,.43*front*bump(x-.19,.088)*bump(y+.089,.077));
    }
    return c.multiplyScalar(.98-.18*bump(t-.2,.17)-.19*bump(cos(a),.5));
  },{ring:86,steps:5,edit:(p,a,t)=>{
    const x=abs(p.x),y=p.y,front=clamp(cos(a)*1.8);
    p.z+=front*((feisty?.029:.015)*bump(x-.124,.09)*bump(y-arch(x,Math.sign(p.x)),.033)
      -.014*bump(x-.135,.08)*bump(y-.044,.043)
      -.006*bump(x,.024)*bump(y-.172,.115)+.012*bump(x-.17,.084)*bump(y+.032,.05));
    p.x*=hw;
  }});
  comb(skull,feisty?1700:1180,.12,.87,.037,.003,.003,.006,a=>.105*sin(a));
  if(feisty){
    const frosted={...skull,color:(p,a,t)=>tint(skull.color(p,a,t),silver,.08+.44*bump(p.y+.084,.117))};
    comb(frosted,570,.21,.774,.051,.0018,.004,.005,a=>.119*sin(a),1.72);
  }
  comb(skull,470,.15,.59,.091,.008,.017,.043,a=>.24*sin(a),1.7,PI);
  // Fit the lid boundary to the skull instead of floating a sphere over it.
  function faceZ(x,y) {
    let lo=0,hi=1;
    for(let k=0;k<14;k++) {
      const t=(lo+hi)*.5;
      if(skull.at(0,t).y<y)lo=t;else hi=t;
    }
    const t=(lo+hi)*.5;
    return skull.at(Math.asin(x/skull.at(PI/2,t).x),t).z;
  }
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
      const ridges=sin(9*a+1.47*sin(t*5));
      return tint(honey,feisty?fur:wheat,.21+.51*t+.14*ridges)
        .multiplyScalar((feisty?.78:.94)+.17*t+.09*ridges-.18*max(0,-s*sin(a)));
    },{ring:46,steps:4,edit:(p,a,t)=>{
      p.y+=s*.016*t-.043*(1-t);
      p.x+=s*(.014*sin(5*a+2.4*sin(t*5))+.005*sin(12*a-4*t))*sin(t*PI);
      p.z+=(.012*sin(9*a+4*t)+.021*cos(2*a+5*t))*sin(t*PI);
      p.x+=s*(.024*bump(t-.6,.22)-.029*bump(t-.11,.17)-.031*bump(t-.97,.119));
      if(!feisty) {
        p.y+=.043*t+.024;
        p.z=.065+(p.z-.065)*.847;
        p.x+=s*.036*(1-t);
      }
    }});
    comb(ear,850,.085,.96,.152,.005,.015,.031,(a,t)=>.234*s*sin(10*t));
    comb(ear,260,.122,.56,.211,.005,.019,.036,(a,t)=>.34*s*cos(8*t));
    if(feisty)comb({...ear,color:(p,a,t)=>tint(ear.color(p,a,t),silver,.19)},115,.176,.926,.192,.00194,.013,.021);
    guard(ear,1070,s*.89,1.63,.158,.927,.045,s*.092);
    guard(skull,810,s*.988,.521,.201,.337,.018,s*.832);
    guard(skull,370,s*.88,.807,.572,.886,.015,s*.611);

    const ex=.134*hw, ey=feisty?.049:.056;
    const width=feisty?.057:.053, upper=feisty?.034:.044, lower=feisty?.032:.042;
    const curve=feisty?.183:.025, size=feisty?.032:.042;
    const edgeHeight=u=>pow(max(.000001,1-u*u),feisty?.676:.543);
    const dome=(u,v)=>{
      const x=s*(ex+u*width),y=ey+u*width*curve+(v>0?upper:lower)*v*edgeHeight(u);
      return V(x,y,faceZ(x,y)+.0036+(feisty?.022:.029)*max(0,1-u*u)*(1-v*v));
    };
    const cols=38,rows=24,stride=cols+1,grid=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)grid.push(dome(i*2/cols-1,j*2/rows-1));
    const b=batch('eye'),o=b.p.length/3;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const k=j*stride+i,p=grid[k], u=i*2/cols-1,v=j*2/rows-1;
      const x=p.x*s-ex+.004, y=p.y-ey-.001;
      const r=Math.hypot(x,y)/size;
      const pigment=.64+.19*sin(31*Math.atan2(y,x)+r*3)+.13*cos(14*r);
      const iris=tint(0x3c2116,feisty?0xb76826:0x975531,pigment*clamp(.32-y/size));
      const c=tint(tint(0x0d0b0d,iris,(r-.624)/.088),0x1b1314,max((r-.888)/.112,(abs(v)-.786)/.171));
      const right=grid[i===cols?k:k+1].clone().sub(grid[i?k-1:k]);
      const up=grid[j===rows?k:k+stride].clone().sub(grid[j?k-stride:k]);
      const n=right.cross(up).multiplyScalar(s).normalize();
      vertex(b,p,n,c.multiplyScalar(.94-.25*max(v,0)));
      const l=o+k;
      if(i<cols&&j<rows) {
        if(s>0)b.i.push(l,l+1,l+stride,l+1,l+1+stride,l+stride);
        else b.i.push(l,l+stride,l+1,l+1,l+stride,l+1+stride);
      }
    }
    for(const dir of [1,-1]){
      const line=[],fold=[];
      for(let i=-10;i<=10;i++){
        const u=i/10,p=dome(u,dir);
        line.push(p.toArray());
        const y=p.y+dir*.008*edgeHeight(u);
        fold.push([p.x,y,faceZ(p.x,y)+.002]);
      }
      thread(dir>0?edge:lip,dir>0?.0056:.0039,line,'hide');
      thread(dir>0?tawny:honey,.0037,fold);
    }
    for(const [u,v,r] of [[-.09-.21*s,.334,feisty?.0071:.009],[.193*s,-.237,.0031]]) {
      const p=dome(u,v);
      oval(0xfff9ed,p.x,p.y,p.z+.0009,r,r*.912,r*.708,'glint');
    }
  }
  const gap=feisty?.089:.095;
  const snout=(p,a,t)=>{
    if(!feisty) {
      p.x*=.85-.26*clamp((p.z-.18)/.24);
      p.z+=.077*clamp((p.z-.214)/.252);
    }
  };
  // The mandible slopes gently up at the corner of the mouth.
  const jaw=loft([
    [.089,0,-.146,.116,.029],[.2,0,-.151,.181,.053],
    [.291,0,-.177-gap*.45,.152,.041],[.377,0,-.188-gap*.81,.127,.042],
    [.424,0,-.189-gap,.104,.036],[.455,0,-.185-gap,.062,.024],[.464,0,-.185-gap,.001,.001]
  ],(p,a,t)=>tint(tint(fur,ivory,.54+.36*t),lip,clamp(3.75*(cos(a)+.024)))
    .multiplyScalar(.89),{alongZ:true,edit:(p,a,t)=>{
      snout(p,a,t);
      p.y+=.006*cos(a)*bump(t-.615,.194);
      p.x*=1-.059*bump(t-.5,.21);
    }});
  comb(jaw,132,.299,.897,.077,.003,.003,.004,()=>0,1.51,PI);
  loft([
    [.156,0,-.11,.12,.03],[.226,0,-.116,.165,.025],
    [.31,0,-.139-gap*.25,.133,.021+gap*.28],[.381,0,-.158-gap*.41,.122,.021+gap*.46],
    [.436,0,-.167-gap*.46,.107,.014+gap*.5],[.459,0,-.166-gap*.46,.074,.012+gap*.35],[.464,0,-.164-gap*.42,.01,.004]
  ],(p,a,t)=>tint(0x1b1015,0x914449,.45*bump(t-.594,.31)*bump(cos(a),.467)),{alongZ:true,edit:snout,finish:'hide'});
  if(!feisty){
    loft([
      [-.343,0,.488,.003,.004],[-.337,0,.493,.038,.01],[-.32,0,.495,.064,.015],
      [-.293,0,.49,.074,.018],[-.256,0,.472,.075,.033],[-.218,0,.448,.079,.052],
      [-.196,0,.427,.072,.052],[-.185,0,.402,.059,.024],[-.181,0,.391,.004,.004]
    ],(p,a,t)=>tint(0xff9392,0xbc3b51,t*.862+.34*bump(p.x-.042*(1-t),.004)),{
      finish:'hide',ring:48,steps:4,edit:(p,a,t)=>{
        p.z-=.007*bump(p.x,.009)*sin(t*PI)*cos(a);
        p.z+=.08+.009*sin(PI*t)-.006*bump(t-.07,.18);
        p.x=p.x*.793+.042*(1-t);p.y-=.041*(1-t);
      }});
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
    if(feisty)color=tint(color,silver,(.33+.41*bump(p.x,.118))*clamp(t*1.41)*(.93+.07*cos(19*a)));
    return tint(color,lip,clamp((-cos(a)-.39)*3.7)*clamp((t-.25)*5));
  },{alongZ:true,ring:58,steps:4,edit:(p,a,t)=>{
    p.x*=(1-.21*clamp(cos(a))*bump(t-.38,.25));
    snout(p,a,t);
    if(feisty) {
      p.y+=.034*clamp(-cos(a))*clamp((t-.29)/.38);
      p.y+=max(0,cos(a))*(.014*bump(t-.37,.042)+.009*bump(t-.48,.036));
      p.x*=1+.054*bump(t-.638,.132);
    }
    else p.y+=.025*clamp(-cos(a))*t;
    p.y+=.011*bump(p.x,.034)*max(0,-cos(a))*t;
    p.z-=.014*bump(p.x,.024)*t;
    p.y+=.022*max(0,-cos(a))*bump(t-.3,.16);
  }});
  comb(muzzle,560,.35,.94,.063,.0025,.003,.003,a=>.09*sin(a));
  if(feisty)comb({...muzzle,color:()=>C(0xe4dacb)},273,.38,.925,.049,.00127,.004,.002,a=>.135*sin(a));
  if(feisty){
    // Scalloped gums follow the turn of the muzzle. Each tooth grows from its
    // own socket, with longer curved canines framing the smaller incisors.
    const enamel=0xfff6dc;
    const canine=(x,y,z,s,length,dir)=>{
      const rows=[[0,.017],[.18,.019],[.41,.017],[.72,.01],[.94,.005],[1,0]].map(([u,r])=>
        [y+dir*length*u,x+s*.006*u,z-.014*u*u,r,r*.93]);
      loft(dir<0?rows.reverse():rows,(p,a,t)=>tint(enamel,0xd0a27b,.36*(dir<0?t:1-t)**3),{ring:16,steps:3,finish:'tooth'});
    };
    for(const s of [-1,1]){
      thread(0xcd5d69,.018,[[0,-.139,.466],[s*.059,-.142,.458],[s*.105,-.13,.425],
        [s*.121,-.127,.391],[s*.131,-.124,.351],[s*.143,-.114,.313]],'hide');
      thread(0xac3d50,.013,[[0,-.241,.457],[s*.059,-.24,.448],[s*.102,-.218,.413],
        [s*.118,-.203,.371],[s*.134,-.185,.313]],'hide');
      for(let i=0;i<3;i++){
        const dx=.014+i*.027;
        const cut=.022+i*.002;
        oval(enamel,s*dx,-.162+.003*i,.474-.007*i,.0147,cut,.012,'tooth',-.13,s*.19*i,s*.046*i);
        oval(enamel,s*(dx-.002),-.226+.001*i,.46-.005*i,.013,.016+i*.001,.012,'tooth',.051,s*.15*i);
      }
      canine(.098*s,-.138,.441,s,.074,-1);
      canine(.084*s,-.228,.438,s,.045,1);
      for(let i=0;i<4;i++){
        const z=.397-.028*i;
        oval(enamel,s*(.123+.006*i),-.145+.005*i,z,.013,.022-i*.001,.013,'tooth',.084);
        oval(enamel,s*(.112+.008*i),-.207+.011*i,z,.013,.018-i*.001,.012,'tooth',-.109);
      }
    }
  }
  for(const s of [-1,1]){
    const smile=feisty?[[s*.004,-.125,.477],[s*.055,-.133,.467],[s*.113,-.117,.421],
      [s*.141,-.103,.356],[s*.162,-.108,.288],[s*.184,-.089,.216]]:
      [[s*.004,-.134,.544],[s*.048,-.149,.522],[s*.08,-.137,.469],
      [s*.091,-.119,.369],[s*.13,-.109,.272],[s*.159,-.079,.196]];
    thread(lip,.0063,smile,'hide');
    oval(lip,...smile[5],.008,.007,.013,'hide',-.27,s*.22);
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
    thread(rim,.0035,[[s*.03,-.067,.526],[s*.051,-.074,.52],[s*.068,-.072,.506],[s*.083,-.068,.495]],'hide');
  }
  else {
    for(const s of [-1,1]){
      oval(0x17141c,s*.036,-.051,.599,.017,.011,.007,'hide',-.16,s*.43,s*.26);
      thread(rim,.0031,[[s*.024,-.057,.604],[s*.036,-.064,.6],[s*.051,-.064,.585],[s*.06,-.059,.577]],'hide');
    }
    oval(0x956954,-.018,-.027,.599,.012,.005,.003,'hide');
    thread(rim,.0023,[[0,-.08,.602],[0,-.102,.581],[0,-.117,.551],[0,-.136,.548]],'hide');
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
