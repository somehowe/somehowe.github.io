import * as T from './three.module.min.js';

// These little ornaments are solid models, with painted details on both sides.
// Bake transforms and paint into vertex attributes, grouping by surface finish.
const V = (x,y,z) => new T.Vector3(x,y,z);
const {PI,sin,cos} = Math;
const gum=0xd52832, red=0xb51127, pine=0x07745a, mint=0x72dabc, ink=0x142538;
const gold=0xf6af32, snow=0xfff9ed, ice=0xabc8da, teak=0x92462c, biscuit=0xf5c187;

function toy() {
  let frame = new T.Matrix4();
  const buffers = new Map();
  const round = new T.SphereGeometry(1,24,16);
  const bead = new T.SphereGeometry(1,12,8);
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
    put(w<.105?bead:round,c,xform(x,y,z).scale(V(w,h,d)),f);
  }
  function cyl(c,x,y,z,r,h,f,top=r,count=32){
    put(new T.CylinderGeometry(top,r,h,count),c,xform(x,y,z),f);
  }
  function ring(c,x,y,z,r,t,f){
    put(new T.TorusGeometry(r,t,8,44),c,xform(x,y,z,PI/2),f);
  }
  function turn(c,x,y,z,profile,f){
    put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),c,xform(x,y,z),f);
  }
  function tube(c,r,list,f){
    const path = new T.CatmullRomCurve3(list.map(v=>V(...v)));
    put(new T.TubeGeometry(path,list.length*4,r,9,false),c,undefined,f);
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

  function lamp() {
    // Turned porcelain base, arched brass gooseneck, scalloped enamel shade.
    turn(snow,0,0,0,[[0,0],[.72,0],[.79,.04],[.79,.13],[.74,.2],[0,.2]]);
    ring(gold,0,.075,0,.79,.027,'shine');
    place(0,0,0,0,.52,0,()=>{
      cyl(gold,-.61,.3,0,.115,.25,'shine',.08);
      tube(0xe7a437,.055,[[-.61,.26,0],[-.61,1.7,0],[-.56,1.99,0],[-.39,2.13,0],[-.15,2.14,0],[.04,2.06,0],[.11,1.89,0]],'shine');
      cyl(gold,.11,1.86,0,.115,.21,'shine',.09);
      turn(snow,.11,0,0,[[.616,1.31],[.622,1.35],[.556,1.41],[.39,1.7],[.28,1.78],[.15,1.81],[0,1.81]]);
      ring(gold,.11,1.336,0,.61,.03,'shine');
      cyl(0xffc86e,.11,1.316,0,.612,.022,'glow');
      ball(0xffedaf,.11,1.312,0,.19,.115,.19,'glow');
    });
    turn(0x0c7866,.07,0,.08,[[0,.2],[.39,.2],[.43,.25],[.43,.77],[.421,.825],[.404,.83],[.39,.77],[.39,.3],[0,.3]],'shine');
    ring(gold,.07,.246,.08,.414,.023,'shine');
    ring(gold,.07,.805,.08,.417,.021,'shine');
    cyl(0xffe39e,.07,.78,.08,.41,.047,'glow');
    cyl(teak,.07,.84,.08,.015,.08);
    ball(0xff941c,.07,.935,.08,.077,.127,.068,'glow');
    ball(0xffea8b,.081,.913,.132,.046,.081,.04,'glow');
    place(.07,.516,.08,0,.22,0,()=>{
      ball(0xffefc7,0,0,.409,.236,.199,.033);
      star(0,0,.445,.145,gold);
    });
  }
  function phone() {
    // Mint case with enamel buttons and a snowy miniature scene on the screen.
    place(0,0,0,-.14,-.13,-.12,()=>{
      box(pine,0,0,0,1.32,2.38,.25,.117,'shine');
      box(mint,0,0,.024,1.314,2.378,.238,.116);
      box(ink,0,0,.134,1.204,2.252,.08,.039,'shine');
      box(0x124469,0,0,.175,1.12,2.162,.026,.012);
      box(0x091521,0,.974,.193,.372,.071,.021,.01);
      ball(0x5291b0,.127,.974,.21,.022);
      box(gold,.66,.289,0,.031,.318,.089,.015,'shine');
      for(const y of [.45,.18])box(gold,-.66,y,0,.031,.205,.082,.014,'shine');
      ball(0xffdc7b,-.285,.586,.193,.156,.16,.018,'glow');
      ball(0x124469,-.218,.629,.208,.126,.126,.017);
      for(const [x,y] of [[.37,.856],[.216,.637],[.321,.284],[-.42,.301],[-.435,.899],[-.21,-.05],[.04,.502],[.423,-.33],[-.463,-.18]])
        ball(snow,x,y,.197,.019,.019,.012,'glow');
      box(0x9fdcf0,0,-.855,.195,1.106,.437,.025,.01);
      ball(0x9fdcf0,-.263,-.635,.198,.29,.111,.015);
      ball(snow,.147,-.744,.213,.4,.139,.015);
      box(snow,0,-.916,.215,1.102,.291,.02,.009);
      box(teak,0,-.606,.229,.094,.192,.023,.01);
      for(let j=0;j<3;j++) {
        const r=.403-.095*j;
        const tri=new T.Shape().moveTo(-r,0).lineTo(r,0).lineTo(0,.531).closePath();
        put(new T.ExtrudeGeometry(tri,{depth:.016,bevelEnabled:false}),[0x148267,0x2aaf83,0x62cda1][j],xform(0,-.548+j*.202,.23+j*.017));
      }
      star(0,.382,.29,.124,0xffcd4f,'glow');
      for(const [x,y] of [[-.19,-.413],[.159,-.366],[.031,-.229],[-.081,-.058],[.061,.112]])
        ball(0xffefbc,x,y,.286,.035,.035,.016,'glow');
      box(ink,0,-.992,.245,.432,.032,.026,.01);
      place(-.38,.896,-.119,0,PI,0,()=>{
        box(0x10343b,0,0,0,.383,.418,.084,.04);
        for(const [x,y] of [[.069,.078],[-.07,-.086]]){
          ball(ink,x,y,.047,.093,.093,.049,'shine');ball(0x45566a,x,y,.077,.055,.055,.025);
        }
        ball(snow,.096,-.092,.051,.033);
      });
    });
  }
  function sushi() {
    place(0,0,0,.134,.11,0,()=>{
      for(const x of [-.81,.81])box(0x99522c,x,-.146,0,.17,.2,1.29,.035);
      box(0xcd803f,0,0,0,2.435,.172,1.696,.085);
      box(0xf0b86a,0,.058,0,2.42,.11,1.683,.055);
      for(const [xx,zz] of [[-.435,.356],[-.687,-.345]])place(xx,.121,zz,0,-.21,0,()=>{
        box(snow,0,.17,0,.88,.325,.528,.148);
        for(let i=0;i<8;i++)
          ball(snow,-.331+i*.094,.156+sin(i*2)*.049,.246,.059,.051,.044);
        box(0xf35f3b,0,.375,0,1.025,.211,.608,.1,'shine');
        for(let k=-2;k<=2;k++) {
          const x=k*.151;
          tube(0xffc79b,.018,[[x-.084,.341,.301],[x-.084,.405,.3],[x-.052,.464,.263],[x,.481,.121],[x+.095,.481,-.192],[x+.102,.45,-.27]]);
        }
      });
      for(const [x,z] of [[.54,.276],[.725,-.429]])place(x,.119,z,.022,0,0,()=>{
        cyl(0x173932,0,.244,0,.327,.485,'shine');
        cyl(snow,0,.48,0,.282,.056);
        cyl(0xf0633a,0,.504,0,.132,.054);
        ball(0x7cb948,-.135,.51,.052,.063,.031,.106);
        ball(0xffcb48,.112,.51,-.094,.08,.033,.071);
        for(const dx of [-.113,.113]){
          ball(ink,dx,.26,.307,.037,.048,.027);
          ball(snow,dx+.009,.279,.329,.011);
        }
        tube(0x0b1415,.012,[[-.052,.21,.324],[0,.179,.33],[.052,.21,.324]]);
      });
      for(const dz of [-.02,.088])place(0,.16,.684+dz,0,dz*.15,-PI/2,()=>{
        cyl(red,0,0,0,.048,2.28,'shine',.022);
        for(const y of [-.913,-.833])cyl(gold,0,y,0,.052,.029,'shine');
      });
    });
  }
  function earbuds() {
    const pearl=0xf4f6ff, rim=0xb6c9dc, gap=0x5b708e;
    box(pearl,0,-.308,.01,1.89,.895,1.012,.345,'shine');
    box(pearl,0,.033,.01,1.874,.302,1,.15);
    box(rim,0,.17,.01,1.827,.066,.91,.032);
    for(const dir of [-1,1])ball(gap,.456*dir,.192,.015,.393,.052,.331);
    place(0,.141,-.447,-.43,0,0,()=>{
      box(pearl,0,.383,-.136,1.85,.926,.59,.281,'shine');
      box(rim,0,.401,.084,1.667,.727,.208,.104);
      for(const dir of [-1,1])ball(0xa0b5ca,dir*.423,.424,.19,.284,.242,.035);
    });
    for(const dir of [-1,1])place(.473*dir,.425,.109,-.236,-dir*.22,dir*.167,()=>{
      cyl(pearl,0,-.043,.077,.122,.72,'shine',.144);
      cyl(rim,0,-.24,.077,.133,.041,'shine');
      ball(pearl,0,.303,.006,.294,.33,.282,'shine');
      ball(pearl,-dir*.214,.271,-.043,.182,.19,.204);
      ball(0x24313d,-dir*.346,.292,-.021,.075,.135,.107);
      ball(ink,dir*.051,.32,.279,.062,.124,.018);
      ball(0x343f51,0,.056,.221,.043,.02,.011);
    });
    ball(0x355f61,0,-.084,.512,.058,.058,.026);
    ball(0x52eda7,0,-.084,.526,.04,.04,.02,'glow');
    box(gold,0,-.158,-.499,.735,.145,.044,.018,'shine');
  }

  function puppy(){
    const fur=0xe79940, honey=0xffbd56, ear=0xb96929, cream=0xffe39f, eyes=0x311c28;
    // Little sitting retriever. Tilt its head slightly towards the viewer.
    ball(fur,0,.622,-.093,.594,.615,.562);
    ball(cream,0,.677,.157,.442,.469,.412);
    tube(honey,.135,[[.349,.283,-.287],[.666,.225,-.537],[.931,.35,-.58],[1.048,.702,-.501]]);
    ball(cream,1.04,.713,-.501,.138,.199,.136);
    for(const d of [-1,1]){
      ball(fur,.41*d,.338,-.15,.29,.335,.36);
      ball(honey,.278*d,.414,.408,.212,.379,.206);
      ball(cream,.293*d,.186,.493,.232,.18,.297);
      for(const dx of [-.067,.067])
        ball(0xd78d38,.293*d+dx,.16,.772,.012,.061,.013);
    }
    place(0,.9,.08,-.073,0,.082,()=>{
      ring(red,0,.025,0,.54,.138);
      ring(gum,0,.14,0,.565,.106);
      place(-.371,-.203,.572,-.121,-.246,-.233,()=>{
        box(gum,0,0,0,.281,.702,.153,.067);
        for(const y of [-.208,-.271])box(0xffd47c,0,y,.003,.284,.032,.155,.015);
        for(let j=0;j<4;j++)cyl(red,-.099+j*.068,-.377,0,.028,.142);
      });
      ball(gum,-.316,.03,.508,.158,.164,.152);
      ball(gold,.118,.052,.686,.123,.119,.089,'shine');
      star(.118,.056,.766,.061,0xffe68f);
    });
    place(0,1.554,.075,0,.138,.091,()=>{
      ball(honey,0,0,0,.751,.662,.675);
      // Forehead tufts and floppy ears are separate rounded pieces.
      for(const d of [-1,1]){
        place(d*.707,-.037,-.006,0,.097*d,.221*d,()=>{
          ball(ear,0,0,0,.224,.544,.418);
          ball(0xd77d30,-.041*d,-.073,.237,.2,.409,.23);
        });
        ball(cream,d*.21,.27,.552,.09,.045,.048);
        ball(eyes,d*.293,.061,.612,.095,.108,.076,'shine');
        ball(snow,d*.293-.016,.099,.677,.028,.028,.017,'glow');
        ball(0xf59256,d*.429,-.102,.534,.087,.051,.049);
      }
      place(.083,.609,.045,0,0,-.639,()=>ball(honey,0,0,0,.113,.159,.108));
      ball(eyes,0,-.297,.638,.161,.118,.086);
      ball(0xf47571,.017,-.371,.713,.096,.106,.06);
      for(const d of [-1,1])ball(cream,d*.117,-.179,.602,.226,.18,.176);
      ball(eyes,0,-.081,.771,.131,.093,.088,'shine');
      ball(0xc6ab85,-.034,-.052,.849,.032,.014,.011);
    });
  }
  function hike(){
    // A miniature landscape with a snow line following the ridges of each peak.
    cyl(0x205f60,0,-.007,0,1.14,.26,undefined,1.232,12);
    cyl(snow,0,.138,0,1.23,.081,undefined,1.216,12);
    function peak(x,z,r,h,shade){
      const points=[],caps=[],n=8;
      for(let k=0;k<n;k++){
        const a=k*2*PI/n;
        points.push([x+r*sin(a),.173,z+r*cos(a)]);
        const s=(k%2?.631:.782)+.043*sin(3*a);
        caps.push([x+.091*s+r*(1-s)*sin(a),.173+h*s,z+r*(1-s)*cos(a)]);
      }
      const top=[x+.091,.173+h,z],flanks=[],cap=[];
      for(let k=0;k<n;k++){
        const j=(k+1)%n;
        flanks.push(...points[k],...points[j],...caps[j],...points[k],...caps[j],...caps[k]);
        cap.push(...caps[k],...caps[j],...top);
      }
      for(const [coords,tint] of [[flanks,shade],[cap,snow]]){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.computeVertexNormals();
        put(geo,tint);
      }
    }
    peak(-.375,-.201,.741,1.723,0x407b97);
    peak(.403,-.275,.683,1.254,0x68a4b6);
    for(const [x,z,h] of [[-.911,.242,.655],[-.635,.618,.924],[-.25,.829,.49],[.935,.112,.826],[.772,.658,.51]]){
      cyl(teak,x,.267,z,.048,.19);
      for(let j=0;j<3;j++){
        const radius=h*(.264-.042*j);
        const y=.26+h*(.231+j*.216);
        cyl(j===1?pine:0x075646,x,y,z,radius,.459*h,undefined,0,9);
        cyl(snow,x,y+h*.106,z,radius*.637,.295*h,undefined,0,9);
      }
    }
    for(const [x,z,r] of [[.159,1.01,.111],[.068,.863,.094],[.115,.699,.078],[-.007,.548,.071]])
      ball(ice,x,.177,z,r,.021,r*.572);
    place(.418,.169,.688,0,.049,0,()=>{
      cyl(teak,0,.433,0,.054,.84);
      box(0xbd5226,0,.757,.05,.572,.205,.086,.026);
      box(gum,0,.757,.078,.606,.197,.061,.027);
      box(snow,0,.855,.05,.598,.049,.124,.021);
      box(0xffe08c,0,.75,.115,.304,.033,.023,.009);
      for(const dir of [-1,1])place(.119,.752+.037*dir,.113,0,0,-dir*.63,()=>box(snow,0,0,0,.137,.035,.029,.01));
    });
  }
  function gift(){
    box(red,0,.61,0,1.607,1.21,1.464,.094);
    box(gum,0,1.251,0,1.756,.319,1.564,.07);
    for(const [y,h,w,d] of [[.612,1.219,1.624,1.48],[1.251,.328,1.77,1.582]]){
      box(gold,0,y,0,.307,h,d,.028,'shine');
      box(gold,0,y,0,w,h,.307,.028,'shine');
    }
    for(const dir of [-1,1]){
      tube(0xffc244,.083,[[0,1.473,0],[dir*.349,1.775,-.063],[dir*.591,1.762,-.075],[dir*.632,1.597,.006],[dir*.419,1.51,.085],[0,1.486,.045]],'shine');
      for(const dx of [.324,.639])for(const y of [.272,.772])star(dir*dx,y,.731,.068,0xffc77a);
    }
    ball(gold,0,1.576,.061,.175,.161,.166,'shine');
    sprig(.443,1.217,.812,.81);
  }
  function coffee() {
    turn(gum,0,0,0,[[0,0],[.526,0],[.592,.041],[.652,.198],[.69,.5],[.692,1.15],[.674,1.21],[.616,1.211],[.607,1.127],[.6,.273],[0,.25]]);
    ring(snow,0,1.193,0,.645,.041);
    ring(gold,0,.147,0,.641,.018,'shine');
    tube(red,.111,[[.613,.979,0],[.923,1.044,0],[1.134,.921,0],[1.096,.571,0],[.829,.331,0],[.611,.301,0]]);
    cyl(0x693425,0,1.107,0,.611,.087,'shine');
    star(0,.672,.696,.299,0xffe698);
    for(const d of [-1,1])for(const y of [.439,.924])ball(snow,.357*d,y,.594,.04);
    for(const [x,z,a] of [[.325,.087,.2],[-.081,.261,-.19],[-.301,-.055,.09],[.067,-.29,-.23]])
      place(x,1.204,z,.119,.718,a,()=>box(snow,0,0,0,.329,.26,.316,.057));
    place(-.282,1.17,-.293,.056,0,.302,()=>{
      tube(snow,.062,[[0,0,0],[0,.561,0],[-.046,.733,0],[-.158,.784,0],[-.273,.736,0],[-.321,.593,0]]);
      for(let j=0;j<4;j++)cyl(gum,0,.073+.161*j,0,.063,.068);
      for(let j=0;j<3;j++)place(-.16,.622,0,0,0,.381+j*.984,()=>box(gum,.159,0,0,.127,.068,.127,.024));
      ball(snow,-.321,.593,0,.062);
    });
  }
  function book(){
    for(const [i,c,w,a] of [[0,pine,1.871,-.181],[1,gum,1.772,.113],[2,0x216482,1.783,-.099]]){
      place(0,.224+i*.446,0,0,a,0,()=>{
        box(snow,0,0,0,w-.094,.332,1.23,.023);
        for(const y of [-.187,.187])box(c,0,y,0,w,.074,1.31,.035);
        box(c,0,0,.597,w,.447,.209,.097);
        for(const d of [-1,1])for(const dx of [.323,.421])box(gold,d*w*dx,0,.697,.029,.367,.015,.007,'shine');
        star(0,0,.698,.112,0xffdb83);
        for(const y of [-.056,.073])box(0xe3b784,(w-.091)/2,y,.003,.01,.013,1.157,.004);
        if(i===2){
          box(gold,.954,-.012,0,.278,.024,.161,.01);
          sprig(-.315,.273,.221,1.31);
        }
      });
    }
  }
  return {lamp,phone,sushi,earbuds,puppy,hike,gift,coffee,book,done};
}

export function createMiniature(kind) {
  const models=toy();
  if(Object.hasOwn(models,kind)&&kind!=='done')models[kind]();
  else models.gift();
  return models.done();
}

