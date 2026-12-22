import * as T from './three.module.min.js';

// These holiday figures are solid models, with painted details on both sides.
// Bake transforms and paint into vertex attributes, grouping by surface finish.
const V = (x,y,z) => new T.Vector3(x,y,z);
const {PI,sin,cos} = Math;
const red=0xb51127;
const gold=0xf6af32, snow=0xfff9ed, ice=0xabc8da;

export function createFigure(style) {
  let frame = new T.Matrix4();
  const buffers = new Map();
  const round = new T.SphereGeometry(1,20,14);
  const bead = new T.SphereGeometry(1,10,7);
  const point = V(), normal = V(), color = new T.Color();
  const xform = (x,y,z,rx=0,ry=0,rz=0) =>
    new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
  function place(x,y,z,rx,ry,rz,fn) {
    const old = frame;
    frame = frame.clone().multiply(xform(x,y,z,rx,ry,rz));
    fn();
    frame = old;
  }
  function put(geo,c,m=new T.Matrix4(),finish='paint') {
    if(!buffers.has(finish))buffers.set(finish,{p:[],n:[],c:[],i:[]});
    const buf=buffers.get(finish), offset=buf.p.length/3;
    const transform = frame.clone().multiply(m);
    const nm = new T.Matrix3().getNormalMatrix(transform);
    const {position:p,normal:n}=geo.attributes;
    color.setHex(c);
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(transform);
      normal.fromBufferAttribute(n,i).applyNormalMatrix(nm);
      buf.p.push(point.x,point.y,point.z);
      buf.n.push(normal.x,normal.y,normal.z);
      buf.c.push(color.r,color.g,color.b);
    }
    if(geo.index)for(const i of geo.index.array)buf.i.push(i+offset);
    else for(let i=0;i<p.count;i++)buf.i.push(i+offset);
  }
  function done(){
    const g=new T.Group();
    for(const [finish,b] of buffers) {
      const geo = new T.BufferGeometry();
      for(const [name,values] of [['position',b.p],['normal',b.n],['color',b.c]])
        geo.setAttribute(name,new T.Float32BufferAttribute(values,3));
      geo.setIndex(b.i);
      const style = finish==='glow' ? new T.MeshBasicMaterial({vertexColors:true})
        : new T.MeshPhongMaterial({vertexColors:true,shininess:finish==='shine'?40:12,
          specular:finish==='shine'?0x908678:0x1b1613});
      g.add(new T.Mesh(geo,style));
    }
    return g;
  }
  function ball(c,x,y,z,w,h=w,d=w,f){
    put(Math.max(w,h,d)<.244?bead:round,c,xform(x,y,z).scale(V(w,h,d)),f);
  }
  function cyl(c,x,y,z,r,h,f,top=r,count=32){
    put(new T.CylinderGeometry(top,r,h,count),c,xform(x,y,z),f);
  }
  function ring(c,x,y,z,r,t,f){
    put(new T.TorusGeometry(r,t,8,28),c,xform(x,y,z,PI/2),f);
  }
  function turn(c,x,y,z,profile,f){
    put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),26),c,xform(x,y,z),f);
  }
  function tube(c,r,list,f){
    const path = new T.CatmullRomCurve3(list.map(v=>V(...v)));
    put(new T.TubeGeometry(path,list.length*3,r,7,false),c,undefined,f);
  }
  function box(c,x,y,z,w,h,d,r=.03,f) {
    if(!r){ put(new T.BoxGeometry(w,h,d),c,xform(x,y,z),f);return; }
    // A rounded cuboid with an even bevel around long, short and thin faces.
    const seg=r>.1?7:5;
    const geo=new T.BoxGeometry(2,2,2,seg,seg,seg);
    const a=geo.attributes.position,b=geo.attributes.normal;
    r=Math.min(r,w/2,h/2,d/2);
    for(let i=0;i<a.count;i++){
      const p=point.fromBufferAttribute(a,i);
      normal.set(Math.sign(p.x),Math.sign(p.y),Math.sign(p.z));
      p.multiplyScalar(seg).sub(normal).normalize();
      b.setXYZ(i,p.x,p.y,p.z);
      a.setXYZ(i,normal.x*(w/2-r)+p.x*r,normal.y*(h/2-r)+p.y*r,normal.z*(d/2-r)+p.z*r);
    }
    put(geo,c,xform(x,y,z),f);
  }
  function star(x,y,z,r,c=gold,f='shine') {
    const shape=new T.Shape();
    for(let i=0;i<10;i++){
      const q=r*(i%2?.47:1),a=i*PI/5;
      shape[i?'lineTo':'moveTo'](q*sin(a),q*cos(a));
    }
    shape.closePath();
    put(new T.ExtrudeGeometry(shape,{depth:r*.13,bevelSize:r*.055,bevelThickness:r*.09,bevelSegments:1}),c,xform(x,y,z),f);
  }
  const palette={
    blue:   [0x102545,0x071832,0xb6cbde,0x92603a,0xc99a65,0xffc8a1],
    curls:  [0x86b7dd,0x6091bc,0xfff7db,0x995c31,0xd19354,0xffcc9f],
    blonde: [0x0fa6a3,0x057a79,0x9ff1d9,0xe6ae63,0xffde97,0xffccad],
    braid:  [0x45cbea,0x189ac5,0xacfcff,0xac6a35,0xecaf67,0xffc59e],
    pine:   [0x1a1b24,0x0a0c16,0x838795,0x57535e,0x929098,0xfac299],
    berry:  [0xfff1d9,0xdfc8a2,0xfff8ef,0xb87c43,0xe2ab63,0xffc7a1]
  };
  if(!Object.hasOwn(palette,style))style='blue';
  const [coat,trim,light,hair,locks,skin]=palette[style];
  const blue=style==='blue', curls=style==='curls', blonde=style==='blonde';
  const braid=style==='braid', dad=style==='pine', mom=style==='berry';
  const girl=blonde||braid||mom, dress=blonde||braid;
  const dark=0x2d1c25,fern=0x006b51,pearl=0xfff3d9;
  const eyes=blue?0x7caabd:dad?0x376e8d:blonde?0x5ba9da:curls?0x557059:braid?0x7ca9bc:0x745738;
  const jacketWidth=dad?1.26:dress?.949:blue?.91:curls?1.049:1;
  const side=[-1,1];
  const tilt=blue?-.073:curls?.103:blonde?-.108:braid?.065:dad?.031:-.068;
  // Tapered sweeps for the locks of hair and soft folds of the clothing.
  function sweep(color,coords,radii,finish='paint',density=4) {
    const path=new T.CatmullRomCurve3(coords.map(p=>V(...p)));
    const count=coords.length*density;
    const segments=Math.max(...radii)<.095?7:10;
    const g=new T.TubeGeometry(path,count,1,segments,false);
    const p=g.attributes.position;
    for(let j=0;j<=count;j++){
      const u=j/count;
      const ix=Math.min(Math.floor((radii.length-1)*u),radii.length-2);
      const r=T.MathUtils.lerp(radii[ix],radii[ix+1],u*(radii.length-1)-ix);
      const q=path.getPointAt(u);
      for(let k=0;k<=segments;k++){
        const idx=j*(segments+1)+k;
        point.fromBufferAttribute(p,idx).sub(q).multiplyScalar(r).add(q);
        p.setXYZ(idx,point.x,point.y,point.z);
      }
    }
    g.computeVertexNormals();put(g,color,undefined,finish);
  }
  function belt(c,y,r,h) {
    put(new T.TorusGeometry(r,h,9,32),c,xform(0,y,0,PI/2).scale(V(jacketWidth,.822,1)));
  }
  function flower(x,y,z,a,color){
    place(x,y,z,0,a,0,()=>{
      for(let j=0;j<5;j++)place(0,0,0,0,0,2*PI*j/5,()=>{
        ball(color,0,.044,0,.029,.044,.021);
      });
      ball(gold,0,0,.014,.027,.027,.019);
    });
  }

  function boots(){
    for(const s of side) {
      const x=.237*s,shift=((s===1)===blue||blonde&&s===1)?.087:-.025;
      place(x,0,shift,0,.164*s,0,()=>{
        if(!dad&&!mom){
          cyl(skin,0,.665,0,.123,.936,undefined,.174,16);
          if(!dress){
            const shorts=blue?0x7c4c2b:0xc6a273;
            cyl(shorts,0,.832,0,.219,.528,undefined,.235,16);
            ring(blue?0x653b22:0xb1895d,0,.599,0,.212,.017);
          }
          if(blue){
            box(0x1d2634,0,.05,.093,.408,.101,.636,.05);
            box(skin,0,.167,.097,.345,.169,.506,.078);
            box(0x23293a,0,.215,.154,.397,.19,.215,.071);
            for(let i=-1;i<=1;i++)box(0x44536a,0,.304,.156+i*.041,.274,.019,.018,.008);
            return;
          }
          if(dress){
            box(0xbc8f5c,0,.054,.074,.397,.112,.554,.054);
            box(snow,0,.154,.074,.395,.188,.558,.089);
            ball(skin,0,.246,.034,.136,.077,.155);
            ring(gold,0,.271,0,.136,.018,'shine');
            ball(gold,0,.247,.245,.049,.042,.05,'shine');
            return;
          }
        }
        const boot=mom?0xa9532e:dad?0x793825:0xf7f1de;
        const sole=curls?0x6588a5:0x482832;
        if(dad||mom)cyl(mom?0x273450:0xb38c68,0,.763,0,.157,.803,undefined,.208,16);
        box(sole,0,.088,.081,.406,.17,.626,.082);
        box(boot,0,.235,.081,.399,.271,.606,.131);
        cyl(boot,0,.36,0,.194,.249,undefined,.192,20);
        ring(mom?pearl:light,0,.456,0,.166,.043);
        if(dad||curls) {
          for(let j=0;j<2;j++)tube(pearl,.014,[[-.09,.357+j*.051,.191-j*.023],[0,.37+j*.053,.215-j*.023],[.09,.357+j*.051,.191-j*.023]]);
        }else for(const x of [-.087,0,.087])ball(pearl,x,.47,.147,.058,.07,.054);
      });
    }
  }
  function clothes(){
    if(dress){
      // A full, flared skirt, tiny waist seam, cap sleeves and neckline piping.
      const cut=[[0,.558],[.627,.558],[.682,.584],[.677,.664],[.585,.93],[.458,1.25],[.419,1.411],[.477,1.768],[.417,1.947],[.329,2.047],[0,2.082]];
      put(new T.LatheGeometry(cut.map(p=>new T.Vector2(...p)),36),coat,xform(0,0,0).scale(V(jacketWidth,1,.822)));
      cyl(skin,0,2.109,0,.245,.348);
      belt(light,.646,.674,.021);
      belt(trim,1.38,.421,.05);
      belt(light,1.417,.419,.019);
      belt(pearl,2.026,.325,.033);
      if(blonde){
        for(const [y,r,n] of [[.786,.644,11],[1.096,.537,9],[1.686,.473,8]]){
          for(let j=0;j<n;j++){
            const a=2*PI*(j+(n===9?.5:0))/n;
            flower(r*jacketWidth*sin(a),y,r*.822*cos(a),a,[pearl,0xff9a92,light][j%3]);
          }
        }
      }else{
        tube(gold,.012,[[-.206,2.011,.234],[-.131,1.864,.343],[0,1.779,.399],[.131,1.864,.343],[.206,2.011,.234]],'shine');
        ball(snow,0,1.769,.411,.046,.06,.026,'shine');
        for(let k=0;k<14;k++){
          const a=PI*k/7;
          ball(pearl,.661*jacketWidth*sin(a),.714,.661*.822*cos(a),.018);
        }
      }
      return;
    }
    const profile=[[0,.94],[.365,.941],[.45,.962],[.492,1.076],[.51,1.361],[.476,1.764],[.438,1.937],[.344,2.043],[0,2.1]];
    put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),coat,xform(0,0,0).scale(V(jacketWidth,1,.822)));
    cyl(skin,0,2.14,0,.235,.371);
    belt(trim,1,.431,.056);
    belt(light,1.074,.461,.017);
    if(mom){
      // Powder-blue jersey peeking out of a thick, folded shawl collar.
      ball(0x9ed8f4,0,1.638,.332,.274,.547,.121);
      for(const s of side) {
        sweep(coat,[[.311*s,2.161,-.13],[.423*s,2.013,.11],[.343*s,1.878,.292],[.279*s,1.589,.406],[.207*s,1.31,.412],[.162*s,1.011,.372]],
          [.093,.157,.132,.121,.107,.074]);
        for(let j=0;j<10;j++){
          const x=s*(.176+j*.022),y=1.048+j*.097,z=.391+.049*sin(j*.34)-.007*j;
          sweep(trim,[[x-.088*s,y+.022,z+.036],[x,y,z+.119],[x+.083*s,y-.026,z+.046]],[.009,.017,.009]);
        }
      }
      for(const y of [1.17,1.409,1.653])ball(0xd49a5a,-.171,y,.49,.041,.041,.023,'shine');
      star(0,1.723,.456,.065);
    }
    if(dad){
      belt(coat,2.003,.294,.122);
      box(0x9da3ab,0,1.483,.411,.025,.854,.021,.01);
      tube(0x9da3ab,.014,[[0,1.883,.413],[0,1.967,.371],[0,2.042,.328]]);
      box(0xaeb5bf,0,1.907,.426,.075,.12,.032,.012,'shine');
      for(const s of side){
        tube(0x4d5263,.019,[[s*.498,1.16,.227],[s*.396,1.347,.331],[s*.311,1.41,.367]]);
        tube(0x545565,.018,[[s*.498,1.787,.231],[s*.418,1.889,.253],[s*.386,1.96,.184]]);
      }
      place(-.299,1.733,.361,0,-.362,0,()=>{
        for(let i=0;i<3;i++)place(0,0,0,0,0,i*PI/3,()=>{
          box(gold,0,0,0,.021,.204,.018,.008,'shine');
          for(const d of side)for(const e of side)place(e*.019,d*.066,.002,0,0,-d*e*.695,()=>box(gold,0,0,0,.015,.055,.012,0));
        });
        ball(gold,0,0,.011,.031,.031,.018,'shine');
      });
    }
    if(blue||curls){
      const n=curls?22:18;
      for(let j=0;j<n;j++){
        const a=(j+.5)*PI*2/n;
        tube(curls?pearl:0xf9fcff,curls?.015:.009,profile.slice(2,8).map(([r,y])=>[r*jacketWidth*sin(a),y,r*.827*cos(a)]));
      }
      box(trim,0,1.433,.415,.072,.711,.027,.012);
      for(let i=0;i<4;i++)ball(pearl,0,1.138+i*.21,.441,.021,.021,.013);
      ball(skin,0,2.006,.298,.191,.159,.075);
      for(const s of side){
        const lapel=new T.Shape().moveTo(-.142,0).lineTo(.158,0).lineTo(.06,-.246).closePath();
        put(new T.ExtrudeGeometry(lapel,{depth:.044,bevelSegments:2,bevelSize:.012,bevelThickness:.014}),curls?0xb3d6f0:0x1b385e,xform(.179*s,2.093,.306,-.381,.505*s,.229*s));
        tube(snow,.014,[[.286*s,2.109,.251],[.132*s,1.985,.379],[.024*s,1.789,.414]]);
      }
    }
  }

  function arms(){
    for(const s of side){
      const wave=(blue&&s<0)||(mom&&s>0)||(braid&&s<0);
      const hold=(blonde&&s>0)||(curls&&s<0)||(dad&&s>0);
      const start=[.336*jacketWidth*s,1.817,-.013], elbow=[.633*s,1.445,.022],wrist=[(dress?.735:.58)*s,1.099,.123];
      if(wave){elbow.splice(0,3,(braid?1.077:.944)*s,1.527,braid?.339:.146);wrist.splice(0,3,(braid?1.221:1.079)*s,2.023,braid?.629:.323);}
      if(hold){elbow.splice(0,3,.674*s,1.451,.119);wrist.splice(0,3,.433*s,1.542,.61);}
      if(curls&&!hold){elbow.splice(0,3,.66*s,1.407,.072);wrist.splice(0,3,.343*s,1.236,.381);}
      const dir=V(...wrist).sub(V(...elbow)).normalize();
      const bend=V(...elbow).addScaledVector(dir,.115);
      const short=dress||blue||curls;
      if(short){
        const shoulder=V(...start), upper=V(...elbow).sub(shoulder);
        const cuff=shoulder.clone().addScaledVector(upper,dress?.498:.712);
        const middle=shoulder.clone().lerp(cuff,.51);
        sweep(skin,[middle.toArray(),elbow,bend.toArray(),wrist],[.132,.134,.127,.119,.103]);
        ball(skin,...elbow,.132);
        sweep(coat,[start,middle.toArray(),cuff.toArray()],[.16,.197,.17]);
        ball(coat,...middle.toArray(),.182,.181,.18);
        const seam=new T.Quaternion().setFromUnitVectors(V(0,1,0),upper.normalize());
        put(new T.CylinderGeometry(.176,.17,.056,18),light,new T.Matrix4().makeRotationFromQuaternion(seam).setPosition(cuff));
      }else{
        sweep(coat,[start,elbow,bend.toArray(),wrist],[.169,.19,.187,.173,.142]);
        ball(coat,...elbow,.193);
      }
      const spin=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir);
      const old=frame;
      frame=frame.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(spin).setPosition(...wrist));
      if(!short)cyl(trim,0,0,0,.167,.131);
      if(blue&&wave){
        cyl(0x323039,0,.028,0,.183,.147);
        ball(0x494957,0,.041,.177,.133,.133,.053,'shine');
        ball(0x121f29,0,.041,.202,.107,.107,.042);
        tube(pearl,.011,[[-.042,.077,.242],[0,.037,.244],[.055,.075,.239]]);
      }
      if(!short)ring(light,0,.021,0,.165,.016);
      else cyl(skin,0,.038,0,.111,.147);
      if(dress)ring(gold,0,.009,0,.117,.015,'shine');
      const glove=skin;
      if(wave){
        ball(glove,0,.189,0,.152,.156,.11);
        for(let i=0;i<4;i++) {
          const x=(i-1.5)*.075;
          place(x,.331-.013*(i-1.4)**2,0,0,0,-x*1.67,()=>ball(glove,0,0,0,.04,.111,.048));
        }
        place(-s*.143,.172,0,0,0,s*.63,()=>ball(glove,0,0,0,.066,.113,.061));
      }else{
        ball(glove,0,.209,0,.152,.18,.152);
        ball(glove,.127*s,.155,0,.076,.101,.076);
      }
      frame=old;
      if(hold){
        const [x,y,z]=wrist;
        if(blonde){
          box(fern,x-.101,y+.301,z+.148,.414,.366,.383,.04);
          box(gold,x-.101,y+.301,z+.148,.068,.379,.395,.017);
          box(gold,x-.101,y+.301,z+.148,.422,.38,.063,.012);
          for(const d of side)place(x-.101+d*.064,y+.528,z+.162,0,0,d*.802,()=>ball(gold,0,0,0,.052,.099,.045,'shine'));
        } else if(curls){
          ball(snow,x+.131,y+.246,z+.135,.225);
          ball(ice,x+.238,y+.16,z+.284,.047);
        }else{
          cyl(red,x-.058,y+.253,z+.109,.178,.341,'paint',.199);
          ring(pearl,x-.058,y+.413,z+.109,.194,.015);
          cyl(0x623523,x-.058,y+.426,z+.109,.177,.031);
          star(x-.058,y+.277,z+.298,.087,pearl);
          put(new T.TorusGeometry(.102,.026,8,20),red,xform(x+.119,y+.264,z+.11));
        }
      }
    }
  }

  // Each face has an individual profile from forehead down to chin. Draw
  // expressions on that surface so the paint still hugs it as the figure turns.
  const [breadth,chin,jaw,cheek,eyeSpacing,eyeW,eyeH]={
    blue:[.632,.795,-.086,.027,.239,.104,.094],
    curls:[.694,.68,-.089,.06,.259,.122,.127],
    blonde:[.669,.712,-.153,.031,.257,.122,.13],
    braid:[.658,.735,-.13,.037,.246,.122,.106],
    pine:[.738,.726,.09,.024,.255,.111,.093],
    berry:[.709,.707,.021,.051,.25,.112,.088]
  }[style];
  function width(y){
    return breadth*(1+jaw*Math.max(-y/chin,0)+cheek*Math.exp(-((y+.228)**2)/.021));
  }
  function skinZ(x,y){
    const t=y/(y>0?(dad?.791:blue?.785:.717):chin);
    return .642*Math.sqrt(Math.max(0,1-(x/width(y))**2-t*t));
  }
  function paint(c,path,r,depth=.012){
    sweep(c,path.map(([x,y])=>[x,y,skinZ(x,y)+depth]),r);
  }
  function ribbon(c,span,curve,depth){
    const g=new T.PlaneGeometry(1,1,28,4),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const t=p.getX(i)*2,x=span*t;
      const y=curve(t,p.getY(i)+.5)+p.getY(i)*.00025;
      p.setXYZ(i,x,y,skinZ(x,y)+depth);
    }
    g.computeVertexNormals();put(g,c);
  }
  function smile(){
    // Raised cheeks, crooked grins, dimple creases and individually shaped smiles.
    const [span,y,upturn,opening,slant,teeth]={
      blue:[.213,-.356,.056,.055,.006,.797],
      curls:[.174,-.291,.049,.117,.016,.31],
      blonde:[.181,-.308,.036,.09,-.008,.66],
      braid:[.166,-.321,.042,.025,.009,0],
      pine:[.211,-.342,.057,.086,.003,.74],
      berry:[.218,-.313,.057,.101,-.009,.78]
    }[style];
    const top=t=>y+upturn*t*t+slant*t;
    const inside=(t,u)=>top(t)-u*opening*(1-t*t);
    const lip=braid?0xe17077:girl?0xb0444a:0x993e32;
    ribbon(lip,span,(t,u)=>inside(t,1-u)+(.012*u-.021*(1-u))*(1-Math.pow(t,8)),.008);
    ribbon(braid?0xb54855:0x62212c,span,(t,u)=>inside(t,1-u),.012);
    if(teeth)ribbon(0xfff7e7,span*.962,(t,u)=>inside(t*.962,(1-u)*teeth+.04),.016);
    if(curls)ribbon(0xec7478,span*.52,(t,u)=>inside(t*.52,1-.28*(1-t*t)*u),.018);
    for(const s of side){
      const x=span*s,yy=top(s);
      paint(lip,[[x-.035*s,top(s*.82)-.002],[x,yy],[x+.015*s,yy+.016]],[.009,.015,.001]);
      if(dad||mom)paint(0xda8362,[[x+.02*s,yy+.035],[x+.034*s,yy+.008],[x+.041*s,yy-.029]],[.002,.007,.001]);
    }
  }
  function face(){
    const surface=new T.SphereGeometry(1,52,38);
    const p=surface.attributes.position;
    for(let i=0;i<p.count;i++){
      const y=p.getY(i)*(p.getY(i)<0?chin:dad?.791:blue?.785:.717);
      p.setXYZ(i,p.getX(i)*width(y),y,p.getZ(i)*.642);
    }
    surface.computeVertexNormals();
    // The sphere's two unreferenced seam vertices still need unit normals.
    surface.attributes.normal.setXYZ(52,0,1,0);
    surface.attributes.normal.setXYZ(p.count-53,0,-1,0);
    put(surface,skin);
    for(const s of side){
      ball(skin,breadth*s,-.034,.009,.126,.151,.089);
      ball(0xe69176,(breadth+.028)*s,-.048,.076,.061,.087,.041);
      if(mom){
        ball(gold,.72*s,-.141,.116,.045,.047,.039,'shine');
      }
      const x=eyeSpacing*s,y=dad?-.069:braid?-.041:blonde?-.066:-.045;
      place(x,y,skinZ(x,y),.071,.363*s,s*(braid?.169:blonde?.092:dad?-.094:.022),()=>{
        const iris=eyeH*.887;
        const px=-s*.012+(curls?.011:0);
        ball(dark,0,.005,0,eyeW+.009,eyeH+.006,.047);
        ball(snow,0,-.003,.009,eyeW,eyeH,.046);
        ball(0x232036,px,.003,.039,iris,iris,.036);
        ball(eyes,px,.001,.051,iris*.892,iris*.901,.035);
        ball(0x151224,px,.008,.068,iris*.685,iris*.721,.033);
        ball(snow,px-.024,.047,.093,.025,.025,.012,'glow');
        ball(pearl,px+.033,-.028,.088,.011,.011,.006,'glow');
        if(girl)for(let i=0;i<3;i++)
          sweep(dark,[[s*eyeW*.55,.086-i*.013,.024],[s*(eyeW*.945+i*.011),.088-i*.02,.023],[s*(eyeW+.022+i*.009),.126-.034*i,.019]],[.009,.015,.001]);
      });
      const brow=blonde?0xa26b45:curls?0x86512f:dad?0x94816e:mom?0xb0794c:blue?0x775237:0x8f603a;
      const raise=(curls?.029:blue?.018:braid?.009:.004)*s;
      paint(brow,[[.129*s,(dad?.121:curls?.14:blue?.118:.164)+raise],[.218*s,(girl?.201:.166)+raise],[.302*s,(braid?.215:dad?.151:blue?.196:.18)+raise],[.393*s,(dad?.103:blue?.097:.125)+raise]],[.01,braid?.014:girl||dad?.019:.03,braid?.011:girl||dad?.015:.022,.002]);
      const cx=.37*s,cy=dad?-.212:-.218;
      place(cx,cy,skinZ(cx,cy)-.013,.271,.528*s,-.133*s,()=>ball(mom?0xf2817a:braid?0xf58285:girl?0xf18d80:blue?0xf3af8c:0xee9878,0,0,0,mom?.116:dad?.101:.091,mom?.061:.05,.024));
      if(curls||blonde)for(let i=0;i<4;i++){
        const qx=s*(.219+.048*i),qy=-.165-.015*(i%2)-.003*i;
        ball(0xb56748,qx,qy,skinZ(qx,qy)+.016,.011);
      }
      if(dad||mom)paint(0xd88761,[[.363*s,-.113],[.415*s,-.098],[.437*s,-.081]],[.002,.009,.001]);
    }
    ball(skin,0,-.112,.623,dad?.067:.047,blue?.127:dad?.115:.089,blue?.064:.046);
    ball(0xf6a884,0,blue?-.204:-.171,.645,dad?.093:curls?.066:.058,dad?.072:.052,dad?.083:.064);
    smile();
  }

  function hairline(){
    // The hairline follows the temples round to the nape, leaving ears exposed.
    const coords=[],idx=[],steps=40,layers=12;
    for(let k=0;k<=steps;k++){
      const a=dad?1.34+(2*PI-2.68)*k/steps:k*PI*2/steps;
      const front=Math.max(0,cos(a));
      const lower=dad?1.56+Math.max(0,-cos(a))*.56:
        1.56-front*(blue?.663:.523)+Math.max(0,-cos(a))*(blue?.882:.742);
      const upper=dad?1.168+.263*cos(a):.001;
      for(let j=0;j<=layers;j++){
        const b=upper+(lower-upper)*j/layers;
        const x=(dad?.748:blue?.692:.732)*sin(b)*sin(a),y=(dad?.739:blue?.832:.776)*cos(b),z=(dad?.66:.705)*sin(b)*cos(a);
        coords.push(x,y,z);
        if(k<steps&&j<layers) {
          const q=k*(layers+1)+j;
          idx.push(q,q+1,q+layers+1,q+1,q+layers+2,q+layers+1);
        }
      }
    }
    const cap=new T.BufferGeometry();
    cap.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    cap.setIndex(idx);cap.computeVertexNormals();put(cap,hair);
  }
  function boysHair(){
    if(dad){
      for(const s of side) {
        ball(hair,s*.69,.091,-.122,.067,.18,.272);
        for(let n=0;n<4;n++) {
          const y=.057+n*.047;
          sweep(locks,[[s*.681,y,.188],[s*.744,y-.019,.016],[s*.711,y-.099,-.205],[s*.593,y-.164,-.387]],[.008,.016,.013,.001]);
        }
      }
      return;
    }
    if(curls){
      for(let j=0;j<2;j++){
        const n=j?8:13,r=j?.409:.583;
        for(let i=0;i<n;i++){
          const a=(i+.21)*2*PI/n;
          const d=(.18+.041*cos(i*3+j))*(1-.27*Math.abs(sin(a))),y=(j?.638:.461)+.055*cos(5*a)+.047*Math.abs(sin(a));
          place(sin(a)*r,y,cos(a)*r,0,a,i*.713,()=>{
            ball(i%3?0xb87945:0xbf8646,0,0,0,d*1.14,d,d);
            sweep(locks,[[-d*.75,.056,.034],[-d*.428,.119,d*.627],[d*.316,.097,d*.87],[d*.588,.017,d*.781],[.025,-.071,.91*d]],[.006,.027,.042,.026,.002]);
          });
        }
      }
      ball(hair,0,.729,0,.302,.183,.281);
      for(const s of side) {
        ball(hair,.63*s,.211,.175,.077,.178,.168);
        ball(0xad7039,.571*s,.332,.351,.116,.119,.116);
      }
      return;
    }
    // Wind-brushed quiff, short temple locks and a longer flicked-out nape.
    for(let j=0;j<7;j++){
      const x=-.397+.125*j,k=1-Math.abs(j-2.3)*.166+.218*cos(j*2.91),tip=.1*sin(j*2.24);
      const sweepPath=[
        [x,.414+.084*k,.412+.065*k],[x-.086,.549+.095*k,.446],
        [x+.087,.665+.139*k,.281],[x+.18,.726+.129*k,-.02],[x+.174+tip,.731+.037*k,-.232]
      ];
      sweep(j%2?0xa76c3b:hair,sweepPath,[.073,.123,.152,.106,.004]);
      sweep(locks,sweepPath.map(([x,y,z],i)=>[x-.051,y+[0,.025,.106,.092,.011][i],z+[.043,.107,.074,.012,.028][i]]),[.002,.025,.029,.016,.001]);
    }
    for(const d of side){
      sweep(0x66412b,[[.306*d,.576,.089],[.474*d,.456,.224],[.576*d,.176,.241],[.573*d,.049,.234]],[.157,.139,.083,.013]);
      sweep(locks,[[.348*d,.664,.207],[.536*d,.491,.305],[.611*d,.241,.284],[.589*d,.117,.269]],[.003,.03,.022,.002]);
      for(let j=0;j<4;j++){
        const u=.552-j*.084;
        const path=[[u*d,.302,-.24-j*.064],[u*d,.024,-.33-j*.071],[(u+.058)*d,-.177,-.301-j*.068],[(u+.172)*d,-.214-.061*j,-.33-j*.113]];
        sweep(j%2?0x7e502e:0x705138,path,[.101,.169,.123,.003]);
        sweep(locks,path.map(([x,y,z],k)=>[x+d*[.09,.149,.09,.008][k],y,z-.025]),[.004,.019,.023,.001]);
      }
    }
  }
  function girlsHair(){
    if(mom){
      // Soft honey-brown hair, swept behind one ear. The opposite side falls
      // over the shoulder in long, curved strands with a warm golden highlight.
      for(const s of side){
        for(let j=0;j<3;j++){
          const r=.039*j;
          const part=[[-.15,.694,.281-r],[-.113+s*.233,.597,.425-r],
            [s*(.493+r),.461,.435-r],[s*(.61+r),.232,.322-r]];
          if(s<0)part.push([-.682,.098,-.087],[-.543,-.154,-.317],[-.489,-.481,-.452]);
          else part.push([.588+r,-.176,.211-r],[.527+r,-.593,.237-r],[.398+r,-.827,.382-r],[.254+r,-1.093+.115*j,.466-r]);
          sweep(j===0?0xc78b4b:hair,part,s<0?[.092,.128,.104,.08,.046]:[.095,.144,.152,.132,.094,.008]);
          sweep(locks,part.map(([x,y,z],k)=>[x+s*.018,y+(k<3?.051:0),z+[.048,.116,.118,.106,.114,.116,.081,.009][k]]),[.003,.026,.021,.015,.004]);
        }
      }
      for(let j=-5;j<=5;j++){
        const x=.117*j,z=-.535+.013*j*j;
        sweep(j%2?hair:0xb77b42,[[x,.436,z*.58],[x,.057,z],[x*.99,-.409,z-.028],[x*.809,-.861+.072*sin(j),z*.714],[x*.832,-1.016+.066*cos(j),z*.731]],[.089,.172,.134,.094,.006]);
      }
      return;
    }
    for(const s of side){
      const end=blonde?.604:.628;
      const glow=blonde?0xffdb92:0xe9af6e;
      // Center-parted hair sweeps from crown over each temple.
      sweep(hair,[[s*.034,.614,.297],[s*.165,.578,.424],[s*.47,.412,.441],[s*.613,.153,.306],[s*end,-.314,.009]],[.057,.176,.182,.121,.03]);
      for(let i=0;i<3;i++){
        sweep(i===1?glow:locks,[[s*.032,.684+i*.035,.387-i*.094],[s*.232,.611+i*.037,.568-i*.075],
          [s*.513,.464+i*.05,.601-i*.119],[s*.672,.206,.414-i*.097],[s*.682,-.106,.19-i*.063]],[.002,.025,.028,.017,.002]);
      }
      if(blonde){
        ball(gold,s*.614,-.132,.529,.043,.048,.046,'shine');
        put(new T.TorusGeometry(.055,.017,7,15),gold,xform(s*.612,-.208,.545,0,.398*s),'shine');
        for(let j=0;j<3;j++){
          const z=.292-j*.282;
          const lock=[[s*.481,.33,z],[s*(.575+j*.018),-.17,z],[s*(.479+j*.05),-.574,z+.047],
            [s*(.432+j*.041),-.782,z+.102],[s*(.424+j*.02),-1.138+.117*j,z+.146]];
          sweep(hair,lock,[.173,.231,.211,.154,.019]);
          sweep(locks,lock.map(([x,y,z],k)=>[x+s*(k>3?.016:.043),y,z+[.139,.211,.196,.141,.011][k]]),[.005,.043,.039,.028,.004]);
        }
      }
    }
    if(blonde) {
      for(let k=-3;k<=3;k++){
        const x=k*.157,z=-.516+k*k*.021;
        sweep(k%2?hair:0xeeb76b,[[x,.497,z*.5],[x,.01,z],[x*.86,-.686,z],[x*.86,-.839,z*.856],[x*.93,-1.045+.051*sin(k),z]],[.103,.229,.19,.135,.003]);
      }
    }else if(braid){
      // The stable list key survives hairstyle changes. Loose S-waves fall on
      // both sides, with light-catching strands through the center part.
      for(const d of side){
        for(let i=0;i<4;i++){
          const x=.586+.037*i, z=.289-.142*i, endY=-1.306+i*.079+d*.034;
          const locksPath=[
            [d*.408,.423,z],[d*x,.151,z],[d*(x-.049),-.144,z+.023],
            [d*(x+.018),-.415,z+.063],[d*(x-.151),-.643,z+.074],
            [d*(x-.222),-.804,z+.109],[d*(x-.178),-.984,z+.155],
            [d*(x-.238),endY+.106,z+.118],[d*(x-.216),endY,z+.133]
          ];
          const radii=[.133,.19,.171,.154,.135,.117,.098,.041,.004];
          sweep(i%2?0xc68847:hair,locksPath,radii);
          const highlight=locksPath.map(([x,y,z],n)=>[x+d*.024,y,z+radii[n]*.917]);
          sweep(i?0xd6a259:locks,highlight,[.003,.029,.023,.033,.019,.003]);
        }
      }
      for(let j=-5;j<=5;j++){
        const x=.117*j,z=-.543+.015*j*j;
        sweep(j%2?hair:0xc28750,[[x,.42,z*.623],[x,.02,z],[x+.037,-.347,z-.031],
          [x*.97,-.555,z-.067],[x*.78,-.773,z*.713],[x*.896,-.949,z*.732],[x*.802,-1.168+.045*sin(j),z*.722]],
          [.106,.178,.154,.128,.111,.084,.006]);
      }
    }
  }

  frame.makeScale(.91,.806,.927);
  boots();clothes();arms();
  frame.identity();
  place(0,1.667+chin*1.373,0,-.056,.114,tilt,()=>{
    frame.scale(V(1.417,1.373,1.373));
    face();hairline();
    if(girl)girlsHair();
    else boysHair();
  });
  return done();
}


