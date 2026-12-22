// Fitted hair surfaces and combed, tapered strands for the family figures.
// A single vertex-painted mesh carries all the shades of each hairstyle.
export function locksFor({style,T,put,ball,xform,V,hair,locks,gold}) {
  const {sin,cos,PI,abs,sqrt,pow,min,max,exp}=Math, tau=2*PI;
  const clamp=t=>min(1,max(0,t)), smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const mix=(a,b,t)=>a+(b-a)*t, bell=(x,d)=>exp(-((x/d)**2));
  const mom=style==='berry', long=style==='braid', blonde=style==='blonde', bald=style==='pine', sandy=style==='curls';
  const width=.65;
  const root=new T.Color(hair),light=new T.Color(locks);
  if(mom){root.setHex(0x543729);light.setHex(0xb3825d)}
  if(long){root.setHex(0x724c35);light.setHex(0xe8b379)}
  if(blonde){root.setHex(0x95693f);light.setHex(0xffdfa7)}
  if(bald){root.setHex(0x837568);light.setHex(0xd9cbbb)}
  if(sandy){root.setHex(0x4b3420);light.setHex(0xcba879)}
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
        const a=a0+offset*sin(4*t)+(.01+.092*sin(t*PI))*(u-.5);
        const [p,c]=sample(a,mix(start,end,t),u===0,.0025*sin(PI*t));
        return [p,hi?c.lerp(light,.46).multiplyScalar(1.026):c.multiplyScalar(.66)];
      });
    }
  }

  function flowing(s){
    const tucked=blonde||mom&&s>0, part=mom?.226:blonde?.046:-.015;
    const phase=rnd()*tau, seam=blonde?1.693:tucked?1.614:mom?1.035:.986;
    // One continuous curtain per side. The part runs from the front hairline
    // past the crown. The strands then turn down and spill over the shoulders.
    function drape(u,v){
      const l=clamp((v-.5)*2),f=1-u,jet=sin(PI*u);
      const a=seam+u*(PI-seam)-(tucked?.24:0)*f*(1-smooth((v-.22)/.24));
      const turn=clamp(v*2), arc=PI*.5*turn;
      const rootAngle=.824-1.48*u;
      const start=V(part*f*f+.014*sin(12*u)*f,cos(rootAngle),sin(rootAngle)).normalize();
      const end=V(s*sin(a),0,cos(a));
      const dir=start.multiplyScalar(cos(arc)).addScaledVector(end,sin(arc)).normalize();
      const knot=phase+v*4+sin(8*v+u*2);
      const grain=2*PI*(u*10.5+.16*sin(8*u+knot)+.05*sin(15*u-7*v));
      const flutes=.009*sin(grain)+.004*sin(2*grain+.7)+.002*cos(grain*3.2);
      const r=(flutes+.016*sin(tau*3.4*u+sin(knot)))*smooth(v*9)*smooth(f*14);
      const edge=1-smooth(u/.078), separation=1-smooth(v/.083);
      const lift=(long?.103:mom?.084:.069)+r-.032*separation-.014*edge;
      const rim=sin(arc);
      const p=dir.clone().multiply(V(width+lift,.717+lift,.642+lift));
      p.x+=s*(tucked?.02:.039)*sin(arc*2)*f;
      p.y+=.036*sin(arc*2)*f;
      // Round the front hairline into the forehead, with a shallow valley
      // between the two lifted halves at the part.
      p.addScaledVector(dir,-(.026*edge*edge+.004*separation));
      p.z+=.03*edge*rim;
      if(tucked){
        p.z-=.087*edge*rim**5;
        p.x-=s*.032*edge*rim**7;
      }
      const front=pow(f,4),rear=smooth((u-.16)*2.2), drop=smooth(l);
      const wave=long?.058:mom?.014:.011, movement=sin(3.4*PI*l+.9*jet+.31*s);
      const depth=long?1.029:mom?.902:.965;
      const taper=pow(clamp((l-.68)/.32),2);
      p.y-=l*(depth+(blonde?.086:tucked?-.235:long?.119:.074)*front+smooth(8*f)*(.057*sin(17*u+phase)+.033*sin(54*u+phase)));
      p.x*=1-.286*drop-.047*taper;
      p.x+=s*(wave*movement*sin(PI*.93*l)*f+.032*sin(6*u+phase)*taper)*f;
      p.z+=drop*(.162*front+.094*rear)+.044*sin(l*6)*front*l;
      p.z+=wave*sin(PI*3.35*l+u*5.3+phase)*l*smooth(f*8);
      if(tucked) {
        p.x*=1-(blonde?.261:.106)*drop;
        p.z-=(blonde?.433:.283)*smooth(1.67*l)*f;
      }
      const glint=bell(v-.173+.032*sin(12*u+phase),.056)+.44*bell(v-.634+.036*cos(11*u),.065);
      const gain=(.78+.17*sin(PI*v)+.05*sin(grain+.77)+.033*cos(2*grain)+.11*glint)*(1-.26*separation-.086*edge);
      const tint=(blonde?.635:mom?.269:.32)+.065*sin(grain)+.043*sin(3*grain-.51)+.096*sin(33*u+phase)+.142*l+.056*glint;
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
    for(let j=0;j<206;j++){
      const base=pow((j+.48+.39*signed())/206,1.151), start=rnd()**2*.32,stop=.59+rnd()*.41;
      const hue=rnd(),drift=.011*signed(),line=.0014+rnd()**2*.004,phi=rnd()*tau;
      grid(1,18,s>0,(a,t)=>{
        const v=mix(start,stop,t), w=sin(PI*t)*line+.000025;
        const u=max(w,min(1-w,base+drift*sin(8*v+phi)+.002*sin(17*v+phi)))+(a-.5)*w;
        const {p,n,tint,gain}=drape(u,v);
        p.addScaledVector(n,.0028+sin(PI*t)*(.003+.0025*sin(10*v+phi)));
        const col=hue<.42?shade(tint*.49,.79*gain):shade(tint+.12+.28*hue,gain*(1+.113*sin(PI*t)));
        return [p,col];
      });
    }
    // Overlapping face-framing layers, some cut shorter than the main fall.
    for(let j=0;j<6;j++){
      const u0=[.004,.048,.089,.16,.236,.335][j],amt=long?.047:blonde?.021:.028;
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
      const radius=(j===0?.045:.074)*(long?1.16:1);
      lock(points,t=>radius*pow(max(0,sin(PI*t)),.56),.42,
        (p,t)=>drape(u0,mix(start,stop,t)).n,
        (t,a,k)=>shade((blonde?.589:.227)+.101*k+.12*sin(a)+.069*sin(6*t+j),.83+.16*sin(PI*t)+.07*sin(a)),
        29,11,5);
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
      // Thread the hoop through the exposed earlobe at its real depth.
      ball(gold,s*.683,-.164,.066,.016,.017,.017,'shine');
      put(new T.TorusGeometry(.078,.008,7,30),gold,xform(s*.686,-.24,.071,.063,.629*s,-s*.07),'shine');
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
      const start=bald?1.244+.275*cos(a)+.035*sin(9*a)+.05*edge:.001;
      const stop=1.604-(bald?.04:.479)*pow(front,.72)+(bald?.565:.63)*back+(bald?0:.02*sin(11*a)+.013*sin(34*a));
      const b=mix(start,stop,v);
      const n=V(sin(b)*sin(a),cos(b),sin(b)*cos(a));
      const fade=smooth(v/.104)*smooth((1-v)/.112)*(bald?smooth(min(u,1-u)*29):1);
      const k=sin(65*a+7*v)+.61*sin(107*a+13*v);
      const y=n.y*(n.y>0?.72:(bald?.769:.733));
      const r=max(0,-n.y),w=width*(1+(bald?.174:.025)*r*r);
      // Follow the taper at the back of the skull and under the occiput.
      const p=V(w*n.x,y,.642*n.z+.27*r**4);
      const d=(bald?.016:.022+.051*smooth(cos(b)*1.52))*(bald?.08+.92*fade:.17+.83*fade);
      p.addScaledVector(n,d+.005*k*fade);
      return {p,n,k,fade};
    }
    grid(96,19,true,(u,v)=>{
      const {p,k,fade}=cap(u,v);
      const c=shade((bald?.24:.153)+.048*k,.68+.25*fade+.049*k);
      if(bald)c.lerp(new T.Color(0xe5ae89),.22+.45*(1-fade));
      return [p,c];
    });
    for(const s of [-1,1]){
      const count=bald?142:114;
      for(let j=0;j<count;j++){
        const base=rnd()*.424, y0=(bald?.023:.256)+rnd()*(bald?.814:.54);
        const curl=(.029+rnd()*.057),shine=rnd(),w=.0016+rnd()*.0039;
        const length=1-y0-rnd()*(1-y0)*.6;
        grid(2,10,s>0,(k,t)=>{
          const x=(bald?0:.113)+base*(bald?1:.883)+curl*t*(bald?1:.49);
          const u=clamp((s===1?x:1-x)+s*(k-.5)*w*(sin(PI*t)+.015));
          const {p,n}=cap(u,y0+length*t);
          p.addScaledVector(n,.003+sin(PI*t)*(.003+.005*sin(PI*k)));
          return [p,shade(shine**2*(bald?.91:.44),.75+.21*sin(PI*t))];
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
        lock(path,t=>(bald?.018:.026)*sin(PI*t),.35,()=>V(s,0,.22),
          (t,a,k)=>shade((bald?.38:.11)+.13*k,.8+.21*sin(a)),12,8);
      }
    }
    if(bald)return;
    // Lay shallow overlapping sections over the crown. The fibres turn
    // forward at the top and separate into shorter waves at the fringe.
    function wave(centre,start,end,span,height,bend,phase,tone){
      function strand(u,t){
        const w=2*u-1, taper=pow(max(.0004,sin(PI*t)),.69);
        const tip=smooth((t-.66)*3);
        const ripple=sin(8.2*t+phase), spread=span*(.17+.83*pow(max(.0001,sin(PI*t)),.44));
        const a=centre+w*spread+sin(PI*t)*.117+.032*ripple+bend*tip;
        const breakup=.048*sin(23*u+phase)+.038*sin(51*u)+.022*cos(17*u+phase);
        const b=mix(start,end,t)+(.018*w+breakup)*tip**3+.037*w*sin(5*t+phase);
        const n=V(sin(a),cos(b)*cos(a),sin(b)*cos(a));
        const p=V(width*n.x,.717*n.y,.642*n.z);
        const grain=sin(13*u+.84*sin(6*t+phase))+.46*sin(25*u+phase+2*t);
        const body=1-w*w, roll=.74+.26*sin(11*t+phase+u*.9),base=.034+.036*smooth(n.y);
        p.addScaledVector(n,base+taper*(height*body*roll+.007*grain)+.014*tip*(.59+.41*ripple));
        p.x+=.018*ripple*tip;
        p.y+=.019*sin(4.6*t+phase)*tip;
        const v=tone+.064*grain+.041*roll+.037*body+.071*tip;
        const power=.73+.27*taper+.09*roll-.16*abs(w)**3;
        return {p,n,v,power};
      }
      grid(10,23,true,(u,t)=>{
        const {p,v,power}=strand(u,t);
        return [p,shade(v,power)];
      });
      for(let j=0;j<13;j++){
        const base=.05+.9*(j+rnd())/13, phi=rnd()*tau;
        const shift=signed()*.05, brightness=rnd()-.47, width=.009+.037*rnd();
        const from=.13*rnd(),to=1-.033*rnd();
        grid(1,20,true,(k,f)=>{
          const t=mix(from,to,f),u=base+shift*sin(5*t+phi)+(k-.5)*(.001+width*sin(PI*f));
          const {p,n,v,power}=strand(u,t);
          p.addScaledVector(n,.003+.006*sin(PI*f)+.004*sin(12*t+phi));
          return [p,shade(v+.48*brightness,power*(1+.34*brightness))];
        });
      }
    }
    // A staggered fringe with one soft part, varying lengths at the temples,
    // and a few finer flyaways above the forehead.
    for(let j=0;j<15;j++){
      const a=(j-7)*.155+.043*signed(),mid=1-abs(a)*.58;
      wave(a,-.83+.23*signed(),.773+.15*signed(),.145+.044*rnd(),
        (.054+.027*rnd())*mid,signed()*.116,rnd()*tau,.16+.068*signed());
    }
    for(const [a,end,span,bend] of [
      [-1.064,1.112,.122,.081],[-.927,1.045,.159,.105],[-.712,1.056,.185,-.125],
      [-.512,1.173,.152,-.16],[-.421,1.088,.222,.097],[-.237,1.032,.171,.152],
      [-.113,1.117,.194,.102],[.075,1.193,.191,-.087],[.234,1.087,.15,-.133],
      [.336,1.036,.168,.142],[.509,1.104,.184,.122],[.685,1.143,.179,-.147],
      [.839,1.069,.164,-.126],[1.021,1.133,.131,.097]
    ]){
      wave(a,-.112+.199*signed(),end,span,.078+.019*signed(),bend,rnd()*tau,.206+.083*signed());
    }
    // Finer hairs bend across the main grain where the crown changes
    // direction. Shorter ones feather the fringe into the hairline.
    for(let i=0;i<90;i++){
      const front=i%3===0,axis=1.12*signed(),phase=rnd()*tau;
      const start=front?.73:-.51+.19*signed(),span=front?.47+.088*signed():1.14+.15*signed();
      const bend=signed()*.12,angle=signed()*.18,w=.002+rnd()*.009,hue=.12+rnd()*.35;
      grid(1,11,true,(u,t)=>{
        const sweep=sin(PI*t),a=axis+angle*t+bend*sweep+(u-.5)*(.0001+w*sweep);
        const b=start+span*t;
        const n=V(sin(a),cos(a)*cos(b),cos(a)*sin(b)),p=n.clone().multiply(V(width,.717,.642));
        p.addScaledVector(n,.054+(.064+.024*sin(4*t+phase))*sweep+.018*t);
        return [p,shade(hue,.78+.18*sweep)];
      });
    }
  }
  if(bald||style==='curls')cropped();
  else {flowing(-1);flowing(1)}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  // Blend fine filament normals towards the surrounding mass so glancing
  // light rolls over the fibres rather than drawing hard specular ridges.
  const {position,normal}=g.attributes,base=V(),n=V();
  for(let i=0;i<normal.count;i++){
    base.fromBufferAttribute(position,i);
    const gain=(sandy?.44:.23)*smooth((base.y+.23)/.54);
    if(!gain)continue;
    n.fromBufferAttribute(normal,i);
    n.lerp(base.normalize(),gain*clamp(n.dot(base)*1.8)).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
  }
  put(g,0xffffff);
}
