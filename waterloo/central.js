/* Georeferenced central campus additions. See survey/central.md for evidence. */
(() => {
'use strict';

// One indexed mesh per local group. Each quad keeps a hard normal at its edges.
function localMesh(THREE,scene,name,landmark) {
  const positions=[], colours=[], glazing=[], index=[], palette=new Map();
  const glass = new Set(['#547282','#628997','#698f9f','#436371','#6991a0','#7897a1',
    '#5c8891','#5c818b','#547884','#57828e','#628b91','#365361','#2f5054','#285054','#769298']);
  function quad(a,b,c,d,colour) {
    const i=positions.length/3;
    if(!palette.has(colour)) palette.set(colour,new THREE.Color(colour).toArray());
    const rgb=palette.get(colour);
    if (landmark) {
      const g=glass.has(colour)?1:0;
      glazing.push(g,g,g,g);
    }
    positions.push(...a,...b,...c,...d);
    colours.push(...rgb,...rgb,...rgb,...rgb);
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  function prism(low,high,colour) {
    quad(low[3],low[2],low[1],low[0],colour);
    quad(high[0],high[1],high[2],high[3],colour);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(low[i],low[j],high[j],high[i],colour);
    }
  }
  function box(x,y,z,w,h,d,colour,angle=0) {
    const s=Math.sin(angle),c=Math.cos(angle);
    const plane=v=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,t])=>
      [x+(w*c*u+d*s*t)/2,y+v,z+(d*c*t-w*s*u)/2]);
    prism(plane(-h/2),plane(h/2),colour);
  }
  function bar(a,b,width,colour) {
    const dir=new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize();
    const u=(Math.abs(dir.y)>.95?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0)).cross(dir).normalize();
    const v=dir.clone().cross(u);
    const cap=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>
      new THREE.Vector3().fromArray(p).addScaledVector(u,width*s/2).addScaledVector(v,width*t/2).toArray());
    prism(cap(a),cap(b),colour);
  }
  function finish() {
    if (!positions.length) return;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    if(landmark)geometry.setAttribute('glazing',new THREE.Float32BufferAttribute(glazing,1));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const material=new THREE.MeshStandardMaterial({
      side:THREE.DoubleSide,vertexColors:true,roughness:.82,metalness:.018
    });
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    if(landmark)mesh.userData.landmark=landmark;
    scene.add(mesh);
  }
  return {box,bar,quad,finish};
}

// Local x follows the facade, +z faces out. Keep all placement in campus metres.
function frame(batch, x0, y0, z0, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  function pt(x,y,z) { return [x0+c*x+s*z, y0+y, z0-s*x+c*z] }
  function box(x,y,z,w,h,d,colour,rotation=0) {
    batch.box(...pt(x,y,z),w,h,d,colour,yaw+rotation);
  }
  function quad(a,b,c,d,colour) {
    batch.quad(pt(...a),pt(...b),pt(...c),pt(...d),colour);
  }
  function panel(x1,x2,y1,y2,z,colour) {
    quad([x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z],colour);
  }
  function bar(a,b,width,colour) {
    batch.bar(pt(...a),pt(...b),width,colour);
  }
  return {pt,box,bar,panel,quad};
}

