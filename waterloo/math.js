// Central mathematics and science buildings. Survey details in survey/math.md.
(() => {
  "use strict";

  // Local metres in the same basis as the existing DC atrium and M4 volumes.
  // u follows William Tutte Way. v increases toward the science quad.
  const worldXZ = (u, v) => [0.895 * u + 0.446 * v, -0.446 * u + 0.895 * v];
  const rect = (l, t, r, b) =>
    [worldXZ(l, t), worldXZ(r, t), worldXZ(r, b), worldXZ(l, b)];
  const originOf = (ctx, ref) => ctx.world.buildings.find(b =>
    !b.part && (b.short === ref || (ref === "M3" && b.id === 1342934521)));
  const trim = "#b5bfc1", dark = "#26323b", cap = "#c6ccca";
  const distance = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);

  // A tile spans 2.4 m. The red/brown tint comes from per-face vertex colours.
  function surface(T, type) {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d");
    let seed = 17;
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    if (type === "brick") {
      g.fillStyle = "#e2dcd4";
      g.fillRect(0, 0, 512, 512);
      const h = 512 / 30, w = 512 / 10;
      for (let j=0;j<30;j++) for (let i=-1;i<10;i++) {
        const x = (i + (j%2) * .5) * w, y = j*h, v = 198 + Math.floor(random()*56);
        g.fillStyle = "rgb(" + [v,v-5,v-7] + ")";
        g.fillRect(x,y,w-1.45,h-1.7);
        g.fillStyle = "rgba(0,0,0,.16)";
        g.fillRect(x,y+h-2.7,w-1.45,1);
      }
    } else {
      g.fillStyle = "#f6f5f1";
      g.fillRect(0,0,512,512);
      for (let x=0;x<512;x+=8) {
        g.fillStyle = "rgba(36,34,31," + (.045+random()*.08) + ")";
        g.fillRect(x,0,2,512);
        g.fillStyle = "rgba(255,255,255,.35)";
        g.fillRect(x+2,0,1,512);
      }
      for (let n=0;n<190;n++) {
        g.fillStyle = "rgba(21,20,19," + random()*.046 + ")";
        g.fillRect(random()*512,random()*512,random()*15,random()*136);
      }
    }
    const data = g.getImageData(0,0,512,512);
    for (let i=0;i<data.data.length;i+=4) {
      const delta = (random()-.56)*21;
      for (let k=0;k<3;k++) data.data[i+k] += delta;
    }
    g.putImageData(data,0,0);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // Emit flat-shaded quads directly. Frame strips and windows never allocate
  // individual Three objects. The renderer can cull entire building batches.
  function batch(ctx, code, pad, materials) {
    const T = ctx.THREE, data = {}, colors = new Map();
    function quad(a,b,c,d,color,type="metal") {
      const mesh = data[type] ||= {xyz:[], rgb:[], index:[], uv:[]};
      if (!colors.has(color)) colors.set(color,new T.Color(color));
      const tint=colors.get(color), i=mesh.xyz.length/3;
      for (const p of [a,b,c,d]) {
        const [x,z] = worldXZ(p[0],p[1]);
        mesh.xyz.push(x,p[2]+pad,z);
        mesh.rgb.push(tint.r,tint.g,tint.b);
      }
      mesh.index.push(i,i+1,i+2,i,i+2,i+3);
      if (type==="brick" || type==="concrete") {
        const w = distance(a,d)/2.4, h = distance(a,b)/2.4;
        mesh.uv.push(0,0,0,h,w,h,w,0);
      }
    }
    function wall(x1,v1,x2,v2,y1,y2,color,type) {
      quad([x1,v1,y1],[x1,v1,y2],[x2,v2,y2],[x2,v2,y1],color,type);
    }
    function lid(l,t,r,b,h,color,type) {
      quad([l,t,h],[l,b,h],[r,b,h],[r,t,h],color,type);
    }
    function box(l,t,r,b,y1,y2,color,type,roof=color) {
      wall(l,b,l,t,y1,y2,color,type);
      wall(l,t,r,t,y1,y2,color,type);
      wall(r,t,r,b,y1,y2,color,type);
      wall(r,b,l,b,y1,y2,color,type);
      lid(l,t,r,b,y2,roof,type);
      if (y1>0) lid(l,b,r,t,y1,color,type);
    }
    function column(x,v,rad,bottom,top,color,segments=12) {
      for(let i=0;i<segments;i++) {
        const a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;
        wall(x+rad*Math.cos(a),v+rad*Math.sin(a),x+rad*Math.cos(b),v+rad*Math.sin(b),bottom,top,color);
      }
    }
    // Each facade works in metres along its wall. Positive offset is outside.
    function face(side,k) {
      const vertical=side==="W"||side==="E", dir=side==="W"||side==="N"?-1:1;
      const p=(s,h,o=0)=>vertical?[k+dir*o,s,h]:[s,k+dir*o,h];
      const panel=(l,r,y1,y2,o,color,type)=>quad(p(l,y1,o),p(l,y2,o),p(r,y2,o),p(r,y1,o),color,type);
      function projection(l,r,y1,y2,o,d,color,type) {
        const a=p(l,y1,o), b=p(r,y2,o+d);
        box(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),y1,y2,color,type);
      }
      function rail(l,y1,r,y2,o,width,color) {
        const len=Math.hypot(r-l,y2-y1), dx=(y2-y1)/len*width/2, dy=(l-r)/len*width/2;
        const a=p(l+dx,y1+dy,o),b=p(l-dx,y1-dy,o),c=p(r-dx,y2-dy,o),d=p(r+dx,y2+dy,o);
        quad(a,b,c,d,color);
        const a2=p(l+dx,y1+dy,o-width),b2=p(l-dx,y1-dy,o-width),c2=p(r-dx,y2-dy,o-width),d2=p(r+dx,y2+dy,o-width);
        quad(a,d,d2,a2,color);
        quad(b,c,c2,b2,color);
        quad(a2,b2,c2,d2,color);
      }
      function grid(l,r,y1,y2,cols,rows,o,colors,frame=trim,w=.055) {
        panel(l,r,y1,y2,o,frame);
        const dx=(r-l)/cols,dy=(y2-y1)/rows;
        for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
          const x=l+i*dx,y=y1+j*dy;
          panel(x+w/2,x+dx-w/2,y+w/2,y+dy-w/2,o+.022,
            colors[(i*7+j*5+Math.floor(i/3))%colors.length],"glass");
        }
      }
      function doors(center,span,sill,pairs,o=0) {
        const l=center-span/2,r=center+span/2;
        panel(l-.12,r+.12,sill-.05,sill+2.85,o,dark);
        grid(l,r,sill,sill+2.35,pairs*2,1,o+.04,["#1f3845","#2a4048"],cap,.10);
        grid(l,r,sill+2.35,sill+2.78,pairs*2,1,o+.04,["#405c6b"],trim);
        panel(l,r,sill+.035,sill+.18,o+.09,trim);
        for(let i=0;i<pairs*2;i++) {
          const x=l+i*span/(2*pairs);
          panel(x+.07,x+span/(2*pairs)-.07,sill+1,sill+1.06,o+.1,trim);
          const h=x+(i%2===0?span/(2*pairs)-.14:.14);
          projection(h-.022,h+.022,sill+.82,sill+1.32,o+.105,.045,cap);
        }
      }
      return {panel,projection,grid,p,doors,rail};
    }
    function finish() {
      const group=new T.Group();
      group.name=code+" surveyed exterior";
      for(const [key,{xyz,index,rgb,uv}] of Object.entries(data)){
        const geo=new T.BufferGeometry();
        geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
        geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
        if(uv.length) geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
        geo.setIndex(index);
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        const mesh=new T.Mesh(geo,materials[key]);
        mesh.name=code+" · "+key;
        mesh.castShadow=mesh.receiveShadow=true;
        if (key==="glass") { mesh.userData.landmark=code; mesh.userData.glazing=true; }
        group.add(mesh);
      }
      ctx.scene.add(group);
    }
    return {face,box,lid,column,wall,quad,finish};
  }

  function obstruction(ctx,u,v,radius) {
    const [x,z]=worldXZ(u,v);
    ctx.obstacles.push({x,z,radius});
  }
  function steps(ctx,g,pad,u,v,w,depth,count,top,west) {
    const pos=(s,t)=>west?[u+t,v+s]:[u+s,v-t];
    const [x,z]=worldXZ(...pos(w*.5,0)), base=ctx.ground(x,z)-pad;
    const rise=(top-base)/count;
    for(let i=0;i<count;i++) {
      const [l,t]=pos(0,i*depth/count),[r,b]=pos(w,(i+1)*depth/count);
      const y=base+(i+1)*rise;
      g.box(l,Math.min(t,b),r,Math.max(t,b),base-.6,y,"#afa99b");
      g.lid(l,Math.min(t,b),r,Math.max(t,b),y+.008,"#c9c4b4");
      ctx.addFloor(rect(l,Math.min(t,b),r,Math.max(t,b)),pad+y+.01,
        west?"Mathematics & Computer":"Mathematics 3");
    }
  }

  function prepare(ctx) {
    const world=ctx.world, mc=originOf(ctx,"MC"), m3=originOf(ctx,"M3");
    const qnc=originOf(ctx,"QNC"), m4=originOf(ctx,"M4");
    world.areas = [...(world.areas||[])];
    world.paths = (world.paths||[]).map(p=>p.id===186942887?{...p,width:7.25}:p);
    const dc=originOf(ctx,"DC");
    if(dc) prepareDavis(ctx,dc);
    const bridge=world.buildings.find(b=>b.id===1027581483);
    if(bridge && mc && qnc) {
      bridge.skipRendering=true;
      bridge.minHeight=4.75;
      bridge.height=9.4;
    }
    // Surface minus terrain medians from the 1 m NRCan lidar.
    const heights=new Map([
      [1342934521,18.55],[154056476,18.55],[1029157887,10.75],
      [182091547,5.7],[1027581484,9.55],[1027581485,20.6],
      [1027581486,26.25],[1027581487,26.25],[1027581488,5.6],
      [1027581489,9.7],[1027581490,11.4],[1027581491,34.05]
    ]);
    for(const b of world.buildings) {
      if(heights.has(b.id)) b.height=heights.get(b.id);
      if(b.id===1027581486) b.minHeight=9.25;
      if(b.id===43250630) b.height=21.55;
    }
    if(mc) {
      // Use the game's step sampler and collision system for both entrances.
      const southEntry=rect(19.85,-12.25,25.55,-6.5);
      mc.voids=[...(mc.voids||[]),southEntry];
      if(!world.paths.some(p=>p.id==="mc-south-entry"))
        world.paths.push({id:"mc-south-entry",type:"steps",name:"",
          points:[worldXZ(22.7,-5.6),worldXZ(22.7,-10.55)],
          width:4.75,incline:"down",step_count:10,handrail:"yes",surface:"concrete"});
    }
    if(!m3 || !m4 || ctx.historicalDavis) return;
    // The April 2026 orthophoto puts the western overhang approximately 7 m
    // closer to MC than the provisional outline in the old construction model.
    // Service area and the approaches visible next to the progress photos.
    world.areas.push({type:"plaza",name:"",hardscape:true,activeConstruction:true,
      tint:"#b3aaa0",ring:[[54,-146.6],[99,-146.6],[99,-133.3],[160,-133.3],
      [160,-105.7],[147,-105.7],[147,-84],[64,-84],[64,-104],[54,-104]]
      .map(p=>worldXZ(...p))});
    m4.ring=lowerM4.map(p=>worldXZ(...p));
    m4.height=8.3;
    const upper=world.buildings.find(b=>b.id==="math-4-upper-floors");
    if(upper){
      upper.ring=rect(64,-123.6,148,-87);
      upper.minHeight=8.3;
      upper.height=27.6;
    }
    const hoist=world.buildings.find(b=>b.id==="math-4-site-1");
    if (hoist) hoist.ring=rect(133.7,-86.96,140.3,-84.86);
    // The bridge is closed to pedestrians, but its soffit clears the road.
    function envelope(id,l,t,r,b,minHeight,height) {
      if(world.buildings.some(part=>part.id===id)) return;
      const ring=rect(l,t,r,b), xs=ring.map(p=>p[0]), zs=ring.map(p=>p[1]);
      world.buildings.push({id,name:"",short:"",part:true,pad:m4.pad,ring,holes:[],
        minHeight,height,skipRendering:true,tags:{building:"bridge"},
        bounds:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]});
    }
    envelope("m3-m4-link",71.7,-146.7,75,-123.5,8.48,13.06);
    envelope("m3-penthouse-north",61.8,-192,93.1,-174,18.52,22.48);
    envelope("m3-penthouse-west",61.8,-174,72.1,-154.6,18.52,22.48);
  }

  function mathComputer(ctx,g,building) {
    const {face,box,lid}=g;
    const wall="#b2aa9b", high="#c2baaa", crease="#968e84";
    const window=["#334551","#253946","#445865","#374957","#203644"];
    const pad=building.pad, heightAt=(u,v)=>ctx.ground(...worldXZ(u,v))-pad;

    // Recessed brick podium, deep porticoes and the projecting south gallery.
    box(10.72,-96.5,60.38,-11.95,-2.35,4.15,"#845b4c","brick");
    box(10.72,-11.95,19.92,-9.12,-2.32,4.15,"#845b4c","brick");
    box(25.48,-11.95,60.38,-9.12,-2.32,4.15,"#845b4c","brick");
    box(10.6,-96.54,60.52,-9.06,4.12,12.2,"#857e74","concrete");
    box(10.64,-90.1,60.46,-9.02,4.05,6.15,"#938f86","concrete");
    for(const [side,k] of [["W",10.56],["E",60.57]]){
      const f=face(side,k);
      for(const y of [3.85,7.38,10.55])
        f.grid(-89.1,-10.45,y,y+(y===10.55?1.26:1.82),35,1,.06,window,"#79786e",.135);
      for(const y of [5.8,9.24])
        f.projection(-89.7,-9.5,y,y+.20,0,.48,crease);
    }
    const south=face("S",-9.02);
    south.grid(11.7,59.2,5.62,7.85,23,1,.03,window,"#737267",.17);
    south.projection(14.41,56.9,7.45,12.87,.02,2,wall,"concrete");
    south.projection(14.32,56.99,12.75,13.09,.02,2.2,high);
    for(let i=0;i<17;i++) {
      const u=15.35+2.53*i;
      south.projection(u-.17,u+.17,11.98,12.76,1.94,.27,crease);
    }
    for(const x of [6.35,64.18]) for(let i=0;i<=10;i++) {
      const v=-87.52+i*7.72;
      if (v>-26 || (x>60 && v< -76)) continue;
      box(x-.61,v-.61,x+.61,v+.61,-1.45,12.1,"#aaa394","concrete");

    }
    box(7.7,-96.54,62.17,-90.03,12.04,21.55,wall,"concrete","#8f8d84");
    box(5.06,-90.04,65.44,-25.51,12.04,21.55,wall,"concrete","#918f86");
    box(10.68,-25.52,60.49,-9.11,12.04,21.55,wall,"concrete","#918f86");
    lid(5.06,-25.52,65.44,-90,12.01,"#787162");
    lid(10.68,-9.11,60.49,-25.51,12.01,"#787162");
    // White projecting concrete fins have a chamfer at their leading edges.
    function ribbon(f,l,r,n) {
      const spacing=(r-l)/n;
      for(const y of [14.42,18.18]){
        f.panel(l,r,y-.14,y+1.98,.024,"#5d5c54");
        f.projection(l-.08,r+.08,y-.12,y+.015,.04,.48,"#a69d8c");
        for(let i=0;i<n;i++){
          const a=l+i*spacing,b=a+spacing;
          f.panel(a+.04,b-.04,y,y+1.91,.05,window[(i+Math.floor(y))%5],"glass");
          f.panel(a+.07,a+.115,y,y+1.91,.068,"#8a979b");
          if(i%7===4 || i%5===2) f.panel(a+.1,b-.05,y+1.21,y+1.9,.085,"#899497");
          const edge=a+.11;
          f.projection(edge,edge+.27,y-.012,y+1.96,.105,.58,"#deded8");
          const p=f.p;
          g.quad(p(edge+.27,y,.69),p(edge+.27,y+1.96,.69),p(edge+.49,y+1.96,.14),p(edge+.49,y,.14),"#b8b9b4");
        }
      }
      for(let i=0;i<=n;i+=4) {
        const x=l+i*spacing;
        f.panel(x-.014,x+.014,12.12,21.47,.009,crease);
      }
    }
    const west=face("W",5.06), east=face("E",65.44);
    ribbon(west,-83.64,-36.61,24);
    ribbon(face("W",10.67),-25.38,-11.04,9);
    ribbon(east,-78.75,-34.06,24);
    ribbon(face("E",60.49),-24.03,-11.22,9);
    ribbon(face("S",-9.11),11.87,59.32,29);
    ribbon(face("N",-96.54),9.45,60.42,30);
    for(const [l,t,r,b,h] of [
      [.06,-36.6,10.84,-29.81,26.35], [4.14,-30.05,15.1,-25.52,25.1],
      [-1.58,-29.89,4.13,-25.52,23.56], [5.04,-89.89,17.45,-84.25,25.41],
      [7.7,-96.57,62.11,-90,12.03], [55.54,-89.91,64.7,-81.8,25.51],
      [63.76,-85.64,71.58,-78.88,26.29], [66.98,-90.02,72.68,-85.65,23.42],
      [53.3,-29.51,65.19,-24.09,25.38], [59.58,-34.05,66.35,-29.84,23.36]
    ]) {
      box(l,t,r,b,-1.1,h,high,"concrete","#969790");
      box(l-.06,t-.06,r+.06,b+.06,h-.035,h+.13,cap);
      for(const [f,a,c] of [[face("W",l),t,b],[face("S",b),l,r]]){
        for(let y=3.9;y<h-.2;y+=3.78)
          f.panel(a,c,y,y+.035,.013,crease);
      }
    }
    // Penthouse and shafts correspond to the four level-seven OSM parts.
    for(const x of [11.14,46.84]) for(const v of [-81.98,-46.09]){
      box(x,v,x+12.74,v+12.83,21.49,25.86,wall,"concrete","#93938b");
      box(x-.07,v-.07,x+12.81,v+12.9,25.86,26.03,cap);
      const f=face("W",x);
      for(let i=0;i<3;i++){
        const l=v+1.65+i*3.83;
        f.panel(l,l+1.24,22.1,25.47,.024,dark);
        for(let j=0;j<14;j++) f.panel(l,l+1.24,22.19+j*.23,22.24+j*.23,.054,"#687173");
      }
    }
    for (let i=0;i<6;i++) {
      const x=17.68+i*6;
      box(x,-21.87,x+5.92,-18.54,21.52,21.71,cap);
      lid(x+.17,-21.69,x+5.74,-18.71,21.73,"#283743");
    }
    box(29.3,-81.2,40.91,-69.87,21.53,21.83,high);
    lid(29.64,-80.89,40.55,-70.13,21.85,"#d5d9ce");
    // The tie is seasonal. The simulator retains the orientation-week view.
    const tower=face("W",.06);
    const p=(s,y,d)=>tower.p(-33.18+s,y,d);
    for(const side of [-1,1]){
      g.quad(p(0,22.1,.5),p(side*.99,22.2,.32),p(side*.46,20.95,.29),p(0,20.82,.52),"#e64786");
      g.quad(p(0,20.86,.52),p(side*.47,20.97,.3),p(side*1.58,11.72,.35),p(0,10.46,.6),side>0?"#ed548e":"#f776ae");
      g.quad(p(0,10.46,.6),p(side*1.58,11.72,.35),p(side*1.15,11.09,.38),p(0,10.35,.55),"#d73d73");
      tower.rail(-33.18+side*.97,22.16,-33.18+side*1.36,26.29,.34,.022,"#8f8985");
    }
    const top=heightAt(8.3,-21.58);
    face("W",10.72).doors(-21.57,5.75,top,3,.15);
    box(8.04,-25.11,10.73,-18,-.5,top,"#a5a096");
    ctx.addFloor(rect(8.04,-25.11,10.73,-18),top+pad,"Mathematics & Computer");
    for(const v of [-25.16,-22.75,-20.36,-17.94]){
      const f=face("S",v);
      const start=heightAt(3.76,v);
      f.rail(3.85,start+.43,8.08,top+.44,.09,.33,"#6f4e3f");
      for(let i=0;i<6;i++){
        const u=3.9+i*.81;
        box(u-.043,v-.052,u+.043,v+.052,heightAt(u,v)-.12,
          start+.39+(top-start)*(u-3.85)/4.23,"#4e4c47");
      }
    }
    const lower=heightAt(22.7,-10.8);
    const portal=face("S",-11.95);
    portal.grid(19.93,25.47,lower,3.82,6,3,.042,window,trim,.06);
    portal.doors(22.68,3.87,lower,2,.12);
    for(const u of [20.19,25.21]) {
      box(u-.155,-11.83,u+.155,-5.68,-2,.07,high,"concrete");
      const f=face("E",u);
      f.rail(-11.78,.98,-5.68,.98,.02,.064,cap);
      for(let i=0;i<27;i++) f.projection(-11.78+i*.233,-11.75+i*.233,.06,.98,0,.038,trim);
    }
    for(const u of [16.2,18.1,28.5,30.4,32.3,34.2,36.1]) {
      const h=heightAt(u,-8.04);
      const f=face("E",u);
      f.rail(-8.66,h+.69,-7.41,h+.69,.06,.061,"#a7adaa");
      for(const v of [-8.66,-7.41]) g.column(u+.03,v,.03,h-.25,h+.72,trim,7);
      obstruction(ctx,u,-8,.38);
    }
    // Glazed third-floor connection into QNC. Its OSM collision remains.
    box(8.04,-25.58,10.81,-3.56,4.75,9.38,"#859397");
    for(const [dir,k] of [["W",8.04],["E",10.81]]){
      const f=face(dir,k);
      f.grid(-25.51,-3.59,5.19,9.03,14,2,.042,["#5d828c","#416069","#526f7a"],trim,.054);
      for(const y of [4.82,9.14]) f.projection(-25.55,-3.55,y,y+.2,.02,.1,"#c0cbcc");
    }
    g.finish();
  }

  // M3 viewed across BMH Green. The triples of operable windows sit in a
  // contrasting five-section facade, with the centre bay set forward.
  function mathThree(ctx,g,b) {
    const {box,face,lid}=g, brick="#ae5c44";
    const vision=["#2c4755","#233847","#1f303e","#426071"];
    const spandrel=["#6d9699","#6b999e","#749fa4"];
    const ink=["#304e64","#36576c","#334b5e"];
    const h=18.5;
    box(55.77,-191.86,97.35,-146.57,-1.5,h,brick,"brick","#9d9d91");
    box(54.18,-193.12,59.32,-186.85,-1.09,18.92,brick,"brick",cap);
    box(55.58,-154.97,62.21,-146.49,-1.1,18.75,brick,"brick",cap);
    box(93.3,-193.43,97.33,-190.6,-1.1,18.97,brick,"brick",cap);
    box(97.35,-186.93,101.26,-152.61,-1.1,10.64,brick,"brick","#8b8c89");
    // L-shaped mechanical penthouse and low fan well, visible from above.
    for(const [l,t,r,bottom,top] of [
      [58.88,-192,93.45,-174.85,22.46],
      [61.83,-174.85,72.21,-154.92,22.44],
      [80.7,-174.85,82.95,-154.85,20.41]
    ]){
      box(l,t,r,bottom,h,top,"#858a89","metal","#a7a598");
      box(l-.08,t-.08,r+.08,bottom+.08,top,top+.17,cap);
      lid(l+.11,t+.11,r-.11,bottom-.11,top+.19,"#97978c");
    }
    box(63.05,-180.46,66.61,-176.04,22.58,23.64,trim);
    for (let i=0;i<2;i++) {
      const v=-173.4+i*2;
      box(74,v,79.42,v+1.47,18.52,20.51,"#b7b9b1");
      for(let j=0;j<5;j++){
        const u=74.57+j*1.06;
        lid(u-.36,v+.29,u+.36,v+1.1,20.55,"#4e5659");
      }
    }

    function curtain(f,l,r,mint,cols) {
      const main=mint?spandrel:ink, light=mint?spandrel:["#9cc4d8","#a1c2d1"];
      const dx=(r-l)/cols;
      f.grid(l,r,-.74,3.83,cols,3,.08,vision,"#b8c7c9",.075);
      f.projection(l,r,3.8,3.95,.04,.13,cap);
      for(let j=0;j<3;j++) {
        const y=3.95+j*4.84;
        f.grid(l,r,y,y+1.4,cols,1,.09,main,trim,.055);
        f.grid(l,r,y+1.4,y+2.53,cols,1,.091,light,trim,.053);
        f.grid(l,r,y+2.53,y+3.92,cols,1,.092,main,trim,.052);
        f.grid(l,r,y+3.92,y+4.84,cols,1,.093,main,trim,.054);
        for(let i=0;i<cols;i++){
          const x=l+i*dx;
          const opening=x+dx*.13;
          f.panel(opening,x+dx*.87,y+2.51,y+3.85,.132,"#16242d");
          f.panel(opening+.048,x+dx*.87-.048,y+2.56,y+3.79,.146,vision[(j*5+i)%4],"glass");
          if ((j*5+i)%6===1) f.panel(opening+.05,x+dx*.87-.05,y+3.48,y+3.78,.156,"#8fa3ad");
          for(const a of [x+dx*.13,x+dx*.87])
            f.panel(a-.022,a+.022,y,y+4.83,.167,trim);
        }
      }
      f.projection(l,r,h-.07,h+.055,.02,.18,cap);
    }
    box(54.1,-171.04,55.77,-162.89,-.95,18.47,"#5b808c","metal",cap);
    curtain(face("W",55.75),-186.82,-171.08,false,6);
    curtain(face("W",54.1),-171.03,-162.9,true,3);
    curtain(face("W",55.75),-162.85,-154.98,false,3);
    for(const [dir,v] of [["N",-171.04],["S",-162.89]])
      face(dir,v).grid(54.09,55.79,0,18.48,1,12,.046,spandrel,trim,.056);
    // Corner stairwell glazing wraps onto the southern wall.
    const w=face("W",55.58),south=face("S",-146.49);
    w.grid(-147.81,-146.45,1.5,15.36,1,15,.056,vision,cap,.072);
    south.grid(55.55,56.74,1.5,15.36,1,15,.056,vision,cap,.072);
    w.panel(-154.19,-153.08,.1,2.4,.08,"#d1bfa3");
    w.panel(-153.35,-153.2,.87,.96,.11,dark);

    const main=face("S",-146.57);
    curtain(main,62.21,71.62,true,3);
    main.grid(71.62,75.15,.1,18.4,3,12,.056,vision,trim,.07);
    main.grid(75.51,90.93,.3,3.3,10,2,.058,vision);
    for(let i=0;i<3;i++){
      const a=75.94+i*5.22;
      main.grid(a,a+4.04,5.08,13.99,4,5,.062,vision,"#a9b8b6",.058);
      main.panel(a,a+4.04,5.1,5.8,.106,"#849eac");
      main.grid(a+.18,a+3.86,15.05,16.85,2,1,.062,vision);
    }
    main.panel(92.17,93.78,-.28,2.77,.052,"#999c98");
    const entrance=67.01;
    main.doors(entrance,4.35,.16,2,.184);
    main.projection(62.66,71.17,3.08,3.17,.06,2.06,"#95aaac");
    for(let u=62.69;u<71.3;u+=1.42) main.projection(u,u+.078,2.94,3.11,.1,2.21,trim);
    const approach=-143.3;
    box(63.67,-146.65,70.46,-145.45,-.65,.15,"#ada99e");
    ctx.addFloor(rect(63.67,-146.65,70.46,-145.45),b.pad+.16,"Mathematics 3");
    steps(ctx,g,b.pad,63.67,approach,6.79,2.16,4,.15,false);
    for(const u of [63.69,67.06,70.45]){
      const f=face("E",u);
      const y=ctx.ground(...worldXZ(u,approach))-b.pad;
      for(const dh of [.56,.93]) f.rail(-146.51,.16+dh,-143.22,y+dh,.06,.045,cap);
      for(const v of [-146.44,-145.16,-143.41]){
        const h0=ctx.ground(...worldXZ(u,v))-b.pad;
        g.column(u+.036,v,.024,h0-.12,h0+.93,cap,6);
      }
    }
    // Keep service elevations conservative where photographs cover only a corner.
    for(const [direction,k,start,end] of [["N",-191.86,59.39,93.29],["E",97.35,-190.58,-148.17]]){
      const f=face(direction,k),count=Math.round((end-start)/3.63),step=(end-start)/count;
      for(let i=0;i<count;i++) for(let level=direction==="E"?2:0;level<4;level++){
        const u=start+step*i+.34,y=.64+level*4.44;
        f.grid(u,u+step-.68,y,y+2.3,2,2,.062,vision,trim,.073);
      }
    }
    const lawn=face("W",54.08);
    lawn.grid(-170.98,-162.92,-.6,3.74,4,3,.142,vision,trim,.073);
    for(const s of [-175.46,-158.7]){
      const y=ctx.ground(...worldXZ(53.53,s))-b.pad;
      for(const u of [53.39,53.54,53.69,53.84]) box(u,s-1.56,u+.132,s+1.56,y+.41,y+.48,"#956744");
      for(const z of [s-1.17,s+1.17]) box(53.4,z,53.94,z+.13,y-.24,y+.41,dark);
      obstruction(ctx,53.6,s,.54);
    }
    g.finish();
  }

  const lowerM4=[[75.6,-123.62],[159,-123.62],[159,-106.72],[103.68,-106.72],
    [103.68,-94],[96,-94],[91,-96],[76,-111],[73.8,-117],[73.8,-121]];

  function mathFour(ctx,g,b) {
    const {box,lid,face,column}=g;
    const low=["#435861","#465e67","#405768","#344e57"];
    const blue=["#4689cf","#4284cb","#3f83c8","#4287c4"];
    const steel="#b8c3c8";
    const ground=(u,v)=>ctx.ground(...worldXZ(u,v))-b.pad;
    // The old two-deck MC–DC span remains exclusive to the historical view.
    // Here the narrower M3 link crosses William Tutte Way at the third floor.
    box(71.7,-146.73,75,-123.4,8.48,13.06,"#c9d0cf","metal","#808989");
    for(const [s,k] of [["W",71.7],["E",75]]){
      const f=face(s,k);
      f.grid(-146.59,-123.55,9.17,12.97,12,3,.048,["#203c53","#31495c","#547789"],cap,.061);
      f.projection(-146.59,-123.55,8.49,8.63,.02,.16,"#8a9898");
    }
    for(const v of [-134.6,-125.2]){
      column(73.36,v,.54,-.97,8.44,"#c4c1b4",16);
      box(71.6,v-.38,75.1,v+.38,8.09,8.54,"#889092");
      obstruction(ctx,73.36,v,.57);
    }
    // A pair of unfinished levels behind the open west colonnade.
    for(let i=0;i<lowerM4.length;i++) {
      const [u,v]=lowerM4[i], [x,z]=lowerM4[(i+1)%lowerM4.length];
      const dx=x-u,dz=z-v,length=Math.hypot(dx,dz), n=Math.ceil(length/1.78);
      const p=(t,y,o)=>[u+dx*t+o*dz/length,v+dz*t-o*dx/length,y];
      const sheet=(a,c,h,k,offset,color,material)=>g.quad(
        p(a,h,offset),p(a,k,offset),p(c,k,offset),p(c,h,offset),color,material);
      sheet(0,1,-1,8.45,0,"#899397");
      for(const y of [-.42,4.23]){
        for(let j=0;j<n;j++) {
          sheet(j/n+.048/length,(j+1)/n-.048/length,y,y+3.87,.028,
            j%11===4?"#6a756e":"#24353e","glass");
          sheet(j/n,(j+1)/n,y+2.19,y+2.26,.062,"#9b9f9b");
        }
        sheet(0,1,y+.14,y+.23,.087,"#a94e40");
      }
    }
    for(const [u,v] of [[65.6,-122],[65.6,-114.3],[65.6,-106.6],[65.6,-98.9],[65.6,-91.2],[73.4,-91.2],[81.2,-91.2],[89,-91.2]]){
      column(u,v,.44,-1.2,8.38,"#bfbbad");
      column(u,v,.461,.2,2.56,"#c4693d");
      obstruction(ctx,u,v,.48);
    }
    box(64,-123.6,148,-87,8.3,14.16,"#274050","metal","#9a9c91");
    box(63.94,-123.68,148.09,-86.92,8.25,8.73,"#4b8abb");
    box(63.87,-123.72,148.13,-86.87,14.09,14.45,steel);
    box(64,-123.6,148,-87,14.45,27.48,"#3f83c3");
    box(63.74,-123.88,148.26,-86.72,27.48,27.71,"#547895","metal","#a0a4a2");
    function punched(f,x,y,w,h,index) {
      f.projection(x-w*.5-.107,x+w*.5+.107,y-.128,y+h+.106,.05,.13,"#b5bac2");
      f.panel(x-w*.5,x+w*.5,y,y+h,.19,"#273347");
      f.panel(x-w*.5+.067,x+w*.5-.067,y+.07,y+h-.07,.204,
        index%6===0?"#273849":index%5===3?"#4b667f":"#678daf","glass");
      if(w>1.8) f.panel(x-.038,x+.038,y,y+h,.222,steel);
      if(h>3) f.panel(x-w*.5,x+w*.5,y+h*.72,y+h*.72+.063,.223,"#82989f");
    }
    function wrap(f,l,r){
      const count=Math.ceil((r-l)/1.47);
      for(let i=0;i<count;i++){
        const x=l+i*(r-l)/count,end=l+(i+1)*(r-l)/count;
        f.panel(x,end,14.45,27.47,.019,blue[i%4]);
        f.panel(x,x+.024,14.5,27.47,.032,"#77a7cf");
        for(const h of [15.33,20.08,25.86]){
          f.projection(x-.066,x+.066,h,h+.132,.023,.154,"#85969e");
        }
      }
      for(let i=0;i<11;i++)
        f.panel(l,r,15.03+i*1.14,15.047+i*1.14,.041,"#71a1cd");
    }
    for(const [direction,v] of [["N",-123.6],["S",-87]]) {
      const f=face(direction,v);
      wrap(f,64,148);
      for(const [x,n,pitch] of [[65.27,7,3.04],[89.63,19,3.08]]){
        for(let i=0;i<n;i++) for(const y of [16.63,21.47]){
          const double=i===4 && n===7;
          punched(f,x+i*pitch,y,double?2.44:1.34,1.86,i);
        }
      }
      f.panel(85.24,88.31,14.49,27.48,.24,"#1f2931");
      for(let i=0;i<4;i++) f.panel(85.24+i*.99,85.31+i*.99,14.49,27.48,.27,steel);
      if (direction==="N"){
        f.panel(75.21,148,8.77,14.06,.05,"#3f86cb");
        for(let i=0;i<16;i++) punched(f,77.73+i*4.5,9.01,2.6,4.58,i+3);
        f.grid(64.21,71.57,8.78,14.03,5,3,.12,low,"#829299",.074);
      } else f.grid(64.12,147.94,8.78,14.03,46,3,.09,low,trim,.065);
    }
    for(const [s,u] of [["W",64],["E",148]]){
      const f=face(s,u);
      wrap(f,-123.6,-87);
      for(const [i,v] of [-121.46,-116.8,-112.16,-107.5,-102.87,-95.8,-91.37].entries())
        for(const y of [16.63,21.47]) punched(f,v,y,i===1?2.77:1.42,1.88,i);
      f.grid(-123.57,-87.06,8.75,14.14,20,3,.075,low,"#83949d",.058);
      f.panel(-123.53,-87.09,8.78,10.23,.119,"#557782");
      for(let i=0;i<21;i++) f.panel(-123.6+i*1.83,-123.56+i*1.83,8.75,14.13,.15,"#596a71");
      f.panel(-123.53,-119.3,8.74,14.1,.188,"#212630");
      for(let j=0;j<5;j++) f.projection(-123.52,-119.29,8.75+j*.58,8.84+j*.58,.2,.064,"#bc9262");
    }
    // Roof lights in the deck, based on the 2026 overhead survey.
    for(const [x,v,w,d] of [[78,-116,6,6.4],[105.7,-115.8,5.4,6],[117.7,-116.8,8.1,6.2],[132,-115.6,2.8,11]]){
      box(x,v,x+w,v+d,27.7,27.98,"#808b8d","metal","#364551");
      for(let i=0;i<w;i+=1.44) lid(x+i,v,x+i+.061,v+d,28,"#c1c4c3");
    }
    // Keep mobile work platforms and screening on the site side of walks.
    for(const [u1,v1,u2,v2] of [[72.7,-92.25,83,-92.25],[88,-92.25,99,-92.25],
      [101.2,-101.5,101.2,-94.3],[68.8,-116,68.8,-105],[63.1,-124,71.38,-124],[75.2,-124,147.92,-124]]){
      const f=face(u1===u2?"W":"N",u1===u2?u1:v1);
      const l=u1===u2?v1:u1, r=u1===u2?v2:u2;
      const count=Math.ceil((r-l)/3.02);
      for(let i=0;i<count;i++){
        const a=l+i*(r-l)/count,c=l+(i+1)*(r-l)/count;
        const p=f.p((a+c)*.5,0,0), y=ground(p[0],p[1]);
        f.projection(a,c,y-.36,y+.31,0,.37,"#b3b7ae");
        f.panel(a,c,y+.29,y+1.89,.053,"#273437");
        f.projection(a,a+.04,y+.31,y+2.08,.07,.05,trim);
        f.panel(a,c,y+1.88,y+1.93,.069,steel);
        if(v1===-124) obstruction(ctx,p[0],p[1],1.3);
      }
    }
    // Existing M4 site collision IDs 1 and 2 are the hoist and pallet staging.
    for(let h=1;h<24;h+=3.1){
      box(133.7,-86.96,140.3,-84.86,h,h+.17,"#a89072");
      for(const u of [134,137]){
        const s=face("S",-84.91);
        s.rail(u,h,u+3,h+3.1,.12,.055,steel);
        s.rail(u+3,h,u,h+3.1,.12,.055,steel);
        s.rail(u,h+1,u+3,h+1,.15,.068,"#bc693e");
        column(u,-84.91,.06,h-1,h+3.1,steel,6);
      }
    }
    for(let i=0;i<3;i++){
      const x=146.3+3.44*i;
      box(x,-104.6,x+2.5,-102.58,0,1.87,"#b5b5b1");
      for(let j=0;j<8;j++) box(x-.04,-104.67,x+2.54,-102.53,.21*j,.21*j+.03,"#7b817e");
    }
    g.finish();
  }

  function quantumNano(ctx,g,b) {
    const {box,face,lid}=g;
    const steel="#c6ced0",grey="#93999a";
    const clear=["#274858","#384f60","#3e5964","#526775"];
    const amber=["#e2682a","#da5824","#bf4921","#ea702d"];
    const glass=["#7899b2","#869fb4","#849db1","#7c9ab0","#8da6bd"];
    function louvers(f,l,r,h,top,cols,color) {
      f.panel(l,r,h,top,.036,color);
      for(let i=h+.03;i<top;i+=.126) f.panel(l,r,i,i+.038,.062,"#a2a5a4");
      for(let i=0;i<=cols;i++){
        const x=l+(r-l)*i/cols;
        f.panel(x-.037,x+.037,h,top,.088,steel);
      }
    }
    // Low shared cleanroom. The orange is light-filtering glass, not brick.
    const stone="#726862";
    box(-51.56,12.55,16.29,51.34,-2,8.36,stone,"brick","#8a9392");
    box(-35.88,51.34,16.27,57.61,-2,9.43,"#807f78","concrete","#818784");
    box(-32.43,57.61,-24.82,61.36,-1.98,9.43,"#878683","concrete");
    const clean=face("W",-51.56);
    clean.grid(12.55,19.99,-.55,8.4,5,4,.05,clear,"#7e8686",.07);
    clean.doors(16.31,4.62,.06,2,.14);
    clean.projection(13.46,19.23,2.94,3.15,.17,1.31,trim);
    clean.grid(20.02,32.55,-.56,3.04,7,1,.032,amber,"#615d59",.076);
    clean.projection(19.9,32.6,3.04,3.28,.02,.22,"#aba6a0");
    for(let i=0;i<32;i++){
      const y=i*.25+.24;
      for(let j=0;j<5;j++){
        const l=(y<3.3?32.74:20.21)+((i*61+j*13)%87)/87*(y<3.3?16.8:28.3);
        clean.panel(l,l+1.52,y,y+.21,.027,["#6f6766","#625a59","#807876"][(i+j)%3]);
      }
    }
    box(-50.1,20.22,-30.11,50.12,8.36,11.48,"#8e9293","metal","#aaaead");
    louvers(face("W",-50.1),20.27,50.04,8.42,11.47,13,"#696f73");
    louvers(face("S",50.12),-50.03,-30.15,8.42,11.47,9,"#747878");
    face("S",57.61).grid(-24.77,10.77,.15,3.45,17,2,.08,clear);
    face("S",61.36).doors(-28.8,4,.03,2,.08);
    // One-storey west terrace and projecting IQC glass bar.
    box(-78.61,-4.67,-61.73,12.51,-1.16,5.53,"#b8ad9f","concrete","#878883");
    const terrace=face("S",12.51);
    terrace.grid(-78.59,-61.72,-.19,5.5,10,3,.025,clear,"#3c5359",.074);
    terrace.grid(-78.52,-61.93,.18,3.15,10,1,.089,amber,"#654d43",.061);
    terrace.panel(-78.59,-61.72,5.07,5.52,.131,"#35414b");
    for(let i=0;i<=10;i++) terrace.projection(-78.61+i*1.68,-78.56+i*1.68,5.49,6.54,.02,.051,trim);
    terrace.panel(-78.6,-61.72,6.44,6.51,.087,dark);
    box(-61.75,-8.81,-41.61,12.52,-1.42,9.2,"#405969");
    box(-41.61,-8.81,.23,12.52,-1.42,20.61,"#4c6878");
    box(.22,-3.72,12.5,20.31,-1.42,20.54,"#536277");
    box(-24.81,12.53,.22,20.29,-1.49,20.6,"#4b606e");
    box(12.46,6,18.89,20.35,-1.2,9.42,"#696f6c","concrete");
    face("E",18.89).grid(6.06,20.33,-.32,9.34,9,4,.05,clear);
    face("E",18.89).doors(12.8,4.29,.025,2,.15);
    face("E",18.89).projection(7.73,17.53,3.11,3.33,.17,.95,trim);
    face("W",-61.75).grid(-8.85,12.44,-.51,9.21,13,4,.086,clear,grey);
    face("S",12.52).grid(-61.71,-24.82,-.36,9.2,22,4,.089,clear,"#555f65",.083);
    for(const u of [-60.08,-50.71,-41.34,-31.97]) box(u,11.95,u+.6,12.75,-.94,9.27,"#b4afa4","concrete");
    face("N",-8.81).grid(-61.69,-41.62,.06,9.22,12,4,.023,clear,grey);
    face("N",-8.81).grid(-41.53,.24,-.41,20.6,25,9,.043,clear,grey);
    box(-64.32,-8.84,-41.59,12.58,9.21,26.16,"#3b5366","metal","#9f9f96");
    box(-41.59,-3.96,12.48,12.59,9.21,26.16,"#33424b","metal","#9a9c97");
    box(-24.79,12.59,12.45,20.34,9.21,26.16,"#465866","metal","#989990");
    // Alternating vertical strips continue around the IQC cantilever.
    function iqc(f,l,r,pairs,levels=4){
      const width=(r-l)/pairs;
      for(let i=0;i<pairs;i++){
        const x=l+i*width;
        const y=levels*4.23+9.2;
        f.grid(x,x+width*.55,9.23,y,1,levels*2,.043,["#7797a8","#8da8b9","#82a5b5"],"#728189",.039);
        f.grid(x+width*.55,x+width,9.23,y,1,levels*2,.046,["#364f61","#274255","#425e70"],"#36495a",.042);
        for(let j=0;j<2;j++){
          const h=10.04+4.23*j;
          f.panel(x+width*.57,x+width*.98,h,h+2.1,.096,clear[(i+3*j)%4],"glass");
          if((j+i)%3===2) f.panel(x+width*.58,x+width*.97,h,h+.34,.13,dark);
        }
        f.projection(x,x+.056,9.21,y,.071,.13,"#27394a");
      }
      f.projection(l,r,9.15,9.29,.01,.16,"#697780");
      f.projection(l,r,9.2+4.23*levels,9.31+4.23*levels,.01,.16,trim);
    }
    iqc(face("W",-64.32),-8.84,12.58,11);
    iqc(face("N",-8.84),-64.32,-41.58,12);
    iqc(face("S",12.58),-64.33,-47.12,9);
    iqc(face("S",12.59),-47.13,-24.8,12,3);
    iqc(face("E",12.5),-3.65,20.35,12,3);
    face("S",12.59).panel(-47.09,-24.79,21.95,26.16,.087,"#232f3b");
    for(let i=0;i<20;i++) face("S",12.59).panel(-47.09,-24.8,22+i*.206,22.05+i*.206,.112,"#4d565e");
    // Five stacked floors hang behind the paired steel exoskeleton. The two
    // inclined pieces meeting each horizontal run share endpoints in elevation.
    box(-29.78,20.06,16.25,46.73,8.26,34.06,"#778d9c","metal","#b9bcb6");
    box(1.76,46.71,8.69,48.28,9.37,34.05,"#a8afb2");
    box(8.62,46.72,12.36,50.65,9.38,34.04,"#9ca8af");
    face("S",50.65).grid(8.75,12.26,10.22,33.99,3,9,.044,clear);
    function lattice(f,l,r,n){
      const pitch=(r-l)/(n-.35), hw=pitch*.197;
      const bottom=9.56, dy=4.82;
      f.grid(l,r,8.42,34.04,n*7,5,.041,glass,"#536978",.038);
      for(let j=1;j<5;j++) for(let i=1;i<n*7;i+=4){
        const x=l+(r-l)*i/(n*7),y=8.65+j*5.13;
        f.panel(x,x+.98,y,y+.48,.092,"#567184");
        f.panel(x+.039,x+.94,y+.073,y+.454,.108,"#8fa5b4","glass");
      }
      function girder(a,y,c,z){
        for (const depth of [.49,1.01]) f.rail(a,y,c,z,depth,.17,steel);
      }
      function joint(x,y){
        f.projection(x-.126,x+.126,y-.135,y+.135,.1,1.03,"#9ca6a9");
        f.panel(x-.075,x+.075,y-.081,y+.081,1.14,cap);
      }
      for(let row=0;row<=5;row++){
        const y=bottom+(5-row)*dy;
        const even=row%2===0;
        for(let i=0;i<n;i++){
          const x=l+pitch*(.325+i),a=x-hw,c=x+hw;
          if(even) {
            girder(a,y,c,y);
            joint(a,y); joint(c,y);
          } else {
            const left=x-pitch*.5+hw,right=x+pitch*.5-hw;
            girder(a,y+dy,left,y); girder(c,y+dy,right,y);
            if(row<5){girder(a,y-dy,left,y);girder(c,y-dy,right,y)}
            if(i<n-1) girder(right,y,left+pitch,y);
            joint(right,y);joint(left,y);
          }
        }
      }
    }
    lattice(face("W",-29.78),20.07,46.71,3);
    lattice(face("S",46.73),-29.77,16.24,5);
    lattice(face("E",16.25),20.4,46.71,3);
    face("E",16.25).grid(20.38,46.68,-.36,8.39,16,4,.045,clear);
    face("N",20.06).grid(-29.74,16.22,20.52,34,28,4,.052,glass);
    lid(-18.7,28,5.7,38.08,34.09,"#697474");
    for(const x of [-17.42,3.26]) {
      box(x,28.3,x+2.17,38.15,34.06,37.57,"#bab9b3");
      for(let i=0;i<5;i++){
        const v=28.64+1.86*i;
        lid(x+.28,v,x+1.82,v+1.52,37.6,"#4c585b");
      }
    }
    box(-15.25,28.45,3.25,31.03,34.04,36.75,"#a3a8a5");
    for(let i=0;i<13;i++) lid(-14.95+i*1.36,28.7,-13.83+i*1.36,30.38,36.77,"#697476");
    g.finish();
  }

  // South of the atrium entrances the west and east roof steps are offset.
  // Both reach the third level at v=-27.6. The west link crosses over a path.
  const dcTerraces = [
    {side:"W",l:157.72,r:169.63,split:-43.48},
    {side:"E",l:211.84,r:224.35,split:-38.44},
  ];
  function prepareDavis(ctx,dc) {
    const {buildings,areas}=ctx.world;
    const template=buildings.find(p=>p.id==="dc-spine-roof");
    if (!template) return;
    function volume(id,l,t,r,b,minHeight,height) {
      const ring=rect(l,t,r,b);
      const part = buildings.find(p=>p.id===id);
      if(part) Object.assign(part,{ring,minHeight,height});
      else buildings.push({...template,id,ring,minHeight,height});
    }
    const cut=(...args)=>{
      const ring=rect(...args);
      dc.voids.push(ring);
      dc.renderVoids.push(ring);
    };
    dc.height=11.6;
    volume("dc-spine-roof",169.6,-106.5,182.73,13.9,11.56,16.05);
    volume("dc-east-spine",197.62,-106.5,211.82,13.9,11.56,16.05);
    for (const {l,r,side,split} of dcTerraces) {
      cut(l-.3,-52.35,r+.3,-27.6);
      volume("dc-lower-"+side,l,-52.08,r,split,0,4.2);
      volume("dc-middle-"+side,l,split,r,-27.6,0,7.76);
    }
    cut(130.36,-35.2,157.73,-31.39);
    volume("dc-west-link",130.59,-34.99,157.85,-31.8,4.15,7.95);
    volume("dc-west-door-canopy",166.15,-62.28,169.72,-57.72,3.18,3.52);
    volume("dc-east-door-canopy",211.69,-62.28,215.19,-57.72,3.18,3.52);
    areas.push({
      type:"plaza",name:"",hardscape:true,tint:"#ada49c",
      ring:[[211.79,-67.1],[235.58,-72],[240.6,-72],[240.6,-54.05],
        [233.12,-54.05],[230.02,-52],[211.8,-52]].map(p=>worldXZ(...p))
    });
  }

  function davis(ctx,g,building) {
    const {box,face,lid,column,quad}=g;
    const red="#ba2540",gold="#edb644",plaster="#c9bda8",bronze="#a59783";
    const vision=["#254654","#2f505b","#3c6066","#364f55"];
    const base=(u,v)=>ctx.ground(...worldXZ(u,v))-building.pad;
    // Two high strips flank a pair of recessed flat roofs. Light-coloured
    // rooftop duct returns continue the curved pipes in the existing atrium.
    for (const [l,r] of [[174.41,182.73],[197.62,206.69]]) {
      box(l,-106.52,r,13.88,11.59,16.02,"#92978c","metal","#918f86");
      for(const u of [l+.04,r-.04]) box(u-.076,-106.52,u+.076,13.88,16,16.19,"#abb1a3");
      for(const v of [-105.9,-102.12,-66.78,-53.6,9.1,13.7])
        box(l,v-.069,r,v+.069,16.02,16.155,"#b5b4a8");
      for(const v of [-102.6,-78.1,-48.9,-29.2,-9.2,10.6]) {
        const x=l<190?l+1.76:r-1.76;
        box(x-.75,v-.71,x+.75,v+.71,16.015,17.04,"#a5acaa","metal","#c1c4bc");
      }
    }
    box(182.68,-66.8,197.66,-53.59,11.72,16.03,"#8d8d83","metal","#969588");
    for(const v of [-66.73,-53.66]) box(182.78,v-.081,197.56,v+.081,16.03,16.19,cap);
    for(const [t,b] of [[-106.51,-66.8],[-53.57,13.83]]) {
      lid(182.72,t,197.63,b,11.69,"#82847b");
      for(let v=t+3.2;v<b-1;v+=4.7) lid(182.76,v,197.6,v+.025,11.706,"#626e66");
    }
    for(const [u,v] of [[188.4,-96.3],[192.1,-90.4],[188.9,-78.7],[194.2,-46.8]]) {
      box(u-.26,v-.36,u+.26,v+.36,11.67,12.11,"#8d9491","metal","#d8d9cf");
    }
    // Tinted windows in the stair-stepped wings, bronze ribbing and rolled
    // corners. Roof changes come from the surface raster and the orthophoto.
    const levels=[[0,4.19],[4.18,7.8],[7.79,11.65]];
    for(const {side,l,r,split} of dcTerraces){
      const outer=side==="E"?r:l;
      const projected = face(side,outer);
      const starts=[-52.08,split,-27.6];
      for(let i=0;i<3;i++){
        const t=starts[i],b=starts[i+1]||-24;
        const [y,h]=levels[i],sill=y+(i?.49:.16);
        const lip=h-(i?1.38:1.57), front=face("N",t);
        if (i<2) {
          box(l,t,r,-27.46,i?y:-1.32,h,plaster,"concrete","#797969");
          box(l-.008,t-.018,r+.008,-27.47,h-.16,h+.028,"#333e40");
          lid(l+.12,t+.14,r-.13,-27.64,h+.04,"#89877a");
        } else {
          front.panel(l,r,y,h,.005,plaster,"concrete");
        }
        function band(f,lo,hi) {
          f.panel(lo,hi,lip,h-.13,.05,bronze);
          for(let v=lip+.03;v<h-.18;v+=.101){
            f.panel(lo,hi,v,v+.034,.064,"#756e62");
            f.panel(lo,hi,v+.034,v+.054,.067,"#beb6a3");
          }
          f.projection(lo,hi,h-.16,h+.01,.013,.085,"#364143");
          f.panel(lo,hi,lip-.06,lip,.04,"#e0dbcc");
        }
        band(front,l,r);
        if(i<2) band(projected,t,b);
        for (const [a,c] of side==="E"?[[l+.45,l+3.28],[l+4.19,l+6.98],[l+7.81,r-.68]]:
              [[l+1.95,l+3.45],[l+4.78,l+6.35],[l+7.74,r-1.55]])
          front.grid(a,c,sill,lip-.057,Math.round((c-a)/1.28),1,.058,vision,"#a9b3af",.052);
        if(i===0) {
          projected.grid(t+1.09,t+5.48,sill,lip-.062,3,1,.053,vision,trim,.063);
          for(let v=t+.48;v<b-.15;v+=.78) projected.panel(v,v+.019,0,lip,.03,"#99917e");
        } else if (i===1) {
          for(let v=t+.77;v<b-2.02;v+=4.68)
            projected.grid(v,Math.min(v+2.72,b-.26),y+.49,lip-.055,2,1,.051,vision,trim,.063);
        }
      }
      // Red bicycle stands line both sides of the entrance plazas.
      const racks=side==="E"?[[215.8,220.8,-53.15],[222.5,228.7,-53.2],[216.35,222.6,-65.3],[223.5,229.7,-67.1]]:
        [[149.24,154.76,-65],[155.8,160.18,-65.03],[156.9,161.7,-53.2],[163.55,166.5,-53.19]];
      for(const [a,c,v] of racks){
        const y=base((a+c)*.5,v);
        for (const z of [v-.36,v+.36])
          box(a,z-.026,c,z+.026,y-.088,y+.06,"#9e2d32");
        box(a,v-.024,c,v+.024,y+.49,y+.55,red);
        for(let u=a;u<c;u+=.95){
          const rack=face("E",u);
          for(const d of [-.36,.36]) rack.rail(v+d,y+.032,v,y+.53,0,.027,red);
          obstruction(ctx,u,v,.27);
        }
      }
    }

    // The western breezeway passes below an enclosed upper link.
    box(130.59,-34.99,157.88,-31.79,4.15,7.95,"#8e8b79","metal","#737669");
    for(const [dir,v] of [["S",-31.79],["N",-34.99]]) {
      const f=face(dir,v);
      f.grid(130.65,157.82,4.86,6.97,15,1,.035,vision,trim,.084);
      for(let y=7.05;y<7.91;y+=.13) f.panel(130.65,157.87,y,y+.025,.036,"#696b5d");
      f.projection(130.58,157.88,7.84,8,.015,.09,trim);
    }

    for (const d of [-1,1]){
      const x=d<0?169.6:211.8;
      const direction=d<0?"W":"E",f=face(direction,x);
      // The curtain wall is transparent. Add visible gallery decks, dark
      // spandrels and yellow guardrails behind it, keeping the arcade clear.
      for(const v of [-91.73,-81.97,-74.3,-47.91,-38.44,-29.36,-18.04,-9.37,.23]){
        f.panel(v,v+1.47,.05,10.54,-.09,"#364047");
        const arc=t=>[x-d*(d<0?4.86:5.19)*(1-Math.cos(t)),10.5+5.5*Math.sin(t)];
        for(let k=0;k<8;k++) {
          const [a,h]=arc(k*Math.PI/16),[b,y]=arc((k+1)*Math.PI/16);
          quad([a-d*.09,v,h-.07],[a-d*.09,v+1.47,h-.07],
            [b-d*.09,v+1.47,y-.07],[b-d*.09,v,y-.07],"#364047");
        }
      }
      for(const h of [3.84,7.56,11.22]) {
        f.projection(-65.6,-54.15,h-.31,h,-3.52,2.71,"#828b81");
        f.panel(-65.58,-54.16,h-.19,h-.095,-.79,"#b8b9a8");
        f.rail(-65.57,h+.95,-54.19,h+.95,-.88,.055,gold);
        for(let v=-65.5;v<-54.08;v+=1.61) f.rail(v,h,v,h+.96,-.88,.031,gold);
      }
      // Stairs visible through both glass facades. These upper galleries
      // are a visual layer over the existing playable ground-floor hall.
      for(let j=0;j<2;j++){
        const y=3.85+j*3.72;
        for(const dh of [0,.47,.96]){
          f.rail(-64.51,y+3.71+dh,-56.1,y+dh,-1.71,dh?.052:.24,dh?gold:"#8f947b");
        }
        for(let i=0;i<8;i++){
          const a=-64.49+i*1.19,h=y+3.69-i*.523;
          f.rail(a,h,a,h+.96,-1.71,.039,gold);
        }
        for(let i=0;i<20;i++) {
          const a=-64.49+i*.42,h=y+3.7-i*.185;
          f.projection(a,a+.42,h-.19,h,-3.28,1.51,"#898e81");
        }
      }
      // Canopy braced by tie rods. Fixed sidelights flank the 4.6 m aisle.
      f.projection(-62.39,-57.61,3.19,3.41,.01,3.48,red);
      f.projection(-62.32,-57.68,3.415,3.502,.07,3.35,"#9e7d74");
      f.projection(-62.35,-57.65,2.48,2.64,.03,.14,"#2d373d");
      f.grid(-62.33,-57.67,2.65,3.19,4,1,.031,["#233946"],dark);
      for (const v of [-63.43,-56.57]) {
        f.doors(v,2.18,.04,1,.33);
        f.projection(v-1.14,v+1.14,2.91,3.36,.24,.21,"#26353b");
      }
      for(const z of [-62.37,-57.63]){
        const post=x+d*3.24;
        column(post,z,.104,-.15,3.35,red);
        column(post,z,.168,-.16,.18,"#a89982");
        obstruction(ctx,post,z,.14);
        const sx=x+d*.6;
        column(sx,z,.166,-.09,9.42,red);
        obstruction(ctx,sx,z,.17);
        const rod=face("S",z);
        rod.rail(sx,5.85,post,3.44,.06,.101,red);
        rod.rail(sx,7.8,sx+d*1.53,7.8,.046,.081,red);
        rod.rail(sx,8.55,sx+d*1.53,7.82,.014,.025,"#79332e");
        for (const [u,h] of [[sx,5.86],[post,3.51]]) {
          box(u-.14,z-.105,u+.14,z+.105,h-.128,h+.128,red);
          rod.panel(u-.069,u+.069,h-.067,h+.067,.119,"#84343c");
        }
        for (const h of [5.82,7.76,8.5,9.25]) column(sx,z,.182,h,h+.075,red);
      }
      const mast=d<0?159.41:224.48, v=-54.83;
      column(mast,v,.184,-.3,9.58,red);
      column(mast,v,.308,-.3,.29,"#9a9385");
      column(mast,v,.208,9.38,9.84,"#92293d",14);
      obstruction(ctx,mast,v,.26);
      const lamp=face("N",v);
      lamp.rail(mast,7.42,mast-d*2.29,7.42,.034,.082,red);
      lamp.rail(mast,8.43,mast-d*2.23,7.47,.011,.021,"#883b3c");
      box(mast-d*2.35-.127,v-.09,mast-d*2.35+.127,v+.09,7.37,7.47,"#ede4c9");
    }
    g.finish();
  }

  function build(ctx) {
    const T=ctx.THREE;
    const standard=(color,roughness,metalness,map=null)=>new T.MeshStandardMaterial({
      color,roughness,metalness,map,side:T.DoubleSide,vertexColors:true
    });
    const palette={
      glass:standard("#ffffff",.26,.16),
      brick:standard("#ffffff",.88,.0,surface(T,"brick")),
      concrete:standard("#ffffff",.93,.0,surface(T,"concrete")),
      metal:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    };
    const builders={MC:mathComputer,M3:mathThree,M4:mathFour,QNC:quantumNano,DC:davis};
    for (const [code,model] of Object.entries(builders)) {
      const b=originOf(ctx,code);
      if(b) model(ctx,batch(ctx,code,b.pad,palette),b);
    }
  }
  window.WaterlooMath={prepare,build};
})();
