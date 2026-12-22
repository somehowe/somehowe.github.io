// Fitted hair surfaces and combed, tapered strands for the family figures.
// A single vertex-painted mesh carries all the shades of each hairstyle.
export function locksFor({style,T,put,ball,xform,V,hair,locks,gold}) {
  const {sin,cos,PI,abs,sqrt,pow,min,max,exp}=Math, tau=2*PI;
  const clamp=t=>min(1,max(0,t)), smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const mix=(a,b,t)=>a+(b-a)*t, bell=(x,d)=>exp(-((x/d)**2));
  const mom=style==='berry', long=style==='braid', blonde=style==='blonde', bald=style==='pine';
  const width={berry:.704,braid:.653,blonde:.659,pine:.736,curls:.663}[style];
  const root=new T.Color(hair),light=new T.Color(locks);
  if(mom)root.lerp(new T.Color(0x77583b),.44);
  if(blonde)light.lerp(new T.Color(0xfff3c7),.46);
  if(bald)light.lerp(new T.Color(0xe1e0db),.39);
  const shade=(f,gain=1)=>root.clone().lerp(light,clamp(f)).multiplyScalar(gain);
  let seed=style.charCodeAt(0)*321+style.length;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const signed=()=>rnd()*2-1;
  const xyz=[],rgb=[],indices=[];
  function grid(across,along,reverse,point) {
    const start=xyz.length/3;
    for(let j=0;j<=along;j++)for(let i=0;i<=across;i++) {
      const [p,c]=point(i/across,j/along);
      if(p.y< -1.12)p.y=-1.12-.109*Math.tanh((-1.12-p.y)/.109);
      xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);
      if(i===across||j===along)continue;
      const a=start+j*(across+1)+i,b=a+1,d=b+across,e=d+1;
      if(reverse)indices.push(a,d,b,b,d,e);
      else indices.push(a,b,d,b,e,d);
    }
  }
  // The cross section of each foreground lock is a flattened, fluted lens.
  // Its wide axis follows the surface instead of spinning around sharp bends.
  function lock(points,radius,thickness,normal,paint,count=22,segments=10,glints=0){
    const curve=new T.CatmullRomCurve3(points);
    let centre,across,axis,scale;
    const phase=signed()*PI;
    function sample(a,t,init,raise=0){
      if(init){
        centre=curve.getPoint(t);
        const tangent=curve.getTangent(t);
        across=V().crossVectors(normal(centre,t),tangent).normalize();
        axis=V().crossVectors(tangent,across).normalize();
        scale=max(.006,radius(t));
      }
      const k=sin(4*a+t*2+phase)+.59*sin(6*a-1.1*t);
      const w=scale*(1+.093*k)+raise;
      const p=centre.clone().addScaledVector(across,w*cos(a)).addScaledVector(axis,w*thickness*sin(a));
      return [p,paint(t,a,k)];
    }
    grid(segments,count,false,(u,t)=>sample(tau*u,t,u===0));
    for(let j=0;j<glints;j++){
      const a0=.49+2.23*(j+.15+.61*rnd())/glints,offset=.18*signed();
      const hi=j%3!==1,start=rnd()*.17,end=1-rnd()*.18;
      grid(1,count,false,(u,t)=>{
        const a=a0+offset*sin(4*t)+(.01+.134*sin(t*PI))*(u-.5);
        const [p,c]=sample(a,mix(start,end,t),u===0,.0025*sin(PI*t));
        return [p,hi?c.lerp(light,.52).multiplyScalar(1.056):c.multiplyScalar(.73)];
      });
    }
  }

  function flowing(s){
    const tucked=mom&&s<0, part=mom?-.28:blonde?.046:-.029;
    const phase=rnd()*tau, seam=tucked?1.62:blonde?1.103:mom?1.023:.986;
    // One continuous curtain per side. The part runs from the front hairline
    // past the crown. The strands then turn down and spill over the shoulders.
    function drape(u,v){
      const l=clamp((v-.5)*2),f=1-u,jet=sin(PI*u),a=seam+u*(PI-seam);
      const turn=clamp(v*2), arc=PI*.5*turn;
      const rootAngle=.829-1.48*u;
      const start=V(part*f*f,cos(rootAngle),sin(rootAngle)).normalize();
      const end=V(s*sin(a),0,cos(a));
      const dir=start.multiplyScalar(cos(arc)).addScaledVector(end,sin(arc)).normalize();
      const knot=phase+v*4+sin(8*v+u*2);
      const grain=2*PI*(u*10.5+.16*sin(8*u+knot)+.05*sin(15*u-7*v));
      const flutes=.013*sin(grain)+.006*sin(2*grain+.7)+.004*cos(grain*3.2);
      const r=(flutes+.024*sin(tau*3.4*u+sin(knot)))*smooth(v*9)*smooth(f*14);
      const edge=1-smooth(u/.078), separation=1-smooth(v/.083);
      const lift=(long?.118:mom?.092:.096)+r-.031*separation-.018*edge;
      const rim=sin(arc);
      const p=dir.clone().multiply(V(width+lift,.717+lift,.642+lift));
      p.x+=s*.045*sin(arc*2)*f;
      p.y+=.042*sin(arc*2)*f;
      // Round the front hairline into the forehead, with a shallow valley
      // between the two lifted halves at the part.
      p.addScaledVector(dir,-(.032*edge*edge+.009*separation));
      p.z+=.03*edge*rim;
      if(tucked){
        p.z-=.115*edge*rim**5;
        p.x-=s*.033*edge*rim**7;
      }
      const front=pow(f,4),rear=smooth((u-.16)*2.2), drop=smooth(l);
      const wave=long?.081:mom?.014:.011, movement=sin(3.4*PI*l+.9*jet+.31*s);
      const depth=long?1.029:mom?.902:.965;
      const taper=pow(clamp((l-.68)/.32),2);
      p.y-=l*(depth+(tucked?-.235:long?.119:.074)*front+smooth(8*f)*(.057*sin(17*u+phase)+.033*sin(54*u+phase)));
      p.x*=1-.286*drop-.047*taper;
      p.x+=s*(wave*movement*sin(PI*.93*l)*f+.032*sin(6*u+phase)*taper)*f;
      p.z+=drop*(.162*front+.094*rear)+.044*sin(l*6)*front*l;
      p.z+=wave*sin(PI*3.35*l+u*5.3+phase)*l*smooth(f*8);
      if(tucked) {
        p.x*=1-.106*drop;
        p.z-=.283*smooth(2*l)*f;
      }else if(blonde) {
        // A small gap at the edge of each temple keeps the hoops visible.
        p.x+=s*.045*front*bell(l-.19,.17);
        p.z-=.057*front*bell(l-.19,.18);
      }
      const gain=(.86+.14*sin(PI*v)+.079*sin(grain+.77)+.055*cos(2*grain))*(1-.26*separation-.109*edge);
      const tint=(blonde?.51:mom?.235:.29)+.132*sin(grain)+.089*sin(3*grain-.51)+.128*sin(33*u+phase)+.158*l;
      const n=dir.clone();
      n.y-=.18*l;
      return {p,n:n.normalize(),gain,tint};
    }
    grid(68,38,s>0,(u,v)=>{
      const {p,tint,gain}=drape(u,v);
      return [p,shade(tint,gain)];
    });
    function lining(u,v,depth=1){
      const {p,n}=drape(u,v);
      const d=(.068+.095*smooth(v*2))*(1-.89*smooth((v-.72)/.28))*depth;
      return p.addScaledVector(n,-d);
    }
    // The carved underside remains visible from the front and in profile.
    grid(26,22,s<0,(u,v)=>[lining(u,v),shade(.06,.59+.11*cos(u*15))]);
    grid(6,38,s<0,(d,v)=>{
      const {p,n,tint}=drape(0,v);
      p.lerp(lining(0,v),d);p.z+=sin(PI*d)*.042;
      p.x-=s*.034*sin(PI*d);
      p.y+=.023*n.y*sin(PI*d);
      return [p,shade(tint*.45,.92-.41*d)];
    });
    grid(68,2,s<0,(u,d)=>[lining(u,1,d),shade(.29,.68-.2*d)]);
    // Combed glints follow the ridges. Vary their length, width and tone
    // independently so the hair reads as fine strands within broad sweeps.
    for(let j=0;j<70;j++){
      const base=pow((j+.48+.39*signed())/70,1.19), start=rnd()*.22,stop=.69+rnd()*.31;
      const hue=rnd(),drift=.007*signed(),line=.0017+rnd()**2*.008;
      grid(2,24,s>0,(a,t)=>{
        const v=mix(start,stop,t), w=sin(PI*t)*line+.00002;
        const u=max(w,min(1-w,base+drift*sin(8*v+base*4)))+(a-.5)*w;
        const {p,n,tint,gain}=drape(u,v);
        p.addScaledVector(n,.003+sin(PI*t)*(a===.5?.006:.003));
        const col=hue<.31?shade(tint*.39,.66*gain):shade(tint+.39+.22*hue,gain*(1+.099*sin(PI*t)));
        return [p,col];
      });
    }
    // Overlapping face-framing layers, some cut shorter than the main fall.
    for(let j=0;j<6;j++){
      const u0=[.004,.048,.089,.16,.236,.335][j],amt=long?.067:.04;
      const start=.012+.021*j, stop=j===0?(tucked?.795:long?.891:.808):.947+.053*rnd();
      const points=[];
      for(let i=0;i<=14;i++){
        const v=mix(start,stop,i/14),u=u0+.024*sin(5.5*v+j*.81)*sin(PI*v);
        const {p,n}=drape(max(.001,u),v);
        p.addScaledVector(n,amt*(.26+.39*sin(v*PI))-.036*bell(v-start,.093));
        if(j===0){
          p.x-=s*(tucked?.012:.038)*sin(v*PI);
          p.z+=.022*sin(PI*v);
        }
        if(long){
          p.x+=s*.051*sin(14*v+j*.51)*smooth(v-.11);
          p.z+=.062*sin(13*v+j*.74)*smooth(v-.12);
        }
        points.push(p);
      }
      const radius=(j===0?.053:.079)*(long?1.15:1);
      lock(points,t=>radius*pow(max(0,sin(PI*t)),.56),.61,
        (p,t)=>drape(u0,mix(start,stop,t)).n,
        (t,a,k)=>shade((blonde?.51:.27)+.17*k+.17*sin(a)+.073*sin(6*t+j),.83+.16*sin(PI*t)+.1*sin(a)),
        32,12,4);
    }
    // Wisps at the temples lift off the main mass and taper away. Vary the
    // overlap on the two sides, especially where the hair passes behind an ear.
    for(let j=0;j<5;j++){
      const path=[],start=.025+.021*j,end=(tucked?.531:long?.897:.836)-j*.043+.032*signed();
      for(let k=0;k<=13;k++){
        const t=k/13,v=mix(start,end,t);
        const {p,n}=drape(.007*j,v);
        const fly=pow(max(.0001,sin(PI*t)),.81);
        p.x-=s*(.028+.072*sin(v*7+s*.56+1.36*j))*fly;
        p.z+=(tucked?.012:.071)*fly;
        p.addScaledVector(n,(.042+.018*cos(6*t+.81*j))*fly-.016*(1-fly));
        path.push(p);
      }
      lock(path,t=>(.004+(j===0?.017:j===3?.009:.002))*sin(PI*t),.54,
        (p,t)=>drape(.006,mix(start,end,t)).n,
        (t,a,k)=>shade(.4+.22*sin(a)+.125*k,.77+.17*sin(PI*t)+.16*sin(a)),22,7);
    }
    if(blonde){
      ball(gold,s*.649,-.122,.435,.022,.025,.022,'shine');
      put(new T.TorusGeometry(.079,.009,7,30),gold,xform(s*.649,-.202,.447,.057,.58*s,-s*.08),'shine');
    }
  }

  function cropped(){
    // Fit the hairline to the displaced temples and nape of the head mesh.
    // The salt-and-pepper fringe is open across the top of the head.
    const angle0=bald?1.275:0;
    function cap(u,v){
      const edge=1-smooth(min(u,1-u)*11);
      const a=angle0+(tau-2*angle0)*u+(bald?edge*(u<.5?1:-1)*(.16*pow(1-v,3)+.039*sin(6*v)-.065*v):0);
      const front=max(0,cos(a)),back=max(0,-cos(a));
      const start=bald?1.208+.275*cos(a)+.035*sin(9*a)+.05*edge:.001;
      const stop=1.61-(bald?.04:.568)*pow(front,.79)+(bald?.643:.826)*back;
      const b=mix(start,stop,v);
      const n=V(sin(b)*sin(a),cos(b),sin(b)*cos(a));
      const fade=smooth(v/.104)*smooth((1-v)/.112)*(bald?smooth(min(u,1-u)*29):1);
      const k=sin(65*a+7*v)+.61*sin(107*a+13*v);
      const y=n.y*(n.y>0?(bald?.791:.717):(bald?.769:.733));
      const w=width*(1+(bald?.041:-.143)*max(-n.y,0)+(bald?.022:.033)*bell(y+.18,.167)+(bald?.036:.011)*bell(y+.5,.166));
      const p=V(w*n.x,y,.642*n.z+.14*max(-n.y,0)**3);
      const d=(bald?.027:.052+.109*smooth(cos(b)*1.5))*(bald?.08+.92*fade:.57+.43*fade);
      p.addScaledVector(n,d+.005*k*fade);
      return {p,n,k,fade};
    }
    grid(96,19,true,(u,v)=>{
      const {p,k,fade}=cap(u,v);
      const c=shade((bald?.29:.08)+.078*k,.7+.23*fade+.053*k);
      if(bald)c.lerp(new T.Color(0xe5ae89),.5*(1-fade));
      return [p,c];
    });
    for(const s of [-1,1]){
      const count=bald?111:72;
      for(let j=0;j<count;j++){
        const base=rnd()*.424, y0=(bald?.023:.28)+rnd()*(bald?.814:.561);
        const curl=(.029+rnd()*.057),shine=rnd(),w=.002+rnd()*.005;
        const length=1-y0-rnd()*(1-y0)*.6;
        grid(2,10,s>0,(k,t)=>{
          const x=(bald?0:.113)+base*(bald?1:.76)+curl*t;
          const u=clamp((s===1?x:1-x)+s*(k-.5)*w*(sin(PI*t)+.015));
          const {p,n}=cap(u,y0+length*t);
          p.addScaledVector(n,.004+sin(PI*t)*(.004+.011*sin(PI*k)));
          return [p,shade(shine**2*(bald?1:.37),.79+.21*sin(PI*t))];
        });
      }
      // Short swept sideburns curl forward just above the ear.
      for(let i=0;i<4;i++){
        const path=[];
        for(let k=0;k<6;k++){
          const t=k/5,u=(bald?.004:.173)+i*.008+(bald?.048:.07)*t;
          const {p,n}=cap(s===1?u:1-u,.24+i*.056+.45*t);
          p.addScaledVector(n,.014*sin(PI*t));path.push(p);
        }
        lock(path,t=>(bald?.021:.041)*sin(PI*t),.54,()=>V(s,0,.22),
          (t,a,k)=>shade((bald?.38:.11)+.13*k,.8+.21*sin(a)),12,8);
      }
    }
    if(bald)return;
    // Small irregular rolls at the sides give way to longer curls across
    // the crown. Every lock follows a separate arc in its own tangent plane.
    const up=V(0,1,0);
    for(const [latitude,count,offset] of [[1.048,16,.06],[.73,12,.31],[.418,8,-.012],[.117,3,.028]]){
      for(let j=0;j<count;j++){
        const a=tau*j/count+offset+.055*signed(),b=latitude+.076*signed();
        const el=V(sin(b)*sin(a),cos(b),sin(b)*cos(a));
        const lat=V().crossVectors(up,el).normalize(),lon=V().crossVectors(el,lat);
        const range=1-.23*abs(sin(a))*smooth(b);
        const turn=signed()*PI,hand=rnd()<.47?-1:1,arc=PI*(.63+rnd()*1.28)*hand;
        const extent=(.164+.044*signed())*range, peak=.083+rnd()*.058, tone=rnd()*.31;
        const pts=[];
        for(let k=0;k<=10;k++){
          const t=k/10,r=extent*(1.06-.411*t),w=turn+arc*t;
          const n=el.clone().addScaledVector(lat,r*cos(w)*1.5+.103*(t-.5))
            .addScaledVector(lon,r*sin(w)*1.07+.058*sin(7*t+.73*j)).normalize();
          const p=n.clone().multiply(V(.727,.757,.701));
          p.addScaledVector(n,range*(.006+peak*pow(max(0,sin(PI*t)),.78)+.021*t));
          pts.push(p);
        }
        lock(pts,t=>(.126+.023*sin(j+offset))*range*pow(max(.0001,sin(PI*t)),.72),.61,
          p=>p.clone().normalize(),(t,a,k)=>shade(tone+.103*k+.13*sin(a),.78+.23*sin(PI*t)+.11*sin(a)),19,14,5);
      }
    }
    // Wind each fringe lock away from its neighbour, with uneven ends that
    // break up the hairline and a small reverse curl above the brow.
    const fringe=[
      [[-.29,.622,.401],[-.126,.579,.529],[.001,.507,.647],[-.024,.396,.704],[-.127,.347,.69],[-.118,.29,.681]],
      [[.423,.546,.223],[.31,.622,.457],[.171,.548,.6],[.216,.41,.649],[.321,.371,.577],[.386,.405,.535]],
      [[-.6,.363,.19],[-.501,.53,.359],[-.346,.508,.561],[-.306,.394,.633],[-.36,.318,.61],[-.409,.326,.555]],
      [[.182,.654,.381],[.058,.642,.534],[-.081,.576,.57],[-.143,.477,.634],[-.201,.448,.633],[-.249,.47,.567]]
    ];
    for(const [i,pts] of fringe.entries())lock(pts.map(p=>V(...p)),
      t=>(.099+.016*sin(2*i))*pow(max(.0001,sin(PI*t)),.79),.6,
      p=>p.clone().normalize(),(t,a,k)=>shade(.17+.126*k+.129*sin(a),.91+.105*sin(a)),22,16,6);
  }
  if(bald||style==='curls')cropped();
  else {flowing(-1);flowing(1)}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  put(g,0xffffff);
}