// Project gravel, paving and furniture onto the terrain. Keep paths free at
// both ends and at the transverse brick path between the two pairs of tables.
function artsQuad(world, ground, batch, obstacles) {
  const b=world.buildings.find(b=>b.short==='DP' && !b.part);
  const path=world.paths.find(p=>p.id===572462128);
  if (!b || !path) return;
  const [[x0,z0],[x1,z1]]=path.points;
  const span=Math.hypot(x1-x0,z1-z0), yaw=Math.atan2(x1-x0,z1-z0);
  const axis=frame(batch,x0,0,z0,yaw);
  function grade(pt) { return ground(pt[0],pt[2]) }
  function block(pt,radius) { obstacles.push({x:pt[0],z:pt[2],radius}) }
  const brush=(x,z,dy=.032)=>{
    const p=axis.pt(x,0,z);
    p[1]=grade(p)+dy;
    return p;
  };
  function stripe(l,r,s,t,colour,dy) {
    batch.quad(brush(l,s,dy),brush(l,t,dy),brush(r,t,dy),brush(r,s,dy),colour);
  }
  const width=Math.min(path.width||2.4,2.21);
  const rainbow=['#7a43a5','#2492ce','#469954','#ffce20','#f17e32','#ca2f3c'];
  // The campus photos show a chevron at one end. Its exact length and
  // the spacing of the expansion joints are inferred from the path width.
  const start=12.19, end=span-3.47;
  for(let s=start;s<end;s+=2.65){
    const t=Math.min(s+2.65,end);
    for(let i=0;i<6;i++){
      const l=width*(i/6-.5), r=width*((i+1)/6-.5);
      stripe(l,r,s,t,rainbow[i]);
    }
    stripe(-width/2,width/2,s,s+.012,'#7d746b',.036);
  }
  const arrow=['#302e31','#844b3b','#83cadc','#eea8c0','#eee7df','#f6d844'];
  for(let n=0;n<arrow.length;n++){
    const s=start+.318*(arrow.length-n-1),t=s+.322;
    for(const side of [-1,1]){
      const edge=side*width/2;
      batch.quad(brush(0,s+1.16,.047),brush(edge,s,.047),brush(edge,t,.047),brush(0,t+1.16,.047),arrow[n]);
    }
  }
  batch.quad(brush(-width/2,start,.047),brush(0,start+1.16,.047),brush(width/2,start,.047),brush(0,start,.047),'#f6d844');

  for(let i=0;i<32;i++){
    const p=(j,r)=>brush(r*Math.cos(j*Math.PI/16),start+.445+r*Math.sin(j*Math.PI/16),.051);
    batch.quad(p(i,.204),p(i+1,.204),p(i+1,.246),p(i,.246),'#753596');
  }
  function table(x,s,t) {
    const mid=(s+t)/2,L=t-s;
    const centre=axis.pt(x,0,mid);
    const {box}=frame(batch,centre[0],grade(centre),centre[2],yaw);
    const frameColour='#efb922';
    // Gray timber planks with inset yellow brackets beneath the seats.
    const wood=['#a39a8b','#a59e92','#958c80','#b8ae9b'];
    for(let i=0;i<7;i++) box((i-3)*.107,.78,0,.098,.056,L,wood[i%4]);
    for(const side of [-1,1]){
      for(let i=-1;i<=1;i++) box(side*.696+i*.094,.462,0,.087,.055,L,wood[(i+2)%4]);
      box(side*.696,.399,0,.12,.079,L-.16,frameColour);
    }
    const supports=Math.max(2,Math.ceil(L/1.86));
    for(let i=0;i<supports;i++) {
      const z=(L-.6)*(i/(supports-1)-.5);
      box(0,.70,z,.73,.106,.1,frameColour);
      box(0,.337,z,1.62,.089,.1,frameColour);
      for(const side of [-1,1]) {
        box(side*.28,.395,z,.09,.612,.1,frameColour);
        box(side*.69,.163,z,.085,.445,.1,frameColour);
      }
    }
    const count=Math.ceil(L/.91);
    for(let i=0;i<count;i++) block(axis.pt(x,0,s+(i+.5)*L/count),.73);
  }
  for(const side of [-1,1]){
    for(const [s,t] of [[13.88,16.63],[17.48,22.68],[23.9,29.16],[30.12,32.89]])table(side*2.22,s,t);
  }

  // The plinth parallels Two Row Path, distinct from the slightly skewed deck.
  const location=[209.15,216.89], angle=2.217;
  const elevation=ground(...location);
  const plinth=frame(batch,location[0],elevation,location[1],angle);
  plinth.box(0,.243,0,8.39,.708,.434,'#bfb9ab');
  plinth.box(0,.587,0,8.42,.064,.448,'#cdc7b9');
  for(let t=-2.1;t<=2.11;t+=2.1)plinth.box(t,.28,0,.013,.59,.436,'#948f84');
  plinth.box(0,.642,0,8.03,.066,.196,'#464442');
  plinth.box(-1.113,1.736,0,5.61,.023,.095,'#2d2a27');
  for(let i=0;i<=5;i++)plinth.box(-3.875+i*1.08,1.736,0,.015,.102,.066,'#595553');
  for(let x=-3.92;x<=3.92;x+=.54)block(plinth.pt(x,0,0),.29);
  waterlooLetters((a,b,c,d)=>plinth.quad(a,b,c,d,'#191818'));

  const deck=frame(batch,195.32,ground(195.32,219.13),218.28,-.144);
  // Parallel planks cut back to the angled northern walk.
  for(let i=0;i<88;i++) {
    const x=-5.36+i*.123;
    const start=-5.45-.291*x,end=6.12-.155*x;
    deck.box(x,.069,(start+end)/2,.117,.148,end-start,
      ['#9e917f','#a69681','#958671','#a7937b','#a08c72'][i%5]);
  }
  deck.box(5.525,.01,-.55,.322,.368,12.37,'#c4bbaa');
  deck.box(5.54,.2,-.55,.352,.061,12.37,'#dbd6c8');
  function chair(x,z,angle){
    const {box,bar,pt}=frame(batch,x,ground(195.32,219.13)+.14,z,angle);
    const white='#e9dabe';
    for(let i=-3;i<=3;i++){
      const xx=i*.073, yy=.039*i*i/3;
      bar([xx,.29,-.21],[xx,1.01-yy,-.50],.065,white);
    }
    for(let i=0;i<6;i++) box(0,.35+.02*i,-.18+.087*i,.61,.05,.081,white);
    for(const side of [-1,1]){
      box(.328*side,.625,0,.124,.055,.64,white);
      box(.31*side,.297,.175,.055,.59,.094,white);
      bar([.28*side,.033,-.48],[.28*side,.427,.272],.081,white);
    }
    block(pt(0,0,0),.38);
  }
  function umbrella(x,z,rotation){
    const {box,bar,pt,quad}=frame(batch,x,ground(195.32,219.13)+.14,z,rotation);
    const black='#343130';
    box(0,.035,0,.64,.07,.64,'#736e64');
    box(0,1.626,0,.094,3.25,.094,black);
    block(pt(0,0,0),.16);
    // Square tensile fabric. The perimeter curves in toward the centre
    // between tips and the corners rise gently toward the canopy peak.
    const point=(side,step,t)=>{
      const angle=side*Math.PI/2;
      const u=step/4-1, v=1-.081*(1-u*u);
      return [(u*Math.cos(angle)+v*Math.sin(angle))*2.233*t,
        3.638-1.021*t-.105*(1-u*u)*t,
        (v*Math.cos(angle)-u*Math.sin(angle))*2.233*t];
    };
    for(let side=0;side<4;side++) {
      for(let i=0;i<8;i++){
        const a=t=>point(side,i,t), b=t=>point(side,i+1,t);
        quad(a(0),a(.67),b(.67),b(0),'#ffcf21');
        quad(a(.67),a(1),b(1),b(.67),i%4===0?'#ffce20':'#ffcb18');
      }
      const mid=point(side,0,.61);
      mid[1]-=.084;
      const tip=point(side,0,1);
      tip[1]-=.028;
      bar([0,3.44,0],mid,.044,black);
      bar(mid,tip,.044,black);
      bar([0,2.51,0],mid,.04,black);
      bar([0,3.427,0],point(side,4,1),.029,black);
    }
  }
  for(const [x,z] of [[192.08,218.63],[197.29,215.12],[198.18,220.34]]) {
    umbrella(x,z,-.144);
    for(let i=0;i<4;i++){
      const theta=i*Math.PI/2+.41;
      chair(x+1.375*Math.sin(theta),z+1.375*Math.cos(theta),Math.PI+theta);
    }
  }
  for(const [x,z] of [[205.8,212.21],[212.92,221.9],[183.92,231.23],[173.32,228.5],[164.84,227.55]]) {
    const lamp=frame(batch,x,ground(x,z),z,0);
    const black='#222625';
    lamp.box(0,.095,0,.416,.31,.416,'#c4bfb1');
    lamp.box(0,1.956,0,.083,3.55,.083,black);
    lamp.box(0,.279,0,.222,.11,.222,black);
    for(let i=0;i<12;i++){
      const p=(j,r,y)=>[r*Math.cos(j*Math.PI/6),y,r*Math.sin(j*Math.PI/6)];
      lamp.quad(p(i,.32,4.115),p(i+1,.32,4.115),p(i+1,.246,3.99),p(i,.246,3.99),black);
      lamp.quad(p(i,.32,4.115),p(i+1,.32,4.115),[0,4.128,0],[0,4.128,0],black);
      lamp.quad(p(i,.246,3.99),p(i+1,.246,3.99),[0,3.98,0],[0,3.98,0],'#eee5ce');
      if(i%3===0)lamp.bar([0,3.67,0],p(i,.236,3.995),.023,black);
    }
    block([x,0,z],.214);
  }
}

