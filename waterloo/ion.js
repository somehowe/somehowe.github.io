// Station-specific geometry. The track, platform outlines and boarding logic
// remain owned by the transit system. Local z runs toward Conestoga.
window.WaterlooION = (() => {
  const steel="#889394", dark="#30363b", bright="#e0e1dc", blue="#165595";
  // Keep the track bed continuous over the steep east embankment. HRDEM
  // transects put the platform at ~4.05 m and both rails near 3.68 m.
  // The 4 m low-pass terrain otherwise bleeds the bank onto the track.
  function grade(height) {
    const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
    return (x,z)=>{
      const y=height(x,z);
      if(x<169||x>291||z< -261||z> -125)return y;
      const dx=x-229.06,dz=z+192.5;
      const u=dx*.81915-dz*.57358,along=-dx*.57358-dz*.81915;
      const weight=(1-ease((Math.abs(u)-5.52)/3.45))*
        (1-ease((Math.abs(along)-43)/19));
      if(weight===0)return y;
      const base=3.515+.06*ease((along-35)/18)-.08*ease((-along-34)/16);
      // Taper down to the paths beyond the ends of the platform.
      const ramp=Math.max(0,1-Math.abs(Math.abs(along)-39)/7.5);
      const crest=base+ramp*(4.05-base)*(1-ease((Math.abs(u)-.91)/1.25));
      return y+weight*(crest-y);
    };
  }
  function prepare({world,buildings,obstacles}) {
    for (const b of buildings) {
      if(b.tags?.railway!=="signal_box")continue;
      b.height=b.id===894436107?3.32:3.3;
      b.skipRendering=true;
      const original=world.buildings.find(v=>v.id===b.id);
      if(original)original.height=b.height;
    }
    // Narrow island furnishings leave passages on either side. Use the same
    // offsets as the mesh so the free camera and pedestrian can pass.
    for (const [along,radius] of [[-9,.27],[3,.14],[8,.14],[13,.14],[18,.14],[23,.14],[28,.14]])
      obstacles.push({x:229.06-.574*along,z:-192.5-.819*along,radius});
    for(let i=-2.4;i<=1.3;i+=.4)
      obstacles.push({x:229.06-.574*i,z:-192.5-.819*i,radius:.25});
  }
  function signalBoxes(batches,buildings,box){
    for(const b of buildings) {
      if(b.tags?.railway!=="signal_box") continue;
      const verts=b.ring, edges=verts.map((p,i)=>{
        const q=verts[(i+1)%verts.length],x=q[0]-p[0],z=q[1]-p[1];
        return {len:Math.hypot(x,z),yaw:Math.atan2(x,z)};
      }).sort((a,b)=>b.len-a.len);
      const x=(b.bounds[0]+b.bounds[2])/2,z=(b.bounds[1]+b.bounds[3])/2;
      const {len,yaw}=edges[0], width=edges.at(-1).len;
      box(batches,x,b.pad+1.47,z,width,3.45,len,yaw,"#b8b7aa");
      box(batches,x,b.pad+3.22,z,width+.2,.18,len+.18,yaw,"#a5aeab");
      for(const side of [-1,1]){
        const angle=yaw+Math.PI*.5;
        box(batches,x+Math.sin(angle)*side*width*.5,b.pad+.2,z+Math.cos(angle)*side*width*.5,
          .08,.36,len,yaw,"#818787");
      }
    }
  }
  function station(T,group,solid,glass,deck,yaw,box,bar){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const point=(u,y,z)=>[229.06+c*u+s*z,deck+y,-192.5-s*u+c*z];
    const beam=(u,y,z,w,h,l,paint)=>box(solid,...point(u,y,z),w,h,l,yaw,paint);
    const column=(u,z,start,end,r,col)=>bar(solid,point(u,start,z),point(u,end,z),r,col);
    const texture=(w,h,draw)=>{
      const canvas=document.createElement("canvas");
      canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d");
      ctx.textAlign="center";ctx.textBaseline="middle";draw(ctx);
      const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
      return new T.MeshStandardMaterial({map:t,roughness:.34,metalness:.07});
    };
    function label(mat,u,y,z,w,h,side){
      const sign=new T.Mesh(new T.PlaneGeometry(w,h),mat);
      sign.position.set(...point(u,y,z));
      sign.rotation.y=yaw+Math.PI/2*side;
      sign.receiveShadow=true;group.add(sign);
    }
    const wall=texture(1024,1280,ctx=>{
      const panels=["#e0e5df","#6d8188","#c8d0c9","#d1d7d3","#404951",
        "#25435b","#b6c6ce","#455668","#e7e7d8","#263847",
        "#68878e","#587285","#20384d","#505e68","#1b3141",
        "#434b52","#8ca5ad","#565f65","#293944","#0e1d2a",
        "#313b41","#596065","#858d8d","#323f49","#1c252d"];
      ctx.fillStyle="#9aa2a3";ctx.fillRect(0,0,1024,1280);
      for(let i=0;i<25;i++){
        const x=i%5*204.8,y=Math.floor(i/5)*256;
        ctx.fillStyle=panels[i];ctx.fillRect(x+1,y+1,202.8,254);
        for(const u of [9,195])for(const v of [9,247]){
          ctx.fillStyle="#c8d1cf";ctx.beginPath();ctx.arc(x+u,y+v,3.5,0,Math.PI*2);ctx.fill();
        }
      }
      ctx.shadowColor="#0a1219";ctx.shadowOffsetX=5;ctx.shadowOffsetY=10;ctx.shadowBlur=7;
      ctx.font="bold 79px Arial";ctx.lineWidth=12;ctx.strokeStyle="#141b20";ctx.fillStyle="#fff";
      for(const [name,y] of [["University of",98],["Waterloo",190]]){
        ctx.strokeText(name,512,y,587);ctx.fillText(name,512,y,587);
      }
      ctx.font="italic 900 70px Arial";ctx.fillStyle="#357cbc";ctx.fillText("ION",101,101,162);ctx.fillText("GRT",920,101,162);
    });
    const small=texture(1024,108,ctx=>{
      ctx.fillStyle="#21262b";ctx.fillRect(0,0,1024,108);ctx.fillStyle="#f4f4f1";
      ctx.font="600 66px Arial";ctx.fillText("University of Waterloo",512,57,940);
    });
    const screens=texture(512,128,ctx=>{
      ctx.fillStyle="#1a2124";ctx.fillRect(0,0,512,128);ctx.fillStyle="#f2eee3";
      ctx.font="bold 44px Arial";ctx.fillText("301   ION",256,64);
    });
    beam(0,2.62,-.55,.49,5.24,4.5,steel);
    for(const side of [-1,1]){
      label(wall,side*.251,2.62,-.55,4.48,5.21,side);
      label(small,side*1.36,2.79,7.4,4.14,.43,side);
      label(screens,side*1.29,2.77,22.4,1.8,.45,side);
    }
    // The north end carries the canopy. The south end is an open platform.
    beam(0,3.11,14.85,3.15,.125,26.2,"#48565d");
    beam(0,3.23,14.85,3.06,.11,26.12,"#708890");
    for(const u of [-1.57,1.57])beam(u,3.10,14.85,.09,.19,26.35,steel);
    for(let z=1.8;z<28.5;z+=1.31)beam(0,3.31,z,3.18,.055,.065,"#b7c0be");
    for(let z=3;z<=28;z+=5){
      column(0,z,0,3.15,.105,steel);
      beam(0,2.97,z,3.17,.12,.13,steel);
      for(const u of [-1,1])bar(solid,point(0,2.55,z),point(u*1.36,3.04,z),.04,steel);
    }
    for(const z of [6.5,14.2,22.25]){
      const addGlass=(u,v,w,h,len)=>{
        const g=new T.BoxGeometry(w,h,len);
        g.rotateY(yaw);g.translate(...point(u,1.41,v));glass.push(g);
      };
      addGlass(0,z,.05,2.65,5.7);
      for(const end of [-1,1]){
        addGlass(0,z+2.85*end,1.3,2.65,.055);
        for(const u of [-.65,.65])beam(u,1.4,z+2.85*end,.075,2.8,.075,steel);
        beam(0,1.08,z+2.86*end,1.3,.044,.06,bright);
      }
      for(const u of [-1,1]){
        beam(.38*u,.47,z,.43,.095,3.28,"#296d7e");
        beam(.14*u,.76,z,.074,.36,3.28,"#397d8b");
        for(const q of [-1,0,1])beam(.35*u,.24,z+q,.11,.48,.14,steel);
      }
      for(const q of [-2.85,0,2.85])beam(0,1.39,z+q,.067,2.78,.071,steel);
      beam(0,1.05,z,.061,.037,5.7,bright);
    }
    for(const z of [-9.15,30.1]){
      beam(0,.91,z,.66,1.82,.66,"#49545b");
      beam(0,1.86,z,.72,.15,.72,blue);
      for(const sign of [-1,1]){
        beam(sign*.335,1.3,z,.028,.42,.47,"#161f21");
        beam(sign*.35,1.31,z,.028,.33,.37,"#95bdc5");
        beam(sign*.35,.88,z,.026,.13,.16,"#c1b65e");
      }
    }
    for(const z of [-14.9,32.6]){
      column(0,z,0,1.12,.063,steel);
      beam(0,1.19,z,.19,.31,.22,blue);
      beam(0,1.35,z,.19,.05,.22,"#96b945");
    }
  }
  // Restrict sky and highlight reflections to tinted vehicle glazing. The
  // winding of the windshield and doors follows the five articulated bodies.
  function glazing(material,sky) {
    material.customProgramCacheKey=()=>"ion-coach-glazing-v1";
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{uCloud:sky.uClouds,uHorizon:sky.uHorizon,
        uMiddle:sky.uMiddle,uLight:sky.uSunDirection,uClock:sky.uTime});
      shader.vertexShader="varying vec3 vTrain; varying float vHeight;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\nvTrain=(modelMatrix*vec4(position,1.)).xyz;vHeight=position.y;");
      shader.fragmentShader="varying vec3 vTrain; varying float vHeight; uniform sampler2D uCloud; uniform vec3 uHorizon,uMiddle,uLight; uniform float uClock;\n"+
        shader.fragmentShader.replace("#include <opaque_fragment>",[
          "vec3 nv=inverseTransformDirection(normal,viewMatrix);",
          "vec3 v=normalize(vTrain-cameraPosition);",
          "vec3 ray=reflect(v,nv);",
          "float pane=(1.-smoothstep(.085,.16,vColor.b))*smoothstep(.004,.018,vColor.b-vColor.r);",
          "pane*=smoothstep(1.05,1.23,vHeight)*(1.-smoothstep(2.76,2.82,vHeight));",
          "float fresnel=pow(1.-abs(dot(v,nv)),3.);",
          "vec2 uv=ray.xz*vec2(.094,.13)/max(.063,ray.y+.045)+vec2(.00041,.00017)*uClock+vec2(.35,.215);",
          "vec4 cloud=texture2D(uCloud,uv);",
          "vec3 sky=mix(uHorizon,uMiddle,smoothstep(.08,.67,ray.y));",
          "sky=mix(sky,uHorizon*cloud.r,cloud.a);",
          "float horizon=texture2D(uCloud,ray.xz*vec2(.47,1.97)).a;",
          "sky*=.11+.89*smoothstep(-.04,.14,ray.y-.135*horizon);",
          "outgoingLight+=pane*sky*(.092+.28*fresnel);",
          "outgoingLight+=pane*pow(max(0.,dot(uLight,ray)),200.)*.36;",
          "#include <opaque_fragment>"
        ].join("\n"));
    };
  }
  return {prepare,grade,build(){},station,signalBoxes,glazing};
})();
