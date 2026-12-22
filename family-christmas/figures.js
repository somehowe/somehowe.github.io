import {quiff} from './quiff.js?v=5';
import {locksFor} from './locks.js?v=5';
import {sculptFace,chinFor} from './sculpt.js?v=6';
import * as T from './three.module.min.js';

// These holiday figures are solid models, with painted details on both sides.
// Bake transforms and paint into vertex attributes, grouping by surface finish.
const V = (x,y,z) => new T.Vector3(x,y,z);
const {PI,sin,cos} = Math;
const red=0xb51127;
const gold=0xf6af32, snow=0xfff9ed, ice=0xabc8da;

const skinMaps=new Map();
export function setSkinMap(key,texture){skinMaps.set(key,texture)}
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
      if(finish.startsWith('complexion-')){
        const uv=[];
        for(let j=0;j<=158;j++)for(let i=0;i<=172;i++)uv.push(i/172,j/158);
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        geo.deleteAttribute('color');
        const material=new T.MeshPhongMaterial({map:skinMaps.get(finish.slice(11))||null,shininess:13,specular:0x0e0c0d});
        material.name=finish;
        const skull=new T.Mesh(geo,material);skull.name=finish;g.add(skull);
        continue;
      }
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
    curls:  [0x12543f,0x063528,0xa1c6aa,0x995c31,0xd19354,0xffcc9f],
    blonde: [0x069f9f,0x057579,0x8de8e3,0xe6ae63,0xffde97,0xffccad],
    braid:  [0x99cde8,0x6da8c8,0xe6f6fe,0xac6a35,0xecaf67,0xffc59e],
    pine:   [0x1a1b24,0x0a0c16,0x838795,0x57535e,0x929098,0xfac299],
    berry:  [0xfff1d9,0xdfc8a2,0xfff8ef,0xb87c43,0xe2ab63,0xffc7a1]
  };
  if(!Object.hasOwn(palette,style))style='blue';
  const [coat,trim,light,hair,locks,skin]=palette[style];
  const blue=style==='blue', curls=style==='curls', blonde=style==='blonde';
  const braid=style==='braid', dad=style==='pine', mom=style==='berry';
  const jeans=blonde||braid;
  const fern=0x006b51,pearl=0xfff3d9;
  const jacketWidth=dad?1.26:jeans?.949:blue?.91:curls?1.049:1;
  const side=[-1,1];
  const tilt=blue?.019:curls?.092:blonde?.157:braid?.046:dad?.009:.205;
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
  // Ankle boots, shearling cuffs and low trainers use the same planted sole.
  function winterBoot(s,shift){
    const trouser=blue?0x7f5536:curls?0xbda37a:blonde?0x182942:0x223f64;
    const leather=blue?0x874929:curls?0xfffcf5:blonde?0xe3cca6:0xefe3cc;
    const welt=blue?0x4d3026:curls?0xdce3e8:blonde?0xb78b60:0x97714d;
    const lace=blue?0xb4885c:0xfffbef;
    const bootTop=blonde?.551:curls?.34:.471;
    // Shape the thighs in towards the hip so the patterned hem stays clear.
    const pant=new T.CylinderGeometry(jeans?.202:.214,jeans?.133:.17,.86,18,5);
    const leg=pant.attributes.position;
    for(let i=0;i<leg.count;i++){
      const f=T.MathUtils.smoothstep(leg.getY(i),-.023,.304);
      leg.setXYZ(i,leg.getX(i)-s*.063*f,leg.getY(i),leg.getZ(i)-shift*f);
    }
    put(pant,trouser,xform(0,.75,0));
    if(!jeans){
      cyl(blue?0x68442d:0xa58c63,0,bootTop+.028,0,.176,.078,undefined,.181,18);
      ring(trouser,0,bootTop+.061,0,.173,.013);
    }else{
      tube(0x52627e,.006,[[s*.151,.54,0],[s*.167,.728,0],[s*.151,.885,-shift*.5],[s*.129,.978,-shift*.88]]);
    }
    box(curls?0xd9dedc:0x473831,0,.048,.084,.397,.094,.61,.045);
    box(welt,0,.092,.084,.404,.059,.618,.028);
    box(leather,0,.189,.086,.393,.212,.6,.101);
    cyl(leather,0,(bootTop+.194)*.5,0,.199,bootTop-.194,undefined,.177,18);
    if(blonde){
      // A softly scalloped fleece cuff over the suede shaft.
      const fleece=new T.TorusGeometry(.18,.049,7,42);
      const p=fleece.attributes.position;
      for(let i=0;i<p.count;i++){
        const a=Math.atan2(p.getY(i),p.getX(i)),f=1+.033*cos(14*a);
        p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*1.48*f);
      }
      fleece.computeVertexNormals();
      put(fleece,0xfff1d6,xform(0,.525,0,PI/2));
      tube(0xc9a57c,.009,[[.185*s,.451,0],[.195*s,.301,.012],[.196*s,.217,.067]]);
    }else{
      ring(blue?0x563223:curls?0xd4dedf:0xd1b994,0,bootTop-.021,0,.17,.025);
      if(curls)box(0xe3ede9,0,.205,-.194,.276,.132,.058,.025);
      // Slope the tongue from the vamp up to the ankle, with the laces
      // following that surface all the way to the eyelets at either side.
      const pitch=curls?.208:.897;
      place(0,curls?.293:.341,curls?.202:.218,pitch,0,0,()=>{
        box(leather,0,-.024,0,.213,.065,curls?.212:.255,.017);
        for(let j=-1;j<=1;j++){
          const z=(curls?.049:.071)*j;
          tube(lace,.011,[[-.091,.003,z],[0,.017,z+.007],[.091,.003,z]]);
        }
      });
      if(!curls){
        tube(welt,.008,[[-.175,.235,.27],[-.116,.278,.297],[0,.293,.302],[.116,.278,.297],[.175,.235,.27]]);
      }
    }
  }

  function boots(){
    for(const s of side) {
      const x=(dad?.227:.237)*s,shift=((s===1)===blue||blonde&&s===1)?.087:-.025;
      place(x,0,shift,0,.164*s,0,()=>{
        if(!dad&&!mom)return winterBoot(s,shift);
        const boot=mom?0xa9532e:0x793825;
        cyl(mom?0x273450:0xb38c68,0,.763,0,dad?.146:.157,.803,undefined,dad?.191:.208,16);
        box(0x482832,0,.088,.081,.406,.17,.626,.082);
        box(boot,0,.235,.081,.399,.271,.606,.131);
        cyl(boot,0,.36,0,.194,.249,undefined,.192,20);
        ring(mom?pearl:light,0,.456,0,.166,.043);
        if(dad) {
          for(let j=0;j<2;j++)tube(pearl,.014,[[-.09,.357+j*.051,.191-j*.023],[0,.37+j*.053,.215-j*.023],[.09,.357+j*.051,.191-j*.023]]);
        }else for(const x of [-.087,0,.087])ball(pearl,x,.47,.147,.058,.07,.054);
      });
    }
  }

  // Curved stitch charts. Adjacent stitches in a row share a continuous
  // strip of triangles that hugs the torso from the chest to the back.
  function knitwear(profile){
    const tau=2*PI;
    const radius=y=>{
      let i=1;
      while(i<profile.length-1&&profile[i][1]<y)i++;
      const [r0,y0]=profile[i-1],[r1,y1]=profile[i];
      return r0+(r1-r0)*(y-y0)/(y1-y0);
    };
    function mapped(a,y,depth){
      const r=radius(y)+depth;
      return [r*jacketWidth*sin(a),y,r*.822*cos(a)];
    }
    const flake=[
      '......#......',
      '.#...###...#.',
      '..#..###..#..',
      '...#..#..#...',
      '....#.#.#....',
      '.##..###..##.',
      '######.######',
      '.##..###..##.',
      '....#.#.#....',
      '...#..#..#...',
      '..#..###..#..',
      '.#...###...#.',
      '......#......'
    ];
    const sprig=['...#...','.#.#.#.','..###..','#######','..###..','.#.#.#.','...#...'];
    const deer=[
      '..........#...#..',
      '.........##.#.#..',
      '.........####.#..',
      '...........###...',
      '...........####..',
      '..........#######',
      '.........####....',
      '##.....#####.....',
      '.##########......',
      '..#########......',
      '..#########......',
      '..###...###......',
      '.##.#...#.#......',
      '.#..#..#..#......',
      '#...#..#...#.....'
    ];
    function row(pattern,cy,height,span,repeats,offset=0,color=pearl) {
      const pos=[],idx=[],h=height/pattern.length;
      for(let n=0;n<repeats;n++)for(let j=0;j<pattern.length;j++){
        const line=pattern[j],w=span/line.length,y=cy+height/2-h*j;
        let k=0;
        while(k<line.length){
          if(line[k]!== '#'){k++;continue}
          const start=k;
          while(line[k]==='#')k++;
          for(let u=start;u<=k;u++){
            const a=tau*(n+offset)/repeats+(u-line.length/2)*w,i=pos.length/3;
            pos.push(...mapped(a,y-h,.009),...mapped(a,y,.009));
            if(u<k)idx.push(i,i+2,i+1,i+1,i+2,i+3);
          }
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setIndex(idx);g.computeVertexNormals();put(g,color);
    }
    // Knit hem and contrasting two-colour yoke.
    cyl(skin,0,2.108,0,.228,.317);
    belt(trim,1.014,.444,.041);
    belt(light,1.074,.48,.014);
    belt(trim,1.962,.386,.042);
    if(braid){
      // Climbing pairs alternate which strand is on top at each crossing.
      for(let k=0;k<8;k++){
        const a=tau*k/8;
        for(const s of side){
          const p=[];
          for(let j=0;j<=22;j++){
            const f=tau*j/8;
            p.push(mapped(a+s*.064*sin(f),1.096+.036*j,.012+.014*s*cos(f)));
          }
          const path=new T.CatmullRomCurve3(p.map(v=>V(...v)));
          put(new T.TubeGeometry(path,26,.018,5,false),0xb9e0f3);
        }
      }
      for(const y of [1.178,1.403,1.628])row(sprig,y,.146,.314,8,.5,snow);
      tube(0xdbe5ed,.011,[[-.242,1.985,.284],[-.185,1.816,.38],[0,1.601,.452],[.185,1.816,.38],[.242,1.985,.284]],'shine');
      ball(0xc2d1e0,0,1.562,.451,.046,.067,.027,'shine');
      ball(snow,0,1.577,.474,.018,.024,.008,'shine');
      return;
    }
    const tops=curls?6:8;
    row(curls?deer:flake,1.407,.337,curls?.694:.626,tops);
    row(sprig,1.407,.144,curls?.268:.221,tops,.5);
    const diamond=['..#..','.#.#.','..#..'];
    for(const y of [1.153,1.664]){
      row(diamond,y,.065,tau/24,24,0,light);
      for(const d of [-1,1])belt(pearl,y+.048*d,radius(y+.048*d),.009);
    }
    row(sprig,1.806,.12,.243,14,.5);
    if(blue||curls){
      const shirt=curls?0xd5e6e9:0x477ab1;
      ball(shirt,0,1.925,.291,.192,.158,.089);
      for(const s of side){
        const lapel=new T.Shape().moveTo(-.119,0).lineTo(.134,0).lineTo(.046,-.235).closePath();
        put(new T.ExtrudeGeometry(lapel,{depth:.032,bevelSegments:1,bevelSize:.009,bevelThickness:.011}),shirt,xform(.15*s,2.017,.311,-.37,.486*s,.194*s));
        if(curls)for(const x of [.108,.157,.203])tube(0x83a8bf,.008,[[x*s,1.993,.36],[(x+.027)*s,1.909,.38],[(x+.044)*s,1.849,.384]]);
      }
    }
  }
  function clothes(){
    const profile=[[0,.94],[.365,.941],[.45,.962],[.492,1.076],[.51,1.361],[.476,1.764],[.438,1.937],[.344,2.043],[0,2.1]];
    put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),coat,xform(0,0,0).scale(V(jacketWidth,1,.822)));
    if(!dad&&!mom)return knitwear(profile);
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
  }

  function knittedSleeve(start,elbow,wrist) {
    // Ease the fabric into the bend instead of superimposing an elbow cap.
    const a=V(...start),b=V(...elbow),c=V(...wrist);
    const curve=new T.CatmullRomCurve3([a,a.clone().lerp(b,.58),
      b.clone().lerp(a,.085).lerp(c,.085),b.clone().lerp(c,.434),c]);
    const sleeve=new T.TubeGeometry(curve,20,1,16,false),p=sleeve.attributes.position;
    for(let j=0;j<=20;j++){
      const t=j/20,at=curve.getPointAt(t);
      const radius=.175+.018*sin(t*PI)-.031*t**4+.005*sin(13*PI*t)*t;
      for(let i=0;i<=16;i++){
        const id=j*17+i;
        point.fromBufferAttribute(p,id).sub(at).multiplyScalar(radius).add(at);
        p.setXYZ(id,point.x,point.y,point.z);
      }
    }
    put(sleeve,coat);
  }

  function arms(){
    for(const s of side){
      const wave=(blue&&s<0)||(mom&&s>0);
      const hold=(jeans&&s>0)||(curls&&s<0)||(dad&&s>0);
      const start=[(dad?.278:.336)*jacketWidth*s,1.817,-.013], elbow=[.633*s,1.445,.022],wrist=[(jeans?.735:dad?.627:.58)*s,1.099,.123];
      if(wave){elbow.splice(0,3,.944*s,1.527,.146);wrist.splice(0,3,1.079*s,2.023,.323);}
      if(hold){elbow.splice(0,3,.674*s,1.451,.119);wrist.splice(0,3,.433*s,1.542,.61);}
      if(dad&&hold){elbow.splice(0,3,.605,1.445,.12);wrist.splice(0,3,.409,1.465,.649);}
      if(braid&&hold)wrist.splice(0,3,.633,1.385,.552);
      if(curls&&hold)wrist.splice(0,3,-.603,1.405,.547);
      if(curls&&!hold){elbow.splice(0,3,.66*s,1.407,.072);wrist.splice(0,3,.343*s,1.236,.381);}
      const dir=V(...wrist).sub(V(...elbow)).normalize();
      const bend=V(...elbow).addScaledVector(dir,.115);
      if(dad||mom){
        sweep(coat,[start,elbow,bend.toArray(),wrist],dad?[.163,.171,.168,.157,.139]:[.169,.19,.187,.173,.142]);
        ball(coat,...elbow,dad?.173:.193);
      }else knittedSleeve(start,elbow,wrist);
      const spin=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir);
      const old=frame;
      frame=frame.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(spin).setPosition(...wrist));
      cyl(trim,0,0,0,.167,.131);
      if(!dad&&!mom){
        ring(pearl,0,-.105,0,.162,.015);
        ring(light,0,-.154,0,.168,.011);
        cyl(skin,0,.062,0,.124,.112);
      }
      if(blue&&wave){
        cyl(0x323039,0,.028,0,.183,.147);
        ball(0x494957,0,.041,.177,.133,.133,.053,'shine');
        ball(0x121f29,0,.041,.202,.107,.107,.042);
        tube(pearl,.011,[[-.042,.077,.242],[0,.037,.244],[.055,.075,.239]]);
      }
      if(!(blue&&wave))ring(light,0,.021,0,.165,.016);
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
        } else if(braid){
          place(x-.022,y-.035,z+.25,0,0,.204,()=>{
            const path=new T.CatmullRomCurve3([V(0,-.31,0),V(0,.16,0),V(0,.365,0),
              V(-.04,.454,0),V(-.124,.489,0),V(-.216,.445,0),V(-.236,.358,0)]);
            const cane=new T.TubeGeometry(path,72,.049,10,false);
            const colors=[],white=new T.Color(snow),berry=new T.Color(red);
            for(let j=0;j<=72;j++)for(let i=0;i<=10;i++){
              const c=(j+i*.9)%9<3.85?berry:white;
              colors.push(c.r,c.g,c.b);
            }
            cane.setAttribute('color',new T.Float32BufferAttribute(colors,3));
            put(cane,snow,undefined,'shine');
            ball(snow,0,-.31,0,.049);
            ball(snow,-.236,.358,0,.049);
          });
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

  const chin=chinFor();
  function face(){sculptFace({style,T,V,ball,place,put,xform,sweep,skin,gold})}

  frame.makeScale(.655,.518,.66);
  boots();
  // Fit the jacket and its embroidered details together. Keep the cup,
  // boots, hands and head in their original proportions.
  const bodyFrame=frame;
  if(dad)frame=frame.clone().scale(V(.815,1,.879));
  clothes();
  frame=bodyFrame;
  arms();
  frame.identity();
  place(0,1.007+chin*1.373,0,inGroup?-.193:-.057,.075,tilt*.66,()=>{
    frame.scale(V(1.31,1.373,1.373));
    face();
    if(blue)quiff({T,V,put,portrait,sweep,ball,place,xform});
    else locksFor({style,T,put,sweep,ball,place,xform,V,hair,locks,gold});
  });
  return done();
}