/**
 * Freestanding letters at the Arts Quad. The counters on R, A and O go
 * all the way through the sign. No downloaded font, bitmap or wordmark.
 * emit() takes four surface corners [x, y, z] in sign-local metres.
 */
function waterlooLetters(emit) {
  const widths = { W: 1.29, A: 1.01, T: .85, E: .71, R: .88, L: .72, O: 1.0,
    U: .91, N: .92, I: .24, V: 1.01, S: .82, Y: .93, F: .73, ' ': .4 };
  function line(word, x0, bottom, height, depth, spacing) {
    for (const letter of word) {
      const width = widths[letter];
      const p = (x, y, side) => [x0 + x*width*height, bottom + y*height, side*depth*.5];
      // Rectangle or skewed stroke between two pairs of endpoints.
      function stroke(a, b, c, d) {
        const front = [a,b,c,d].map(q=>p(q[0],q[1],1));
        const back = [a,b,c,d].map(q=>p(q[0],q[1],-1));
        emit(...front);
        emit(...back.slice().reverse());
        for(let i=0;i<4;i++) {
          const j=(i+1)%4;
          emit(front[j],front[i],back[i],back[j]);
        }
      }
      function rect(x,y,w,h) {
        stroke([x,y],[x+w,y],[x+w,y+h],[x,y+h]);
      }
      function strut(x0,x1,y0,y1,w) {
        stroke([x0,y0],[x0+w,y0],[x1+w,y1],[x1,y1]);
      }
      function curve(x,y,a,b,from,to,dx,dy,count) {
        const ring = (q,inner)=>[x+(a-inner*dx)*Math.cos(q),y+(b-inner*dy)*Math.sin(q)];
        for(let i=0;i<count;i++) {
          const start = from+(to-from)*i/count, end = from+(to-from)*(i+1)/count;
          stroke(ring(start,0),ring(end,0),ring(end,1),ring(start,1));
        }
      }
      const pi=Math.PI;
      switch(letter) {
      case 'W':
        strut(.19,0,0,1,.162);strut(.203,.42,0,1,.162);
        strut(.635,.42,0,1,.162);strut(.645,.838,0,1,.162);break;
      case 'A':
        strut(0,.391,0,1,.218);strut(.782,.391,0,1,.218);rect(.24,.195,.52,.17);break;
      case 'V':
        strut(.38,0,0,1,.23);strut(.39,.77,0,1,.23);break;
      case 'T': rect(0,.808,1,.192);rect(.374,0,.252,.82);break;
      case 'I': rect(0,0,1,1);break;
      case 'E':
      case 'F':
        rect(0,0,.275,1);rect(.275,.82,.725,.18);rect(.275,.421,.642,.178);
        if(letter==='E') rect(.275,0,.725,.18); break;
      case 'L': rect(0,0,.288,1);rect(.288,0,.712,.184);break;
      case 'R':
        rect(0,0,.235,1);rect(.235,.824,.353,.176);rect(.235,.375,.353,.176);
        curve(.588,.6875,.405,.3125,-pi/2,pi/2,.24,.176,10);
        strut(.725,.39,0,.48,.27);break;
      case 'O':curve(.5,.5,.5,.503,0,pi*2,.207,.18,24);break;
      case 'U':
        rect(0,.408,.232,.592);rect(.768,.408,.232,.592);
        curve(.5,.408,.5,.408,pi,2*pi,.232,.19,12);break;
      case 'N':
        rect(0,0,.226,1);rect(.774,0,.226,1);strut(.767,.008,0,1,.225);break;
      case 'Y':
        strut(.38,0,.38,1,.245);strut(.38,.755,.38,1,.245);rect(.38,0,.245,.43);break;
      case 'S':
        curve(.5,.72,.478,.28,.22,pi*1.5,.241,.17,12);
        curve(.5,.303,.49,.303,-pi+.22,pi*.5,.241,.17,12);break;
      }
      x0 += height*(width+spacing);
    }
  }
  const width = 1.002 * (Array.from('WATERLOO').reduce((sum,k)=>sum+widths[k],0)+7*.088);
  line('WATERLOO',-width/2,.662,1.002,.118,.088);
  line('UNIVERSITY OF',-width/2+.038,1.782,.386,.076,.301);
}

