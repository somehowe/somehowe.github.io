import * as T from "./three.module.min.js";

// The village is built from small solids. Batch the static parts by finish so
// that all the molding, individual bulbs and branches cost just a few draws.
function village(root) {
  const batches = {
    paint: new T.MeshPhongMaterial({vertexColors:true, shininess:16, specular:0x111316}),
    metal: new T.MeshPhongMaterial({vertexColors:true, shininess:42, specular:0xffeba6}),
    light: new T.MeshBasicMaterial({vertexColors:true}),
  };
  const glows = [], cube = new T.BoxGeometry(), orb = new T.SphereGeometry(1,18,12);
  const bead = new T.SphereGeometry(1,9,6), pole = new T.CylinderGeometry(1,1,1,9);
  const parts = new Map(), v = new T.Vector3(), n = new T.Vector3();
  const up = new T.Vector3(0,1,0), axis = new T.Vector3(), color = new T.Color();
  let frame = new T.Matrix4(), chimney;
  const {PI, sin, cos} = Math, tau = PI*2;
  const snow=0xf2fbff, ice=0xb4d8ed, berry=0xe62931, wine=0x941e28;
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

  // Turned cherry plinth, polished gilt trim and raised inlays.
  function turn(c,profile,finish="paint") {
    add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),96),c,0,0,0,1,1,1,0,finish);
  }
  turn(0x811420,[[0,-2.08],[1.85,-2.08],[1.95,-2.04],[1.98,-1.97],[1.91,-1.9],
    [1.83,-1.86],[1.83,-1.59],[1.88,-1.55],[1.94,-1.51],[1.94,-1.45],[1.82,-1.36],[0,-1.36]]);
  turn(0xb21d25,[[1.83,-1.9],[1.849,-1.84],[1.849,-1.59],[1.83,-1.55]]);
  turn(gold,[[1.965,-2.01],[1.988,-1.998],[1.988,-1.958],[1.95,-1.934]],"metal");
  turn(gold,[[1.905,-1.523],[1.959,-1.496],[1.959,-1.456],[1.893,-1.418]],"metal");
  for(const y of [-1.863,-1.58]) turn(gold,[[1.84,y-.014],[1.866,y],[1.84,y+.014]],"metal");
  for(let i=0;i<22;i++) {
    const a=tau*i/22;
    place(0,-1.724,0,a,()=>{
      const s=i%2?.081:.125;
      add(star,0xffcb5a,0,0,1.86,s,s,.075,0,"metal");
      ball(gold,.264,0,1.838,.025,.025,.025,"metal");
    });
  }
  turn(snow,[[0,-1.4],[1.81,-1.4],[1.84,-1.36],[1.796,-1.273],[1.7,-1.216],[1.45,-1.18],[0,-1.18]]);
  for(let i=0;i<16;i++) {
    const a=tau*i/16;
    place(0,0,0,a,()=>ball(snow,0,-1.242,1.47,.47,.075+.034*(1+cos(a*5)),.244));
  }

  // Red timber chalet. The two slopes each have their own overhanging cap
  // of snow, fascia, tiny icicles and light bulbs.
  place(.255,0,-.21,-.37,()=>{
    box(berry,0,-.575,0,1.56,1.27,1.43);
    for(let i=0;i<8;i++) box(i%2?0xc6252c:0xe53132,0,-1.09+i*.155,0,1.58,.145,1.45);
    const shape=new T.Shape();
    shape.moveTo(-.79,.03); shape.lineTo(.79,.03); shape.lineTo(0,1.028);
    shape.closePath();
    add(new T.ExtrudeGeometry(shape,{depth:1.45,bevelEnabled:false}),berry,0,0,-.725);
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
    chimney=new T.Vector3(.458,1.466,-.316).applyMatrix4(frame);
    // Lit panes, shutters and deep snowy sills.
    function windowAt(x,z) {
      box(bark,x,-.544,z,.428,.61,.063);
      box(0xffedab,x,-.544,z+.037,.345,.515,.032,0,"light");
      box(bark,x,-.544,z+.066,.033,.54,.038);
      box(bark,x,-.494,z+.068,.36,.036,.04);
      box(snow,x,-.84,z+.056,.486,.071,.152);
      box(snow,x,-.24,z+.046,.468,.056,.13);
      glow(x,-.52,z+.104,1.02);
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
  });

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
  function fir(x,z,h,r,lit=false) {
    const foot=-1.17;
    rod(bark,[x,foot,z],[x,foot+h*.42,z],r*.135);
    ball(ice,x,foot,z,r*.88,.048,r*.89);
    for(let i=0;i<4;i++) {
      const y=foot+h*(.075+.194*i), w=r*(1-i*.185), tall=h*.352;
      bough(i%2?0x00604e:0x007453,x,y,z,w,tall,i,false);
      bough(snow,x,y+.019,z,w*.955,tall,i,true);
      if(!lit) continue;
      const count=17-i*3;
      for(let k=0;k<count;k++) {
        const a=tau*k/count+i*1.75, px=x+sin(a)*w*.997, pz=z+cos(a)*w*.997;
        const py=y+.003-.041*tall*(cos(8*a+i)+.53*sin(5*a+i));
        if(k%3===1) ball(k%2?berry:gold,px,py,pz,.077,.083,.077,"metal");
        else lamp(px,py+.03,pz,.034,k%3?0xffce57:0xfff4c7);
      }
    }
    if(lit) {
      add(star,gold,x,foot+h+.097,z,.246,.246,.172,0,"metal");
      glow(x,foot+h+.097,z+.066,.857,0xffd03a);
    }
  }
  fir(-1.135,-.245,2.615,.695,true);
  fir(1.398,-.64,1.967,.457);
  fir(1.579,.052,1.32,.349);
  fir(-.733,-1.295,1.864,.417);
  fir(.82,-1.31,1.297,.365);

  // Snowman with a knitted cap, twig arms and striped scarf.
  place(.922,-1.154,.889,-.34,()=>{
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
  });
  function present(x,z,angle,w,c,ribbon) {
    place(x,-1.144,z,angle,()=>{
      box(c,0,w*.43,0,w,w*.86,w); box(c,0,w*.8,0,w*1.04,w*.186,w*1.04);
      box(ribbon,0,w*.45,0,w*.189,w*.915,w*1.055);
      box(ribbon,0,w*.45,0,w*1.055,w*.915,w*.189);
      for(const d of [-1,1]) round(ribbon,d*w*.132,w*.988,0,w*.118,.019);
    });
  }
  present(-1.262,.469,.42,.354,0x00897d,warm);
  present(-.865,.801,-.26,.436,berry,gold);
  present(-1.167,.964,.24,.259,gold,berry);
  for(const [finish,data] of parts) {
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(data.pos,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(data.norm,3));
    g.setAttribute("color",new T.Float32BufferAttribute(data.rgb,3));
    g.setIndex(data.idx);
    root.add(new T.Mesh(g,batches[finish]));
  }
  return {glows,chimney};
}

