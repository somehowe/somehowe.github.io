// Original procedural architecture for University Shops Plaza and Campus Court.
// All coordinates are in campus metres. See survey/plaza/ for sources and estimates.
window.WaterlooPlaza = (() => {
  const colours={
    red:["b32028","fffbeb"],wine:["711526","ffe6b0"],green:["126345","fffbe6"],
    gold:["f3b837","481f17"],ink:["2a2b2f","fbf4e9"],black:["15191b","fff3dc"],
    blue:["123d81","ffda54"],brown:["5a3930","ffd064"],coffee:["5b4b43","fff1da"],
    white:["f5f0e5","c5232b"],clinic:["f1f2ed","163866"],cream:["f4e4c3","b32524"],
    irish:["133d33","ffe6ae"],yellow:["ffc52c","271f1c"],pizza:["ffe024","b40728"],
    sub:["554e3e","ffffff"],orange:["da6328","fff1d6"],aqua:["186969","fff9eb"],
    pink:["ffc3d6","5e185c"]
  };
  const hex=(s)=>"#"+s;

  // Original text and illustrated window graphics. Cache each panel once,
  // including when the same sign faces both the street and the parking lot.
  function artwork(T,quality) {
    const canvas=document.createElement("canvas");
    const scale=quality==="low"?.5:1;
    canvas.width=4096*scale;canvas.height=2048*scale;
    const c=canvas.getContext("2d"),cache=new Map();
    c.scale(scale,scale);
    let tile=0;
    function paint(key,fn){
      if(cache.has(key))return cache.get(key);
      const x=(tile%8)*512,y=Math.floor(tile/8)*128;
      tile++;
      if((y+128)*scale>canvas.height)throw new Error("Plaza lettering atlas full");
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,512,128);c.clip();
      fn();c.restore();
      const uv=[(x+4)/4096,1-(y+124)/2048,(x+508)/4096,1-(y+4)/2048];
      cache.set(key,uv);return uv;
    }
    function text(value,x,y,max,h,colour,font="Arial Black, Arial, sans-serif",weight="900"){
      c.save();
      c.textAlign="center";c.textBaseline="middle";
      c.font=weight+" "+h+"px "+font;
      const scale=Math.min(max/c.measureText(value).width,1.6);
      c.translate(x,y);c.scale(scale,1);c.fillStyle=colour;
      c.fillText(value,0,4);c.restore();
    }
    const sign=(s)=>paint("s"+s.sign,()=>{
      const [bg,fg]=colours[s.palette].map(hex);
      c.fillStyle=bg;c.fillRect(0,0,512,128);
      const wash=c.createLinearGradient(0,0,0,128);
      wash.addColorStop(0,"#0004");wash.addColorStop(.28,"#ffffff11");wash.addColorStop(.88,"#0001");wash.addColorStop(1,"#0004");
      c.fillStyle=wash;c.fillRect(0,0,512,128);
      c.shadowColor="#0008";c.shadowBlur=3;c.shadowOffsetY=3;
      if(s.sign==="SUBWAY"||s.sign==="AUNTY'S KITCHEN"){
        const sub=s.sign==="SUBWAY";
        text(sub?"SUB":"AUNTY'S",129,65,218,89,sub?"#fffef7":"#f53047");
        text(sub?"WAY":"KITCHEN",373,65,233,89,sub?"#ffcf22":"#fffcf3");
      }else if(s.sign==="PHARMASAVE"){
        c.fillStyle="#c4102a";c.fillRect(15,17,337,94);
        text("PHARMASAVE",183,65,314,67,"#fff");
        text("Campus",427,44,126,39,"#282527");text("Pharmacy",427,86,126,39,"#282527");
      }else{
        const hand=/Williams|Pizza$|Molly|Dreams|Mel's|Bingsu/.test(s.sign);
        const face=hand?"Georgia, serif":s.palette==="black"?"Georgia, serif":"Arial Black, Arial, sans-serif";
        const main=s.sign==="Mel's"?"#ff5a54":fg;
        text(s.sign,256,s.subtitle?44:64,472,s.subtitle?67:88,main,face,hand?"italic 900":"900");
        if(s.subtitle){
          text(s.subtitle,256,98,456,37,s.sign==="Williams"?"#65e8b1":fg,"Arial, Microsoft YaHei, sans-serif","bold");
        }
      }
    });
    const poster=(key,kind)=>paint("p"+kind+key,()=>{
      const [bg,fg]=colours[key].map(hex);
      c.fillStyle=bg;c.fillRect(0,0,512,128);
      // Two illustrated menu panels per tile. Local aspect corrected on the window.
      for(let i=0;i<2;i++){
        c.save();c.translate(i*256,0);c.scale(2.5,1);
        c.fillStyle=fg;c.fillRect(9,11,84,4);
        c.fillStyle="#0003";c.fillRect(10,22,82,75);
        if(kind==="tea"){
          c.fillStyle="#eee5d2";c.fillRect(46,15,4,42);c.fillRect(28,36,44,53);
          c.fillStyle=i?"#dfb881":"#a7bd86";c.fillRect(30,44,40,43);
          for(let j=0;j<18;j++){
            c.fillStyle="#35221e";c.beginPath();c.arc(34+(j*7)%34,70+(j*3)%16,2.8,0,7);c.fill();
          }
          c.fillStyle=fg;c.fillRect(25,34,50,5);c.fillRect(15,104,72,3);
          c.restore();continue;
        }
        c.fillStyle="#f1dfbd";c.beginPath();c.arc(51,59,32,0,7);c.fill();
        for(let j=0;j<26;j++){
          c.fillStyle=["#b93719","#88542b","#f5ad3d","#548740","#e3c089"][(j+i*3)%5];
          c.beginPath();c.arc(51+Math.sin(17*j)*19,59+Math.cos(11*j)*18,4+j%6,0,7);c.fill();
        }
        c.fillStyle=fg;c.fillRect(19,105,64,3);c.fillRect(30,111,42,2);c.restore();
      }
    });
    const glazing=Array.from({length:5},(_,i)=>paint("window"+i,()=>{
      const grad=c.createLinearGradient(0,0,0,128);
      grad.addColorStop(0,"#131416");grad.addColorStop(.29,"#323334");
      grad.addColorStop(.68,"#3c4544");grad.addColorStop(1,"#1c242a");
      c.fillStyle=grad;c.fillRect(0,0,512,128);
      c.fillStyle="#e5c799";
      for(let j=0;j<4;j++)c.fillRect(40+128*j,12+i*2,65,2.4);
      for(let j=0;j<5;j++){
        c.fillStyle=["#1e2628","#916140","#654736","#53615d","#63524b"][(j+i)%5];
        c.fillRect(12+99*j,34,85,20);
        c.fillStyle="#e8c580";c.fillRect(16+99*j,38,45,2);
        c.fillStyle="#c6b198";c.fillRect(16+99*j,45,68,1);
      }
      c.fillStyle="#1c2023";c.fillRect(5,71,502,9);c.fillRect(15,80,482,29);
      for(let j=0;j<8;j++){
        c.fillStyle="#3e322f";c.fillRect(30+64*j,81,41,34);
        c.fillStyle="#999078";c.fillRect(28+64*j,79,45,3);
      }
    }));
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    return {sign,poster,glazing,texture};
  }

  function shingles(T){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=512;
    const c=canvas.getContext("2d");let seed=559;
    for(let j=0;j<32;j++){
      for(let i=-1;i<8;i++){
        seed=Math.imul(seed,1664525)+1013904223|0;
        const n=(seed>>>27)-16,x=i*64+(j%2)*32;
        c.fillStyle="rgb("+(96+n)+","+(81+n)+","+(73+n)+")";
        c.fillRect(x,j*16,64,16);c.fillStyle="#23161450";c.fillRect(x,j*16,64,2);
        c.fillRect(x,j*16,1,14);
        c.fillStyle="#fff2";c.fillRect(x,j*16+15,64,1);
      }
    }
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
  }
  // One indexed surface per material and district. UV coordinates follow the
  // corners from lower left to upper left, keeping lettering readable on returns.
  function panels(T,material,name){
    const batch=WaterlooVisibility.batch(T,material,name),uv=[];
    function quad(a,b,c,d,[u,v,r,s],colour=0xffffff){
      batch.quad(a,b,c,d,colour);uv.push(u,v,r,v,r,s,u,s);
    }
    function finish(scene){
      const mesh=batch.finish(scene);
      if(mesh)mesh.geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      return mesh;
    }
    return {quad,finish};
  }

  function frame([x,z],[u,v]){
    const width=Math.hypot(u-x,v-z),dx=(u-x)/width,dz=(v-z)/width;
    return {width,dx,dz,point:(s,d=0)=>[x+s*dx-d*dz,z+s*dz+d*dx]};
  }
  function at(f,x,y,d){
    const [a,b]=f.point(x,d);
    return [a,y,b];
  }
  function panel(batch,f,l,r,b,t,d,...paint){
    batch.quad(at(f,l,b,d),at(f,r,b,d),at(f,r,t,d),at(f,l,t,d),...paint);
  }
  function box(batch,f,l,r,b,t,near,far,colour){
    const a=at(f,l,b,far),c=at(f,r,b,far),d=at(f,r,t,far),e=at(f,l,t,far);
    const k=at(f,l,b,near),m=at(f,r,b,near),p=at(f,r,t,near),q=at(f,l,t,near);
    batch.quad(a,c,d,e,colour);batch.quad(m,k,q,p,colour);
    batch.quad(k,a,e,q,colour);batch.quad(c,m,p,d,colour);
    batch.quad(e,d,p,q,colour);batch.quad(k,m,c,a,colour);
  }
  const style={
    rail:[4.64,1.37,0xbdab91],bend:[4.23,.6,0x93725f],williams:[4.49,1.55,0xaa9783],
    north:[4.32,1.27,0xafa397],pub:[4.12,1.04,0x4c5444],middle:[4.66,2.52,0xb6a089],
    xiang:[4.65,1.2,0x9f8470],return:[4.66,1.31,0xb2a28c],kitchen:[4.64,1.4,0x555558],
    optical:[4.54,1.1,0x9c8a75],avenue:[4.47,1.51,0xc1b196],court:[4.68,1.1,0xbdab94],
    diner:[4.54,1.18,0xac9985],market:[4.75,1.13,0xa59377],east:[4.5,1.15,0xaf9d87],
  };
  function blockHeight(ctx,block){
    // Keep the eaves continuous through tenant divisions. Entries and plinths
    // follow the measured pavement independently on sloping rows.
    const group=ctx.plaza.parts.filter(s=>s.block===block&&!s.secondary);
    const grades=group.map(f=>ctx.ground(...f.point(f.width/2,.3)));
    return Math.max(...grades)+style[block][0];
  }
  function shell(T,walls,b,y){
    const ring=b.ring,base=b.pad-2;
    const points=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(points,[])){
      const p=index=>[ring[index][0],y,ring[index][1]];
      walls.quad(p(k),p(j),p(i),p(i),0x514c49);
    }
    for(let i=0;i<ring.length;i++){
      const f=frame(ring[i],ring[(i+1)%ring.length]);
      panel(walls,f,0,f.width,base,y,0,0x947357);
      panel(walls,f,0,f.width,base,b.pad+.3,.012,0x69594b);
    }
  }

  // Local ridge lines run along the shop rows. Hips, gable heights and
  // equipment are estimates from the aerial, photographs and surface model.
  const slopes = [
    ["rail",465.48,.44,395.07,-57.16,16.55,3.85,7.4],
    ["williams",406,-78.5,442.19,-98.28,19,3.27,8.3],
    ["middle",472.75,-70.33,533.35,-100.39,17.7,2.85,3],
    ["xiang",537.49,-92.14,563.38,-104.98,26.9,4.15,8.4],
    ["kitchen",535.45,-79.55,552.06,-46.9,21,2.1,8],
    ["optical",579.74,-63.35,598.3,-72.4,9.7,2.9,4.6],
    ["pub",537.1,-156.3,548,-162,14,2.3,5],
    ["avenue",632.4,-86.4,683.3,-112.1,13.12,4.25,0],
    ["court",619.5,-139.7,637.8,-103.8,21.4,4.15,7],
    ["diner",680.1,-151.2,702.7,-162.17,21.45,4.1,6.7],
    ["east",734.5,-138,785.2,-162.5,16.55,3.9,5.2]
  ];
  function roof(g,block,x,z,u,v,depth,rise,hip){
    const f=frame([x,z],[u,v]),y=g.levels[block],e=style[block][1]+.13;
    const l=-.3,r=f.width+.3,b=-depth-.3,m=(e+b)/2,peak=y+rise;
    const p=at(f,l,y,e),q=at(f,r,y,e),s=at(f,r,y,b),t=at(f,l,y,b);
    const h=at(f,l+hip,peak,m),k=at(f,r-hip,peak,m);
    const uv=[0,0,(r-l)/5,Math.hypot(rise,e-m)/5];
    g.roof.quad(p,q,k,h,uv);g.roof.quad(s,t,h,k,uv);
    for(const [a,b,c] of [[t,p,h],[q,s,k]]){
      if(hip)g.roof.quad(a,b,c,c,[0,0,depth/5,rise*.45]);
      else g.walls.quad(a,b,c,c,0xbaa992);
    }
    box(g.walls,f,l+hip,r-hip,peak-.08,peak+.035,m-.09,m+.09,0x544641);
    for(const side of [e,b])box(g.walls,f,l,r,y-.13,y+.03,side-.035,side+.035,0x504a44);
    // Roof exhaust stacks with collars and caps along the ridgeline.
    const count=Math.floor(f.width/9);
    for(let j=0;j<count;j++){
      const a=hip+.8+(r-l-2*hip-1.6)*(j+.35)/count;
      const d=m+(j%2?1.65:-1.9),top=peak-rise*Math.abs(d-m)/(e-m)+.6+.16*(j%3);
      box(g.detail,f,a-.15,a+.15,top-1.5,top,d-.15,d+.15,0xaaa79d);
      box(g.detail,f,a-.22,a+.22,top,top+.09,d-.22,d+.22,0x605e59);
    }
  }
  function facade(g,f) {
    const {width:w,block,way}=f;
    const bottom=g.ctx.ground(...f.point(w/2,.23)),top=g.levels[block];
    const [,e,cladding]=style[block];
    const lintel=top-(block==="avenue"?1.29:1.62);
    const post=way===553610427?0x1c635f:block==="kitchen"?0x484142:0xa38c71;
    const door=way===555850419?w*.5:w<5.5?w*.51:way%2?w*.31:w*.68;
    const steel=block==="avenue"?0x52332c:0x28292a;
    const boxAt=(a,b,y,h,l,d,c)=>box(g.detail,f,a,b,y,h,l,d,c);
    const trim=(a,b,y,h,d,c)=>panel(g.detail,f,a,b,y,h,d,c);
    box(g.walls,f,0,w,lintel,top,-.08,e,cladding);
    box(g.walls,f,0,w,top-.1,top+.06,e-.08,e+.07,0x544d45);
    box(g.walls,f,0,w,lintel-.11,lintel+.02,e-.07,e+.04,0x62584c);
    for(let y=lintel+.11;y<top-.11;y+=.15)trim(0,w,y,y+.018,e+.016,0x736658);
    // Shadowed soffit, recessed lamps and the arcade posts.
    boxAt(.13,w-.13,lintel-.06,lintel-.01,.06,e-.08,0x81766a);
    for(let x=1;x<w;x+=2.75)boxAt(x-.12,x+.12,lintel-.08,lintel-.06,e*.52,e*.52+.24,0xffefd3);
    if(!f.secondary && !["bend","market"].includes(block)){
      // Offsets keep the mapped path centrelines clear of supports.
      const c=block==="rail"?.92:block==="court"?.32:way===39606033?.56:
        way===39606032?1.21:way===39606029?1.75:e-.19;
      const k=way===800167150?.25:0;
      box(g.walls,f,k-.12,k+.13,bottom-.53,lintel,c-.13,c+.13,post);
      boxAt(k-.16,k+.17,bottom-.53,bottom+.34,c-.18,c+.18,0x766d60);
      const [x,z]=f.point(k,c);g.ctx.obstacles.push({x,z,radius:.19});
    }
    for(const x of [0,w-.18])boxAt(x,x+.18,bottom-.68,lintel,-.04,.21,post);

    // An opaque substrate behind the reflective shop glass prevents seeing
    // through into adjoining units. Interior colour is deliberately schematic.
    const glassLow=bottom+.24;
    panel(g.walls,f,.12,w-.12,bottom-.74,lintel,.032,0x272524);
    for(const [a,b] of [[.21,door-.64],[door+.64,w-.21]]){
      if(b-a<.2)continue;
      const count=Math.ceil((b-a)/1.46),pane=(b-a)/count;
      panel(g.glass,f,a,b,glassLow,lintel-.16,.081,g.art.glazing[(way+count)%5],0xe4d8be);
      for(let j=0;j<=count;j++){
        const x=a+j*pane;
        boxAt(x-.028,x+.028,glassLow,lintel-.12,.082,.144,steel);
        trim(x-.021,x-.012,glassLow,lintel-.12,.149,0x85847b);
      }
      trim(a,b,lintel-.62,lintel-.56,.145,steel);
      boxAt(a,b,glassLow-.09,glassLow+.02,.04,.18,0x544d44);
      if(b-a>1.1 && f.name){
        if(way===39606062||way===39606061||way===39606020||way===39606004){
          trim(a+.1,b-.1,bottom+.63,bottom+1.43,.101,way===39606062?0xf0ece0:0x447297);
          trim(a+.1,b-.1,bottom+1.36,bottom+1.43,.106,0xc33536);
        }else if((way%4!==0||block==="kitchen") && !f.secondary && (a<.5)===(way%3!==0) && !["market","williams","optical","east"].includes(block) && !/Convenience|Foods|Shack$|Apartments|Switchboard|Vape/.test(f.name)){
          const centre=(a+b)*.5,half=Math.min(.69,(b-a)*.41);
          panel(g.print,f,centre-half,centre+half,bottom+.72,bottom+1.64,.115,g.art.poster(f.palette,/Tea|Alley|Bingsu|D Spot/.test(f.name)?"tea":"food"));
        }
      }
    }
    const low=bottom+.035;
    panel(g.glass,f,door-.59,door+.59,low,lintel-.14,.094,g.art.glazing[2],0x99948a);
    boxAt(door-.63,door+.63,low-.1,low+.11,.09,.162,0x68655e);
    for(const x of [door-.6,door+.6])boxAt(x-.048,x+.048,low,lintel-.15,.09,.161,steel);
    for(const y of [low+1.02,low+2.18])trim(door-.6,door+.6,y,y+.065,.17,steel);
    boxAt(door+.38,door+.43,low+.79,low+1.36,.163,.225,0xdfdccc);
    trim(door-.18,door+.18,low+1.41,low+1.68,.153,0xe1ddd2);
    trim(door-.16,door+.16,low+1.58,low+1.65,.16,0x697685);
    if(f.name){
      const mid=way===39606059&&!f.secondary?top+.22:(lintel+top)*.5;
      const half=block==="avenue"?.485:f.subtitle?.625:.52;
      const inset=way===39606059?.19:Math.max(.14,(w-(f.sign.length>10?8.7:6.5))*.43);
      const maxHeight=Math.max(.37,Math.min(half,(w-2*inset)*.099));
      const sign=(s,a,b,y,h)=>{
        box(g.walls,f,a-.055,b+.055,y-h-.053,y+h+.053,e+.03,e+.205,0x332f2c);
        panel(g.signs,f,a,b,y-h,y+h,e+.225,g.art.sign(s));
      };
      sign(f,inset,w-inset,mid,maxHeight);
      if(way===39606068)sign({palette:"red",sign:"CANADA POST"},.18,w*.38,lintel-.25,.205);
      if(way===39606010){
        sign({palette:"ink",sign:"Cluck Clucks"},w*.53,w-.13,lintel-.28,.228);
      }
    }
    if(!f.secondary && ["north","market","bend"].includes(block)){
      // Flat-roofed portions with screened service boxes, vents and coping.
      const x=w*.55,d=-5.45;
      boxAt(x-1.1,x+1.1,top,top+.74,d-1,d+1,0x8f928e);
      boxAt(x-1.16,x+1.16,top+.74,top+.82,d-1.06,d+1.06,0xbebdb4);
      for(let j=0;j<4;j++)trim(x-.95,x+.44,top+.14+j*.13,top+.21+j*.13,d+1.01,0x525453);
    }
  }