function prepare({world,ground}) {
  const porter=world.buildings.find(b=>b.short==='DP'&&!b.part);
  world.paths=world.paths.map(p=>p.id===145079162?{...p,width:6.75}:
    p.id===145079163?{...p,width:8.21}:p.id===145079158?{...p,width:4.98}:p.id===648586631?{...p,surface:'paving_stones'}:p);
  world.areas=[...world.areas];
  if (!porter) return;
  // The DEM samples span both the lower loading dock and elevated quad.
  // Use the landing, not the median of the four corners, for front steps.
  const base=ground(158.24,227.92);
  const parts=[513745232,1028136266,1028136267,1028136268];
  for(const b of world.buildings){
    if(b===porter || parts.includes(b.id)) b.pad=base;
  }
  // Only open the doorway arc under the projecting porch. The remainder
  // of the library still uses its mapped solid footprint.
  const {pt}=frame(null,140.16,0,196.35,.459);
  porter.voids=[...(porter.voids||[]),[[-3.56,21.35],[3.56,21.35],[3.56,26],[-3.56,26]]
    .map(([x,z])=>{const p=pt(x,0,z);return [p[0],p[2]]})];

  function pave(ring,tint,name='') {
    world.areas.push({type:'plaza',name,tint,hardscape:true,ring});
  }
  const circle=Array.from({length:32},(_,i)=>[-85.02+8.59*Math.cos(i*Math.PI/16),-132.8+8.59*Math.sin(i*Math.PI/16)]);
  pave(circle,'#956849','Indigenous Gathering Circle');
  pave([[-114.78,-137.91],[-97.29,-102.73],[-78.52,-68.08],[-81.01,-65.35],[-117.82,-135.58]],'#bbc0b5');
  pave([[-176.1,-29.3],[-170.52,-40.53],[-155.36,-35.81],[-161.51,-24.76]],'#bcb5a6');
  pave([[-170.2,-43.32],[-152.82,-38.14],[-150.16,-46.25],[-144.2,-44.64],[-148.13,-30.01],
    [-166.24,-35.12],[-172.16,-24.64],[-177.93,-26.28]],'#bcb5a6');
  pave([[142,226],[165.93,214.3],[169.4,220.4],[180,215.8],[182.8,229.94],
    [181.04,230.2],[183.54,252.18],[177.2,254.79],[174.53,255.97],[165.56,258.18],
    [158,247],[154.11,237.7],[147.2,241]],'#c6bdb0','Arts Quad');
  pave([[176.61,230.32],[185.0,230.52],[188.19,251.6],[180.09,254.44]],'#d3c9b7');
  pave([[188.51,214.19],[199.23,209.49],[202,226.67],[190.32,226.47]],'#beb3a1');
}

