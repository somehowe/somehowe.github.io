// Laurel Creek and pond details. Terrain and map collision stay authoritative.
window.WaterlooWater = (() => {
  const campusBridges = new Set([28062283,49302648,145079432]);
  const crown = (bridge,t) => bridge.arch ? .32*4*t*(1-t) : 0;
  function bridge(T,batch,b) {
    const [ax,az]=b.a, [bx,bz]=b.b;
    const dx=bx-ax, dz=bz-az, length=Math.hypot(dx,dz);
    const point=(t,s,y=0)=>[ax+t*dx+dz*s/length,(1-t)*b.y1+t*b.y2+crown(b,t)+y,az+t*dz-dx*s/length];
    const up=new T.Vector3(0,1,0);
    function beam(start,end,w,d,colour){
      const a=new T.Vector3(...start),dir=new T.Vector3(...end).sub(a);
      const center=a.addScaledVector(dir,.5);
      const g=new T.BoxGeometry(w,dir.length(),d);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
      batch.add(g.translate(center.x,center.y,center.z),colour);
    }
    const half=b.width*.5, span=Math.max(4,Math.round(length/1.65)), n=span*3;
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n;
      batch.quad(point(u,half),point(v,half),point(v,-half),point(u,-half),i%3===1?"#b2a99a":"#b9b2a3");
      for(const side of [-1,1]){
        const x=side*half;
        batch.quad(point(u,x,-.33),point(v,x,-.33),point(v,x),point(u,x),"#716a5f");
        beam(point(u,x,1.02),point(v,x,1.02),.132,.118,"#867664");
        if(i%3===0){
          beam(point(u,x*.95,-.05),point(u,x,1.03),.076,.076,"#a4aba7");
          for(let row=1;row<=5;row++){
            const h=row*.158;
            beam(point(u,x*(.95+.05*h),h),point((i+3)/n,x*(.95+.05*h),h),.027,.027,"#a7b1ad");
          }
        }
      }
    }
    for(const s of [-half,half])beam(point(1,s*.95,-.05),point(1,s,1.03),.076,.076,"#a4aba7");
  }
  function banks(ctx) {
    const {THREE:T,scene,world,ground,blocked,stairs}=ctx;
    const groups=new Map(), o=new T.Object3D();
    let seed=15937;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const grass=new T.BufferGeometry(),vertices=[],colours=[];
    // One 3D tuft reused across both banks. Warmer, lighter tips over dark bases.
    for(let i=0;i<14;i++){
      const angle=rand()*6.283,x=Math.cos(angle),z=Math.sin(angle);
      const h=.31+rand()*.68,w=.017+rand()*.024,r=rand()*.31;
      vertices.push(x*r-z*w,-.13,z*r+x*w,x*r+z*w,-.13,z*r-x*w,x*(r+.19),h,z*(r+.19));
      colours.push(.3,.34,.19,.38,.47,.19,1,.92,.65);
    }
    grass.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    grass.setAttribute("color",new T.Float32BufferAttribute(colours,3));
    grass.computeVertexNormals();
    const stone=new T.IcosahedronGeometry(1,0);
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const rock=new T.MeshStandardMaterial({roughness:.95});
    const paths=[];
    for (const p of world.paths) {
      if(p.type==="water"||p.tunnel==="yes")continue;
      for(let i=1;i<p.points.length;i++){
        const [x,z]=p.points[i-1], [u,v]=p.points[i];
        if(x< -830||x>370||z< -300||z>770)continue;
        const dx=u-x,dz=v-z;
        paths.push({x,z,dx,dz,sq:dx*dx+dz*dz||1,w:(p.width||2.5)*.5+.55});
      }
    }
    function spawn(x,z,wet=false) {
      if(blocked(x,z,.1))return;
      for(const p of paths) {
        if(Math.abs(p.x-x)>Math.abs(p.dx)+p.w||Math.abs(p.z-z)>Math.abs(p.dz)+p.w)continue;
        const q=Math.min(1,Math.max(0,((x-p.x)*p.dx+(z-p.z)*p.dz)/p.sq));
        if((x-p.x-p.dx*q)**2+(z-p.z-p.dz*q)**2 < p.w*p.w)return;
      }
      const isRock=!wet && rand()<.138;
      const key=(isRock?10000:0)+Math.floor(x/256)*100+Math.floor(z/230);
      if(!groups.has(key))groups.set(key,{isRock,items:[]});
      const size=isRock?.14+rand()*.34:.42+rand()*1.05;
      o.position.set(x,ground(x,z)+.04,z);
      o.rotation.set(isRock?.5*rand():0,rand()*6.283,0);
      o.scale.set(size*(isRock?1.5:1),size*(isRock?.66:wet?1.7:1),size);
      o.updateMatrix();
      const palette=isRock?["#817563","#756f66","#a39c8d"]:wet?
        ["#af9948","#96834e","#747a3d"]:["#768e42","#829847","#9caa54","#6b8846"];
      groups.get(key).items.push([o.matrix.clone(),palette[Math.floor(rand()*palette.length)]]);
    }
    function scatter(line,closed,width,wet) {
      for(let i=0;i<line.length-(closed?0:1);i++){
        const [x,z]=line[i],[u,v]=line[(i+1)%line.length];
        const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
        for(let j=0;j<len;j+=.34+rand()*.59){
          const a=x+dx*j/len,b=z+dz*j/len;
          if(a< -765||a>292||b< -265||b>710)continue;
          for(const side of (closed?[1]:[-1,1])){
            if(rand()<.23)continue;
            const offset=(closed?(rand()-.5)*1.35:width/2+rand()*1.14-.34)*side;
            spawn(a+dz*offset/len,b-dx*offset/len,wet);
          }
        }
      }
    }
    for(const p of world.paths)
      if(p.name==="Laurel Creek"&&p.type==="water"&&!p.tunnel)scatter(p.points,false,p.width||6,false);
    for(const p of world.areas)
      if([39945662,39945821,421341888].includes(p.id))scatter(p.ring,true,0,p.id===421341888);
    for(const {isRock,items} of groups.values()){
      const mesh=new T.InstancedMesh(isRock?stone:grass,isRock?rock:mat,items.length);
      items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c));});
      mesh.name="Creek banks";mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
    }
  }

  function streams(T,batch,world,height) {
    for(const p of world.paths){
      if(p.type!=="water"||p.name!=="Laurel Creek"||p.tunnel)continue;
      for(let i=1;i<p.points.length;i++){
        const [x,z]=p.points[i-1],[u,v]=p.points[i],dx=u-x,dz=v-z;
        if(x< -850||x>800||z< -450||z>850)continue;
        const length=Math.hypot(dx,dz),count=Math.ceil(length/2.15);
        const side=(p.width||6)*.51;
        const at=(t,d)=>{
          const a=x+t*dx, b=z+t*dz;
          const ax=a+dz/length*d,bz=b-dx/length*d;
          return [ax,Math.max(height(a,b)+.089,height(ax,bz)+.072),bz];
        };
        for(let j=0;j<count;j++){
          const l=(j-.22)/count,r=(j+1.22)/count;
          batch.quad(at(l,side),at(r,side),at(r,-side),at(l,-side),"#32514b");
        }
      }
    }
  }
  function shade(campus,sky,profile,north,south) {
    const mesh=campus.group.getObjectByName("water");
    if(!mesh)return;
    const m=mesh.material;
    m.transparent=false;m.opacity=1;m.depthWrite=true;
    m.customProgramCacheKey=()=>"waterloo-water-ripples";
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{uCampusTime:sky.uTime,uColour:sky.uHorizon,
        uHigh:sky.uMiddle,uSolar:sky.uSunDirection,uRipple:sky.uClouds,uView:{value:profile},uMid:{value:north},uLow:{value:south}});
      shader.vertexShader="varying vec3 vWater;\n"+shader.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\nvWater=position;");
      shader.fragmentShader="varying vec3 vWater; uniform float uCampusTime; uniform vec3 uColour,uHigh,uSolar; uniform sampler2D uRipple,uView,uMid,uLow;\n"+
        shader.fragmentShader.replace("#include <opaque_fragment>",[
          "vec2 uv=vWater.xz; float t=uCampusTime;",
          "vec3 eye=normalize(vWater-cameraPosition);",
          "float wave1=texture2D(uRipple,uv*vec2(.024,.087)+t*vec2(.007,.014)).r-.7;",
          "float wave2=texture2D(uRipple,uv*vec2(.067,.035)-t*vec2(.007,.005)).r-.7;",
          "vec3 n=normalize(vec3(.19*wave2,1.,.26*wave1));",
          "vec3 r=reflect(eye,n); float fresnel=pow(1.-clamp(-eye.y,0.,1.),4.);",
          "vec3 sky=mix(uColour,uHigh,smoothstep(.03,.64,r.y));",
          "vec2 uvR=vec2(atan(r.z,r.x)/6.283185+.5,asin(clamp(r.y,-1.,1.))/3.141593+.5);",
          "vec4 bank=textureLod(uView,uvR,1.2);",
          "float lake=1.-smoothstep(22.,66.,distance(uv,vec2(-143.,69.)));",
          "vec4 creek=mix(textureLod(uMid,uvR,.74),textureLod(uLow,uvR,.74),smoothstep(160.,335.,uv.y));",
          "bank=mix(creek,bank,lake);float profileWeight=1.-smoothstep(96.,228.,abs(uv.x+93.));",
          "vec3 env=mix(sky,bank.rgb*uColour,profileWeight*bank.a);",
          "float shadows=.55+.16*wave2+.13*wave1;",
          "outgoingLight=mix(outgoingLight*shadows,env*(.53+.10*wave1),.22+.70*fresnel);",
          "outgoingLight+=uColour*pow(max(dot(r,uSolar),0.),460.)*.53;",
          "#include <opaque_fragment>"
        ].join("\n"));
    };
  }
  return {campusBridges,crown,bridge,build:banks,streams,shade};
})();
