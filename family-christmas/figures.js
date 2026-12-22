import * as T from './three.module.min.js';

// These holiday figures are solid models, with painted details on both sides.
// Bake transforms and paint into vertex attributes, grouping by surface finish.
const V = (x,y,z) => new T.Vector3(x,y,z);
const {PI,sin,cos} = Math;
const gum=0xd52832, red=0xb51127, pine=0x07745a, mint=0x72dabc, ink=0x142538;
const gold=0xf6af32, snow=0xfff9ed, ice=0xabc8da, teak=0x92462c, biscuit=0xf5c187;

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
  function sprig(x,y,z,s=1) {
    for(const side of [-1,1])place(x,y,z,0,0,side*.88,()=>{
      ball(pine,0,.108*s,0,.075*s,.19*s,.043*s);
    });
    for(const [dx,dy] of [[-.061,0],[.061,0],[0,.085]])ball(gum,x+dx*s,y+dy*s,z+.065*s,.068*s,.068*s,.065*s,'shine');
  }

  const palette={
    blue:   [0x1768d6,0x124596,0x90deff,0x72412b,0x965c39,0xffc69e],
    curls:  [0x343647,0x232337,0x9bacc2,0xae713e,0xd69f59,0xffcc9f],
    blonde: [0xf78084,0xc84758,0xffcc97,0xe6ae63,0xffde97,0xffccad],
    braid:  [0x212334,0x131525,0x3b4252,0x452226,0x713c2a,0xffbc96],
    pine:   [0x204cc4,0x112f76,0xfa6833,0x57535e,0x929098,0xfac299],
    berry:  [0x258979,0x0a4f58,0x99ddcb,0x703c27,0xa95c37,0xffc29b]
  };
  if(!Object.hasOwn(palette,style))style='blue';
  const [coat,trim,light,hair,locks,skin]=palette[style];
  const blue=style==='blue', curls=style==='curls', blonde=style==='blonde';
  const braid=style==='braid', dad=style==='pine', mom=style==='berry';
  const girl=blonde||braid||mom, knit=blonde||dad||mom;
  const dark=0x2d1c25,fern=0x006b51,pearl=0xfff3d9;
  const eyes=blue||dad?0x244764:blonde?0x385b58:0x422a24;
  const jacketWidth=dad?1.26:braid?1.08:blue?.91:curls?1.06:1;
  const side=[-1,1];
  const top=3.02;
  const tilt=blue?-.065:curls?.07:blonde?-.092:braid?.009:dad?.024:-.068;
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
  function flake(x,y,z,size) {
    for(let i=0;i<3;i++)
      place(x,y,z,0,0,i*PI/3,()=>box(pearl,0,0,0,.024,size,.022,0));
    ball(gold,x,y,z+.012,.031,.031,.018,'shine');
  }

  function boots(){
    for(const s of side) {
      const x=.237*s,shift=((s===1)===blue||blonde&&s===1)?.087:-.025;
      place(x,0,shift,0,.164*s,0,()=>{
        const boot=girl?(braid?0x212031:0xa9532e):dad?0x793825:0x273649;
        const sole=blue||curls?0xe6f1f1:0x482832;
        cyl(girl?0x273450:dad?0xb38c68:0x283e57,0,.763,0,.157,.803,undefined,.208,16);
        box(sole,0,.088,.081,.406,.17,.626,.082);
        box(boot,0,.235,.081,.399,.271,.606,.131);
        cyl(boot,0,.36,0,.194,.249,undefined,.192,20);
        ring(girl?pearl:light,0,.456,0,.166,.043);
        if(blue||dad||curls) {
          for(let j=0;j<2;j++)tube(pearl,.014,[[-.09,.357+j*.051,.191-j*.023],[0,.37+j*.053,.215-j*.023],[.09,.357+j*.051,.191-j*.023]]);
        }else for(const x of [-.087,0,.087])ball(pearl,x,.47,.147,.058,.07,.054);
      });
    }
  }
  function clothes(){
    const profile=[[0,.94],[.365,.941],[.45,.962],[.492,1.076],[.51,1.361],[.476,1.764],[.438,1.937],[.344,2.043],[0,2.1]];
    put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),coat,xform(0,0,0).scale(V(jacketWidth,1,.822)));
    cyl(skin,0,2.14,0,.235,.371);
    belt(trim,1,.431,.056);
    belt(light,1.074,.461,.017);
    if(knit){
      belt(trim,2.018,.301,.093);
      for(const y of [1.545,1.879])belt(pearl,y,y<1.6?.502:.461,.017);
      for(let j=0;j<12;j++){
        const a=2*PI*j/12;
        place(.49*jacketWidth*sin(a),1.71,.402*cos(a),0,a,0,()=>{
          if(j%2===0)flake(0,0,0,.216);
          else place(0,0,0,0,0,PI/4,()=>box(gold,0,0,0,.081,.081,.044,.008));
        });
        ball(pearl,.514*jacketWidth*sin(a+.2),1.235,.418*cos(a+.2),.023);
        ball(light,.514*jacketWidth*sin(a),1.356,.416*cos(a),.028);
        ball(pearl,.517*jacketWidth*sin(a+.2),1.479,.418*cos(a+.2),.023);
      }
      if(mom)star(0,1.938,.366,.065);
    }
    if(blue){
      // Open collar reveals the ivory tee above the zip.
      ball(snow,0,1.991,.256,.247,.172,.113);
      box(0xe4f3fa,0,1.484,.41,.038,.822,.035,.01);
      box(gold,0,1.816,.443,.073,.141,.04,.021,'shine');
      for(const s of side) {
        sweep(trim,[[.34*s,2.238,.018],[.324*s,2.076,.255],[.221*s,1.945,.36],[.051*s,1.878,.389]],[.027,.114,.071,.012]);
        tube(trim,.026,[[.314*s,1.26,.301],[.224*s,1.375,.366],[.145*s,1.451,.398]]);
      }
      star(.234,1.735,.358,.083,pearl);
    }
    if(curls){
      ball(trim,0,1.998,-.205,.613,.378,.434);
      belt(coat,2.036,.376,.137);
      box(trim,0,1.268,.355,.586,.281,.153,.073);
      for(const s of side){
        tube(pearl,.022,[[s*.182,2.071,.406],[s*.151,1.936,.42],[s*.19,1.803+s*.021,.43]]);
        cyl(gold,s*.19,1.777+s*.021,.43,.028,.067,'shine');
      }
      for(const [x,h] of [[-.086,.188],[.096,.127]]) {
        const shape=new T.Shape().moveTo(-h,0).lineTo(0,h).lineTo(h,0).closePath();
        put(new T.ExtrudeGeometry(shape,{depth:.021,bevelEnabled:false}),snow,xform(x,1.501,.408));
      }
    }
    if(braid){
      for(let i=0;i<4;i++)
        belt(i%2?coat:0x292e40,1.134+i*.247,.37-(i===3?.048:0),.16);
      box(0xbab7b0,0,1.474,.451,.024,.919,.038,.01);
      belt(red,2.032,.428,.097);
      belt(gum,2.15,.441,.114);
      place(-.29,1.804,.485,0,-.251,-.286,()=>{
        box(red,0,0,0,.249,.65,.142,.065);
        for(const y of [-.216,-.276])box(gold,0,y,0,.253,.029,.148,.013);
        for(let i=0;i<4;i++)cyl(red,-.085+.057*i,-.341,0,.025,.139);
      });
      ball(gum,-.202,2.008,.468,.155,.146,.136);
    }
  }

  function arms(){
    for(const s of side){
      const wave=(blue&&s<0)||(mom&&s>0)||(braid&&s<0);
      const hold=(blonde&&s>0)||(curls&&s<0)||(dad&&s>0);
      const start=[.336*jacketWidth*s,1.817,-.013], elbow=[.633*s,1.445,.022],wrist=[.58*s,1.099,.123];
      if(wave){elbow.splice(0,3,.871*s,1.591,.072);wrist.splice(0,3,1.056*s,2.049,.158);}
      if(hold){elbow.splice(0,3,.674*s,1.451,.119);wrist.splice(0,3,.433*s,1.542,.61);}
      if(curls&&!hold){elbow.splice(0,3,.66*s,1.407,.072);wrist.splice(0,3,.343*s,1.236,.381);}
      const dir=V(...wrist).sub(V(...elbow)).normalize();
      const bend=V(...elbow).addScaledVector(dir,.115);
      sweep(coat,[start,elbow,bend.toArray(),wrist],[.169,.19,.187,.173,.142]);
      ball(coat,...elbow,.193);
      const spin=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir);
      const old=frame;
      frame=frame.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(spin).setPosition(...wrist));
      cyl(dad?light:trim,0,0,0,.167,.131);
      if(dad)cyl(light,0,-.145,0,.174,.077);
      ring(knit?pearl:light,0,.021,0,.165,.016);
      const glove=knit?trim:braid?red:0x172438;
      ball(glove,0,.209,0,.152,.18,.152);
      ball(glove,.127*s,.155,0,.076,.101,.076);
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

  function face(){
    const breadth=dad?.734:.689;
    ball(skin,0,0,0,breadth,.721,.644);
    for(const s of side){
      ball(skin,.672*s,-.034,.009,.143,.183,.097);
      ball(0xe69176,.714*s,-.048,.076,.067,.106,.044);
      if(braid||mom){
        ball(gold,.718*s,-.178,.116,.053,.051,.049,'shine');
        if(braid)put(new T.TorusGeometry(.069,.021,7,15),gold,xform(.723*s,-.244,.119,0,.26*s),'shine');
      }
      const x=.251*s;
      place(x,-.056,.593,0,.282*s,0,()=>{
        ball(dark,0,0,0,.08,.105,.055);
        ball(eyes,0,-.008,.022,.066,.085,.044);
        ball(0x1f1622,0,.013,.048,.049,.062,.028);
        ball(snow,-.018,.048,.073,.022,.023,.012,'glow');
        ball(pearl,.031,-.037,.067,.011,.011,.006,'glow');
        if(girl)for(let i=0;i<2;i++)
          sweep(dark,[[s*.044,.05,.019],[s*(.093+i*.009),.074-i*.019,.025],[s*(.111+i*.011),.101-.026*i,.026]],[.014,.014,.002]);
      });
      const brow=blonde?0xa26b45:curls?0x86512f:hair;
      sweep(brow,[[.147*s,.132,.609],[.242*s,.177,.586],[.339*s,.177,.542],[.404*s,.14,.478]],[.014,girl?.022:.035,girl?.019:.027,.003]);
      place(.373*s,-.205,dad?.532:.507,0,.504*s,-.186*s,()=>ball(0xee8d79,0,0,0,.093,.049,.032));
      if(curls||blonde)for(let i=0;i<3;i++)ball(0xae684f,s*(.254+.045*i),-.136-.019*(i%2),.588-.026*i,.011);
    }
    ball(0xf6aa82,0,-.166,.619,.058,.052,.047);
    const smile=dad?.182:.155;
    tube(0x8e3a31,.016,[[-smile,-.256,.589],[-.087,-.305,.579],[0,-.32,.578],[.078,-.308,.579],[smile,-.246,.593]]);
    if(dad||mom){
      for(const d of side)sweep(0xcf795b,[[d*.133,-.262,.59],[d*.166,-.247,.586],[d*.192,-.22,.571]],[.009,.013,.002]);
    }
  }

  function hairline(){
    // The hairline follows the temples round to the nape, leaving ears exposed.
    const coords=[],idx=[],steps=40,layers=12;
    for(let k=0;k<=steps;k++){
      const a=dad?1.34+(2*PI-2.68)*k/steps:k*PI*2/steps;
      const front=Math.max(0,cos(a));
      const lower=dad?1.56+Math.max(0,-cos(a))*.56:
        1.56-front*.523+Math.max(0,-cos(a))*.742;
      const upper=dad?1.168+.263*cos(a):.001;
      for(let j=0;j<=layers;j++){
        const b=upper+(lower-upper)*j/layers;
        const x=(dad?.748:.732)*sin(b)*sin(a),y=(dad?.739:.776)*cos(b),z=(dad?.66:.705)*sin(b)*cos(a);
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
          const d=.18+.041*cos(i*3+j),y=(j?.638:.461)+.055*cos(5*a);
          place(sin(a)*r,y,cos(a)*r,0,a,i*.713,()=>{
            ball(i%3?hair:0xbf8646,0,0,0,d*1.14,d,d);
            sweep(locks,[[-d*.75,.056,.034],[-d*.428,.119,d*.627],[d*.316,.097,d*.87],[d*.588,.017,d*.781],[.025,-.071,.91*d]],[.006,.027,.042,.026,.002]);
          });
        }
      }
      ball(hair,0,.729,0,.302,.183,.281);
      for(const s of side) {
        ball(hair,.633*s,.199,.177,.135,.172,.207);
        ball(0xad7039,.577*s,.294,.345,.143,.157,.147);
      }
      return;
    }
    // Side-swept fringe with short ridges sculpted into the darker base.
    for(let j=0;j<6;j++){
      const x=-.241+.127*j,q=.29+.047*sin(j*2.8);
      sweep(j%2?0x76402a:0x844931,[
        [-.462+.076*j,.496,-.253],[x-.238,.716,.102],[x-.143,.61,.416],[x+.037,.404,.538],[x+.127,q,.573-.047*Math.abs(j-2)]
      ],[.048,.148,.165,.142,.002]);
      sweep(locks,[[x-.27,.766,.178],[x-.239,.77,.302],[x-.08,.581,.579],[x+.056,.431,.628]],[.004,.022,.018,.002]);
    }
    for(const d of side){
      sweep(hair,[[.369*d,.549,.109],[.571*d,.419,.268],[.658*d,.181,.223],[.648*d,.007,.223]],[.126,.171,.074,.009]);
      sweep(locks,[[.447*d,.647,.222],[.641*d,.452,.279],[.675*d,.234,.29],[.671*d,.137,.264]],[.003,.026,.022,.002]);
    }
  }
  function girlsHair(){
    for(const s of side){
      if(mom){
        sweep(hair,[[s*.506,.341,.258],[s*.642,.142,.189],[s*.691,.098,.069],[s*.618,-.075,-.192]],[.065,.078,.072,.014]);
        continue;
      }
      const end=blonde?.604:.628;
      const glow=blonde?0xffdb92:0x7c4938;
      // Center-parted hair sweeps from crown over each temple.
      sweep(hair,[[s*.034,.614,.297],[s*.165,.578,.424],[s*.47,.412,.441],[s*.613,.153,.306],[s*end,-.314,.009]],[.057,.176,.182,.121,.03]);
      for(let i=0;i<3;i++){
        sweep(i===1?glow:locks,[[s*.032,.684+i*.035,.387-i*.094],[s*.232,.611+i*.037,.568-i*.075],
          [s*.513,.464+i*.05,.601-i*.119],[s*.672,.206,.414-i*.097],[s*.682,-.106,.19-i*.063]],[.002,.025,.028,.017,.002]);
      }
      if(blonde){
        for(let j=0;j<3;j++){
          const z=.292-j*.282;
          const lock=[[s*.481,.33,z],[s*(.575+j*.018),-.17,z],[s*(.545+j*.067),-.638,z+.047],
            [s*(.566+j*.037),-.891,z+.102],[s*(.455+j*.023),-1.32+.146*j,z+.146]];
          sweep(hair,lock,[.173,.231,.211,.154,.019]);
          sweep(locks,lock.map(([x,y,z],k)=>[x+s*(k>3?.016:.043),y,z+[.139,.211,.196,.141,.011][k]]),[.005,.043,.039,.028,.004]);
        }
      }
    }
    if(blonde) {
      for(let k=-3;k<=3;k++){
        const x=k*.157,z=-.516+k*k*.021;
        sweep(k%2?hair:0xeeb76b,[[x,.497,z*.5],[x,.01,z],[x,-.686,z],[x,-.989,z*.856],[x*1.15,-1.284+.051*sin(k),z]],[.103,.229,.19,.135,.003]);
      }
    }else if(braid){
      sweep(hair,[[0,.143,-.443],[.048,-.294,-.521],[.281,-.552,-.386],[.495,-.67,-.031],[.523,-.801,.367]],[.392,.318,.179,.138,.119]);
      for(let j=0;j<8;j++){
        const r=.089-j*.004, x=.519-.018*j,y=-.76-.117*j,z=.394+Math.min(j*.067,.217);
        place(x,y,z,0,0,(j%2?-.74:.74)+.162,()=>{
          ball(j%2?0x502825:hair,0,0,0,r*1.12,r*1.944,r*1.22);
          sweep(locks,[[-r*.356,r*1.61,.041],[-r*.363,.008,r*1.142],[0,-r*1.21,.034]],[.003,.016,.007]);
        });
      }
      cyl(red,.388,-1.664,.609,.089,.068);
      sweep(hair,[[.388,-1.651,.609],[.381,-1.774,.621],[.252,-1.917,.609]],[.061,.102,.008]);
    }else{
      // Pulled-back ponytail, teal cap and sunglasses clipped over the brim.
      ball(hair,0,-.028,-.691,.319,.321,.324);
      sweep(hair,[[0,-.034,-.744],[-.109,-.339,-.736],[-.211,-.648,-.609],[-.37,-.971,-.491]],[.149,.302,.202,.012]);
      turn(0x22bfb1,0,0,0,[[.78,.212],[.77,.413],[.68,.583],[.485,.731],[.236,.836],[0,.866]]);
      ring(0x057978,0,.236,0,.771,.033);
      ball(0x0a716b,0,.868,0,.076,.047,.076);
      place(0,.217,.602,.128,0,0,()=>ball(0x0d978b,0,0,0,.708,.069,.462));
      for(const s of side){
        const a=.437*s;
        place(0,0,0,0,a,0,()=>{
          ball(0x5e3025,0,.469,.732,.253,.171,.047,'shine');
          ball(0x24303c,0,.477,.758,.213,.14,.042,'shine');
          sweep(0x778fa2,[[-.135,.451,.779],[-.054,.528,.802],[.042,.576,.784]],[.008,.018,.004]);
        });
        tube(0x53291b,.027,[[s*.526,.468,.568],[s*.677,.375,.286],[s*.754,.271,.031]]);
      }
      tube(0x4e2723,.025,[[-.124,.489,.76],[0,.512,.766],[.124,.489,.76]]);
    }
  }

  boots();clothes();arms();
  place(0,top-.139,0,-.043,.124,tilt,()=>{
    face();hairline();
    if(girl)girlsHair();
    else boysHair();
  });
  return done();
}