function library(ctx) {
  const {world,ground,scene,THREE,addFloor,obstacles}=ctx;
  const dp=world.buildings.find(b=>b.short==='DP'&&!b.part);
  const tower=world.buildings.find(b=>b.id===513745232);
  if(!dp||!tower) return;
  const batch=localMesh(THREE,scene,'Dana Porter Library • precast tower and arcades','DP');
  const paper='#e1ded4', seam='#635d58', shade='#908778', edge='#b7b3a5', sill='#9e998e';
  const stone=['#e3e1d8','#efede5','#dcdcd4','#e7e6de','#ecebe2'];
  const panes=['#547282','#628997','#698f9f','#436371','#6991a0','#7897a1'];
  const base=dp.pad;
  function survey(b) {
    const [x,z]=b.ring.reduce(([x,z],[p,q])=>[x+p/4,z+q/4],[0,0]);
    const [a,c,d]=b.ring;
    let [u,v]=b===tower?[a,c]:[c,d];
    const angle=Math.atan2(u[1]-v[1],v[0]-u[0]);
    const width=Math.hypot(u[0]-v[0],u[1]-v[1]);
    const depth=b===tower?Math.hypot(d[0]-c[0],d[1]-c[1]):Math.hypot(c[0]-a[0],c[1]-a[1]);
    const axis=frame(batch,x,base,z,angle);
    function facade(side) {
      const widthHere=side%2?depth:width;
      const offset=(side%2?width:depth)/2;
      const yaw=angle+side*Math.PI/2;
      return {...frame(batch,x+Math.sin(yaw)*offset,base,z+Math.cos(yaw)*offset,yaw),width:widthHere};
    }
    return {...axis,facade,angle,width,depth};
  }
  const podium=survey(dp), stacks=survey(tower);
  const level=12.88, pitch=3.62, roof=level+6*pitch;
  // The 4th storey is the inset dark neck below the six full upper rows.
  podium.box(0,-2.97,0,podium.width,7.86,podium.depth,'#908678');
  podium.box(0,1.01,0,podium.width+.12,.17,podium.depth+.12,'#bbb5a6');
  podium.box(0,3.31,0,podium.width-8.3,4.48,podium.depth-8.3,'#46595d');
  podium.box(0,5.42,0,podium.width,.32,podium.depth,'#c3b8a6');
  podium.box(0,7.05,0,podium.width-.61,3.18,podium.depth-.61,'#514e48');
  podium.box(0,8.88,0,podium.width+.07,.91,podium.depth+.07,'#393638');
  stacks.box(0,11.052,0,28.1,3.46,28.72,'#393535');
  for(let i=0;i<4;i++){
    const {quad,width}=podium.facade(i);
    const half=width/2;
    quad([-half,9.348,0],[half,9.348,0],[half-10.08,10.48,-10.08],[-half+10.08,10.48,-10.08],'#494645');
  }
  stacks.box(0,level-.2,0,stacks.width,.42,stacks.depth,'#938e84');
  stacks.box(0,level+pitch*3,0,stacks.width-.54,6*pitch,stacks.depth-.54,'#625e59');
  stacks.box(0,roof-.12,0,stacks.width,.26,stacks.depth,'#c8c4b9');
  stacks.box(0,roof+.015,0,stacks.width-.6,.058,stacks.depth-.6,'#a5a295');
  for(let side=0;side<4;side++) {
    const {box,panel,width}=stacks.facade(side);
    const step=width/24;
    for(let i=0;i<24;i++) {
      const x=step*(i+.5)-width/2;
      // A continuous dark recess between projecting white sandwich panels.
      panel(x-step*.19,x+step*.19,level,roof,-.228,'#a09c94');
      for(let row=0;row<6;row++) {
        const y=level+row*pitch;
        panel(x-.218,x+.218,y+1.05,y+2.91,-.202,'#3e4242');
        panel(x-.192,x+.192,y+1.12,y+2.84,-.187,panes[(i+row*3+side*2)%panes.length]);
        panel(x-.194,x+.194,y+2.84,y+2.96,-.186,'#737169');
        if((i+3*row+side)%9===2) panel(x-.188,x+.188,y+2.42,y+2.83,-.171,'#999889');
      }
    }
    // Each panel is separated by a horizontal shadow joint, only on the
    // projecting face. The sleeves around the glazing have staggered joints.
    for(let column=0;column<=24;column++) {
      const x=column*step-width/2;
      const corner=column===0||column===24;
      const mid=x+(corner?(column===0?1:-1)*step*.165:0);
      const w=step*(corner?.343:.677);
      box(mid,level+3*pitch,-.083,w,6*pitch,.412,seam);
      for(let row=0;row<6;row++){
        const colour=stone[(column*17+row*13+side)%stone.length];
        panel(mid-w/2,mid+w/2,level+row*pitch+.026,level+(row+1)*pitch-.025,.13,colour);
      }
    }
    box(0,roof+.11,-.04,width,.17,.32,paper);
    for(let j=0;j<16;j++) {
      const x=(j-7.5)*1.69;
      panel(x-.788,x+.788,10.8,12.91,-2.05,panes[(j+side)%4]);
    }
  }
  // 2024 orthophoto. Cross-shaped service penthouse and two sloping lights.
  stacks.box(0,roof+2.11,0,9,4.21,18.3,'#736861');
  stacks.box(0,roof+2.11,0,17.8,4.21,8.45,'#80736b');
  stacks.box(0,roof+4.25,0,9.3,.22,18.54,'#b9b1a4');
  stacks.box(0,roof+4.27,0,18.05,.23,8.68,'#b9b1a4');
  for(const s of [-1,1]) {
    const a=8.83*s,b=11.35*s,top=roof+4.31,low=roof+.46;
    stacks.quad([a,top,-4.2],[b,low,-4.2],[b,low,4.2],[a,top,4.2],'#769298');
    for(let i=0;i<=8;i++){
      const z=(i-4)*1.05;
      stacks.bar([a,top+.03,z],[b,low,z],.095,'#9a9990');
    }
    for(const z of [-4.21,4.21]) stacks.quad([a,top,z],[b,low,z],[a,low,z],[a,low,z],shade);
  }
  for(let i=0;i<12;i++) {
    const p=t=>[5.04*Math.cos(t*Math.PI/6),roof+4.64,5.04*Math.sin(t*Math.PI/6)];
    stacks.bar(p(i),p(i+1),.10,sill);
  }
  stacks.box(-11.4,roof+.55,-11.75,3.55,1.08,2.9,'#958e84');
  stacks.box(-11.4,roof+1.12,-11.75,3.7,.13,3.08,'#d1ccbd');
  stacks.box(0,roof+.9,10.6,3.43,1.8,3.23,'#756a61');
  stacks.box(0,roof+6.76,0,.108,5.18,.108,'#676561');
  for(const s of [-1,1]) stacks.bar([0,roof+8.89,0],[5*s,roof+4.64,0],.028,'#595852');

  function guard(f,x1,x2,z,lower=1.1) {
    const len=x2-x1;
    const count=Math.ceil(len/1.95);
    const mid=(x1+x2)/2;
    const silver='#a2aaa9';
    for(let i=0;i<=count;i++) f.box(x1+len*i/count,lower+.566,z,.058,1.136,.055,silver);
    for(let i=1;i<count*10;i++)if(i%10) f.box(x1+len*i/(count*10),lower+.48,z,.021,.789,.022,'#939d9c');
    for(const h of [.11,.87,1.11]) f.box(mid,lower+h,z,len+.045,.048,.061,silver);
  }
  for(let side=0;side<4;side++){
    const face=podium.facade(side);
    const {box,quad,panel,width}=face;
    const step=width/36;
    for(let i=0;i<36;i++){
      const x=(i+.5)*step-width/2;
      panel(x-.23,x+.23,5.56,8.46,-.223,panes[(i+side*3)%6]);
      panel(x-.21,x+.21,5.6,6.121,-.201,'#627177');
      panel(x-.22,x+.22,6.121,6.153,-.191,seam);
    }
    for(let i=0;i<=36;i++) {
      let x=i*step-width/2;
      const widthHere=i===0||i===36?.465:.95;
      if(i===0)x+=.232;
      if(i===36)x-=.232;
      box(x,6.998,-.075,widthHere,2.881,.43,stone[(i+side)%5]);
    }
    box(0,5.565,.079,width+.09,.178,.192,edge);
    for(let i=1;i<70;i++) panel(width*(i/70-.5)-.015,width*(i/70-.5)+.015,8.461,9.3,.049,'#2e2d2b');
    const bay=width/5;
    for(let j=0;j<5;j++){
      const x=(j-2)*bay;
      const r=bay/2-.54;
      // Ruled concrete vault. The high outer opening curves into a lower
      // semicircular reveal against the inner glazing, about four metres in.
      function rim(i,back) {
        const angle=Math.PI*i/18;
        return [x-r*Math.cos(angle),1.83+(back?2.52:3.37)*Math.sin(angle),back?-4.01:0];
      }
      for(let i=0;i<18;i++){
        const a=rim(i,false),b=rim(i+1,false),c=rim(i+1,true),d=rim(i,true);
        quad(a,b,[b[0],5.32,0],[a[0],5.32,0],'#ddd6c6');
        quad(a,d,c,b,'#c3b7a5');
        quad(d,c,[c[0],5.71,-4.01],[d[0],5.71,-4.01],'#8f8272');
      }
      box(x-bay/2+.27,3.173,-2,.54,4.17,4,'#cac0ae');
      box(x+bay/2-.27,3.173,-2,.54,4.17,4,'#cac0ae');

      for(let n=0;n<6;n++){
        const x0=x-r+(2*r*n)/6;
        panel(x0,x0+r/3,1.13,5.59,-4.07,panes[(j+side+n)%5]);
        box(x0,2.72,-4.018,.055,3.18,.092,'#bfc3b9');
      }
      box(x,3.35,-4.013,2*r,.073,.096,'#bbc0b7');
      box(x,1.23,-4.015,2*r,.075,.1,edge);
    }
    if(side===0){
      for(const s of [-1,1]){
        const u=s*1.245;
        panel(u-1.15,u+1.15,1.14,3.58,-3.956,'#365361');
        box(u,3.59,-3.867,2.42,.159,.171,paper);
        box(u,1.19,-3.844,2.42,.095,.14,edge);
        for(const dx of [-1.16,0,1.16])box(u+dx,2.361,-3.84,.084,2.45,.126,'#c9c7ba');
        for(const dx of [-.115,.115])box(u+dx,2.29,-3.74,.032,.61,.05,'#b7bbba');
      }
      guard(face,-width/2,-4.12,-.1);
      guard(face,4.12,width/2,-.1);
      box(0,.58,.668,8.25,.82,1.374,'#b6af9e');
      const floor=[[-3.62,-3.75],[3.62,-3.75],[3.62,1.22],[-3.62,1.22]].map(([x,z])=>{
        const p=face.pt(x,0,z);
        return [p[0],p[2]];
      });
      if(addFloor) addFloor(floor,base+1.096,'Dana Porter Library porch');
    }else guard(face,-width/2,width/2,-.12);
  }
  batch.finish();
}