// A cool tinted back shell and a second, almost transparent front shell.
// Reflection bands are evaluated in view space so they stay put as you turn it.
function glass(root) {
  const shell=new T.SphereGeometry(2.3,96,64,0,Math.PI*2,0,Math.acos(-1.41/2.3));
  const vertexShader=`
    varying vec3 N,E;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      E=-p.xyz; N=normalMatrix*normal;
      gl_Position=projectionMatrix*p;
    }`;
  function layer(side,order,fragment) {
    const m=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side,vertexShader,
      fragmentShader:`
        varying vec3 N,E;
        float band(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
        void main(){
          vec3 normalV=normalize(N);
          float facing=clamp(abs(dot(normalV,normalize(E))),0.,1.);
          float r=sqrt(max(0.,1.-facing*facing));
          vec2 p=normalize(normalV.xy+vec2(0.000001))*r;
          ${fragment}
        }`
    });
    const mesh=new T.Mesh(shell,m); mesh.renderOrder=order; root.add(mesh);
  }
  layer(T.BackSide,-3,`
    vec3 sky=mix(vec3(.15,.52,.64),vec3(.02,.16,.27),smoothstep(-.4,.93,p.y));
    gl_FragColor=vec4(sky,.82);
  `);
  layer(T.FrontSide,5,`
    float rim=pow(1.-facing,2.05);
    float a=atan(p.y,p.x);
    float gleam=band(a-2.32,.49);
    float reflection=.70*band(r-.88,.056*gleam+.0001)*sqrt(gleam)
      + .53*band(r-.938,.017)*band(a-2.50,.49)
      + .76*band(r-.873,.048)*band(a-1.842,.063)
      + .55*band(r-.942,.031)*band(a-.57,.68)
      + .28*band(r-.895,.017)*band(a-.304,.27)
      + .43*band(r-.941,.025)*band(a+2.922,.28);
    float top=smoothstep(.28,.98,p.y);
    vec3 tint=mix(vec3(.36,.81,.95),vec3(1.),min(1.,rim+reflection*2.));
    float alpha=.018+rim*.88+.07*top+.08*pow(r,5.)+reflection;
    gl_FragColor=vec4(tint,min(.98,alpha));
  `);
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
function effects(root,{glows,chimney},uniforms) {
  function sprites(count,order,fragment,blend=T.NormalBlending) {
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
  const lights=sprites(glows.length,1,
    "gl_FragColor=vec4(shade,pulse*.85*pow(1.-d,2.7));",T.AdditiveBlending);
  glows.forEach(([p,r,c],i)=>{
    lights.position.setXYZ(i,p.x,p.y,p.z);lights.size.setX(i,r);
    const tint=new T.Color(c);
    lights.tint.setXYZ(i,tint.r,tint.g,tint.b);
  });
  const plume=sprites(7,2,
    "gl_FragColor=vec4(vec3(.89,.98,1.),shade.r*(1.-smoothstep(.36,1.,d)));");
  const count=380;
  const snow=sprites(count,3,
    "gl_FragColor=vec4(vec3(.97,1.,1.),shade.r*(1.-smoothstep(.46,1.,d)));");
  let seed=115;
  const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const flakes=Array.from({length:count},(_,i)=>{
    const radius=2.21*Math.sqrt(random()), top=Math.sqrt(4.97-radius*radius);
    const bottom=-Math.min(1.19,top), y=bottom+random()*(top-bottom);
    snow.size.setX(i,.014+.049*random()**2);
    snow.tint.setXYZ(i,.4+.57*random(),1,1);
    return {radius,y,top,bottom,angle:6.283*random(),fall:.135+random()*.28,lift:0};
  });
  return {
    toss() {for(const f of flakes) f.lift=2.2+random()*6;},
    update(t,dt,flurry) {
      for(let i=0;i<7;i++) {
        const s=(i/7+t*.237)%1;
        plume.position.setXYZ(i,chimney.x+s*.37+.037*Math.sin(s*10+t),chimney.y+s*.495,chimney.z);
        plume.size.setX(i,.109+s*.318);
        plume.tint.setXYZ(i,.54*(1-s),1,1);
      }
      for(const a of Object.values(plume)) a.needsUpdate=true;
      for(let i=0;i<count;i++) {
        const f=flakes[i];
        f.angle+=dt*(.079+.116*Math.sin(i+t*.78)+flurry*(1.98+f.fall*7));
        f.lift=Math.max(0,f.lift-8.72*dt);
        f.y+=dt*(f.lift-f.fall*(1+4*flurry));
        if(f.y>f.top){f.lift=0;f.y=f.top}
        if(f.y<f.bottom) f.y=f.top;
        snow.position.setXYZ(i,f.radius*Math.sin(f.angle),f.y,f.radius*Math.cos(f.angle));
      }
      snow.position.needsUpdate=true;
    }
  };
}

export function mountGlobe(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  const scene=new T.Scene(), root=new T.Group();
  const camera=new T.PerspectiveCamera(22.8,1,.1,32);
  camera.position.set(0,1.76,12.85);camera.lookAt(0,-.18,0);
  scene.add(root,new T.HemisphereLight(0xfffaff,0x9ec4fa,1.71));
  function sun(c,k,x,y,z) {
    const l=new T.DirectionalLight(c,k);
    l.position.set(x,y,z);scene.add(l);
  }
  sun(0xffefd5,2.27,-5,6,4);
  sun(0xa5dafb,1.34,5,2,1);
  sun(0xb6ecff,2,-1,4,-4);
  const uniforms={pixels:{value:1},clock:{value:0}};
  const particles=effects(root,village(root),uniforms);
  glass(root);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let visible=true,disposed=false,raf=0,last=0,elapsed=0,rotation=0,velocity=0;
  let drag=null,flurry=0,wobble=0;
  const previousTouch=canvas.style.touchAction;
  canvas.style.touchAction="pan-y";
  function schedule() {
    if(!raf&&!disposed&&visible&&!document.hidden) raf=requestAnimationFrame(render);
  }
  function render(now) {
    raf=0;
    if(disposed) return;
    const dt=last?Math.min(.045,Math.max(0,now-last)*.001):0;
    last=now;
    if(!reduce.matches||flurry>0) elapsed+=dt;
    if(!drag) {
      rotation+=velocity*dt;
      velocity*=Math.exp(-dt*4.8);
      if(Math.abs(velocity)<.007) velocity=0;
    }
    root.rotation.y=rotation+(reduce.matches?0:.164*Math.sin(elapsed*.42));
    root.rotation.z=.067*Math.sin(wobble*32)*wobble**2;
    root.position.x=.106*Math.sin(wobble*32)*wobble**2;
    wobble=Math.max(0,wobble-dt*1.17);
    flurry=Math.max(0,flurry-dt*.35);
    uniforms.clock.value=elapsed;
    particles.update(elapsed,reduce.matches&&!flurry?0:dt,flurry);
    renderer.render(scene,camera);
    if(!reduce.matches||flurry||velocity) schedule();
  }
  function resize() {
    const w=canvas.clientWidth||465,h=canvas.clientHeight||416;
    camera.aspect=w/h;
    camera.fov=2*Math.atan(.202*Math.max(1,.956/camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1,1152/Math.max(w,h)));
    renderer.setSize(w,h,false);
    uniforms.pixels.value=canvas.height*.5*camera.projectionMatrix.elements[5];
    schedule();
  }
  function shake() {
    flurry=1;
    if(!reduce.matches) wobble=1;
    particles.toss();last=performance.now();schedule();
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
    velocity=Math.min(5,Math.max(-5,.45*speed+.55*velocity));
    rotation+=angle;drag.moved+=Math.abs(dx);
    drag.x=e.clientX;drag.t=e.timeStamp;schedule();
  }
  function up(e) {
    if(e.pointerId!==drag?.id) return;
    const tap=e.type==="pointerup"&&drag.moved<5&&Math.abs(e.clientY-drag.y)<7;
    if(tap||e.timeStamp-drag.t>95||reduce.matches) velocity=0;
    drag=null;
    if(tap) shake();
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
  return {
    shake,
    turn(direction) {rotation+=direction*.24;velocity=0;schedule();},
    dispose() {
      disposed=true;cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();
      document.removeEventListener("visibilitychange",visibility);
      reduce.removeEventListener("change",visibility);
      for(const [name,fn] of Object.entries(events)) canvas.removeEventListener(name,fn);
      canvas.style.touchAction=previousTouch;
      root.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()});
      renderer.dispose();
    }
  };
}
