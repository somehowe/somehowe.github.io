import * as T from './three.module.min.js';

const {PI, sin, cos, exp, abs, pow, min, max, sqrt} = Math;
const tau = 2*PI, V=(...a)=>new T.Vector3(...a);
const clamp=x=>min(1,max(0,x));
const sq=x=>x*x;
const bump=(x,w)=>exp(-sq(x/w));
const C=h=>h?.isColor?h:new T.Color(h);
const tint=(a,b,t)=>C(a).clone().lerp(C(b),clamp(t));
const coatMaps=new Map();
export const setCoatMap=(style,texture)=>coatMaps.set(style,texture);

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
  const map=coatMaps.get(style);
  const mapped=!!map||typeof document==='undefined';
  // Reuse individual locks of the portrait as diffuse fur, wrapping the
  // cheeks, forehead and mane independently around the sculpted surfaces.
  const neutral=feisty?[409,199,0]:[314,151,0];
  const earPatch=s=>(p,a,t)=>{
    const wave=Math.asin(cos(s*a+.24*sin(t*7)))*2/PI;
    return feisty?[212+(87-33*t)*wave-28*sin(3.1*t)+47*t,653-427*t-21*wave,.79]:
      [155+39*wave+14*t,346-205*t-16*wave,.86];
  };
  const coatPatch=(p,a,t)=>{
    const u=Math.asin(sin(2*a+.47*cos(11*t)*sin(3*a)))*2/PI;
    const v=.5+Math.asin(sin(7.6*t-.56+.44*sin(a*4)))/PI;
    return feisty?[600+186*u,903-178*v,.86]:
      [383+98*u,952-229*v,.8];
  };
  const legPatch=(p,a,t)=>feisty?[547+23*sin(2*a+.18+sin(8*t)),1311-t*164,.8]:
      [425+41*sin(2*a+.22),1197-242*t,.78];
  const facePatch=(p,a,t)=>{
    const d=feisty?1:.574;
    const ex=feisty?.134:.134*.792,ey=feisty?.054:.056;
    const x0=abs(p.x)/ex;
    let x=Math.sign(p.x)*(x0<1.24?157*x0:194.68+47*Math.tanh((x0-1.24)*3.2));
    const y0=(ey-p.y)*(feisty?1125:1320);
    const top=154-.163*abs(x),bottom=48+.418*abs(x);
    let y=y0<0?-top*Math.tanh(-y0/top):bottom*Math.tanh(y0/bottom);
    if(feisty)y=max(-144+.19*max(0,x),y);
    const dx=x*d,dy=y*d;
    return feisty?[601+.964*dx+.268*dy,212-.268*dx+.964*dy,.89]:
      [387.5+.914*dx-.406*dy,192.5+.406*dx+.914*dy,.9];
  };
  const furPanel=(a,t)=>cos(a)>.08&&t>.218&&t<.867?facePatch:coatPatch;
  const nosePatch=(p,a,t)=>{
    const side=abs(sin(a)),h=.5-.5*cos(a);
    const u=174-61*t+13*side,v=-93+149*h+53*t;
    const amt=.89*clamp((cos(a)+.68)*4);
    return feisty?[463+104*t-29*side,273+107*t+115*h+17*side,amt]:
      [331+.914*u*.584-.406*v*.584,315+.406*u*.584+.914*v*.584,amt];
  };
  const chinPatch=(p,a,t)=>feisty?[714+62*sin(a),677-35*t-11*sin(a),.76*clamp(-cos(a)*2)]:
      [390+17*sin(a),329+39*t,.76*clamp(-cos(a)*2)];
  const fur=C(feisty?0xe1af64:0xfff6e1), honey=C(feisty?0xb27536:0xf4bd68);
  const wheat=C(feisty?0xf6d590:0xffe7ab), cream=C(feisty?0xffe5af:0xfffcee);
  const ivory=C(feisty?0xffefd7:0xfffef8), tawny=C(feisty?0x805128:0xc59c6c);
  const silver=0xc6c0b8;
  const lip=C(0x2a1b1a), edge=C(0x1c1717), shadow=C(0x522513);
  let seed=feisty?5889:7608;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rng=()=>2*rand()-1;
  const out=new T.Group(), batches=new Map(), q=new T.Quaternion(), translation=V();
  let scale=1;
  const space=(p)=>p.multiplyScalar(scale).applyQuaternion(q).add(translation);
  const small=new T.SphereGeometry(1,12,8), smooth=new T.SphereGeometry(1,24,16);
  function batch(key) {
    if(!batches.has(key))batches.set(key,{p:[],n:[],c:[],i:[],uv:key==='coat'&&mapped?[]:null});
    return batches.get(key);
  }
  function vertex(b,p,n,col,sample=neutral) {
    if(b.uv){
      const [x,y,k]=sample;
      b.uv.push((x+.5)/1122,1-(y+.5)/1402);
      const r=1-k;
      b.c.push(r*col.r+k*1.014,r*col.g+k*1.114,r*col.b+k*1.189);
    }else b.c.push(col.r,col.g,col.b);
    if(feisty && scale>1) {
      // The bridge descends slightly towards the nose. Preserve the fit
      // of the jaws and whisker beds while following the same slope.
      const rise=clamp((p.z-.245)/.242);
      if(rise>0){
        p.y-=.042*rise*rise*(3-2*rise);
        n.z+=n.y*(.042/.242)*6*rise*(1-rise);
        const flex=clamp((-p.y-.203)/.089);
        if(flex>0){
          const jawLift=clamp(rise*3);
          p.y+=.015*jawLift*flex*flex*(3-2*flex);
          n.y/=1-.015*jawLift/.089*6*flex*(1-flex);
        }
        n.normalize();
      }
    }
    space(p); n.applyQuaternion(q);
    b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);
  }
  function add(geo,c,x=0,y=0,z=0,w=1,h=1,d=1,finish='coat',rx=0,ry=0,rz=0) {
    const pad=finish==='pad';
    const b=batch(pad?'coat':finish), o=b.p.length/3, color=C(c), scale=V(w,h,d);
    const quat=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)), offset=V(x,y,z);
    const {position,normal}=geo.attributes;
    for(let j=0;j<position.count;j++)vertex(b,
      V().fromBufferAttribute(position,j).multiply(scale).applyQuaternion(quat).add(offset),
      V().fromBufferAttribute(normal,j).divide(scale).normalize().applyQuaternion(quat),color,
      pad?legPatch(null,position.getX(j)*1.3,.06+.05*position.getY(j)):undefined);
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
    const {alongZ=false,edit,ring=36,steps=3,finish='coat',patch}=options;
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
    if(mapped&&patch===facePatch){
      // Keep an independent UV seam behind the ears, avoiding reflected
      // eye highlights or any facial detail across the back of the head.
      const ids=new Map();
      function corner(i,j,panel){
        i%=ring;
        const key=2*(j*ring+i)+(panel===facePatch?1:0);
        if(!ids.has(key)){
          const a=tau*i/ring,t=j/count,p=at(a,t);
          ids.set(key,b.p.length/3);
          vertex(b,p,normal(a,t),color(p,a,t),panel(p,a,t));
        }
        return ids.get(key);
      }
      for(let j=0;j<count;j++)for(let i=0;i<ring;i++){
        const panel=furPanel(tau*(i+.5)/ring,(j+.5)/count);
        const a=corner(i,j,panel),c=corner(i+1,j,panel);
        const d=corner(i,j+1,panel),e=corner(i+1,j+1,panel);
        b.i.push(a,c,d,c,e,d);
      }
      return {at,normal,color,alongZ,patch};
    }
    for(let j=0;j<=count;j++)for(let i=0;i<ring;i++){
      const t=j/count,a=tau*i/ring,p=at(a,t),c=color(p,a,t);
      vertex(b,p,normal(a,t),c,patch?.(p,a,t));
      if(j===count)continue;
      const k=o+j*ring+i,l=o+j*ring+(i+1)%ring;
      if(alongZ)b.i.push(k,k+ring,l,l,k+ring,l+ring);
      else b.i.push(k,l,k+ring,l,l+ring,k+ring);
    }
    return {at,normal,color,alongZ,patch};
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
      const o=b.p.length/3,panel=s.patch===facePatch?furPanel(a,t):s.patch;
      for(let k=0;k<=4;k++){
        const f=k*.25,v=min(.99,max(.025,t-l*f)),u=a+(dir+bend)*f+twist*sin(f*6+phase)*f;
        const pt=s.at(u,v),norm=n0.clone().lerp(s.normal(u,v),.75*f).normalize();
        const across=s.at(u+.008,v).sub(pt).normalize();
        pt.addScaledVector(norm,raised*(sin(f*2.5)+.19*f)-.0007);
        pt.y=max(.006-translation.y,pt.y-sag*f*f);
        const color=c.clone().multiplyScalar(.912+.18*f);
        const sample=panel?.(pt,u,v);
        for(const sign of [-1,1]){
          const dx=w*sign*(1-f*f);
          vertex(b,pt.clone().addScaledVector(across,w*sign*(1-f*f)),
            norm.clone().addScaledVector(across,.19*sign).normalize(),color,
            sample&&[sample[0]+420*dx,sample[1]+111*dx,sample[2]]);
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
  function guard(surface,count,base,span,low,high,length,drift,soft=false){
    const b=batch('coat'),fleck=feisty?C(silver):ivory;
    for(let i=0;i<count;i++){
      const a=base+span*rng(),t=low+(high-low)*rand(),p=surface.at(a,t);
      const across=surface.at(a+.003,t).sub(p).normalize();
      const down=surface.at(a,t-.009).sub(p).normalize();
      const n=down.clone().cross(across).normalize();
      if(surface.alongZ)n.negate();
      const sweep=typeof drift==='function'?drift(a,t):drift;
      const tip=p.clone().addScaledVector(down,length*(.48+.75*rand()))
        .addScaledVector(across,length*(sweep+.107*rng()))
        .addScaledVector(n,length*(soft?.067+.145*rand():.124+.323*rand()));
      const c=surface.color(p,a,t).clone();
      const highlight=rand();
      tip.y=max(.007-translation.y,tip.y);
      c.lerp(fleck,(feisty?.135:.49)*highlight**4).multiplyScalar(soft?.627+.62*highlight:.69+.49*highlight);
      const w=(.00065+rand()*.00166)*(soft?.86:1),k=b.p.length/3;
      p.addScaledVector(n,.00032);
      const panel=surface.patch===facePatch?furPanel(a,t):surface.patch;
      const sample=panel?.(p,a,t);
      vertex(b,p.clone().addScaledVector(across,-w),n.clone(),c,sample);
      vertex(b,tip,n.clone().addScaledVector(across,.186).normalize(),c.clone().multiplyScalar(1.14),sample);
      vertex(b,p.clone().addScaledVector(across,w),n,c,sample);
      if(surface.alongZ)b.i.push(k,k+2,k+1);
      else b.i.push(k,k+1,k+2);
    }
  }
  function wave(p,a,t) {
    const r=ripple(a,t)*sin(PI*t);
    p.x+=sin(a)*r;p.z+=cos(a)*r;
  }

  // A seated retriever carries its weight over folded haunches. The brisket
  // leans forward above the front feet, with a long fringe down each flank.
  const size=feisty?1.085:.655;
  function slender(p,a,t) {
    wave(p,a,t);
    if(feisty){
      p.x*=1+.056*bump(p.y-1.49,.135);
      p.z-=.055*bump(p.y-1.427,.245)*clamp(-cos(a));
    }else {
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
  },{edit:slender,ring:64,steps:4,patch:coatPatch});
  comb(body,1400,.26,.94,.088,.009,.018,.057,(a,t)=>.16*sin(a)*sin(14*t));
  comb(body,1260,.42,.67,.073,.006,feisty?.035:.023,.043,(a,t)=>.23*sin(a)*sin(11*t),1.45);
  comb(body,440,.77,.951,.086,.011,.036,.062,(a,t)=>.23*sin(a)*cos(15*t));

  const haunches=[];
  for(const s of [-1,1]){
    const x=s*(feisty?.341:.219), base=-.04+s*(feisty?.024:-.035);
    const rear=loft([
      [.037,x,-.329,.014,.021],[.07,x,-.358,.119,.207],
      [.193,x,-.336,.164,.276],[.341,x,-.29,.165,.287],
      [.511,x*.91,-.249,.163,.244],[.628,x*.8,-.217,.106,.158],[.687,x*.62,-.192,.014,.041]
    ],(p,a)=>tint(feisty?honey:wheat,feisty?wheat:fur,.61+.19*cos(a)).multiplyScalar(.8+.2*clamp(p.y/.5)),{edit:legFur(x),patch:coatPatch});
    haunches.push(rear);
    comb(rear,270,.22,.9,.144,.014,.023,.068);
    const fore=s*(feisty?.207:.129), z=.268+s*(feisty?.013:-.061);
    const leg=loft([
      [.061,fore*1.06,z,.04,.046],[.135,fore*1.06,z,.097,.111],[.235,fore*1.03,z-.034,.092,.094],
      [.425,fore,z-.08,.097,.12],[.579,fore,z-.114,.11,.138],
      [.727,fore*1.04,z-.135,.139,.175],[.915,fore*1.02,.064,.161,.22],
      [1.073,fore*.88,.012,.153,.191],[1.173,fore*.72,.02,.064,.084],[1.211,fore*.6,.018,.012,.013]
    ],(p,a)=>tint(wheat,fur,clamp(p.y-.21)+.3*(1-cos(a))).multiplyScalar(.95-.13*bump(p.y-.64,.21)),{edit:legFur(fore),patch:legPatch});
    comb(leg,230,.23,.86,.102,.006,.009,.023);
    comb(leg,170,.38,.77,.092,.012,.036,.067,()=>0,1.42,PI);
    // Four toes meet on the planted pad. The short outer digits splay.
    function paw(px,pz,k){
      const tuft=loft([
        [.003,px,pz,.089*k,.114*k],[.028,px,pz,.118*k,.145*k],[.095,px,pz-.019,.117*k,.13*k],
        [.16*k,px,pz-.042,.094*k,.089*k],[.192*k,px,pz-.062,.045*k,.043*k],[.2*k,px,pz-.064,.01,.01]
      ],(p)=>tint(fur,wheat,.55+.35*p.y),{ring:24,steps:2,patch:legPatch});
      comb(tuft,66,.46,.89,.26,.006,.005,.012);
      for(let j=0;j<4;j++){
        const u=(j-1.5)/1.5, xx=px+u*.088*k,zz=pz+(.129-.041*u*u)*k,r=(1-.13*u*u)*k;
        oval(tint(fur,wheat,.28),xx,.052*r,zz,.044*r,.052*r,.073*r,'pad',0,u*.19);
        oval(tint(wheat,cream,.27),xx,.058*r,zz-.004,.043*r,.055*r,.076*r,'pad',0,u*.19);
        oval(feisty?0x4b3633:0x9f7260,xx+.012*u,.035*r,zz+.063*r,.012*r,.016*r,.021*r,'coat',.27,u*.14);
      }
    }
    paw(x*1.11,base,feisty?.88:.722);paw(fore*1.07,z+.066,feisty?1:.767);
  }
  for(const s of [-1,1]){
    guard(body,1260,s*1.59,1.071,.203,.735,.073,s*.134);
    guard(haunches[s>0?1:0],690,s*1.51,1.4,.236,.939,.053,s*.077);
    if(feisty) {
      const ruff={...body,color:(p,a,t)=>tint(body.color(p,a,t),cream,.16+.15*cos(8*a+14*t))};
      comb(ruff,380,.429,.642,.108,.0065,.044,.086,(a,t)=>s*(.109+.127*sin(20*t)),.949,s*1.12);
      guard(ruff,540,s*.633,.578,.346,.591,.093,s*.158);
    }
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
      vertex(b,p,normal(a,t),paint(p,a,t),feisty?coatPatch(p,a,t):undefined);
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
    return {at,normal,color:paint,alongZ:false,patch:feisty?coatPatch:null};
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
    // Fine blond hairs sweep down the tail, longest near the haunch.
    // Break up the fringe so the pink skin shows through the curl.
    const fuzz={...tail,color:(p,a,t)=>tint(tail.color(p,a,t),ivory,.71+.18*cos(13*a+32*t))};
    comb(fuzz,1060,.169,.964,-.019,.00178,.012,.002,a=>.166*sin(5*a));
    comb(fuzz,340,.163,.488,-.031,.00227,.018,.003);
    comb(fuzz,155,.502,.95,-.024,.00168,.016,.0025,a=>.15*cos(7*a));
  }

  // A leather collar with binding, brass loops and an engraved paw charm.
  const collar=feisty?0x153e79:0xec4c86, trim=feisty?0x457ebb:0xffaabd;
  const band=(y,d)=>[y,0,feisty?.045:.054,.286*size+d,(feisty?.307:.291)+d];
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
  q.setFromEuler(new T.Euler(feisty?-.087:-.113,feisty?-.042:.076,feisty?.177:-.223));
  translation.set(0,feisty?1.866:1.789,feisty?.206:.179);
  scale=feisty?1.724:1.332;
  const hw=feisty?1:.792;
  const arch=(x,s)=>feisty?.107+.102*(x-.12)+.007*s-2.61*sq(x-.139):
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
    c=tint(c,tawny,front*.87*bump(x-.139,.078)*bump(y-.045,.057));
    c=tint(c,shadow,front*.8*bump(x-.132,.06)*bump(y-.041,.029));
    const brow=arch(x,Math.sign(p.x));
    const muscle=bump(x-.137,.066)*front;
    c=tint(c,honey,muscle*.61*bump(y-brow+.011,.014));
    c=tint(c,wheat,muscle*.93*bump(y-brow-.009,.025));
    c=tint(c,cream,.42*front*bump(x,.047)*bump(y-.103,.121));
    if(feisty){
      c=tint(c,ivory,.85*muscle*bump(y-brow-.018,.024));
      c=tint(c,cream,.83*front*bump(x-.179,.088)*bump(y+.044,.073));
      c=tint(c,silver,.33*front*bump(x-.19,.088)*bump(y+.089,.077));
      c=tint(c,wheat,.53*front*bump(x-.12,.14)*bump(y-.191,.066));
      c=tint(c,honey,.45*front*bump(x-.206,.055)*bump(y+.133,.048));
      c=tint(c,cream,.53*front*bump(x-.215,.031)*bump(y-.009,.097));
    }
    const streak=sin(a*24-4*t+sin(16*t))*.026+sin(a*35+5*t)*.038;
    return c.multiplyScalar(.98+streak-.18*bump(t-.2,.17)-.19*bump(cos(a),.5));
  },{ring:86,steps:5,patch:facePatch,edit:(p,a,t)=>{
    const x=abs(p.x),y=p.y,front=clamp(cos(a)*1.8);
    p.z+=front*(.015*bump(x-.124,.09)*bump(y-arch(x,Math.sign(p.x)),.033)
      -(feisty?.019:.014)*bump(x-.135,.08)*bump(y-.044,.043)
      -.006*bump(x,.024)*bump(y-.172,.115)+.012*bump(x-.17,.084)*bump(y+.032,.05));
    if(feisty)p.z+=front*(.046*bump(x-.112,.109)*bump(y+.062,.08)+.013*bump(x,.086)*bump(y-.081,.081));
    p.x*=hw;
  }});
  comb(skull,feisty?1700:1180,.12,.87,.037,.003,.003,.006,a=>.105*sin(a));
  if(feisty){
    const frosted={...skull,color:(p,a,t)=>tint(skull.color(p,a,t),silver,.08+.44*bump(p.y+.084,.117))};
    comb(frosted,570,.21,.774,.051,.0018,.004,.005,a=>.119*sin(a),1.72);
  }
  comb(skull,470,.15,.59,.091,.008,.017,.043,a=>.24*sin(a),1.7,PI);
  guard(skull,3400,0,1.91,.567,.91,.017,a=>.52*sin(a),true);
  guard(skull,1840,0,1.44,.185,.355,.022,a=>.81*sin(a),true);
  guard(skull,670,0,.313,.358,.592,.012,a=>.52*sin(a),true);
  for(const s of [-1,1]){
    guard(skull,440,s*1.179,.384,.322,.656,.017,s*.49,true);
    guard(skull,290,s*.534,.309,.518,.627,.013,s*.937,true);
  }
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
    // running fold, and longer golden waves along the tapering tip.
    const e=s*hw;
    const ear=loft([
      [-.243,e*.293,.098,.006,.009],[-.224,e*.31,.102,.038,.063],
      [-.178,e*.326,.098,.061,.109],[-.104,e*.336,.078,.074,.149],
      [-.021,e*.326,.045,.071,.161],[.064,e*.305,.008,.063,.154],
      [.133,e*.273,-.02,.066,.128],[.179,e*.243,-.029,.059,.089],
      [.19,e*.214,-.048,.01,.014]
    ],(p,a,t)=>{
      const ridges=sin(9*a+1.47*sin(t*5));
      const flow=11*a+1.47*sin(t*5);
      const waves=.74+.19*sin(flow)+.101*cos(22*a-3*t)+.065*sin(17*a+1.6*sin(7*t));
      if(feisty)return tint(tawny,fur,.39+.23*t+.173*ridges+.092*cos(4*a+t*6)).multiplyScalar(waves+.13*t);
      return tint(honey,wheat,.21+.51*t+.14*ridges)
        .multiplyScalar(.94+.17*t+.09*ridges-.18*max(0,-s*sin(a)));
    },{ring:46,steps:4,patch:earPatch(s),edit:(p,a,t)=>{
      p.y+=s*.016*t-.043*(1-t);
      p.x+=s*(.014*sin(5*a+2.4*sin(t*5))+.005*sin(12*a-4*t))*sin(t*PI);
      p.z+=(.012*sin(9*a+4*t)+.021*cos(2*a+5*t))*sin(t*PI);
      p.x+=s*(.024*bump(t-.6,.22)-.029*bump(t-.11,.17)-.031*bump(t-.97,.119));
      if(feisty){
        p.y+=.061+.011*t+.008*cos(a)*(1-t);
        p.x-=s*(.031*(1-t)+.025*bump(t-.68,.29));
        p.z+=.038*cos(a)*sin(PI*t)-.051+.018*cos(a*3+3*t)*sin(t*PI);
      }else {
        p.y+=.043*t+.024;
        p.z=.065+(p.z-.065)*.847;
        p.x+=s*.036*(1-t);
      }
    }});
    comb(ear,850,.085,.96,.152,.005,.015,.031,(a,t)=>.234*s*sin(10*t));
    comb(ear,260,.122,.56,.211,.005,.019,.036,(a,t)=>.34*s*cos(8*t));
    if(feisty)comb({...ear,color:(p,a,t)=>tint(ear.color(p,a,t),wheat,.48)},420,.135,.93,.206,.0035,.014,.033,(a,t)=>.31*s*sin(10*t));
    guard(ear,1070,s*.89,1.63,.158,.927,.045,s*.092);
    guard(skull,810,s*.988,.521,.201,.337,.018,s*.832);
    guard(skull,370,s*.88,.807,.572,.886,.015,s*.611);

    const ex=.134*hw, ey=feisty?.054:.056;
    const width=feisty?.042:.049, upper=feisty?.028:.039, lower=feisty?.021:.035;
    const curve=feisty?.135:.064, size=feisty?.029:.039;
    const edgeHeight=u=>pow(max(.000001,1-u*u),feisty?.649:.581);
    const dome=(u,v)=>{
      const x=s*(ex+u*width),y=ey+u*width*curve+(v>0?upper:lower)*v*edgeHeight(u)*(1-.105*u*v);
      return V(x,y,faceZ(x,y)+.0041+(feisty?.015:.018)*max(0,1-u*u)*(1-v*v));
    };
    const cols=56,rows=34,stride=cols+1,grid=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)grid.push(dome(i*2/cols-1,j*2/rows-1));
    const b=batch('eye'),o=b.p.length/3;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const k=j*stride+i,p=grid[k], u=i*2/cols-1,v=j*2/rows-1;
      const x=p.x*s-ex+.003, y=p.y-ey-.001;
      const r=Math.hypot(x,y)/size;
      const theta=Math.atan2(y,x);
      const rays=.55+.19*sin(32*theta+r*5)+.14*cos(51*theta-2*r)+.17*sin(15*r+8*theta);
      const iris=tint(0x512f20,feisty?0xc57a42:0xc68257,rays*clamp(.67-y/size));
      // The outer rim of the iris falls into a smoky limbal ring. A narrow
      // patch of warm sclera and a pink inner corner peek past the lids.
      let c=tint(0x0d0b0d,iris,(r-(feisty?.525:.596))/.058);
      c=tint(c,0x1c1110,(r-.838)/.157);
      c=tint(c,0x886a59,.28*clamp((r-1.015)/.25)*clamp((1-abs(u))*5.5));
      c=tint(c,0x985649,.46*bump(u+.944,.111));
      c.multiplyScalar((1-.64*clamp((v-.1)/.82))*(1-.46*bump(abs(v)-1,.127)));
      const ref=.167*bump(y-.012,.008)*bump(x+.007*s,.019)
          +.126*bump(y+.013,.0037)*bump(x-.011*s,.015);
      c=tint(c,0xafcfed,ref);
      const right=grid[i===cols?k:k+1].clone().sub(grid[i?k-1:k]);
      const up=grid[j===rows?k:k+stride].clone().sub(grid[j?k-stride:k]);
      const n=right.cross(up).multiplyScalar(s).normalize();
      vertex(b,p.clone(),n,c);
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
      thread(dir>0?edge:lip,dir>0?.0052:.0036,line,'hide');
      thread(dir>0?tint(tawny,honey,.56):tint(honey,cream,.15),dir>0?.0042:.003,fold);
      if(dir<0){
        const wet=line.slice(2,-5).map(([x,y,z])=>[x,y+.0018,z+.003]);
        thread(0x9c7663,.0009,wet,'eye');
      }
    }
    for(const [u,v,r,col] of [[-.083-.195*s,.346,.0062,0xeff7ff],[-.081-.33*s,.233,.0034,0xbcd6ff],
      [-.081-.095*s,.285,.0029,0xe0edff],[.284*s,-.439,.00185,0xc7cec2]]) {
      const p=dome(u,v);
      oval(col,p.x,p.y,p.z+.0009,r,r*.748,r*.488,'glint',-.22,-.08,.291);
    }
  }
  const gap=feisty?.085:.095;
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
    .multiplyScalar(.89),{alongZ:true,patch:chinPatch,edit:(p,a,t)=>{
      snout(p,a,t);
      p.y+=.006*cos(a)*bump(t-.615,.194);
      p.x*=1-.059*bump(t-.5,.21);
    }});
  comb(jaw,132,.299,.897,.077,.003,.003,.004,()=>0,1.51,PI);
  loft([
    [.156,0,-.11,.12,.03],[.226,0,-.116,.165,.025],
    [.31,0,-.139-gap*.25,.133,.021+gap*.28],[.381,0,-.158-gap*.41,.122,.021+gap*.46],
    [.436,0,-.167-gap*.46,.107,.014+gap*.5],[.459,0,-.166-gap*.46,.074,.012+gap*.35],[.464,0,-.164-gap*.42,.01,.004]
  ],(p,a,t)=>tint(0x1b1015,0x8c4247,.28*bump(t-.594,.31)*bump(cos(a),.467)),{alongZ:true,edit:(p,a,t)=>{
    snout(p,a,t);
    p.x*=1-(feisty?.12:.09)*bump(t-.59,.292);
    p.z-=.006*bump(t-.98,.277);
  },finish:'hide'});
  if(!feisty){
    // A broad tongue rests along the jaw, folding down past the incisors.
    const tongue=[
      [.222,0,-.134,.018,.006],[.285,0,-.152,.079,.024],[.33,0,-.171,.092,.027],
      [.395,0,-.196,.092,.031],[.469,0,-.218,.083,.032],[.517,.003,-.217,.075,.032],
      [.553,.006,-.232,.064,.024],[.57,.021,-.274,.062,.021],[.575,.034,-.322,.057,.018],
      [.57,.042,-.358,.048,.015],[.567,.045,-.375,.028,.01],[.565,.046,-.381,.002,.004]
    ];
    loft(tongue,(p,a,t)=>{
      const crease=bump(Math.acos(cos(a)),.15);
      const c=tint(0xff979f,0xb53251,.18+.39*(1-t)+.27*crease-.13*bump(t-.86,.13));
      return tint(c,0x591820,clamp((.58-t)*3.5)).multiplyScalar(.9+.1*cos(a)+.024*sin(19*a+27*t));
    },{alongZ:true,finish:'hide',ring:54,steps:4,edit:(p,a,t)=>{
      const [z,x,y]=section(tongue,t);
      const [z0,,y0]=section(tongue,t-.003),[z1,,y1]=section(tongue,t+.003);
      const h=(p.y-y-.008*bump(p.x-x,.009)*sin(t*PI)*max(0,cos(a)))/Math.hypot(z1-z0,y1-y0);
      p.y=y+h*(z1-z0)+.003*bump(p.x-.046,.008)*bump(t-.98,.076);
      p.z=z-h*(y1-y0)+.004*sin(a)*sin(3.1*t);
    }});
  }
  const muzzle=loft([
    [.084,0,-.032,.15,.108],[.162,0,-.023,.192,.123],
    [.217,0,-.047,.163,.113],[.26,0,-.062,.137,.103],
    [.327,0,-.069,.143,.1],[.394,0,-.073,.15,.099],
    [.433,0,-.08,.142,.094],[.468,0,-.094,.117,.077],
    [.482,0,-.117,.078,.046],[.488,0,-.119,.004,.002]
  ],(p,a,t)=>{
    const top=clamp(2*(cos(a)-.38));
    let color=tint(fur,cream,.36+.61*clamp(t*1.6)-top*(feisty?.36:.65));
    color=tint(color,ivory,.54*bump(p.y+.094,.06)*t);
    if(feisty){
      const chin=clamp((-p.y-.045)/.068);
      color=tint(fur,ivory,.04+.84*chin+.26*bump(abs(p.x)-.11,.061));
      color=tint(color,honey,.63*bump(p.y+.046,.027)*bump(t-.575,.193));
      color=tint(color,silver,(.09+.34*chin)*clamp(t*1.41)*(.93+.07*cos(19*a)));
      color.multiplyScalar(.944+.044*sin(18*a+sin(33*t))+.027*sin(39*a+21*t));
    }
    return tint(color,lip,clamp((-cos(a)-.39)*3.7)*clamp((t-.25)*5));
  },{alongZ:true,ring:58,steps:4,patch:nosePatch,edit:(p,a,t)=>{
    p.x*=(1-.21*clamp(cos(a))*bump(t-.38,.25));
    snout(p,a,t);
    if(feisty) {
      p.y+=.034*clamp(-cos(a))*clamp((t-.29)/.38);
      p.y+=max(0,cos(a))*(.009*bump(t-.31,.045)+.005*bump(t-.415,.045));
      p.x*=1+.064*bump(t-.638,.222)-.17*bump(t-.307,.094)*max(0,cos(a));
    }
    else p.y+=.025*clamp(-cos(a))*t;
    p.y+=.011*bump(p.x,.034)*max(0,-cos(a))*t;
    p.z-=.014*bump(p.x,.024)*t;
    p.y+=.022*max(0,-cos(a))*bump(t-.3,.16);
  }});
  comb(muzzle,560,.35,.94,.063,.0025,.003,.003,a=>.09*sin(a));
  guard(muzzle,2020,0,1.883,.325,.908,.015,a=>.42*sin(a),true);
  guard(jaw,660,PI,1.412,.36,.912,.021,0,true);
  const whiskerBed={...muzzle,patch:null,color:(p,a,t)=>tint(
    feisty?0xb18b66:0xd7c3ae,ivory,.44+.21*cos(a*73+t*51)+.31*clamp(t)
  )};
  for(const side of [-1,1]){
    guard(whiskerBed,1010,side*1.39,.702,.51,.951,.024,side*.43,true);
    comb(whiskerBed,98,.536,.87,.051,.0021,.007,.011,()=>side*.197,.468,side*1.522);
  }
  if(feisty)comb({...muzzle,color:()=>C(0xe4dacb)},273,.38,.925,.049,.00127,.004,.002,a=>.135*sin(a));
  if(feisty){
    // Scalloped gums follow the turn of the muzzle. Each tooth grows from its
    // own socket, with longer curved canines framing the smaller incisors.
    const tooth=(x,y,z,s,length,dir,kind,w,tilt=0)=>{
      const canine=kind==='canine',front=kind==='incisor';
      const contour=canine?[[0,.85],[.21,1],[.48,.81],[.74,.51],[.92,.283],[1,0]]:
        front?[[0,.62],[.24,.9],[.67,1],[.89,.87],[.965,.51],[1,0]]:
          [[0,.6],[.3,1],[.54,.86],[.74,.62],[.9,.36],[1,0]];
      const rows=contour.map(([u,r])=>[y+dir*length*u,x+s*tilt*u,
        z+(canine?-.013*u*u:front?.004*u:-.004*u),w*r,w*r*(front?.738:canine?.94:1.22)]);
      loft(dir<0?rows.reverse():rows,(p,a,t)=>{
        const f=dir<0?t:1-t;
        return tint(0xfffae9,0xd2a779,clamp(.68*f*f+.14*(1-cos(a))));
      },{ring:canine?17:12,steps:2,finish:'tooth',edit:(p,a,t)=>{
        if(front)p.y+=dir*.0028*cos(2*a)*sin(t*PI);
      }});
    };
    const row=(c,r,pts)=>thread(c,r,[...pts.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...pts],'hide');
    row(0xb65e66,.015,[[0,-.139,.466],[.059,-.14,.458],[.105,-.13,.425],
       [.122,-.129,.391],[.138,-.124,.351],[.143,-.114,.313]]);
    row(0x943e4a,.015,[[0,-.241,.453],[.059,-.238,.443],[.103,-.218,.413],
       [.121,-.207,.371],[.136,-.189,.313]]);
    row(0x412326,.013,[[0,-.256,.456],[.059,-.251,.447],[.108,-.23,.413],
       [.129,-.216,.371],[.144,-.192,.313],[.155,-.154,.264],[.177,-.119,.22]]);
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const dx=.012+.024*i+.001*i*i;
        tooth(s*dx,-.142+.002*i,.469-.004*i*i,s,.038+.002*i,-1,'incisor',.0121+.0015*i,.0006*i);
        tooth(s*(.011+.021*i),-.241+.002*i,.457-.0027*i*i,s,.037+.0005*i,1,'incisor',.0118+.0008*i,-.001);
      }
      tooth(.097*s,-.133,.436,s,.079,-1,'canine',.0189,.007);
      tooth(.074*s,-.232,.455,s,.044,1,'canine',.012,.002);
      for(let i=0;i<4;i++){
        const z=.397-.028*i;
        tooth(s*(.12+.007*i),-.134+.004*i,z,s,.038-.002*i,-1,'premolar',.0114,.002);
        tooth(s*(.113+.007*i),-.219+.01*i,z+.003,s,.031-.002*i,1,'premolar',.0112,.002);
      }
    }
  }
  for(const s of [-1,1]){
    const smile=feisty?[[0,-.131,.482],[s*.055,-.134,.473],[s*.116,-.121,.431],
      [s*.141,-.113,.356],[s*.151,-.109,.288],[s*.174,-.101,.216]]:
      [[s*.004,-.134,.544],[s*.048,-.149,.522],[s*.08,-.137,.469],
      [s*.091,-.119,.369],[s*.13,-.109,.272],[s*.159,-.079,.196]];
    thread(lip,feisty?.009:.0063,smile,'hide');
    oval(lip,...smile[5],.009,.008,.013,'hide',-.27,s*.22);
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
  // The nostril is a recess in the nose itself. The round opening wraps
  // into a crescent-shaped side slit, underneath a raised alar fold.
  const leather=feisty?0x65484a:0xbc7970, rim=feisty?0x221718:0x462922;
  function nostril(a,y){
    const u=Math.acos(cos(a));
    const curve=-.057-.022*clamp((u-.65)/.51)+.006*bump(u-.58,.17)
      +.009*clamp((u-1.18)/.53);
    const width=.0051+.0115*bump(u-.499,.296);
    const v=(y-curve)/width;
    const opening=Math.hypot(v,max(0,.515-u)/.241,max(0,u-1.12)/.37);
    const cavity=clamp((1.16-opening)/.71)*(.78+.22*bump(u-.505,.291));
    const alar=(.98*bump(v-1.18,.672)+.76*bump(v+1.16,.585))*bump(u-.75,.512);
    return {cavity,alar,u};
  }
  const noseOffset=feisty?0:.077;
  const upperLip=feisty?.477:.544;
  loft([
    [-.118,0,.466,.005,.01],[-.108,0,.472,.043,.036],
    [-.087,0,.474,.076,.052],[-.064,0,.473,.094,.06],
    [-.041,0,.468,.099,.064],[-.023,0,.457,.094,.062],
    [-.011,0,.453,.078,.046],[-.004,0,.447,.049,.027],
    [-.001,0,.442,.006,.004]
  ],(p,a,t)=>{
    const y=p.y-(feisty?0:.008),{cavity,alar,u}=nostril(a,y);
    const pebble=sin(79*a+sin(92*t))*sin(88*t+cos(46*a));
    const pigment=bump(t-.54,.286)*bump(u,.893)*(.89+.15*pebble);
    const groove=bump(u,.061)*clamp((.61-t)*2.87);
    const c=tint(rim,leather,pigment+.31*alar);
    c.lerp(C(0xe5d1cb),.177*bump(t-.611,.057)*bump(a-.23,.49)*(.74+.32*pebble));
    return tint(c,0x0a0809,.99*cavity+.9*groove);
  },
    {finish:'nose',ring:104,steps:7,edit:(p,a,t)=>{
      const {cavity,alar,u}=nostril(a,p.y);
      const pebble=sin(79*a+sin(92*t))*sin(88*t+cos(46*a));
      const relief=.0049*alar-.018*cavity+.00065*pebble*sin(t*PI);
      p.z+=relief*cos(a)-.005*bump(u,.076)*clamp((.63-t)*2.87);
      p.x+=relief*sin(a);
      p.y+=.0034*sq(sin(a))*sin(t*PI)-.0038*bump(u,.24)*clamp((t-.596)*4);
      if(!feisty){p.z+=noseOffset;p.x*=.749;p.y+=.008;}
    }});
  thread(rim,.0026,[[0,-.089,.521+noseOffset],[0,-.11,.493+noseOffset],
    [0,-.119,upperLip+.003],[0,feisty?-.151:-.137,upperLip]],'hide');
  for(const [kind,b] of batches){
    const geo=new T.BufferGeometry();
    for(const [name,values] of [['position',b.p],['normal',b.n],['color',b.c]])
      geo.setAttribute(name,new T.Float32BufferAttribute(values,3));
    geo.setIndex(b.i);
    if(b.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    const [specular,shininess]=({coat:[0x0d0906,8],hide:[0x2e2522,21],metal:[0x9d8261,52],eye:[0x78716b,74],tooth:[0xbbad91,42],nose:[0x79716e,43]})[kind]||[];
    const material=kind==='glint'?new T.MeshBasicMaterial({vertexColors:true}):
      new T.MeshPhongMaterial({vertexColors:true,specular,shininess,side:kind==='coat'?T.DoubleSide:T.FrontSide});
    material.name=kind+'-'+style;
    if(kind==='coat'&&map)material.map=map;
    out.add(new T.Mesh(geo,material));
  }
  return out;
}


