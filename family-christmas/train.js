import * as T from "./three.module.min.js";

// Length along a continuous pair of straights and semicircles. Train cars,
// sleepers, rails and steam all use the same arc-length parameterization.
const half=1.91, radius=2.43, bend=Math.PI*radius, lap=4*half+2*bend;
function route(distance,offset=0) {
  const s=((distance+half)%lap+lap)%lap, r=radius+offset;
  if(s<=2*half) return [half-s,r,0];
  if(s<=2*half+bend) {
    const a=(s-2*half)/radius;
    return [-half-r*Math.sin(a),r*Math.cos(a),-a];
  }
  if(s<=4*half+bend) return [s-3*half-bend,-r,-Math.PI];
  const a=(s-4*half-bend)/radius;
  return [half+r*Math.sin(a),-r*Math.cos(a),-Math.PI-a];
}

// Batch the miniature parts by finish, keeping moving subassemblies separate.
function build(root,uniforms) {
  const batches = {
    paint: new T.MeshPhongMaterial({vertexColors:true, shininess:16, specular:0x111316}),
    metal: new T.MeshPhongMaterial({vertexColors:true, shininess:42, specular:0xffeba6}),
    light: new T.MeshBasicMaterial({vertexColors:true}),
  };
  const glows = [], cube = new T.BoxGeometry(), orb = new T.SphereGeometry(1,13,9);
  const bead = new T.SphereGeometry(1,9,6), pole = new T.CylinderGeometry(1,1,1,9);
  const parts = new Map(), v = new T.Vector3(), n = new T.Vector3();
  const up = new T.Vector3(0,1,0), axis = new T.Vector3(), color = new T.Color();
  let frame = new T.Matrix4();
  const chimneys=[];
  const {PI, sin, cos} = Math, tau = PI*2;
  const snow=0xe0ecfb, ice=0xb4d8ed, berry=0xe62931, wine=0x941e28;
  const gold=0xffb633, pine=0x045743, bark=0x632c28, warm=0xffda78, dark=0x182238;
  function place(x,y,z,ry,fn) {
    const old=frame;
    frame=old.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));
    fn();
    frame=old;
  }
  function add(g,c,x,y,z,sx=1,sy=1,sz=1,rot=0,finish="paint") {
    let dest=parts.get(finish);
    if (!dest) parts.set(finish,dest={pos:[],norm:[],rgb:[],idx:[]});
    const mat=frame.clone().multiply((typeof rot==="number"
      ? new T.Matrix4().makeRotationZ(rot)
      : new T.Matrix4().makeRotationFromQuaternion(rot))
      .scale(new T.Vector3(sx,sy,sz)).setPosition(x,y,z));
    const norm=new T.Matrix3().getNormalMatrix(mat);
    const {position,normal}=g.attributes, offset=dest.pos.length/3;
    color.setHex(c);
    for(let i=0;i<position.count;i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(mat);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(norm);
      dest.pos.push(v.x,v.y,v.z); dest.norm.push(n.x,n.y,n.z);
      dest.rgb.push(color.r,color.g,color.b);
    }
    if(g.index) for(const i of g.index.array) dest.idx.push(i+offset);
    else for(let i=0;i<position.count;i++) dest.idx.push(i+offset);
  }
  const box=(c,x,y,z,w,h,d,roll=0,finish)=>add(cube,c,x,y,z,w,h,d,roll,finish);
  const ball=(c,x,y,z,r,h=r,d=r,finish)=>add(r<.095?bead:orb,c,x,y,z,r,h,d,0,finish);
  const round=(c,x,y,z,r,t)=>add(new T.TorusGeometry(r,t,8,30),c,x,y,z);
  function rod(c,a,b,r,finish) {
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const h=axis.length();
    add(pole,c,a[0]+axis.x/2,a[1]+axis.y/2,a[2]+axis.z/2,r,h,r,
      new T.Quaternion().setFromUnitVectors(up,axis.normalize()),finish);
  }
  function glow(x,y,z,size,tint=0xffb43b) {
    glows.push([new T.Vector3(x,y,z).applyMatrix4(frame),size,tint]);
  }
  function lamp(x,y,z,r=.029,tint=0xffe591) {
    ball(tint,x,y,z,r,r,r,"light"); glow(x,y,z,r*8,tint);
  }
  // Faceted stars with raised centers.
  const star=new T.BufferGeometry(), facets=[];
  const tip=i=>[sin(i*PI/5)*(i%2?.47:1),cos(i*PI/5)*(i%2?.47:1),0];
  for(let i=0;i<10;i++) facets.push(0,0,.4,...tip(i+1),...tip(i),0,0,-.4,...tip(i),...tip(i+1));
  star.setAttribute("position",new T.Float32BufferAttribute(facets,3));
  star.computeVertexNormals();

  function bake(parent) {
    for(const [finish,data] of parts) {
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(data.pos,3));
      g.setAttribute("normal",new T.Float32BufferAttribute(data.norm,3));
      g.setAttribute("color",new T.Float32BufferAttribute(data.rgb,3));
      g.setIndex(data.idx);
      parent.add(new T.Mesh(g,batches[finish]));
    }

    parts.clear();
    if(glows.length) {
      const lights=sprites(parent,uniforms,glows.length,1,
        "gl_FragColor=vec4(shade,pulse*.98*pow(1.-d,2.4));",T.AdditiveBlending);
      glows.forEach(([p,r,c],i)=>{
        lights.position.setXYZ(i,p.x,p.y,p.z); lights.size.setX(i,r);
        const tint=new T.Color(c);
        lights.tint.setXYZ(i,tint.r,tint.g,tint.b);
      });
      glows.length=0;
    }
  }
  function scale(s,fn) {
    const prev=frame;
    frame=prev.clone().scale(new T.Vector3(s,s,s));
    fn();frame=prev;
  }
  // Soft contact shadows without a high-resolution shadow map on mobile.
  const shadePlane=new T.PlaneGeometry(2,2);
  const shadeFinish=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 q;
      void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;
      void main(){gl_FragColor=vec4(.065,.16,.29,.395*(1.-smoothstep(.25,1.,dot(q,q))));}`
  });
  function shadows(parent,patches) {
    const planes=new T.InstancedMesh(shadePlane,shadeFinish,patches.length);
    planes.renderOrder=-1;
    patches.forEach(([x,y,z,w,h],i)=>planes.setMatrixAt(i,new T.Matrix4()
      .makeRotationX(-PI/2).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)));
    parent.add(planes);
  }
  shadows(root,[
    [-1.908,.35,-.185,1.17,1.02],[1.915,.35,-.129,1.24,1.047],
    [.01,.35,.077,1.366,1.25],[.947,.35,1.068,.551,.49],[-.397,.35,1.152,.947,.422],
    [-3.061,.35,-.376,.51,.645],[3.086,.35,-.293,.488,.686]
  ]);
  // Turned wooden base, fine gilt bands, snow drifts, ties and steel rails.
  function base(c,profile,finish="paint") {
    const pos=[],idx=[],n=136;
    profile.forEach(([offset,y],j)=>{
      for(let k=0;k<=n;k++) {
        const [x,z]=route(k/n*lap,.73+offset);
        pos.push(x,y,z);
        const i=j*(n+1)+k;
        if(j&&k) idx.push(i-n-2,i,i-n-1,i-n-2,i-1,i);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    g.setIndex(idx);g.computeVertexNormals();add(g,c,0,0,0);
  }
  base(0x841523,[[-.29,-.57],[-.16,-.537],[-.12,-.46],[-.18,-.41],[-.18,-.25],[-.05,-.17]]);
  base(gold,[[-.16,-.51],[-.104,-.476],[-.104,-.45],[-.154,-.433]],"metal");
  base(gold,[[-.17,-.312],[-.121,-.286],[-.15,-.238]],"metal");
  base(snow,[[-.12,-.265],[-.033,-.224],[.014,-.15],[0,-.078],[-.078,-.017],[-.175,0],[-3.156,0]]);
  for(let k=0;k<56;k++) {
    const [x,z,a]=route(k/56*lap,.628);
    place(x,0,z,a,()=>ball(snow,0,-.1,0,.24,.123+.031*sin(k*8),.128));
  }
  for(let k=0;k<86;k++) {
    const [x,z,a]=route(k/86*lap);
    place(x,0,z,a,()=>box(0x664139,0,.019,0,.104,.054,.698));
  }
  for(const offset of [-.246,.246]) {
    base(0x333e50,[[offset-.771,.03],[offset-.771,.09],[offset-.69,.09],[offset-.69,.03]]);
    base(0xc7b49e,[[offset-.779,.082],[offset-.779,.11],[offset-.68,.11],[offset-.68,.082]],"metal");
  }
  base(ice,[[-1.236,-.025],[-1.286,.062],[-1.47,.158]]);
  base(snow,[[-1.26,.026],[-1.337,.161],[-1.569,.309],[-1.805,.346],[-3.156,.346]]);
  for(let j=0;j<29;j++) {
    const [x,z,a]=route(j/29*lap,-.83);
    place(x,0,z,a,()=>ball(snow,0,.153,0,.395,.145+.048*cos(j*4),.265));
  }

  function home(x,z,angle,s,color,shade) {
    place(x,.32,z,angle,()=>scale(s,()=>place(0,1.183,0,0,()=>{
      box(color,0,-.575,0,1.56,1.27,1.43);
      for(let i=0;i<8;i++) box(i%2?shade:color,0,-1.09+i*.155,0,1.58,.145,1.45);
      const shape=new T.Shape();
      shape.moveTo(-.79,.03); shape.lineTo(.79,.03); shape.lineTo(0,1.028);
      shape.closePath();
      add(new T.ExtrudeGeometry(shape,{depth:1.45,bevelEnabled:false}),color,0,0,-.725);
      for(const d of [-1,1]) {
        for(const side of [-1,1]) box(wine,d*.763,-.575,side*.703,.09,1.26,.09);
        const a=-d*.87;
        box(bark,.481*d,.49,0,1.52,.173,1.876,a);
        box(0x233f53,.481*d,.53,0,1.57,.11,1.93,a);
        box(snow,.481*d,.652,0,1.578,.164,1.95,a);
        box(0xffc681,.48*d,.474,.944,1.5,.052,.022,a);
        for(let j=0;j<11;j++) {
          const t=j/10, x=d*.997*t, y=1.194-1.183*t;
          ball(snow,x,y,.937,.105,.117+.029*cos(j*4),.092);
          ball(snow,d*.99,.063,-.9+j*.18,.103,.124+.043*cos(j*2),.146);
          if(j%2===0) lamp(x*.958,y-.164,.974,.031,j%4?0xffca40:0xfff2a4);
          if(j%3===1) add(new T.CylinderGeometry(.036,.003,.158,8),ice,x,y-.145,.984);
        }
        for(let i=0;i<9;i++) lamp(d*1.012,-.052,-.8+i*.2,.026);
      }
      box(snow,0,1.172,0,.22,.16,1.931);
      // Fireplace and snowy brick crown.
      box(wine,.458,1.034,-.316,.285,.675,.298);
      for(let j=0;j<5;j++) box(0xbb3230,.458,.813+j*.118,-.316,.296,.105,.305);
      box(bark,.458,1.37,-.316,.38,.09,.386);
      box(snow,.458,1.428,-.316,.415,.071,.428);
      chimneys.push(new T.Vector3(.458,1.466,-.316).applyMatrix4(frame));
      // Lit panes, shutters and deep snowy sills.
      function windowAt(x,z) {
        box(bark,x,-.544,z,.428,.61,.063);
        box(0xffde81,x,-.544,z+.037,.345,.515,.032,0,"light");
        box(bark,x,-.544,z+.066,.033,.54,.038);
        box(bark,x,-.494,z+.068,.36,.036,.04);
        box(snow,x,-.84,z+.056,.486,.071,.152);
        box(snow,x,-.24,z+.046,.468,.056,.13);
        glow(x,-.52,z+.104,1.24);
      }
      for(const dir of [-1,1]) {
        windowAt(dir*.513,.744);
        place(0,0,0,dir*PI/2,()=>{windowAt(-.326,.794);windowAt(.326,.794)});
      }
      box(bark,0,-.661,.745,.506,1,.092);
      box(0x066755,0,-.677,.796,.417,.95,.059);
      box(0x0a5648,0,-.935,.83,.307,.314,.024);
      box(snow,0,-.154,.804,.565,.077,.185);
      round(pine,0,-.498,.861,.132,.048);
      for(let j=0;j<9;j++) ball(j%3?0x499f60:berry,.129*cos(j*.698),-.496+.129*sin(j*.698),.897,.029);
      ball(berry,.045,-.62,.92,.06,.04,.031);ball(berry,-.045,-.62,.92,.06,.04,.031);
      ball(gold,.14,-.744,.87,.039,.039,.039,"metal");
      box(ice,0,-1.122,.848,.604,.13,.263);
      box(snow,0,-1.06,.848,.632,.048,.276);
      // Gable window.
      round(bark,0,.369,.754,.227,.048);
      ball(0xffe184,0,.369,.751,.21,.21,.04,"light");
      box(bark,0,.369,.807,.435,.038,.034);box(bark,0,.369,.807,.038,.435,.034);
      glow(0,.369,.85,1.06);
      for(const d of [-1,1]) ball(snow,d*.673,-1.174,.677,.371,.164,.218);

    })));
  }
  home(-1.987,-.208,.296,.921,0x008375,0x006464);
  home(1.916,-.228,-.31,1.04,berry,0xc72b2c);

  // Each whorl has a scalloped, slightly irregular rim, with the evergreen
  // needles peeking out from under a separate layer of snow.
  function bough(c,x,y,z,r,h,phase,cap) {
    const coords=[], tris=[], segments=48;
    const rings=cap?[[0,1],[.52,.396],[.92,.15],[.98,.088],[.91,.061]]
                   :[[0,1],[.54,.34],[1,0],[.79,-.026],[0,.05]];
    rings.forEach(([width,level],j)=>{
      for(let k=0;k<=segments;k++) {
        const a=k/segments*tau, wave=cos(8*a+phase)+.53*sin(5*a+phase);
        const radius=r*width*(1+.057*wave*width);
        coords.push(radius*sin(a),h*(level-.048*wave*width),radius*cos(a));
        const i=j*(segments+1)+k;
        if(j&&k) tris.push(i-segments-2,i-1,i,i-segments-2,i,i-segments-1);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(coords,3));
    g.setIndex(tris); g.computeVertexNormals(); add(g,c,x,y,z);
  }

  function spruce(x,z,h,r) {
    rod(bark,[x,.31,z],[x,.32+h*.44,z],r*.14);
    for(let i=0;i<4;i++) {
      const y=.32+h*(.076+.194*i), w=r*(1-i*.182), tall=h*.352;
      bough(i%2?0x0e6358:0x166d58,x,y,z,w,tall,i,false);
      bough(snow,x,y+.017,z,w*.941,tall,i,true);
    }
  }
  spruce(-3.11,-.385,1.902,.505);
  spruce(-3.136,.396,1.187,.38);
  spruce(-.958,-1.193,2.444,.547);
  spruce(.825,-1.184,2.914,.588);
  spruce(3.122,-.514,2.206,.493);
  spruce(3.234,.173,1.519,.385);
  spruce(2.852,.783,.987,.287);

  // The main tree wears a scalloped gold cable with individually lit bulbs.
  // Baubles hang below the needles, catching light as the island turns.
  const starHeight=4.297;
  place(0,.341,0,0,()=>{
    rod(bark,[0,-.02,0],[0,1.2,0],.163);
    for(let j=0;j<6;j++){
      const r=1.049-.139*j, y=.46+.503*j, h=1.116-.039*j;
      bough([0x00724e,0x00875c,0x007043][j%3],0,y,0,r,h,j,false);
      bough(0x014a3b,0,y-.022,0,r*.919,h*.73,j,false);
      const count=48-j*6;
      let prev;
      for(let k=0;k<=count;k++) {
        const a=k/count*tau+j*.38;
        const reach=r*(.937+.05*cos(8*a+j));
        const py=y+.164+.081*cos(5*a+j);
        const x=reach*sin(a),z=reach*cos(a);
        if(prev) rod(0xf0a530,prev,[x,py,z],.012);
        prev=[x,py,z];
        if(k===count) continue;
        if(k%2===0) lamp(x,py,z,k%4?.04:.049,k%4?0xffcb52:0xfff9c7);
        if(k%4===1) {
          const width=.086+.029*(1-j/6);
          const yOrn=y+.007-.04*cos(8*a+j);
          ball([0xf33928,0xffb537,0xd21a2e,0x6dd2e6][(k+j*3)%7%4],
            x,yOrn-.054,z,width,width*1.104,width,"metal");
          ball(gold,x,yOrn+.049,z,.039,.056,.039,"metal");
        }
      }
    }
  });
  const topper=new T.Group();
  bake(root);
  add(star,0xffbd24,0,0,0,.422,.422,.343,0,"metal");
  glow(0,0,.134,1.562,0xffbf36);glow(0,0,-.134,1.562,0xffc238);
  bake(topper);topper.position.y=starHeight;root.add(topper);
  for(let i=0;i<2;i++) {
    const a=i?-.1:.08;
    place(i?-2.338:2.362,.325,1.108,a,()=>{
      for(const d of [-1,1]) {
        box(0x9a4b36,d*.267,.185,0,.081,.413,.09);
        ball(snow,d*.267,.402,0,.07,.048,.068);
      }
      box(0x954433,0,.223,0,.697,.076,.063);
      box(snow,0,.268,0,.708,.041,.083);
    });
  }
  function lantern(x,z) {
    rod(dark,[x,.288,z],[x,1.197,z],.04);
    rod(gold,[x,.323,z],[x,.577,z],.079,"metal");
    box(dark,x,1.104,z,.265,.068,.265);
    add(new T.CylinderGeometry(.134,.103,.26,4),0xffe98e,x,1.251,z,1,1,1,0,"light");
    glow(x,1.254,z,.936);
    add(new T.ConeGeometry(.221,.167,4),dark,x,1.448,z);
    ball(snow,x,1.49,z,.142,.065,.128);
    ball(gold,x,1.577,z,.051,.072,.051,"metal");
  }
  lantern(-1.35,1.346);lantern(1.739,1.316);
  // Snowman with a knitted cap, twig arms and striped scarf.
  place(.951,.341,1.192,-.293,()=>scale(1.21,()=>{
    ball(ice,0,-.017,0,.362,.062,.31);
    ball(snow,0,.276,0,.301,.331,.283);
    ball(snow,0,.695,0,.235,.222,.231);
    ball(berry,0,.512,0,.273,.086,.252);
    box(berry,.138,.394,.248,.126,.303,.084,.23);
    box(0xffca4e,.165,.299,.248,.131,.046,.091,.23);
    for(const d of [-1,1]) {
      ball(dark,d*.083,.728,.209,.029);
      ball(0xff9272,d*.145,.668,.179,.039,.026,.021);
      rod(bark,[d*.18,.336,0],[d*.415,.548,.017],.022);
      rod(bark,[d*.347,.485,0],[d*.355,.583,.012],.017);
    }
    for(const y of [.21,.349]) ball(dark,0,y,.28,.027);
    add(new T.ConeGeometry(.052,.196,10),0xff7720,-.009,.67,.3,1,1,1,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI/2));
    ball(berry,.019,.904,0,.21,.172,.203);
    ball(snow,0,.833,0,.242,.063,.236);
    ball(snow,.123,1.044,.026,.075);
  }));
  function present(x,z,angle,w,c,ribbon) {
    place(x,0,z,angle,()=>{
      box(c,0,w*.43,0,w,w*.86,w); box(c,0,w*.8,0,w*1.04,w*.186,w*1.04);
      box(ribbon,0,w*.45,0,w*.189,w*.915,w*1.055);
      box(ribbon,0,w*.45,0,w*1.055,w*.915,w*.189);
      for(const d of [-1,1]) round(ribbon,d*w*.132,w*.988,0,w*.118,.019);
    });
  }

  place(0,.338,0,0,()=>{
    present(-.811,1.107,.377,.472,0xe02c2e,gold);
    present(-.409,1.32,-.266,.365,0x008786,warm);
    present(.142,1.255,.163,.414,gold,berry);
    present(-.146,-1.258,.165,.504,0x036756,gold);
    present(.281,-1.36,-.1,.311,berry,warm);
  });
  bake(root);

  // Four articulated cars. The brass spokes turn with distance rather than
  // elapsed time, and the locomotive drive rods orbit on the wheel pins.
  const cars=[], axles=[], drive=new T.Group();
  const graphite=0x182438, enamel=0xe51e28, brass=0xfcb033;
  const xRot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI/2);
  function wheels(car,x,r) {
    const axle=new T.Group();
    axle.position.set(x,.11+r,0);
    car.add(axle);
    for(const side of [-1,1]) {
      const z=side*.317;
      add(new T.CylinderGeometry(r,r,.125,24),graphite,0,0,z,1,1,1,xRot);
      add(new T.CylinderGeometry(r*.836,r*.836,.021,24),0x94131c,0,0,z+side*.063,1,1,1,xRot);
      add(new T.TorusGeometry(r*.865,.022,6,22),brass,0,0,z+side*.078,1,1,1,0,"metal");
      for(let i=0;i<4;i++) box(brass,0,0,z+side*.082,r*1.72,.025,.018,i*PI/4);
      ball(0xfad368,0,0,z+side*.086,r*.319,r*.319,.03,"metal");
    }
    bake(axle);
    axles.push([axle,r]);
  }
  function underframe(length,c) {
    box(graphite,0,.353,0,length,.186,.571);
    box(c,0,.472,0,length+.02,.144,.734);
    box(gold,0,.548,0,length+.043,.042,.754,0,"metal");
    box(dark,0,.313,0,length+.477,.081,.12);
  }
  function engine() {
    underframe(1.774,enamel);
    // Boiler, bands, stack, whistle and polished lamp housing.
    rod(graphite,[-.81,.819,0],[.263,.819,0],.308);
    rod(berry,[-.584,.821,0],[.169,.821,0],.312);
    for(const x of [-.791,-.587,-.307,.014,.18]) {
      rod(brass,[x-.023,.822,0],[x+.023,.822,0],.329,"metal");
    }
    rod(graphite,[-.873,.823,0],[-.805,.823,0],.271);
    rod(brass,[-.917,.87,0],[-.85,.87,0],.173,"metal");
    ball(0xfff1ab,-.931,.87,0,.055,.126,.126,"light");
    glow(-.976,.87,0,1.029,0xffbe43);
    add(new T.CylinderGeometry(.123,.127,.227,20),graphite,-.58,1.191,0);
    add(new T.CylinderGeometry(.184,.112,.169,20),graphite,-.58,1.359,0);
    add(new T.CylinderGeometry(.19,.19,.049,20),brass,-.58,1.442,0,1,1,1,0,"metal");
    add(new T.CylinderGeometry(.14,.14,.018,20),0x151927,-.58,1.473,0);
    rod(gold,[-.139,1.091,0],[-.139,1.226,0],.117,"metal");
    ball(brass,-.139,1.234,0,.117,.112,.117,"metal");
    rod(brass,[.084,1.11,0],[.084,1.382,0],.038,"metal");
    ball(gold,.084,1.382,0,.06);
    // Warm backlit cab, roof, smokebox rails and snowplow.
    box(enamel,.516,.96,0,.665,.813,.681);
    box(wine,.521,.697,0,.577,.196,.702);
    box(graphite,.519,1.384,0,.843,.111,.871);
    box(brass,.519,1.324,0,.812,.052,.844);
    box(berry,.522,1.449,0,.804,.081,.812);
    box(snow,.524,1.494,0,.788,.042,.789);
    for(const d of [-1,1]) {
      box(gold,.515,1.093,d*.349,.432,.403,.046);
      box(0xffdd77,.515,1.093,d*.376,.354,.325,.024,0,"light");
      box(wine,.514,1.093,d*.391,.041,.355,.027);
      glow(.515,1.092,d*.395,.589);
      box(brass,.518,.716,d*.356,.344,.039,.039);
      rod(brass,[-.739,.694,d*.336],[.228,.694,d*.336],.026,"metal");
      lamp(-.899,.544,d*.299,.049);
      box(0xffdb61,.857,1.099,d*.146,.032,.315,.207,0,"light");
    }
    box(wine,-.898,.423,0,.148,.182,.75);
    box(brass,-1.056,.235,0,.111,.072,.767);
    for(let j=-3;j<=3;j++) box(enamel,-.992,.326,j*.114,.256,.074,.07,.742);
    box(brass,-.962,.502,0,.094,.051,.764);
  }
  function freight(c,first) {
    underframe(1.209,c);
    place(0,.572,0,0,()=>{
      present(-.275,.013,.095,.534,first?gold:enamel,first?berry:warm);
      present(.256,.127,-.143,.375,first?berry:0x3e8c9a,first?snow:gold);
      place(.317,0,-.137,0,()=>scale(.885,()=>present(0,0,.1,.438,first?0xf6899c:pine,warm)));
    });
    for(const d of [-1,1]) {
      box(c,0,.651,d*.342,1.183,.248,.068);
      box(c,d*.558,.65,0,.071,.246,.661);
      box(gold,0,.775,d*.343,1.203,.046,.076);
      for(const j of [-1,1]) box(brass,j*.464,.629,d*.389,.041,.284,.034);
      add(star,0xffdf71,0,.652,d*.399,.112,.112,.065,0,"metal");
    }
  }
  function caboose() {
    underframe(1.194,berry);
    box(enamel,0,.831,0,1.084,.609,.675);
    box(graphite,0,1.141,0,1.251,.126,.783);
    box(snow,0,1.215,0,1.242,.083,.805);
    box(brass,0,.654,0,1.108,.043,.69);
    box(berry,.025,1.324,0,.477,.219,.469);
    box(graphite,.025,1.453,0,.564,.078,.556);
    box(snow,.025,1.503,0,.582,.053,.578);
    for(const d of [-1,1]) {
      box(0xffdc7d,.025,1.326,d*.243,.331,.116,.031,0,"light");
      for(const j of [-1,0,1]) {
        box(wine,j*.324,.899,d*.348,.268,.316,.042);
        box(0xffdf7c,j*.324,.899,d*.373,.198,.24,.021,0,"light");
        glow(j*.324,.899,d*.385,.391);
      }
      lamp(.589,.741,d*.256,.062,0xff5735);
    }
  }
  const spacing=[0,1.871,3.378,4.895];
  for(let j=0;j<4;j++) {
    const car=new T.Group();
    root.add(car);cars.push(car);
    shadows(car,[[0,.113,0,j?.874:1.194,.513]]);
    if(!j) {
      engine();bake(car);car.add(drive);
      for(const side of [-1,1]) {
        box(brass,-.044,0,side*.429,1.248,.057,.045);
        for(const x of [-.604,-.044,.516]) ball(berry,x,0,side*.458,.054);
      }
      bake(drive);
      for(const x of [-.604,-.044,.516]) wheels(car,x,.229);
    } else {
      if(j===3) caboose();
      else freight(j===1?0x00896d:0x165d99,j===1);
      bake(car);
      wheels(car,-.374,.168);wheels(car,.374,.168);
    }
  }
  const lampSpot=new T.PointLight(0xffcd60,1.34,1.792,1.8);
  lampSpot.position.set(-1.158,.697,0);
  cars[0].add(lampSpot);
  const particles=clouds(root,uniforms,chimneys);
  let distance=.978;
  return function update(t,dt,boost) {
    const arc=Math.abs(((distance+lap*.5)%lap)-lap*.5);
    // The engine slows as it passes the platform at the front of the scene.
    const speed=(.561+1.58*T.MathUtils.smoothstep(arc,1.63,5.74))*(1+2.52*boost);
    distance+=dt*speed;
    cars.forEach((car,i)=>{
      const [x,z,a]=route(distance-spacing[i]);
      car.position.set(x,0,z);car.rotation.y=a;
    });
    for(const [axle,r] of axles) axle.rotation.z=distance/r;
    drive.position.set(Math.cos(distance/.229)*.117,.339+Math.sin(distance/.229)*.117,0);
    topper.rotation.y=-root.rotation.y+.305*Math.sin(t*1.25);
    lampSpot.intensity=1.34+boost*2;
    particles(t,dt,distance,speed,boost);
  };
}

const pointVertex=`
  uniform float pixels,clock;
  attribute float size;
  attribute vec3 tint;
  varying vec3 shade;
  varying float pulse;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=max(1.,size*pixels/(-p.z));
    shade=tint;
    pulse=.73+.27*sin(2.7*clock+position.x*14.+position.y*32.);
  }`;

function sprites(root,uniforms,count,order,fragment,blend=T.NormalBlending) {
  const g=new T.BufferGeometry(), material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:blend,vertexShader:pointVertex,
    fragmentShader:`
      varying float pulse;
      varying vec3 shade;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        if(d>=1.) discard;
        ${fragment}
      }`
  });
  const points=new T.Points(g,material);
  points.frustumCulled=false;points.renderOrder=order;root.add(points);
  for(const [key,stride] of [["position",3],["tint",3],["size",1]]) {
    g.setAttribute(key,new T.BufferAttribute(new Float32Array(count*stride),stride));
  }
  return g.attributes;
}

function clouds(root,uniforms,chimneys) {
  const mist=sprites(root,uniforms,chimneys.length*7,2,
    "gl_FragColor=vec4(vec3(.99,.916,.86),shade.r*(1.-smoothstep(.33,1.,d)));");
  const puffs=24;
  const steam=sprites(root,uniforms,puffs,3,
    "gl_FragColor=vec4(mix(vec3(.74,.804,.914),vec3(1.),1.-d*shade.g),shade.r*(1.-smoothstep(.56,1.,d)));");
  const starDust=sprites(root,uniforms,34,4,
    "gl_FragColor=vec4(vec3(1.,.81,.25),shade.r*(1.-smoothstep(.41,1.,d)));",T.AdditiveBlending);
  const dustCount=140;
  const snow=sprites(root,uniforms,dustCount,5,
    "gl_FragColor=vec4(vec3(.995,1.,1.),shade.r*(1.-smoothstep(.55,1.,d)));");
  const smoke=Array.from({length:puffs},(_,i)=>({age:i/puffs,x:0,z:0,boost:0}));
  let seed=257;
  const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const flakes=Array.from({length:dustCount},(_,i)=>{
    const x=8.724*random()-4.362,z=4.758*random()-2.379;
    const top=4.41+.177*random()-.059*x*x-.258*Math.max(0,-z);
    snow.size.setX(i,.024+.054*random()**2);
    snow.tint.setXYZ(i,.454+.461*random(),1,1);
    return {x,z,top,y:random()*top,speed:.199+random()*.342};
  });
  let first=true;
  return (t,dt,distance,speed,boost)=>{
    chimneys.forEach((p,j)=>{
      for(let k=0;k<7;k++) {
        const i=j*7+k,s=(k/7+t*.27+j*.417)%1;
        mist.position.setXYZ(i,p.x+s*.37+.058*Math.sin(s*10+t),p.y+s*.749,p.z);
        mist.size.setX(i,.108+s*.489);
        mist.tint.setXYZ(i,.533*(1-s),1,1);
      }
    });
    // Each puff leaves the engine in world space and continues rising after
    // the engine has moved on. Repeated whistles produce a stream of sparks.
    for(let i=0;i<puffs;i++) {
      const f=smoke[i];
      f.age+=dt*.763;
      if(f.age>=1||first) {
        f.age%=1;
        const [x,z,a]=route(distance-(first?f.age*1.311*speed:0));
        f.x=x-.58*Math.cos(a);f.z=z+.58*Math.sin(a);f.boost=boost;
      }
      const u=f.age, wave=.5+.5*Math.sin((t-u*1.311)*12.49);
      steam.position.setXYZ(i,f.x+u*(.49+.093*Math.sin(7*u+i)),
        1.482+u*(1.184+f.boost*.941),f.z+u*.121*Math.cos(i));
      steam.size.setX(i,(.159+.554*u)*(.591+.583*wave)*(1+f.boost*.926));
      steam.tint.setXYZ(i,(.344+.418*wave+.148*f.boost)*(1-u),1,1);
    }
    first=false;
    const [x,z,a]=route(distance);
    for(let i=0;i<34;i++) {
      const u=(t*1.485+i*.326)%1;
      const r=.966*u,g=i*2.39996;
      starDust.position.setXYZ(i,x-.58*Math.cos(a)+r*Math.cos(g),
        1.462+u*(3.814-u*2.825),z+.58*Math.sin(a)+r*Math.sin(g));
      starDust.size.setX(i,.078+.046*Math.sin(g));
      starDust.tint.setXYZ(i,boost*(1-u),1,1);
    }
    for(const a of [mist,steam,starDust]) for(const attr of Object.values(a)) attr.needsUpdate=true;
    for(let i=0;i<dustCount;i++) {
      const f=flakes[i];
      f.y-=f.speed*dt;if(f.y<.1) f.y=f.top;
      snow.position.setXYZ(i,f.x+.193*Math.cos(t*.81+i),f.y,f.z);
    }
    snow.position.needsUpdate=true;
  };
}

export function mountTrain(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  const scene=new T.Scene(), root=new T.Group();
  const camera=new T.PerspectiveCamera(15,1,.1,54);
  const skyLight=new T.HemisphereLight(0xfffaff,0x9ec4fa,1.29);
  scene.add(root,skyLight);
  function sun(c,k,x,y,z) {
    const l=new T.DirectionalLight(c,k);
    l.position.set(x,y,z);scene.add(l);return l;
  }
  const key=sun(0xffefd5,2.21,-5,6,4);
  const fill=sun(0xa5dafb,1.12,5,2,1);
  const rim=sun(0xb6ecff,1.38,-1,4,-4);
  let northern=false;
  function setLight(on){
    northern=on;
    skyLight.color.setHex(on?0x91beef:0xfffaff);
    skyLight.groundColor.setHex(on?0x62569c:0x9ec4fa);
    skyLight.intensity=on?.80:1.29;
    key.color.setHex(on?0xffdbbc:0xffefd5);
    key.intensity=on?1.25:2.21;
    fill.color.setHex(on?0x9580ff:0xa5dafb);
    fill.intensity=on?1.6:1.12;
    rim.color.setHex(on?0x2cffe2:0xb6ecff);
    rim.intensity=on?2.33:1.38;
    schedule();
  }
  const uniforms={pixels:{value:1},clock:{value:0}};

  const advance=build(root,uniforms);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let visible=true,disposed=false,raf=0,last=0,elapsed=0,rotation=.13,velocity=0;
  let drag=null,boost=0;
  const previousTouch=canvas.style.touchAction;
  canvas.style.touchAction="pan-y";
  function schedule() {
    if(!raf&&!disposed&&visible&&!document.hidden) raf=requestAnimationFrame(render);
  }
  function render(now) {
    raf=0;
    if(disposed) return;
    let dt=last?Math.min(.045,Math.max(0,now-last)*.001):0;
    last=now;

    if(reduce.matches&&!boost) {dt=0;velocity=0}
    elapsed+=dt;
    if(!drag) {
      rotation+=velocity*dt;
      velocity*=Math.exp(-dt*4.8);
      if(Math.abs(velocity)<.007) velocity=0;
    }

    root.rotation.y=rotation;
    const side=Math.abs(Math.sin(rotation));
    const tilt=.27-.044*side-.079*side*side;
    camera.position.set(0,1.48+26*Math.sin(tilt),26*Math.cos(tilt));
    camera.lookAt(0,1.48,0);
    uniforms.clock.value=elapsed;
    if(northern)rim.intensity=2.45+.33*Math.sin(.9*elapsed);
    advance(elapsed,dt,boost);
    boost=Math.max(0,boost-dt*.463);
    renderer.render(scene,camera);
    if(!reduce.matches||boost||velocity) schedule();
  }
  function resize() {
    const w=canvas.clientWidth||605,h=canvas.clientHeight||390;
    camera.aspect=w/h;
    camera.fov=2*Math.atan(Math.max(3.473,5.383/camera.aspect)/26)*180/Math.PI;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1,1152/Math.max(w,h)));
    renderer.setSize(w,h,false);
    uniforms.pixels.value=canvas.height*.5*camera.projectionMatrix.elements[5];
    schedule();
  }

  function whistle() {
    boost=1;last=performance.now();schedule();
  }
  function down(e) {
    if(!e.isPrimary||e.button!==0||drag) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0,t:e.timeStamp};
    velocity=0; canvas.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if(e.pointerId!==drag?.id) return;
    const dx=e.clientX-drag.x, angle=dx*5.4/Math.max(150,canvas.clientWidth);
    const speed=angle*1000/Math.max(12,e.timeStamp-drag.t);
    velocity=reduce.matches?0:Math.min(5,Math.max(-5,.45*speed+.55*velocity));
    rotation+=angle;drag.moved+=Math.abs(dx);
    drag.x=e.clientX;drag.t=e.timeStamp;schedule();
  }
  function up(e) {
    if(e.pointerId!==drag?.id) return;
    const tap=e.type==="pointerup"&&drag.moved<5&&Math.abs(e.clientY-drag.y)<7;
    if(tap||e.timeStamp-drag.t>95||reduce.matches) velocity=0;
    drag=null;
    if(tap) {
      whistle();
      canvas.dispatchEvent(new CustomEvent("trainwhistle"));
    }
  }
  const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up};
  for(const [name,fn] of Object.entries(events)) canvas.addEventListener(name,fn);
  const visibility=()=>{last=0;schedule()};
  const intersection=new IntersectionObserver(([e])=>{visible=e.isIntersecting;visibility()});
  const observer=new ResizeObserver(resize);
  intersection.observe(canvas);observer.observe(canvas);
  document.addEventListener("visibilitychange",visibility);
  reduce.addEventListener("change",visibility);
  resize();
  cancelAnimationFrame(raf);render(performance.now());
  if(canvas.parentElement)mountSky({setLight},canvas);
  return {
    whistle,setLight,
    turn(direction) {rotation+=direction*.24;velocity=0;schedule();},
    dispose() {
      disposed=true;cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();
      document.removeEventListener("visibilitychange",visibility);
      reduce.removeEventListener("change",visibility);
      for(const [name,fn] of Object.entries(events)) canvas.removeEventListener(name,fn);
      canvas.style.touchAction=previousTouch;
      root.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose();obj.geometry?.dispose();obj.material?.dispose()});
      renderer.dispose();
    }
  };
}

// Generate the two curtains of polar light once. Only their transforms animate.
function mountSky(toy,canvas){
  const $=id=>document.getElementById(id);
  const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
  const sky=el('div','arcticSky'),button=el('button','polarSwitch'),caption=el('span','','Northern lights');
  sky.setAttribute('aria-hidden','true');
  button.setAttribute('aria-pressed','false');button.setAttribute('aria-label','Northern lights');
  button.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 16.5a9.3 9.3 0 0 1-11-13A9.5 9.5 0 1 0 20.5 16zM17 3v7M13.5 6.5h7M20.5 9v3M19 10.5h3"/></svg>';
  button.append(caption);
  canvas.parentElement.append(button);
  document.querySelector('header').prepend(sky);
  let active=false,painted=false;
  function polarLights(){
    const {sin,cos}=Math;
    for(let layer=0;layer<2;layer++){
      const light=el('canvas'),ctx=light.getContext('2d'),w=light.width=1720,h=light.height=690;
      for(let i=0;i<w;i++){
        const x=i/w,phase=10*x+layer*4;
        const peak=(.49+layer*.06+.16*sin(phase)+.042*cos(18*x)+.023*sin(29*x+layer)+.015*cos(phase*6))*h;
        const height=(.56+.14*cos(phase+1)+.07*sin(53*x)+.03*sin(80*x))*h;
        const hue=layer?197+53*cos(phase):159+14*cos(phase);
        const beam=ctx.createLinearGradient(0,peak-height,0,peak+.12*height);
        for(const [k,a] of [[0,0],[.54,.18],[.8,.53],[.88,.88],[.94,.18],[1,0]])
          beam.addColorStop(k,'hsla('+(hue+(1-k)*59)+',94%,66%,'+a+')');
        ctx.globalAlpha=(layer?.49:.73)*(.76+.071*cos(phase*35)+.044*sin(phase*69)+.055*sin(phase*94)+.05*cos(phase*181));
        ctx.fillStyle=beam;ctx.fillRect(i,0,1,h);
      }
      sky.append(light);
    }
    sky.append(el('i','comet'),el('i','comet'));
    painted=true;
  }
  function change(on){
    active=on;
    if(on&&!painted)polarLights();
    toy.setLight(on);
    document.body.classList.toggle('polar',on);
    button.setAttribute('aria-pressed',String(on));
    caption.textContent=on?'Daylight':'Northern lights';
  }
  button.onclick=()=>{
    change(!active);
    try{sessionStorage.setItem('christmas-sky',active?'aurora':'day')}catch{}
  };
  let night=!!$('editPerson');
  try{const pref=sessionStorage.getItem('christmas-sky');if(pref)night=pref==='aurora'}catch{}
  if(night)change(true);
}

