// OSM features stay in the downloadable world data. Orientations are estimated
// from the closest mapped way unless a survey bearing was provided.
window.WaterlooGrounds = (() => {
  const compass = "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW".split(" ");
  const pavement = new Set(["footway","cycleway","path","pedestrian","steps"]);
  const roads = new Set(["primary","tertiary","secondary","residential","service","unclassified","living_street","secondary_link","tertiary_link"]);
  const measured = [[130,203,220,259],[-109,-150,-69,-76],[-182,-46,-143,-25],[286,-230,347,-193]];
  const custom = (x,z) => measured.some(([a,b,c,d]) => x>a && x<c && z>b && z<d);
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  function indexPaths(world) {
    const cells = new Map();
    const bin = v => Math.floor(v/28);
    for (const way of world.paths) {
      const road = roads.has(way.type);
      if ((!road && !pavement.has(way.type)) || way.tunnel==="yes") continue;
      for(let j=1;j<way.points.length;j++) {
        const [x,z]=way.points[j-1], [u,v]=way.points[j];
        const dx=u-x, dz=v-z, len=Math.hypot(dx,dz);
        if(len<.15) continue;
        const edge={x,z,dx:dx/len,dz:dz/len,len,road,width:way.width||3};
        for(let a=bin(Math.min(x,u)-16);a<=bin(Math.max(x,u)+16);a++)
          for(let b=bin(Math.min(z,v)-16);b<=bin(Math.max(z,v)+16);b++){
            const key=a*4096+b;
            if(!cells.has(key)) cells.set(key,[]);
            cells.get(key).push(edge);
          }
      }
    }
    return (x,z,road) => {
      let best=null, d=16;
      for(const e of cells.get(bin(x)*4096+bin(z))||[]){
        if(e.road!==road) continue;
        const along=clamp((x-e.x)*e.dx+(z-e.z)*e.dz,0,e.len);
        const a=e.x+along*e.dx-x, b=e.z+along*e.dz-z, dist=Math.hypot(a,b);
        if(dist<d){d=dist; best={...e,d,a,b};}
      }
      return best;
    };
  }
  // The campus panels are schematics, redrawn at runtime from the local map.
  // No map tiles, logos or University photographs are used as textures.
  function signTexture(T,world,board) {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=512;
    const ctx=canvas.getContext("2d");
    if(!board){
      ctx.fillStyle="#b5231e";ctx.fillRect(0,0,512,512);
      ctx.strokeStyle="#fff";ctx.lineWidth=13;
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const a=Math.PI*(i+.5)/4;
        ctx.lineTo(256+258*Math.cos(a),256+258*Math.sin(a));
      }
      ctx.closePath();ctx.stroke();
      ctx.fillStyle="#fff";ctx.font="bold 175px Arial";ctx.textAlign="center";
      ctx.fillText("STOP",256,319,386);
    }else{
      const {x,z,name}=board;
      ctx.fillStyle="#e9eadd";ctx.fillRect(0,0,512,512);
      ctx.save();ctx.translate(256-x,282-z);
      for(const p of world.paths){
        if(p.tunnel||p.points.length<2)continue;
        ctx.beginPath();for(const point of p.points)ctx.lineTo(...point);
        ctx.lineWidth=Math.max(1.5,p.width||2.5);
        ctx.strokeStyle=p.type==="water"?"#63b0c0":roads.has(p.type)?"#949c9c":"#fff";ctx.stroke();
      }
      for(const b of world.buildings){
        if(b.part)continue;
        ctx.beginPath();for(const point of b.ring)ctx.lineTo(...point);
        ctx.fillStyle="#626c70";ctx.fill();
        if(!b.short||b.short.length>4 || !b.bounds)continue;
        const [l,t,r,d]=b.bounds;if(r-l<20||d-t<10)continue;
        ctx.font="bold 11px Arial";ctx.textAlign="center";ctx.fillStyle="#fff";
        ctx.fillText(b.short,(l+r)*.5,(t+d)*.5+3);
      }
      ctx.beginPath();ctx.arc(x,z,9,0,Math.PI*2);ctx.fillStyle="#d8472d";ctx.fill();
      ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.stroke();
      ctx.restore();ctx.fillStyle="#1f2324";ctx.fillRect(0,0,512,87);
      ctx.font="bold 35px Arial";ctx.fillStyle="#fcfcf7";ctx.fillText(name,17,57,475);
      ctx.fillStyle="#f6c940";ctx.fillRect(0,87,512,9);
    }
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;return texture;
  }
  function stopSigns(T,scene,world,near,ground,add){
    // OSM stop nodes sit on the travel line. Derive right-hand verge positions
    // from way order and the mapped forward, backward or both direction tag.
    const faces=[], frame=new T.CylinderGeometry(.5,.5,1,8,1,false,Math.PI/8);
    for(const [kind,x,z,id,tags] of world.furniture||[]) {
      if(kind!=="stop")continue;
      const road=near(x,z,true);
      if(!road||road.d>road.width*.5+3)continue;
      for(const dir of tags.direction==="both"?[1,-1]:[tags.direction==="backward"?-1:1]){
        const {dx,dz}=road, side=road.d<1?(road.width*.5+.57)*dir:0;
        const a=x-dz*side, b=z+dx*side, base=ground(a,b);
        const yaw=Math.atan2(-dx*dir,-dz*dir);
        add(frame,a,base+1.225,b,.066,2.69,.066,yaw,"#a5a7a1");
        add(frame,a,base+2.32,b,.79,.041,.79,yaw,"#bcbfbb",Math.PI*.5);
        const o=new T.Object3D();
        o.rotation.y=yaw;o.position.set(a-.023*dx*dir,base+2.32,b-.023*dz*dir);o.updateMatrix();
        faces.push(o.matrix);
      }
    }
    if(!faces.length)return;
    const panel=new T.CircleGeometry(.396,8,Math.PI/8);
    const mesh=new T.InstancedMesh(panel,new T.MeshLambertMaterial({map:signTexture(T,world)}),faces.length);
    faces.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.name="Mapped campus furniture";
    mesh.computeBoundingSphere();mesh.receiveShadow=true;scene.add(mesh);
    return frame;
  }
  function build({THREE:T,world,scene,ground,blocked,obstacles}) {
    const near=indexPaths(world), tiles=new Map();
    const mat=new T.MeshStandardMaterial({roughness:.78,metalness:.12});
    const cube=new T.BoxGeometry(), pole=new T.CylinderGeometry(.44,.5,1,8);
    const steel="#414948", silver="#9ea7a3", bronze="#443c36";
    const o=new T.Object3D();
    const add=(g,x,y,z,w,h,d,angle,colour,pitch=0)=>{
      const key=Math.floor((x+90)/300)*100+Math.floor((z+80)/300)+(g===pole?10000:g===cube?0:20000);
      if(!tiles.has(key))tiles.set(key,{geo:g,items:[]});
      o.position.set(x,y,z); o.rotation.set(pitch,angle,0,"YXZ"); o.scale.set(w,h,d); o.updateMatrix();
      tiles.get(key).items.push([o.matrix.clone(),colour]);
    };
    stopSigns(T,scene,world,near,ground,add);
    world.crosswalks=[];
    const footprints=[];
    for(const [kind,x,z,id,tags] of world.furniture||[]) {
      if(kind==="stop" || (kind==="board" && tags.name==="Peter Russell Rock Garden"))continue;
      const road=near(x,z,true), walk=near(x,z,false);
      if(kind==="crossing"){
        if(road && road.d<.9)
          world.crosswalks.push({x,z,angle:Math.atan2(road.dz,road.dx),width:road.width,mark:tags["crossing:markings"],tactile:tags.tactile_paving==="yes"});
        continue;
      }
      if(custom(x,z) || blocked(x,z,.12))continue;
      const e=kind==="street_lamp"?road||walk:walk||road;
      if(!e) continue;
      const direction=compass.indexOf(tags.direction);
      const deg=direction!==-1?direction*22.5:parseFloat(tags.direction);
      const yaw=Number.isFinite(deg)?Math.PI-deg*Math.PI/180:Math.atan2(e.a,e.b);
      const c=Math.cos(yaw),s=Math.sin(yaw),y=ground(x,z);
      function part(u,v,h,w,d,l,col,g=cube,pitch=0){
        add(g,x+c*u+s*h,y+v,z-s*u+c*h,w,d,l,yaw,col,pitch);
      }
      function post(u,h,top,width,col=steel,bottom=-.12){
        part(u,(bottom+top)/2,h,width,top-bottom,width,col,pole);
      }
      function obstacle(u,radius) {
        const px=x+c*u,pz=z-s*u;
        if(walk && walk.d<walk.width*.45+radius) return;
        obstacles.push({x:px,z:pz,radius});
      }
      if(kind==="bench"){
        const width=clamp((+tags.seats||3)*.58,1.25,2.6);
        const finish=tags.colour==="red"?"#95362a":tags.material==="steel"?steel:"#896043";
        for(let j=-2;j<=2;j++)part(0,.46,j*.093,width,.055,.082,finish);
        if(tags.backrest!=="no") for(let j=0;j<4;j++)part(0,.61+j*.091,-.226-j*.02,width,.078,.053,finish);
        for(const dir of [-1,1]){
          const a=dir*width*.36;
          part(a,.21,0,.065,.6,.37,steel);
          part(a,.68,-.228,.05,tags.backrest==="no"?.025:.49,.064,steel);
          part(a,.025,0,.17,.055,.54,steel);
          obstacle(a,.26);
        }
        obstacle(0,.24);
      } else if(kind==="street_lamp"){
        const tall=tags.material==="concrete"||road && road.d<road.width*.5+2;
        const height=tall?8.5:4.65, arm=tall?1.65:.42, shade=tags.material==="concrete"?"#98958c":bronze;
        post(0,0,height,tall?.21:.115,shade);
        post(0,0,.34,.28,steel);
        part(0,height-.09,arm*.5,.089,.085,arm,shade);
        part(0,height-.1,arm,.33,.13,tall?.84:.56,steel);
        part(0,height-.177,arm,.28,.041,tall?.73:.47,"#fbefd1");
        obstacle(0,.1);
      } else if(kind==="bicycle_parking"){
        const amount=id===703900432?2:clamp(Math.round((+tags.capacity||8)/2),1,10);
        for(let i=0;i<amount;i++){
          const u=(i-(amount-1)/2)*.82;
          const dx=x+c*u,dz=z-s*u;
          if(blocked(dx,dz,.18)||Math.abs(ground(dx,dz)-y)>.19)continue;
          const path=near(dx,dz,false);
          if(path && path.d<path.width*.47)continue;
          for(const v of [-.35,.35])post(u,v,.79,.052,silver);
          part(u,.775,0,.054,.058,.73,silver);
          obstacle(u,.24);
        }
      } else if(kind==="waste_basket"){
        post(0,0,.87,.58,steel);
        post(0,0,.92,.63,"#232828",.81);
        post(0,0,1.09,.65,steel,1.025);
        part(0,.94,-.24,.15,.22,.06,steel);
        obstacle(0,.3);
      } else if(kind==="board") {
        for(const a of [-.51,.51])post(a,0,1.92,.068);
        part(0,1.32,0,1.06,1.18,.065,steel);
        const panel=new T.Mesh(new T.PlaneGeometry(.96,.96),
          new T.MeshLambertMaterial({map:signTexture(T,world,{x,z,name:tags.name||"University of Waterloo"})}));
        panel.position.set(x+.036*s,y+1.32,z+.036*c);
        panel.rotation.y=yaw;panel.receiveShadow=true;scene.add(panel);
        part(0,1.86,.04,1,.09,.012,"#eebc3c");
      } else if(kind==="bicycle_repair_station"){
        post(0,0,1.18,.21,"#8e4231");
        part(0,1.18,0,.55,.08,.12,steel);
      }
      if(kind!=="stop")footprints.push([x,z,kind==="bench"?1.2:.64]);
    }
    world.contactPoints=footprints;
    for(const [,type,points] of world.fences||[]) {
      for(let i=1;i<points.length;i++) {
        const [x,z]=points[i-1],[u,v]=points[i];
        const dx=u-x,dz=v-z, len=Math.hypot(dx,dz), count=Math.ceil(len/2.5);
        for(let j=0;j<count;j++) {
          const a=x+dx*j/count,b=z+dz*j/count;
          const at=near(a,b,false);
          if(at && at.d<at.width/2+.65 || blocked(a,b,.1)) continue;
          const h=ground(a,b), delta=ground(a+dx/count,b+dz/count)-h;
          const height=type==="chain_link"?1.95:1.2;
          const paint=type==="wood"?"#72563b":"#52605c";
          add(pole,a,h+height/2-.06,b,.078,height+.15,.078,0,paint);
          for(const m of [.16,.55,.97]){
            add(cube,a+dx/(2*count),h+height*m+delta/2,b+dz/(2*count),.044,.052,
              Math.hypot(len/count,delta),Math.atan2(dx,dz),paint,-Math.atan2(delta,len/count));
          }
        }
      }
    }
    for(const {geo,items} of tiles.values()){
      const mesh=new T.InstancedMesh(geo,mat,items.length);
      mesh.name="Mapped campus furniture";
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.computeBoundingSphere();
      scene.add(mesh);
    }
  }

  function surface(ctx,world,bounds,sx,sy){
    const [left,top,right,bottom]=bounds;
    ctx.save();
    ctx.setTransform(sx,0,0,sy,-left*sx,-top*sy);
    for(const {x,z,angle,width,mark,tactile} of world.crosswalks||[]){
      if(x<left-12||x>right+12||z<top-12||z>bottom+12)continue;
      ctx.save();ctx.translate(x,z);ctx.rotate(angle);
      ctx.fillStyle="#deded5";
      if(mark!=="zebra")for(const s of [-1,1])ctx.fillRect(1.52*s-.08,-width/2,.16,width);
      if(!["lines","surface","dots"].includes(mark))
        for(let i=-width/2+.3;i<width/2-.2;i+=.86)ctx.fillRect(-1.4,i,2.8,.33);
      if(tactile){
        ctx.fillStyle="#c19e4c";
        for(const s of [-1,1])ctx.fillRect(-.95,(width/2+.36)*s-.25,1.9,.5);
      }
      ctx.restore();
    }
    // Broad building contact occlusion in both atlases. The finer local pass
    // fades at the atlas margin, including when real-time shadows are off.
    ctx.lineJoin="round";
    for(const b of world.buildings){
      if(b.part || b.minHeight>=2.4 || b.ring.length<3)continue;
      const [a,c,d,e]=b.bounds;
      if(d<left-6||e<top-6||a>right+6||c>bottom+6)continue;
      ctx.beginPath();
      for(const p of [b.ring,...(b.holes||[])]){
        if(!p.length)continue;
        ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);ctx.closePath();
      }
      for(const [width,colour] of [[7,"rgba(35,43,59,.048)"],[3.6,"rgba(30,38,48,.072)"],[1.45,"rgba(24,31,40,.12)"],[.56,"rgba(16,22,27,.15)"]]){
        ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke();
      }
    }
    if(sx>2)for(const [x,z,r] of world.contactPoints||[]){
      if(x<left-2||x>right+2||z<top-2||z>bottom+2)continue;
      const g=ctx.createRadialGradient(x,z,0,x,z,r);
      g.addColorStop(0,"rgba(21,29,32,.38)");g.addColorStop(1,"rgba(21,29,32,0)");
      ctx.fillStyle=g;ctx.fillRect(x-r,z-r,2*r,2*r);
    }
    ctx.restore();
  }
  return {build,surface};
})();