// Continuous asphalt inside the two retail blocks. Paint the hard surfaces
  // after generic road casings so parking aisles don't look like kerbed streets.
  function pave(ctx) {
    const area=(ring,tint="#777574")=>ctx.world.areas.push({type:"plaza",name:"",hardscape:true,tint,ring});
    area([[347,-71],[545,-182],[584,-111],[601,-82],[574,-68],[549,-48],[493,-15],[451,10],[380,-47]]);
    area([[386,-39],[453,11],[478,3],[490,-12],[481,-22],[418,-65]]);
    area([[485,-21],[499,-9],[509,-20],[550,-43],[571,-57],[548,-93]]);
    area([[569,-105],[591,-98],[600,-78],[599,-70],[578,-59],[551,-48],[537,-83]]);
    area([[595,-150],[711,-208],[743,-161],[728,-133],[681,-111],[639,-92],[615,-126]]);
    // Islands between the drive aisles and the covered walk at 160.
    for(const ring of [
      [[457,-80],[465,-83],[478,-55],[487,-31],[481,-28],[470,-48]],
      [[645,-152],[646,-154],[650,-147],[648,-146]],
      [[462,-1],[477,-6],[480,-2],[468,4]]
    ])area(ring,"#938973");
    for(const f of ctx.plaza.parts){
      const edge=style[f.block][1]+.82;
      area([f.point(-.13,-.35),f.point(f.width+.13,-.35),f.point(f.width+.13,edge),f.point(-.13,edge)],"#beb8ab");
    }
  }

  // End centres of bay rows, in campus metres. Occupancy is a stable sample,
  // independent of the moving traffic and pedestrian random sequences.
  const bayRows=[
    [404.6,-54.7,448.3,-19.2],[420.1,-54.9,466,-17.6],[424.1,-59.7,469.9,-22.3],
    [409.3,-72.1,440.7,-89.1],[438,-62.3,454.5,-48.9],[442,-67.1,458.5,-53.7],
    [465.5,-113.8,532.7,-150.2],[474,-98.4,535,-131.5],
    [480.9,-65.2,523.8,-86.3],[496,-50.7,520.5,-62.8],[498.8,-45.3,523.2,-57.4],
    [502.1,-23.2,535,-39.8],[531.8,-74,543.3,-51.4],[559.8,-125.4,570.2,-105.1],
    [579.2,-80.6,590.8,-86.5],[588,-104.2,593.7,-93.3],
    [615.2,-136.4,626.3,-114.6],[603,-130.6,616.3,-104.2],[649.8,-139.5,660,-119.3],
    [673.7,-162.1,688,-133.3],[684.2,-146.1,708.8,-158.4],[688.7,-120.3,712.2,-131.9],
    [658.5,-154.2,667.1,-137.2],[664.1,-157,672.7,-140]
  ];
  function parking(ctx,batch){
    const plazas=ctx.plaza;
    const cars=plazas.cars=[];
    // Keep door destinations and both starting camera views clear.
    const nearby=[...plazas.places,...plazas.locations];
    const free=(x,z)=>!nearby.some(place=>Math.hypot(place.x-x,place.z-z)<(place.shop?4.1:6.5));
    let seed=317;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(const [x,z,u,v] of bayRows){
      const f=frame([x,z],[u,v]),n=Math.round(f.width/2.83),step=f.width/n;
      for(let i=0;i<=n+1;i++){
        const s=step*(i-.5);
        for(let j=-2.6;j<2.55;j+=1.04){
          const p=(a,b)=>{
            const [x,z]=f.point(a,b);
            return [x,ctx.ground(x,z)+.054,z];
          };
          batch.quad(p(s-.052,j),p(s-.052,j+1.04),p(s+.052,j+1.04),p(s+.052,j),0xd2bc7c);
        }
        const [a,b]=f.point(step*i);
        const vacant=random()>.56,dir=random()<.37?1:-1;
        if(i>n||vacant||!free(a,b)||ctx.blocked(a,b,2.8))continue;
        if(cars.some(c=>Math.hypot(c.x-a,c.z-b)<(Math.abs(c.dx*f.dx+c.dz*f.dz)<.95?4.5:2.68)))continue;
        cars.push({x:a,z:b,dx:f.dx,dz:f.dz,nx:-dir*f.dz,nz:dir*f.dx,plaza:true});
      }
    }
  }

  function footway(g,f){
    const {ctx,detail}=g,edge=style[f.block][1]+.82,w=f.width;
    // Cross-joints and curb follow the terrain, with a shallow edge at the apron.
    const p=(a,b,h)=>{
      const [x,z]=f.point(a,b);
      // Sample just outside the pad and keep the crossfall shallow.
      const g1=ctx.ground(...f.point(a,.4)),g2=ctx.ground(...f.point(a,edge));
      return [x,g1+(g2-g1)*b/edge+h,z];
    };
    const count=Math.ceil(w/1.6);
    for(let i=0;i<count;i++){
      const a=w*i/count,b=w*(i+1)/count;
      for(const [d,e,h,col] of [[.18,edge-.18,.082,0xc8c1b5],[edge-.18,edge,.085,0xa39b8d]]){
        detail.quad(p(a,d,h),p(a,e,h),p(b,e,h),p(b,d,h),col);
      }
      detail.quad(p(a,edge,-.13),p(b,edge,-.13),p(b,edge,.085),p(a,edge,.085),0x91877a);
      detail.quad(p(a,.2,.088),p(a,edge,.088),p(a+.017,edge,.088),p(a+.017,.2,.088),0x706e68);
    }
  }

