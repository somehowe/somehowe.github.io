import {quiff} from './quiff.js?v=4';
import {locksFor} from './locks.js?v=4';
import {sculptFace,chinFor} from './sculpt.js?v=4';
import * as T from './three.module.min.js';

// These holiday figures are solid models, with painted details on both sides.
// Bake transforms and paint into vertex attributes, grouping by surface finish.
const V = (x,y,z) => new T.Vector3(x,y,z);
const {PI,sin,cos} = Math;
const red=0xb51127;
const gold=0xf6af32, snow=0xfff9ed, ice=0xabc8da;

export function createFigure(style,portrait=false,inGroup=false) {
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
    const {position:p,normal:n,color:tint}=geo.attributes;
    color.setHex(c);
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(transform);
      normal.fromBufferAttribute(n,i).applyNormalMatrix(nm);
      buf.p.push(point.x,point.y,point.z);
      buf.n.push(normal.x,normal.y,normal.z);
      if(tint)buf.c.push(tint.getX(i),tint.getY(i),tint.getZ(i));
      else buf.c.push(color.r,color.g,color.b);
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
        : new T.MeshPhongMaterial({vertexColors:true,shininess:finish==='eye'?65:finish==='shine'?40:14,
          specular:finish==='eye'?0x373541:finish==='shine'?0x908678:0x1b1613});
      style.name=finish;
      const figurePart=new T.Mesh(geo,style);
      figurePart.name=finish;
      g.add(figurePart);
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
  const fern=0x006b51,pearl=0xfff3d9;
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

  const chin=chinFor(style);
  function face(){sculptFace({style,T,V,ball,place,put,xform,sweep,skin,gold})}

  frame.makeScale(.655,.518,.66);
  boots();clothes();arms();
  frame.identity();
  place(0,1.007+chin*1.373,0,inGroup?-.193:-.057,.075,tilt*.66,()=>{
    frame.scale(V(blue?1.392:1.417,1.373,1.373));
    face();
    if(blue)quiff({T,V,put,portrait,sweep,ball,place,xform});
    else locksFor({style,T,put,sweep,ball,place,xform,V,hair,locks,gold});
  });
  return done();
}