// Shared entrance seen across BMH Green. Its doors line up with the mapped
// spur to the eastern curtain wall, independent of the repeated fin spacing.
function studentLife({THREE,scene,world,ground,obstacles,stairs}) {
  const slc=world.buildings.find(b=>b.short==='SLC'&&!b.part);
  const pac=world.buildings.find(b=>b.short==='PAC'&&!b.part);
  const wing=world.buildings.find(b=>b.id===1027588310);
  const walk=world.paths.find(p=>p.id===648586631);
  if(!slc||!pac||!wing||!walk)return;
  const batch=localMesh(THREE,scene,'SLC and PAC • shared entrance','SLC');
  const [a,b]=wing.ring.slice(12,14).reverse();
  const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]);
  const start=walk.points[0];
  const entry=(start[0]-a[0])*Math.cos(yaw)-(start[1]-a[1])*Math.sin(yaw);
  const f=frame(batch,a[0],slc.pad,a[1],yaw);
  const {pt,panel,box,bar}=f;
  const dark='#283637', mullion='#d6e1da', shell='#c0bcb0';
  const base=ground(...start)-slc.pad;
  const upper=11.56, soffit=5.78, slope=x=>Math.min(0,(x-(entry-7.1))*.05);
  const count=90;
  const step=length/count;
  const blue=['#5c8891','#5c818b','#547884','#57828e','#628b91'];
  function strip(x1,x2,y1,y2,z,colour) {
    f.quad([x1,y1+slope(x1),z],[x2,y1+slope(x2),z],
      [x2,y2+slope(x2),z],[x1,y2+slope(x1),z],colour);
  }
  for(let i=0;i<count;i++) {
    const x=i*step,y=slope(x);
    // Pale spandrel glass above and below a continuous band of vision panels.
    panel(x,x+step,soffit+y,upper,.544,blue[(i*13)%blue.length]);
    strip(x,x+step,soffit,soffit+.86,.557,'#b6cec7');
    panel(x,x+step,upper-1.76,upper,.557,'#aac8be');
    panel(x,x+step,upper-1.81,upper-1.76,.56,dark);
    strip(x,x+step,soffit+.85,soffit+.897,.573,dark);
    if(i%3===0) {
      const dx=Math.max(-.79,Math.min(.79,(entry-x)*.059));
      bar([x+.22,upper-2.3,.567],[x+.22+dx,upper-3.51,.567],.032,'#f3ddaa');
    }
    box(x,(soffit+y+upper)/2,.69,.067,upper-soffit-y,.369,mullion);
    box(x+.043,(soffit+y+upper)/2,.714,.019,upper-soffit-y,.27,'#758b83');
    if(i%3===0) {
      const at=x+step*1.5;
      const q=pt(at,0,.5);
      const y0=ground(q[0],q[2])-slc.pad;
      panel(x,x+step*3,Math.min(-1.5,y0),soffit+y,.315,'#364847');
      panel(x+.03,x+step*3-.03,y0+.09,soffit+y-.13,.362,blue[(i+2)%blue.length]);
      box(x,(soffit+y-1.5)/2,.385,.045,soffit+y+1.5,.089,dark);
      strip(x,x+step*3,soffit-2.37,soffit-2.32,.38,dark);
      panel(x,x+step*3,y0+.87,y0+1.065,.38,'#7c9390');
      panel(x,x+step*3,y0+.095,y0+.139,.389,dark);
    }
  }
  box(length/2,upper-.045,.59,length,.19,.647,mullion);
  const bay=4.17;
  for(let i=-7;i<=11;i++) {
    const x=entry+(i-.5)*bay;
    if(x<0||x>=length)continue;
    const h=soffit+slope(x);
    const q=pt(x,0,.792);
    const floor=ground(q[0],q[2])-slc.pad;
    box(x,(h+floor-.61)*.5,.639,.464,h-floor+.61,.638,shell);
    box(x+.191,(h+floor-.61)*.5,.961,.069,h-floor+.61,.023,'#a39c8e');
    for(let j=1;j<4;j++){
      const y=j*1.216+floor;
      if(y<h-.1)panel(x-.232,x+.232,y,y+.012,.964,'#958c7f');
    }
    obstacles.push({x:q[0],z:q[2],radius:.261});
  }
  for(const [x1,x2] of [[0,entry-7.1],[entry-7.1,length]]){
    strip(x1,x2,soffit-.166,soffit-.066,1.154,'#dbdfda');
    strip(x1,x2,soffit-.065,soffit+.034,1.154,'#838e88');
    const a=soffit+slope(x1)-.158, b=soffit+slope(x2)-.158;
    f.quad([x1,a,.17],[x2,b,.17],[x2,b,1.154],[x1,a,1.154],'#85837b');
  }
  // The solid charcoal box and broad sill stand forward of the curtain wall.
  function entrance(x,y) {
    box(x,y+1.401,.522,3.078,2.826,.27,'#232727');
    box(x,y+2.749,.967,3.137,.278,1.345,'#3d4142');
    box(x,y+2.856,1.612,3.191,.047,.078,'#898c88');
    for(const s of [-1,1]){
      box(x+1.499*s,y+1.378,.924,.152,2.84,1.312,'#353838');
      const u=x+.491*s;
      panel(u-.476,u+.476,y+.081,y+2.274,.749,'#285054');
      box(u,y+2.316,.78,.995,.078,.105,'#6e7778');
      box(u,y+.061,.775,.99,.08,.101,'#6c7475');
      box(u,y+1.078,.773,.985,.036,.095,'#959f99');
      box(x+s*.966,y+1.161,.794,.067,2.271,.08,'#888f8b');
      box(x+s*.036,y+1.161,.794,.045,2.271,.08,'#888f8b');
      box(x+s*.131,y+1.209,.861,.029,.526,.066,'#cac6b9');
      box(x+s*.649,y+1.092,.84,.184,.064,.028,'#d0a644');
    }
  }
  entrance(entry,base);
  for(const y of [1,4])bar([6.1,y,.394],[12.5,5-y,.394],.187,'#afbfb7');
  // The 2026 roof image shows the louvre screen and four mechanical banks.
  const screen=frame(batch,-128.09,slc.pad,-105.93,-.29);
  screen.box(0,13.423,0,9.77,3.859,9.392,'#31373a');
  for(let i=0;i<25;i++) screen.box(0,11.78+i*.144,0,9.878,.043,9.485,'#495054');
  for(let i=0;i<4;i++){
    const u=(i-1.5)*1.998;
    screen.box(u,15.465,0,1.591,.22,6.89,'#7e8682');
    for(let j=0;j<11;j++)screen.box(u,15.61,(j-5)*.573,1.25,.047,.447,'#394341');
  }
  batch.finish();

  const south=localMesh(THREE,scene,'PAC • Ring Road south entrance and plaza','PAC');
  const run=stairs.runs.find(step=>step.id===145079162);
  if (!run) return;
  const y=run.y+run.rise;
  const door=frame(south,-165.29,y,-41.58,-.287);
  door.box(0,-.152,-.262,7.016,.293,1.118,'#c5bdad');
  door.box(0,1.67,-.363,6.731,3.507,.399,'#6c5b4e');
  door.box(0,3.492,.763,7.358,.834,2.89,'#766352');
  door.box(0,3.935,.763,7.44,.076,2.925,'#c8c5b6');
  for(let i=0;i<23;i++)door.box((i-11)*.312,3.512,2.214,.021,.79,.022,'#4c4038');
  door.panel(-2.874,2.874,.018,3.069,-.083,'#2f5054');
  for(let i=-3;i<=3;i++)door.box(i*.943,1.57,-.018,.063,3.041,.127,'#cfcdc0');
  for(let h of [.09,2.415,3.068])door.box(0,h,.001,5.813,.065,.128,'#bbb9af');
  door.box(0,1.124,.033,5.846,.481,.161,'#992e31');
  for(const side of [-1,1]){
    door.bar([side*2.962,1.034,.29],[side*2.962,1.289-run.rise,run.span+.02],.059,'#bbbdb7');
    for(let i=1;i<5;i++){
      const f=i/5;
      door.box(side*2.962,.611-run.rise*f,.25+run.span*f,.054,1.15,.054,'#aeb3b0');
    }
  }
  south.finish();
}