function gable(g,f,left,right,rise,colour){
    const y=g.levels[f.block],d=style[f.block][1]+.16,m=(left+right)/2;
    const a=at(f,left,y,d),b=at(f,right,y,d),p=at(f,m,y+rise,d);
    const q=at(f,m,y+rise,d-5.2);
    g.walls.quad(a,b,p,p,colour);
    g.roof.quad(a,p,q,at(f,left,y,d-5.2),[0,0,1,1.2]);
    g.roof.quad(p,b,at(f,right,y,d-5.2),q,[0,0,1,1.2]);
    for(let h=.12;h<rise;h+=.135){
      const half=(right-left)/2*(1-h/rise);
      panel(g.detail,f,m-half,m+half,y+h,y+h+.014,d+.01,0x70675c);
    }
    for(const x of [left,right]){
      g.detail.quad(at(f,x,y-.06,d+.024),at(f,m,y+rise-.06,d+.024),at(f,m,y+rise+.09,d+.024),at(f,x,y+.09,d+.024),0x55483e);
    }
  }
  function entranceBuilding(g){
    // The small entrance building at the University Avenue drive has no verified tenant.
    const b=g.ctx.plaza.byId.get(1285660152),y=b.pad;
    shell(g.ctx.THREE,g.walls,b,y+4.92);
    for(let i=0;i<4;i++){
      const f=frame(b.ring[i],b.ring[(i+1)%4]);
      box(g.walls,f,-.1,f.width+.1,y+4.73,y+5.14,-.15,.17,0x514a42);
      if(i===1){
        panel(g.detail,f,.3,2.35,y+.12,y+2.65,-.04,0x625e55);
        for(let j=0;j<7;j++)panel(g.detail,f,.43,2.22,y+1.72+j*.106,y+1.77+j*.106,-.056,0x373a3b);
      }
    }
    // Canada Post box, mapped at the north-east corner.
    const f=frame([474.58,-9.64],[475.15,-10.01]),h=g.ctx.ground(474.86,-9.84);
    box(g.detail,f,0,.67,h,h+1.21,-.3,.3,0xb72b32);
    box(g.detail,f,-.02,.69,h+1.20,h+1.29,-.33,.33,0xd82e37);
    panel(g.detail,f,.08,.59,h+.93,h+1.045,.31,0x252829);
    panel(g.detail,f,.01,.66,h+.74,h+.82,.312,0xf0e9da);
  }

  function patio(g,f){
    const y=g.ctx.ground(...f.point(1,3.4));
    const block=(x,x2,b,t,d,d2,col)=>box(g.detail,f,x,x2,y+b,y+t,d,d2,col);
    // Two seating runs on the south side leave a continuous centre aisle.
    for(const [a,b] of [[.18,4.05],[7.88,f.width-.17]]){
      for(const h of [.15,.98])block(a,b,h,h+.055,5,5.06,0x242c2c);
      for(let x=a;x<b;x+=.19)block(x,x+.028,.03,1.015,5,5.05,0x252e2e);
      const x=(a+b)/2;
      block(x-.065,x+.065,.02,.74,3.42,3.55,0x454447);
      block(x-.59,x+.59,.72,.81,3.05,3.95,0x99714a);
      for(const dir of [-1,1]){
        const side=x+dir*.86;
        block(side-.22,side+.22,.44,.5,3.22,3.72,0x77583b);
        for(const z of [3.26,3.66])for(const k of [-.2,.2])
          block(side+k-.017,side+k+.017,.01,dir*k>0?.96:.46,z,z+.04,0x292e30);
        block(side+dir*.2,side+dir*.2+.05,.76,.92,3.24,3.71,0x855f39);
      }
    }
  }
  function directory(g){
    const centre=[696,-116];
    const y=g.ctx.ground(...centre);
    const f=frame([centre[0]-.82,centre[1]-1.63],[centre[0]+.82,centre[1]+1.63]);
    g.ctx.obstacles.push({x:centre[0],z:centre[1],radius:.49});
    const signs=[["140 / 150  University Ave W","clinic"],["LIVE SWITCHBOARD","orange"],
      ["BROWN DONKATSU","brown"],["LK APARTMENTS","ink"],["PIZZA NOVA","green"]];
    box(g.walls,f,1.37,2.28,y-.28,y+2.1,-.26,.26,0x595653);
    box(g.walls,f,0,f.width,y+1.93,y+6.81,-.21,.21,0x303236);
    for(const dir of [f,frame(f.point(f.width),f.point(0))]){
      signs.forEach(([sign,palette],i)=>{
        const bottom=y+2.035+i*.94;
        panel(g.signs,dir,.085,f.width-.085,bottom,bottom+.883,.24,g.art.sign({sign,palette}));
      });
    }
  }

  function build(ctx){
    pave(ctx);
    const T=ctx.THREE,art=artwork(T,ctx.quality);
    const lambert=map=>new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
    const plain=lambert(null),glass=lambert(art.texture),roofing=lambert(shingles(T));
    const lettering=new T.MeshBasicMaterial({map:art.texture,side:T.DoubleSide,toneMapped:false});
    const levels={};
    for(const key of Object.keys(style))levels[key]=blockHeight(ctx,key);
    const groups=[["University Shops",["rail","bend","williams"],1389151535],
      ["University Shops North",["middle","north","pub","xiang","return","kitchen","optical"],1538000962],
      ["Campus Court",["avenue","court","diner","market","east"],555850424]];
    for(const [label,blocks,probe] of groups){
      const g={ctx,art,levels,walls:WaterlooVisibility.batch(T,plain,"Plaza building "+label),
        detail:WaterlooVisibility.batch(T,plain,"Plaza detail "+label),
        signs:panels(T,lettering,"Store signs "+label),print:panels(T,glass,"Shop posters "+label),
        glass:panels(T,glass,"Display windows "+label),roof:panels(T,roofing,"Retail roofs "+label)};
      const built=new Set();
      for(const f of ctx.plaza.parts){
        if(!blocks.includes(f.block))continue;
        if(!built.has(f.way)){
          shell(T,g.walls,f.b,levels[f.block]-.035);built.add(f.way);
        }
        facade(g,f);
        footway(g,f);
        if(f.secondary)continue;
        if(f.way===39606059)gable(g,f,-1.55,f.width+1.25,2.25,0x76665a);
        if(f.way===553610434)gable(g,f,-4.3,f.width+1.7,3.64,0xd6cab9);
        if(f.way===39606016)patio(g,f);
      }
      for(const slope of slopes)if(blocks.includes(slope[0]))roof(g,...slope);
      if(probe===1389151535){
        entranceBuilding(g);
        const stripes=WaterlooVisibility.batch(T,plain,"Plaza parking lines");
        parking(ctx,stripes);stripes.finish(ctx.scene).userData.plazaRange=240;
      }
      if(probe===555850424)directory(g);
      g.walls.finish(ctx.scene);
      g.roof.finish(ctx.scene).castShadow=true;
      g.detail.finish(ctx.scene).userData.plazaRange=135;
      g.signs.finish(ctx.scene).userData.plazaRange=275;
      g.print.finish(ctx.scene).userData.plazaRange=100;
      Object.assign(g.glass.finish(ctx.scene).userData,{landmark:label,glazing:true,
        plazaProbe:ctx.plaza.byId.get(probe),plazaRange:310});
    }
  }
  return {prepare:WaterlooShops.prepare,build};
})();
