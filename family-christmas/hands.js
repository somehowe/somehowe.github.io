// Local coordinates start at the wrist, before the body scale is applied.
// The cuff follows the arm. Flexion and finger placement follow the object.
export function dressHand({T,put,skin,trim,style,wrist,dir,spin,wave,hold,s}){
  const {sin,cos,PI,sqrt}=Math;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const origin=V(...wrist),tau=2*PI;
  const base=new T.Color(skin),blush=new T.Color(0xe88670),nail=new T.Color(0xffe0d2);
  const knit=new T.Color(trim),watch=wave&&style==='blue';
  const sizes=[.036,.037,.035,.031];
  const point=(x,y,z)=>V(x,y,z).applyQuaternion(spin);
  const blend=(a,b,t)=>a.clone().lerp(b,t);
  const place=new T.Matrix4().makeTranslation(origin.x,origin.y,origin.z);

  function mesh(){
    const p=[],c=[],indices=[];
    return {
      add(v,col){
        p.push(v.x,v.y,v.z);c.push(col.r,col.g,col.b);
        return p.length/3-1;
      },
      tri(a,b,d){indices.push(a,b,d)},
      quad(a,b,d,e){indices.push(a,b,d,b,e,d)},
      finish(){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('color',new T.Float32BufferAttribute(c,3));
        g.setIndex(indices);g.computeVertexNormals();put(g,0xffffff,place);
      }
    };
  }

  // Closed elliptical sections, sampled on the centreline of the digit.
  // Keep the transverse axis aligned with the knuckles as the tips curl.
  function loft(path,axis,length,sides,profile,colour,dorsal){
    const g=mesh(),curve=new T.CatmullRomCurve3(path);
    const tangent=curve.getTangent(0);
    let x=axis.clone().normalize();
    if(Math.abs(x.dot(tangent))>.97)x=V(1,0,0);
    const frames=[];
    for(let j=0;j<=length;j++){
      const t=j/length,y=curve.getTangent(t),z=V().crossVectors(x,y).normalize();
      x=V().crossVectors(y,z).normalize();
      const center=curve.getPoint(t),[width,depth]=profile(t);
      const at=(a,scale=1)=>center.clone().addScaledVector(x,scale*width*sin(a))
        .addScaledVector(z,scale*depth*cos(a));
      frames.push({center,x,z,width,depth});
      for(let i=0;i<sides;i++){
        const a=tau*i/sides;
        const k=g.add(at(a),colour(t,a));
        if(j){
          const next=(i+1)%sides+j*sides;
          g.quad(k-sides,next-sides,k,next);
        }
      }
    }
    const first=g.add(path[0],colour(0,0)),last=g.add(path.at(-1),colour(1,0));
    for(let i=0;i<sides;i++){
      const k=(i+1)%sides;
      g.tri(first,k,i);
      g.tri(last,length*sides+i,length*sides+k);
    }
    g.finish();
    if(!dorsal)return;
    const plate=mesh();
    const angle=frames[length-3].z.dot(dorsal)>0?0:PI;
    for(let j=0;j<4;j++){
      const {center,x,z,width,depth}=frames[length-4+j];
      const span=[.42,.73,.73,.52][j];
      for(let i=0;i<=4;i++){
        const a=angle+span*(i/2-1);
        const v=center.clone().addScaledVector(x,width*1.075*sin(a)).addScaledVector(z,depth*1.075*cos(a));
        const k=plate.add(v,blend(base,nail,j===3?.83:.39+.19*sin(PI*i/4)));
        if(j&&i)plate.quad(k-6,k-5,k-1,k);
      }
    }
    plate.finish();
  }

  function digit(path,axis,r,dorsal){
    loft(path,axis,14,9,t=>{
      const round=sqrt(Math.max(.008,1-Math.max(0,(t-.789)/.211)**2));
      const w=r*round*(1-.125*t+.058*sin(t*PI*4-.47));
      return [w,w*1.036];
    },(t,a)=>{
      const flush=.06+.16*t+.065*sin(t*PI*3)**2;
      return blend(base,blush,flush).multiplyScalar(.84+.14*sin(PI*.68*t)+.064*cos(a*2));
    },dorsal);
  }

  function palm(axis,center,knuckles,depth=.079,width=.14){
    const at=dir.clone().multiplyScalar(.056);
    const shoulder=dir.clone().multiplyScalar(.111).lerp(center,.18);
    const crown=knuckles.clone().lerp(center,.43);
    loft([at,shoulder,center,crown,knuckles],axis,13,16,t=>{
      const r=sqrt(Math.max(0,1-Math.max(0,(t-.595)/.405)**2));
      const h=sqrt(Math.max(0,1-Math.max(0,(t-.42)/.58)**2));
      return [(.11+(width-.11)*sin(t*PI*.74))*r+.003,((.091+(depth-.091)*sin(t*PI*.7))*(1-.25*t))*h+.004];
    },(t,a)=>blend(base,blush,.043+.106*t+.043*sin(a)).multiplyScalar(.83+.167*sin(t*PI*.95)));
  }

  function cuff(){
    const g=mesh(),n=watch?20:64;
    const profile=[[-.104,.145],[-.086,.164],[-.071,.169],[-.047,.163],[.031,.163],[.057,.169],[.071,.156],[.072,.096]];
    for(let j=0;j<profile.length;j++)for(let i=0;i<n;i++){
      const [h,r]=profile[j],a=tau*i/n;
      const rib=watch?0:cos(16*a+.11*sin(h*17));
      const radius=r+.0048*rib;
      const tint=knit.clone().multiplyScalar(1+.127*rib+(j===2||j===5?.13:0)-(j===7?.4:0));
      const k=g.add(point(sin(a)*radius,h,cos(a)*radius),tint);
      if(j){
        const next=j*n+(i+1)%n;
        g.quad(k-n,next-n,k,next);
      }
    }
    g.finish();
  }

  function waving(){
    const side=point(-s,0,0),back=point(0,0,-1);
    const p=(x,y,z)=>point(-s*x,y,z);
    palm(side,p(.011,.199,.005),p(0,.292,0),.084,.153);
    for(let i=0;i<4;i++){
      const x=[.105,.034,-.037,-.102][i],spread=[.036,.009,-.018,-.042][i];
      const baseY=[.251,.261,.253,.231][i],len=[.201,.222,.209,.171][i];
      digit([p(x*.86,baseY-.027,0),p(x,baseY+.025,.005),
        p(x+spread*.52,baseY+len*.56,.013),p(x+spread*.89,baseY+len*.84,.026),
        p(x+spread,baseY+len,.041)],side,sizes[i],back);
    }
    digit([p(.037,.143,.004),p(.104,.171,.041),p(.157,.205,.048),
      p(.191,.257,.035),p(.211,.286,.029)],point(0,0,1),.051,side);
  }
  function relaxed(){
    const across=style==='curls';
    const down=across?V(-.61,-.66,.44):V(.055*s,-1,.13);
    const out=dir.clone().lerp(down,.68).normalize();
    const axis=across?V(-.12,.56,.97):V(-s*.67,0,.75);
    const inward=V().crossVectors(axis,out).normalize().multiplyScalar(-s);
    axis.addScaledVector(out,-axis.dot(out)).normalize();
    const at=dir.clone().multiplyScalar(.103);
    const p=(x,y,z)=>at.clone().addScaledVector(axis,x).addScaledVector(out,y).addScaledVector(inward,z);
    palm(axis,p(.004,.076,.003),p(0,.143,.013),.08,.138);
    const back=inward.clone().negate();
    for(let i=0;i<4;i++){
      const x=[.096,.03,-.033,-.094][i],len=[.163,.177,.156,.122][i],bend=.052+.014*i;
      digit([p(.86*x,.076,.003),p(x,.132,.009),p(x,.128+len*.5,bend*.36),
        p(x,.125+len*.86,bend*.7),p(.97*x,.12+len,bend*1.32)],axis,sizes[i],back);
    }
    digit([p(.051,.008,.018),p(.113,.062,.028),p(.141,.121,.039),
      p(.14,.168,.069),p(.124,.19,.093)],inward,.045,axis);
  }
  function carrying(){
    const snow=style==='curls',mug=style==='pine';
    const axis=V(s,0,0),front=V(0,0,1);
    const p=(x,y,z)=>V(s*x,y,z);
    const low=snow?-.048:mug?.024:.057;
    const pad=snow?-.098:mug?-.049:-.066;
    palm(axis,p(pad*.84,low,.161),p(pad,low,.248),.081,.142);
    for(let i=0;i<4;i++){
      const x=pad+[.101,.032,-.034,-.096][i];
      const r=sizes[i];
      if(snow){
        const R=sqrt(.251**2-(x+.131)**2);
        const arc=t=>p(x,.246-R*cos(t),.135+R*sin(t));
        const end=[1.53,1.44,1.31,1.055][i];
        digit([p(x*.84,low,.156),arc(.32),arc(.69),arc(end*.81),arc(end)],axis,r,front);
      }else{
        const end=mug?.109:.134;
        const lip=mug?.301-1.91*(x+.058)**2:.349;
        const edge=end+[.068,.079,.054,.013][i];
        digit([p(x*.83,low,.152),p(x,low+.013,.229),p(x,low+.037,lip-.031),
          p(x,low+.074,lip+.017),p(x,edge-.024,lip+.025),p(x,edge,lip+.014)],axis,r,front);
      }
    }
    const thumb=snow?
      [p(.016,-.043,.072),p(.086,.022,.137),p(.125,.114,.201),p(.107,.176,.254),p(.083,.21,.281)]:
      mug?[p(.024,.018,.051),p(.112,.064,.114),p(.169,.137,.173),p(.172,.222,.165),p(.151,.26,.11)]:
      [p(.021,.026,.053),p(.095,.069,.086),p(.145,.116,.135),p(.152,.186,.166),p(.141,.223,.184)];
    digit(thumb,front,.046,axis);
  }
  function cane(){
    const c=cos(.204),k=sin(.204),axis=V(-k,c,0),front=V(0,0,1);
    const p=(x,y,z)=>V(-.022+c*x-k*y,-.035+k*x+c*y,.25+z);
    palm(axis,p(.082,.005,-.093),p(.102,.005,.008),.081,.133);
    for(let i=0;i<4;i++){
      const y=[.099,.033,-.032,-.093][i],r=sizes[i];
      digit([p(.087,y*.72,-.073),p(.092,y,-.009),p(.071,y,.058),p(.004,y,.092),
        p(-.055,y,.071),p(-.087,y,.019+.008*i)],axis,r,front);
    }
    digit([p(.008,.055,-.158),p(-.065,.108,-.103),p(-.107,.123,-.016),
      p(-.104,.124,.063),p(-.058,.11,.133),p(.012,.082,.146)],axis,.046,front);
  }
  cuff();
  if(wave)waving();
  else if(!hold)relaxed();
  else if(style==='braid')cane();
  else carrying();
}