// Brook McIlroy's Gathering Circle on BMH Green. Four overlapping roof
// courses surround an open oculus. All surface colours are authored here.
function gatheringCircle(ctx) {
  const {THREE,scene,world,ground,obstacles,addFloor}=ctx;
  if(!world.buildings.some(b=>b.short==='SLC'&&!b.part))return;
  const batch=localMesh(THREE,scene,'BMH Green • Indigenous Gathering Circle');
  const x=-85.02, z=-132.8, tau=2*Math.PI;
  const base=ground(x,z)+.14;
  const p=(a,r,h)=>[x+r*Math.sin(a),base+h,z+r*Math.cos(a)];
  const ring=Array.from({length:48},(_,i)=>p(tau*i/48,8.56,0));
  addFloor?.(ring.map(([x,y,z])=>[x,z]),base,'Indigenous Gathering Circle');
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    batch.quad(a,b,[x,base,z],[x,base,z],'#94634b');
    batch.quad(a,b,[b[0],ground(b[0],b[2])-.12,b[2]],[a[0],ground(a[0],a[2])-.12,a[2]],'#77533f');
  }
  const cedar='#d9c4a5';
  function post([x,y,z],height,r) {
    const at=(i,h)=>[x+Math.cos(i*tau/10)*r,h,z+Math.sin(i*tau/10)*r];
    for(let i=0;i<10;i++) {
      batch.quad(at(i,y+.06),at(i,y+height),at(i+1,y+height),at(i+1,y+.06),i%2?cedar:'#dec9aa');
    }
    batch.box(x,y+.045,z,r*1.25,.11,r*1.25,'#53514a');
    obstacles.push({x,z,radius:r});
  }
  // Warm scarlet/copper panels around the interior, greener around the eaves.
  const tiles=[
    ['#317b7c','#9db190','#397f80','#87a998','#447877','#739679','#c9bc8b','#b45947'],
    ['#659690','#77a391','#50827a','#9caa77','#a5b794','#ca9958','#c3553b','#939d6a'],
    ['#9b7056','#ba5c40','#c35739','#97a069','#cc7652','#b49462','#409570','#b6ac84'],
    ['#bf6648','#ae533c','#a45137','#c9794c','#965a48','#60997a','#ba6a40','#ca9176']
  ];
  const angle=i=>(i+.5)*tau/16;
  const lift=a=>1.38*Math.pow(Math.abs(Math.sin(a)),4);
  const rafter=(a,r,tier,dh)=>p(a,r,3.09+(8.86-r)*.263+.135*tier+lift(a)+dh);
  for(let i=0;i<16;i++){
    const a=angle(i),b=angle(i+1);
    post(p(a,7.73,0),3.13+lift(a),.203);
    post(p(a,3.63,0),4.88+lift(a),.185);
    const eave=rafter(a,8.86,0,-.12);
    const ridge=rafter(a,3.05,3,-.135);
    batch.bar(eave,ridge,.227,'#a38765');
    batch.bar(rafter(a,7.73,0,-.17),rafter(b,7.73,0,-.17),.181,cedar);
    for(let level=0;level<4;level++) {
      const radius=8.86-1.43*level;
      const a0=rafter(a,radius,level,0), b0=rafter(b,radius,level,0);
      const a1=rafter(a,radius-1.61,level,0),b1=rafter(b,radius-1.61,level,0);
      const below=pt=>[pt[0],pt[1]-.115,pt[2]];
      batch.bar(below(a0),below(b0),.12,i%4===3?cedar:'#b19c50');
      if (i%4===3)continue;
      batch.quad(below(a0),below(b0),below(b1),below(a1),'#a88b66');
      batch.quad(a0,b0,b1,a1,'#655642');
      const columns=7-level;
      function tile(u,v) {
        const s=u/columns,t=v/3;
        return a0.map((q,j)=>((1-s)*q+s*b0[j])*(1-t)+
          ((1-s)*a1[j]+s*b1[j])*t+(j===1?.016:0));
      }
      function enamel(u,v,seed) {
        const palette=tiles[level], shade=palette[seed%palette.length];
        const clip=(x,y)=>tile(Math.min(columns,Math.max(0,x)),Math.min(3,Math.max(0,y)));
        batch.quad(clip(u-.489,v),clip(u,v+.489),clip(u+.489,v),clip(u,v-.489),shade);
      }
      for(let v=0;v<=3;v++) for(let u=0;u<=columns;u++){
        enamel(u,v,5*i+3*u+9*v+level);
        if(v<3&&u<columns)enamel(u+.5,v+.5,13*i+u+v*5+level);
      }
    }
  }
  const pole=[-95.12,0,-128.19];
  pole[1]=ground(pole[0],pole[2]);
  post(pole,7.13,.174);
  for(let i=0;i<4;i++){
    const a=(i+.5)*tau/4, point=p(a,5.92,0);
    const table=frame(batch,point[0],point[1],point[2],a);
    for(const z of [-.752,0,.752]) {
      const h=z?.441:.763;
      for(let k=-1;k<=1;k++)table.box(0,h,z+k*(z?.105:.254),2.68,.066,z?.095:.242,'#af8960');
      for(const x of [-1.05,1.05])table.box(x,h/2,z,.067,h,.067,'#39352e');
    }
    for(const dx of [-.94,0,.94]) {
      const [x,y,z]=table.pt(dx,0,0);
      obstacles.push({x,z,radius:.755});
    }
  }
  batch.finish();
}

function build(ctx){
  library(ctx);
  studentLife(ctx);
  gatheringCircle(ctx);
  const quad=localMesh(ctx.THREE,ctx.scene,'Arts Quad • Progress Pride walkway and Waterloo sign');
  artsQuad(ctx.world,ctx.ground,quad,ctx.obstacles);
  quad.finish();
}
window.WaterlooCentral={prepare,build};
})();