// A gently ribbed knit with shallow diagonal folds at the elbow, tightening
// as the fabric gathers at the cuff. One mesh, one shared paint material.
export function sweaterSleeve(T,curve,coat,style,put){
  const length=29,n=32,geo=new T.TubeGeometry(curve,length,1,n,false);
  const pos=geo.attributes.position,col=[],base=new T.Color(coat);
  const {PI,sin,cos,exp}=Math;
  for(let j=0;j<=length;j++){
    const t=j/length,center=curve.getPointAt(t);
    const radius=(style==='pine'?.165:.175)+.018*sin(t*PI)-.031*t**4;
    for(let i=0;i<=n;i++){
      const k=j*(n+1)+i,a=PI*2*i/n;
      const rib=style==='pine'?0:cos(a*8+.14*sin(3*PI*t));
      const strength=.14+.72*exp(-((t-.53)**2)/.022)+.53*t**4;
      const crease=strength*sin(PI*15*t+1.92*cos(a-.76));
      const r=radius+.0025*rib+.0083*crease;
      const v=new T.Vector3().fromBufferAttribute(pos,k).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(k,v.x,v.y,v.z);
      const shade=1+.078*rib+.13*crease+.02*cos(4*a+j*PI);
      col.push(base.r*shade,base.g*shade,base.b*shade);
    }
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.computeVertexNormals();
  const normal=geo.attributes.normal;
  for(let j=0;j<=length;j++){
    const a=j*(n+1),b=a+n,v=new T.Vector3().fromBufferAttribute(normal,a);
    v.add(new T.Vector3().fromBufferAttribute(normal,b)).normalize();
    normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z);
  }
  put(geo,coat);
}
