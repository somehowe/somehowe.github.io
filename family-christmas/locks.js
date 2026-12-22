// Fitted hair surfaces and combed, tapered strands for the family figures.
// A single vertex-painted mesh carries all the shades of each hairstyle.
export function locksFor({style,T,put,ball,xform,V,hair,locks,gold,detail=1}) {
  const {sin,cos,PI,abs,sqrt,pow,min,max,exp}=Math, tau=2*PI;
  const clamp=t=>min(1,max(0,t)), smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const mix=(a,b,t)=>a+(b-a)*t, bell=(x,d)=>exp(-((x/d)**2));
  const mom=style==='berry', long=style==='braid', blonde=style==='blonde', bald=style==='pine', sandy=style==='curls';
  const width=.65;
  const root=new T.Color(hair),light=new T.Color(locks);
  if(mom){root.setHex(0x3f2820);light.setHex(0xcb966d)}
  if(long){root.setHex(0x51362c);light.setHex(0xeab786)}
  if(blonde){root.setHex(0x72543e);light.setHex(0xffdfb0)}
  if(bald){root.setHex(0x827a70);light.setHex(0xf3eadd)}
  if(sandy){root.setHex(0x321d16);light.setHex(0xcf925f)}
  const shade=(f,gain=1)=>root.clone().lerp(light,clamp(f)).multiplyScalar(gain);
  let seed=style.charCodeAt(0)*321+style.length;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const signed=()=>rnd()*2-1;
  const xyz=[],rgb=[],indices=[];
  function settle(p){
    if(!sandy||abs(p.x)<.561||p.y>.48)return;
    const w=smooth((.486-p.y)/.304);
    const x=abs(p.x)-.561;
    p.x=Math.sign(p.x)*(.561+mix(x,.132*Math.tanh(x/.132),w));
  }
  function grid(across,along,reverse,point) {
    const start=xyz.length/3;
    for(let j=0;j<=along;j++)for(let i=0;i<=across;i++) {
      const [p,c]=point(i/across,j/along);
      settle(p);
      const hem=long?1.21:1.12;
      if(!bald&&p.y< -hem)p.y=-hem-.165*Math.tanh((-hem-p.y)/.165);
      xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);
      if(i===across||j===along)continue;
      const a=start+j*(across+1)+i,b=a+1,d=b+across,e=d+1;
      if(reverse)indices.push(a,d,b,b,d,e);
      else indices.push(a,b,d,b,e,d);
    }
  }
  // Alternate the lean and the sheen of hair filaments that share a guide.
  // Each is a tapered ribbon. The normals stay close to the surrounding
  // surface so indirect light and specular highlights flow along the strand.
  const fibres=[],normals=[],colors=[],tri=[];
  function filaments(steps,radius,point){
    const arc=[];
    for(let i=0;i<=steps;i++){
      const q=point(i/steps);
      settle(q.p);
      const cutoff=long?-1.287:blonde?-1.178:mom?-1.165:-1.19;
      if(q.p.y<cutoff)q.p.y=cutoff-.116*Math.tanh((cutoff-q.p.y)/.116);
      arc.push(q);
    }
    const edge=V(),along=V(),axis=V(),a=V(),b=V();
    for(let i=0;i<=steps;i++){
      const t=i/steps,{p,n,c}=arc[i],k=fibres.length/3;
      along.subVectors(arc[min(steps,i+1)].p,arc[max(0,i-1)].p).normalize();
      edge.crossVectors(along,n).normalize();
      axis.crossVectors(edge,along).normalize().lerp(n,.46).normalize();
      const w=radius*(.18+.82*smooth(t/.112))*(1-.974*smooth((t-.73)/.27));
      a.copy(p).addScaledVector(edge,-w);
      b.copy(p).addScaledVector(edge,w);
      fibres.push(a.x,a.y,a.z,b.x,b.y,b.z);
      normals.push(axis.x,axis.y,axis.z,axis.x,axis.y,axis.z);
      colors.push(c.r,c.g,c.b,c.r,c.g,c.b);
      if(i<steps)tri.push(k,k+1,k+2,k+1,k+3,k+2);
    }
  }

  function flowing(s){
    const tucked=(blonde||mom)&&s>0, part=mom?.184:blonde?-.142:-.041;
    const phase=rnd()*tau, seam=blonde?(tucked?1.64:1.084):tucked?1.584:mom?1.107:1.043;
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
      const flutes=.006*sin(grain)+.002*sin(2*grain+.7)+.001*cos(grain*3.2);
      const r=(flutes+.019*sin(tau*3.4*u+sin(knot)))*smooth(v*9)*smooth(f*14);
      const edge=1-smooth(u/.078), separation=1-smooth(v/.083);
      const lift=(long?.095:mom?.081:.067)+r-.020*separation-.013*edge;
      const rim=sin(arc);
      const p=dir.clone().multiply(V(width+lift,.717+lift,.642+lift));
      if(!tucked)p.x+=s*.045*bell(u-.26,.146)*bell(v-.522,.096);
      p.x+=s*(tucked?.02:.039)*sin(arc*2)*f;
      p.y+=.036*sin(arc*2)*f;
      const sweep=bell(v-.146,.117)*pow(f,5);
      p.y+=(long?.071:blonde?.049:.042)*sweep;
      p.z+=(long?.031:.027)*sweep;
      if(long)p.y-=.037*edge*separation;
      // Round the front hairline into the forehead, with a shallow valley
      // between the two lifted halves at the part.
      p.addScaledVector(dir,-(.019*edge*edge*(1-separation)+.003*separation));
      p.z+=.03*edge*rim;
      if(blonde)p.z+=.015*edge*separation;
      if(tucked){
        p.z-=.087*edge*rim**5;
        p.x-=s*.032*edge*rim**7;
      }
      const front=pow(f,4),rear=smooth((u-.16)*2.2), drop=smooth(l);
      const wave=long?.083:mom?.041:.078, movement=sin(3.78*PI*l+1.67*jet+.64*s);
      const depth=long?1.352:mom?(tucked?1.161:.946):1.178;
      const taper=pow(clamp((l-.68)/.32),2);
      p.y-=l*(depth+(blonde?.047:tucked?.018:long?.035:.066)*front+smooth(8*f)*(.075*sin(17*u+phase)+.035*sin(54*u+phase)));
      p.x*=1-(long?.106:blonde?.093:mom&&tucked?.073:.236)*drop-.083*taper;
      p.x+=s*(wave*movement*sin(PI*.93*l)*f+.032*sin(6*u+phase)*taper)*f;
      p.z+=drop*(.162*front+.094*rear)+.044*sin(l*6)*front*l;
      p.z+=wave*sin(PI*3.35*l+u*5.3+phase)*l*smooth(f*8);
      if(long||blonde&&!tucked){
        const mantle=sin(PI*l*.87)*smooth(l*3.22)*f;
        p.x+=s*(.096+.044*sin(7*u+6.43*l+phase))*mantle;
        p.z+=.059*sin(10.2*l+12*u+phase)*mantle;
        p.x+=s*.041*bell(v-.414,.099)*sin(11*u+.35*s)*f;
      }
      if(tucked) {
        p.x*=1-(blonde?.025:.106)*drop;
        p.z-=(blonde?.219:.124)*smooth(1.67*l)*f;
        if(mom){
          p.x+=s*(.073+.033*sin(10*l))*sin(PI*l*.91)*f;
          p.z+=.11*smooth(l*2)*f;
        }
        if(blonde){
          const sail=smooth((l-.047)/.32);
          p.x+=s*(.102*sin(.88*PI*l)+.048*sin(9*l+phase*.23+.8*u))*sail*f;
          p.z+=sail*(.112*sin(8.4*l+3*u+phase*.17)*f+.118*l*f-.062*sin(PI*u));
        }
      }
      const glint=bell(v-.173+.032*sin(12*u+phase),.056)+.44*bell(v-.634+.036*cos(11*u),.065);
      const gain=(.78+.17*sin(PI*v)+.05*sin(grain+.77)+.033*cos(2*grain)+.11*glint)*(1-.26*separation-.086*edge);
      const tint=((blonde?.57:mom?.239:.278)+.059*sin(grain)+.025*sin(3*grain-.51)+.059*sin(33*u+phase)+.091*l+.056*glint)*(1-.67*bell(v,.125));
      const n=dir.clone();
      n.y-=.18*l;
      return {p,n:n.normalize(),gain,tint};
    }
    // Recess the undercoat towards the ends. The sparse loose tips extend
    // beyond it to break up the outline instead of ending in a solid slab.
    const baseLength=u=>(long?.891:.866)+.03*smooth(u/.42)+.021*sin(27*u+phase)+.017*sin(11*u)-.015*cos(53*u);
    function lining(u,v,d=0){
      const {p,n,tint,gain}=drape(u,v*baseLength(u));
      const width=(.068+.105*smooth(v*2))*(1-.80*smooth((v-.7)/.3));
      p.addScaledVector(n,-width*d-.034*smooth((v-.70)/.3));
      return {p,n,tint,gain};
    }
    grid(82,40,s>0,(u,v)=>{
      const {p,tint,gain}=lining(u,v);
      return [p,shade(tint,gain*.86)];
    });
    grid(33,24,s<0,(u,v)=>[lining(u,v,1).p,shade(blonde?.33:long?.19:.111,(blonde?.76:.69)+.076*cos(u*15))]);
    grid(9,40,s<0,(d,v)=>{
      const {p,n,tint}=lining(0,v,d);
      p.z+=sin(PI*d)*.041;
      p.x-=s*.023*sin(PI*d);
      p.y+=.026*n.y*sin(PI*d);
      return [p,shade(tint*(.66-.39*d)+(blonde?.19*bell(v,.09):0),.83-.38*d)];
    });
    grid(82,2,s<0,(u,d)=>[lining(u,1,d).p,shade(.22,.68-.2*d)]);

    // Smooth guide families fan from the part and over the shoulders. A
    // second set follows the rounded front edge, with visible baby hairs.
    function bundle(index,total,rim=false,loose=false){
      const t=(index+.5)/total,base=rim?.011:pow(t,1.15);
      const cast=rim?1:1-smooth(base/.18);
      const phi=tau*rnd(),phi2=tau*rnd(),bend=signed(),bend2=signed();
      const shift=long?.057:mom?.043:.049;
      const reach=rim?mix(.839,1.017,rnd()):mix(.927,1.023,rnd());
      const tone=(blonde?.58:mom?.236:.294)+.068*sin(23*t+phase)+.106*signed()
        +(rim&&long?.125:rim&&blonde?.077:0);
      const ny=loose?1.8:1;
      const members=loose?1:Math.ceil((rim?13:11)*detail);
      for(let i=0;i<members;i++){
        const offset=(i+.5)/members-.5;
        const parting=clamp(t+offset/total+.0019*signed());
        const u0=rim?.0004:pow(parting,1.15);
        const drift=ny*(.004+.007*rnd()),sway=signed(),twist=tau*rnd();
        const tint=tone+.094*signed()+.19*pow(rnd(),4)-.042;
        const alpha=loose?(.56+1.1*rnd()):(.64+.84*rnd());
        const rise=(rim?.005:.007)+.012*rnd()+.01*(1-abs(offset)*2)+(loose?.038*rnd():0);
        const root=loose?.022+rnd()*.26:rnd()**3*.113;
        const end=loose?min(1,root+.17+.77*rnd()):reach+.055*signed();
        const w=(loose?.00068+.00066*rnd():.00105+.00124*rnd())/(.72+.28*detail);
        const samples=max(11,Math.round((38+5*cast)*(.72+.28*detail)*(end-root)));
        filaments(samples,w,a=>{
          const v=mix(root,end,a), dim=smooth(v/.26),tail=smooth((v-.44)/.58);
          const weight=sin(PI*a),slide=(.012+.011*sway)*sin(9*v+phi)+.009*cos(17*v+phi2);
          const u=clamp(u0+(slide+drift*sin(12*v+twist))*smooth(base/.15)*weight);
          const {p,n,tint:local}=drape(u,min(v,1));
          // Continue the motion of the wave into the fine ends.
          if(v>1)p.addScaledVector(p.clone().sub(drape(u,.976).p),(v-1)/.024);
          const wave=shift*(sin(13*v+phi)+.43*sin(23*v+phi2));
          const flick=tail*(wave+.04*bend2+.047*sway*tail*tail);
          const crown=.008*(1+sin(9*v+phi))+.006*sin(16*v+twist);
          p.addScaledVector(n,(rise+crown+.008*sin(10*v+phi2))*smooth((a+.009)/.113)-.01*(1-smooth(a/.113)));
          p.x+=s*(flick*.73-.007*cast*weight);
          p.y+=.018*sway*tail+.009*sin(14*v+phi2)*weight;
          p.z+=flick*1.13+.01*sin(9*v+phi2)*weight;
          if(rim){
            const d=parting,curve=sin(PI*d);
            const r=(.059+.10*smooth(v*2))*(1-.78*tail)*d;
            p.addScaledVector(n,-r);
            p.z+=(.074*curve+.019+.021*bend+.008*sin(16*v+twist))*smooth(a/.125);
            p.x-=s*(.019+.019*sin(10*v+phi)+.011*sway)*weight;
            p.x+=s*(.028*tail+.022*cast*tail*bend);
            const tangent=V(-s*.33,n.y*.44,.93);
            n.lerp(tangent,.67).normalize();
          }
          if(loose){
            p.addScaledVector(n,(.021+.052*bend)*weight);
            p.x+=s*.047*sin(5*a+phi)*weight;
            p.z+=.036*sin(5*a+twist)*weight;
          }
          const sheen=.062*bell(v-.207+.034*sin(10*u+phase)+.019*bend,.07)
            +.039*bell(v-.647+.061*cos(8*u)+.028*bend,.081);
          const hue=mix(.03,tint+.035*tail+.035*wave+.12*(local-.2),smooth((v+.04)/.227));
          const gain=(.81+.12*weight+.115*dim+.04*sin(8*v+phi)+.113*cast)*alpha;
          return {p,n,c:shade(hue+sheen,gain)};
        });
      }
    }
    for(let j=0;j<68;j++)bundle(j,68);
    for(let j=0;j<17;j++)bundle(j,17,true);
    const wisps=Math.ceil(71*detail);
    for(let j=0;j<wisps;j++)bundle(j,wisps,j%4===0,true);

    // Irregular short underhairs cross at the part. The surface remains
    // covered as the longer hair changes direction away from the crown.
    const partCount=Math.ceil(269*detail);
    for(let i=0;i<partCount;i++){
      const u0=pow((i+rnd())/partCount,1.53)*.78,angle=tau*rnd(),phi=rnd()*tau;
      const tone=(blonde?.35:mom?.14:.121)+.112*signed(), cast=1-smooth(u0/.079);
      const v0=.0004*rnd(),end=.122+.21*rnd(),cross=.006+.014*signed();
      const lift=.008+.017*rnd(),lean=.006*signed();
      filaments(13,.00093+.0012*rnd(),t=>{
        const v=mix(v0,end,t),u=clamp(u0+.008*sin(10*t+angle)*sin(PI*t));
        const {p,n}=drape(u,v);
        p.x-=s*cross*(1-t);
        p.y+=.003*sin(t*8+phi)+lean*sin(PI*t);
        p.z+=cast*(.008+.013*sin(t*9+phi))*sin(PI*t);
        if(blonde){
          p.z+=.033*cast*bell(t,.28);
          p.y-=.013*cast*bell(t,.18);
        }
        p.addScaledVector(n,.0015+lift*sin(t*PI)+.004*sin(8*t+phi));
        return {p,n,c:shade(tone+.078*t,.62+.43*sin(t*PI))};
      });
    }
    const ends=Math.ceil((blonde?489:long?534:383)*detail);
    for(let i=0;i<ends;i++){
      const base=pow((i+rnd())/ends,1.35),d=rnd(),phi=tau*rnd();
      const start=.548+rnd()*.14,end=.872+.153*rnd();
      const strength=.77+.53*rnd(),tone=(blonde?.417:mom?.184:.236)+.12*signed();
      const tip=.064*signed(),depth=.071*signed();
      filaments(15,(blonde?.72:1)*(.0028+.0036*rnd())*(1+(.39+.42*(1-detail))*smooth(base/.4)),a=>{
        const v=mix(start,end,a),u=clamp(base+.011*sin(7*v+phi));
        const {p,n}=drape(u,min(.999,v));
        const r=.016+.18*d*(1-.65*a);
        p.addScaledVector(n,-r);
        p.x+=s*(.021*sin(11*v+phi)*a+tip*a*a);
        p.z+=.021*sin(9*v+phi)*a+depth*a*a;
        n.multiplyScalar(-1);
        if(u<.23)n.lerp(V(-s*.4,0,.88),.49).normalize();
        return {p,n,c:shade(tone+.072*a,strength*(.48+.48*a))};
      });
    }

    // Overlapping layers catch light in the turns of the waves. The locks
    // emerge near the cheek and separate in front of the shoulder.
    const layers=long?12:mom?7:9;
    for(let j=0;j<layers;j++){
      const layer=(j+.5)/layers;
      const seed=tau*rnd(),lift=signed(),wiggle=signed(),kick=signed();
      const front=smooth(1.37*layer);
      const sway=(long?.077:.054)*(.7+.5*rnd());
      const root=.217+.201*rnd(),end=.925+.098*rnd();
      const tone=(blonde?.56:long?.261:.226)+.133*signed();
      const density=Math.ceil((long?23:18)*detail);
      for(let i=0;i<density;i++){
        const w=(i+.5)/density-.5;
        const h=rnd(),rotation=tau*rnd(),tip=signed();
        const u=.018+.201*(1-layer)+w*.045;
        const color=tone+.117*signed()+.095*rnd()**3;
        const length=end+.036*signed(),radius=.00141+rnd()*.00168;
        const glint=.73+.48*rnd();
        filaments(27,radius/(.73+.27*detail),a=>{
          const v=mix(root,length,a);
          const {p,n}=drape(clamp(u+.012*sin(9*v+seed)+.005*sin(rotation+16*v)),v);
          const fall=smooth((v-.44)/.411),emerge=smooth(a/.33);
          const bend=sin(13.8*v+.77*seed+.629*wiggle);
          const crossing=.68*sin(14*v+seed)+.32*sin(26*v+.68*seed);
          const lock=sway*(1+.35*w)*crossing;
          const taper=sin(PI*a);
          const inward=long?.228:blonde?.185:mom&&tucked?.037:.136;
          p.x+=s*emerge*((.012+.055*lift)*taper+lock-.015*w-fall*front*(inward+.048*kick));
          p.z+=emerge*(.036+.069*front+.049*bend+.052*fall*front+.014*h);
          if(mom&&tucked)p.z-=.111*fall;
          p.y+=.018*tip*fall+.027*wiggle*fall+.011*cos(11*v+seed)*taper;
          p.x+=.017*tip*fall+.009*cos(14*v+rotation)*taper;
          p.z+=.015*tip*fall+.006*sin(12*v+rotation);
          n.lerp(V(s*(.6-front*.72),.123*crossing,.84),emerge*.84).normalize();
          const light=.056*bell(v-.636+.056*bend,.057)+.071*bell(v-.854,.109);
          return {p,n,c:shade(color+light,.977*glint*(.77+.22*emerge))};
        });
      }
    }
    if(blonde){
      // Thread the hoop through the exposed earlobe at its real depth.
      ball(gold,s*.683,-.164,.066,.016,.017,.017,'shine');
      put(new T.TorusGeometry(.078,.008,7,30),gold,xform(s*.686,-.24,.071,.063,.629*s,-s*.07),'shine');
    }
  }

  // Very close, individually scattered silver hairs with no opaque base.
  // Sparse short roots let the real scalp through around the fade.
  function silver(){
    const top=.72,chin=.86;
    function scalp(s,a,y){
      const q=max(0,-y/chin),r=sqrt(max(0,1-(y/(y>0?top:chin))**2));
      const co=cos(a),si=sin(a);
      const w=width*r*(1-.105*q*q+.028*bell(q-.56,.1));
      let z;

        const mid=.397*q**5,front=y<0?.642-.103*q**1.15-.142*q**17:.642*r;
        z=co>0?mid+(front-mid)*co**(.91-.215*bell(q-.38,.39)):mid+.642*r*(1-.34*q*q)*co;
      
      return {p:V(s*w*si,y,z),n:V(s*si*r,y/(y>0?top:chin),co*r).normalize()};
    }
    const density=.5+.5*detail;
    for(const s of [-1,1]){
      const count=Math.ceil(5760*density);
      for(let j=0;j<count;j++){
        const theta=1.165+rnd()*2.013;
        const center=clamp((theta-1.205)/.53),behind=smooth((theta-1.54)/1.31);
        const z0=.105+.142*center+.115*behind+.013*sin(theta*8+s);
        const z1=-.058-.249*smooth((theta-1.606)/.92);
        const y0=mix(z1,z0,rnd());
        const edge=smooth((theta-1.165)/.27)*smooth((z0-y0)/.162)*smooth((y0-z1)/.119);
        if(rnd()>edge**1.32)continue;
        const warm=rnd(),flash=rnd()<.049+.194*(1-edge);
        const tint=flash?.82+.18*rnd():.062+.31*warm**2;
        const length=(.029+.049*rnd())*(.4+.6*edge);
        const fall=.41+.33*rnd()+.19*behind;
        const lift=.0016+.006*rnd()+.0018*edge;
        const curve=.009*signed(),radius=(.00069+.00073*rnd())/(.73+.27*detail);
        filaments(4,radius,t=>{
          const a=theta+length*(.75-.36*behind)*t+curve*sin(PI*t);
          const {p,n}=scalp(s,a,y0-fall*length*t);
          p.addScaledVector(n,.001+lift*sin(PI*.7*t));
          return {p,n,c:shade(tint+.042*t,.87+.22*t+.12*warm)};
        });
      }
    }
  }
  function cropped(){
    // Fit the fringe to the temples and nape of the head.
    function cap(u,v){
      const a=tau*u;
      const front=max(0,cos(a)),back=max(0,-cos(a));
      const stop=1.604-.591*pow(front,.72)+.63*back+.02*sin(11*a)+.013*sin(34*a);
      const b=mix(.001,stop,v);
      const n=V(sin(b)*sin(a),cos(b),sin(b)*cos(a));
      const fade=smooth(v/.104)*smooth((1-v)/.112);
      const k=sin(65*a+7*v)+.61*sin(107*a+13*v);
      const y=n.y*(n.y>0?.72:.733);
      const r=max(0,-n.y),w=width*(1+.025*r*r);
      const p=V(w*n.x,y,.642*n.z+.27*r**4);
      const d=(.022+.051*smooth(cos(b)*1.52))*(.17+.83*fade);
      p.addScaledVector(n,d+.002*k*fade);
      return {p,n,k,fade};
    }
    grid(96,19,true,(u,v)=>{
      const {p,k,fade}=cap(u,v);
      const c=shade(.153+.048*k,.68+.25*fade+.049*k);
      return [p,c];
    });
    // Each temple fades from fine roots to slightly lifted, tapered tips.
    // Allow a few finer hairs to escape along the outline around each ear.
    for(const s of [-1,1]){
      const count=Math.ceil(873*detail);
      for(let j=0;j<count;j++){
        const front=rnd()<.34,offset=front?rnd()**1.53:rnd();
        const u0=(front?.104:.072)+(front?.157:.42)*offset;
        const start=.057+.589*rnd();
        const fall=min(1.039+.034*signed()-start,.44+.345*rnd());
        const shift=(.007+.035*rnd())*.62;
        const pale=rnd()**2,phase=rnd()*tau,loose=rnd()<.071;
        const lift=.008+.011*rnd()+(loose?.019:0);
        const hue=.071+.19*pale;
        const rad=(.00108+.00136*rnd())*(loose?.61:1)/(detail*.34+.66);
        filaments(13,rad,t=>{
          const v=start+fall*t, u=u0+shift*t+.004*sin(6*t+phase)*sin(PI*t);
          const {p,n}=cap(s===1?u:1-u,v);
          const bump=(.003+.003*sin(8*t+phase))*sin(PI*t);
          p.addScaledVector(n,.001+bump+lift*sin(PI*t)+.007*t);
          return {p,n,c:shade(hue+.036*t,.79+.17*sin(PI*t)+.05*cos(7*t+phase))};
        });
      }
    }
    // Fine transition strands follow the irregular hairline where the
    // longer locks part. These are short and lie flatter at the temples.
    const feather=Math.ceil(379*detail);
    for(let i=0;i<feather;i++){
      const x=(i+rnd())/feather*2-1, angle=.193*x;
      const curl=.009*signed(),length=.171+.169*rnd(),hue=.067+.19*rnd(),phase=tau*rnd();
      const end=1.054+.053*signed(),amp=.009+rnd()*.019;
      filaments(10,.00128+.00166*rnd(),a=>{
        const u=(1+angle+(.004*sin(5*a+phase)+curl)*sin(PI*a)+.011*(1-a))%1;
        const {p,n}=cap(u,end-(1-a)*length);
        const roll=sin(a*PI);
        p.addScaledVector(n,.012+amp*roll+.007*sin(8*a+phase)+a*.016);
        return {p,n,c:shade(hue,.71+.25*roll)};
      });
    }
// Tousled loose curls. Each guide moves through three dimensions over the
// crown. The ribbons roll across the guide as they arc out and turn back in.
    const scalp=(a,b)=>{
      const n=V(sin(a),cos(a)*cos(b),cos(a)*sin(b));
      return {n,p:V(width*n.x,.72*n.y,.642*n.z)};
    };
    function curl({a0,a1,b0,b1,body=.12,h=.195,sweep=.08,phase=rnd()*tau,
        cast=.22,turn=.27,tint=.16,density=62,fringe=false}){
      const whirl=.5+.55*rnd(), freq=6.48+2.08*rnd(), twist=signed()*.87;
      const roll=.57+.5*rnd(),dip=signed()*.28, angle=.34*signed();
      function root(t){
        const z=clamp(t),stay=sin(PI*z),tip=smooth((z-.63)/.37);
        const swing=freq*t+phase;
        const a=mix(a0,a1,t)+cast*stay+sweep*sin(swing)*(fringe?.4+z:.93)
          +.023*cos(14*t+phase*2)*stay+turn*tip*(1.17-.29*cos(8*t+phase));
        const b=mix(b0,b1,t)+dip*stay+.071*cos(swing+.47)*stay
           +(fringe?.067*sin(6*t+phase):.116*sin(8*t+phase))*tip;
        const {n,p}=scalp(a,b);
        const wave=.84+.23*cos(swing+.3)+.08*cos(12.4*t+phase)*whirl;
        const lift=(fringe?.052:.071)+h*(stay**.7)*wave+.017*tip;
        p.addScaledVector(n,lift);
        p.y+=(fringe?-.037:.027)*tip+.031*stay*sin(swing+.7);
        if(fringe)p.y+=.068*tip*smooth((abs(a)-.78)/.31);
        p.z+=fringe?.029*tip+.03*cos(swing)*stay:.012*sin(7*t+phase);
        return {p,n,stay,tip};
      }
      // A moving cross-section gives rolled locks real volume at any angle.
      const steps=24,frames=[];
      for(let i=0;i<=steps;i++){
        const t=i/steps,r=root(t),tangent=root(t+.002).p.sub(root(t-.002).p).normalize();
        const side=tangent.clone().cross(r.n).normalize();
        const up=side.clone().cross(tangent).normalize();
        side.applyAxisAngle(tangent,angle+twist*roll*sin(5.8*t+phase));
        const strandLift=up.lerp(r.n,.29).normalize();
        frames.push({...r,side,up:strandLift});
      }
      function strand(u,t){
        const v=t*steps, i=min(steps-1,Math.floor(v)), f=v-i, A=frames[i],B=frames[i+1];
        const p=A.p.clone().lerp(B.p,f), n=A.up.clone().lerp(B.up,f).normalize();
        const side=A.side.clone().lerp(B.side,f).normalize(),w=2*u-1;
        const tip=mix(A.tip,B.tip,f),weight=mix(A.stay,B.stay,f);
        const span=body*(.36+.64*weight**.58)*(1-.71*tip);
        const spin=1.74*t+phi(w,t);
        const grain=sin(16*u+spin)+.51*sin(27*u+spin*.72);
        p.addScaledVector(side,w*span);
        p.addScaledVector(n,span*(.49*(1-w*w)+.048*grain));
        n.addScaledVector(side,w*.72).normalize();
        return {p,n,w,tip,weight,grain};
      }
      function phi(w,t){return .79*sin(w*2.11+6.42*t+phase)}
      grid(8,19,false,(u,v)=>{
        const {p,n,w,grain}=strand(u,v*.855);
        return [p.addScaledVector(n,-.014),shade(.07+.035*grain+.048*(1-w*w),.66)];
      });
      const count=Math.ceil(density*detail);
      for(let i=0;i<count;i++){
        const u0=(i+rnd())/count, flick=signed(),sway=signed(),lift=rnd(),phi=tau*rnd();
        const start=.088*rnd(),end=.797+rnd()*.203,loose=rnd()<.094;
        const width=(loose?.0007:.00108)+.00118*rnd(),hue=tint+.115*signed()+.16*rnd()**4;
        const gain=(.68+.61*rnd())*(loose?1.14:1);
        filaments(steps,width/(.73+.27*detail),v=>{
          const t=mix(start,end,v);
          const cross=.043*sin(7.3*t+phi)+.033*sway*sin(12*t+phase);
          const {p,n,w,tip,weight,grain}=strand(clamp(u0+cross),t);
          const feather=sin(PI*v);
          p.addScaledVector(n,.009+(.012+lift*.024+(loose?.04:0))*feather+.006*sin(8*t+phi));
          p.x+=flick*(.008*feather+.026*tip)+.009*sin(8*t+phi);
          p.y+=sway*.027*tip+.013*sin(11*t+phi)*feather;
          p.z+=.015*cos(9*t+phi)*feather+.024*sway*tip;
          const spec=bell(t-.543+.089*sin(3*w+phase),.139);
          const tone=hue+.043*grain+.069*weight+.059*spec+.043*tip;
          return {p,n,c:shade(tone,gain*(.787+.216*weight+.124*spec))};
        });
      }
    }
    // A soft fade at the temples spills into the shorter curls at the sides.
    for(const s of [-1,1]){
      for(let i=0;i<6;i++){
        const k=i/5;
        curl({a0:s*(.51+.23*k),a1:s*(1.05+.11*rnd()),b0:-.94+1.5*k,b1:-.53+1.53*k,
          h:.112+.036*rnd(),cast:.112*s,sweep:.073,turn:.04*s,body:.118,tint:.112,density:39});
      }
    }
    // Staggered swirls over the crown break the outline into distinct peaks.
    for(let j=0;j<11;j++){
      const x=(j-5)/5,a=x*.87;
      curl({a0:a-.18*signed(),a1:a+.096*signed(),b0:-.98+.35*signed(),b1:.52+.23*signed(),
        h:.209+.046*rnd()-.036*abs(x),body:.124+.034*rnd(),sweep:.09,turn:signed()*.176,
        cast:signed()*.16,tint:.16+.077*signed(),density:55});
    }
    for(let j=0;j<9;j++){
      const x=(j-4)*.207,flip=j%3===1?-1:1;
      curl({a0:x-.33*flip,a1:x+.14*flip,b0:-.32+.1*signed(),b1:.645+.23*signed(),
        h:.216+.069*rnd()-.095*abs(x),body:.118+.027*rnd(),sweep:.127,turn:-flip*.165,
        cast:flip*.184,tint:.171+.046*signed(),density:61});
    }
    // A divided fringe falls in alternating hooks, leaving patches of the
    // underlying hairline visible between the tips.
    for(const [a,end,hook,phase] of [
      [-1.00,1.04,.084,1],[-.831,1.15,.082,2.11],[-.681,1.14,-.083,5.8],
      [-.54,1.213,-.074,1.24],[-.361,1.236,.061,2.48],[-.177,1.159,-.074,5.05],
      [-.089,1.26,-.063,4.37],[.073,1.224,-.073,3.56],[.219,1.251,-.105,2.55],
      [.327,1.168,-.075,1.69],[.54,1.168,-.128,3.7],[.759,1.086,-.065,4.29],
      [.911,1.013,.023,4.58]
    ])curl({a0:a*.64-.125,a1:a,b0:.022+.138*signed(),b1:end,body:.085+.023*rnd(),
      h:.149+.05*rnd(),cast:.126,sweep:.081,phase,turn:hook,tint:.119+.031*signed(),density:64,fringe:true});
    // The loose sweep across the brow overlays the descending fringe.
    for(let i=0;i<6;i++){
      const s=i%2===0?-1:1,row=Math.floor(i/2);
      curl({a0:-.023*s,a1:s*(.586+.15*row),b0:.068+.147*row,b1:.446+.225*row,
        h:.259-.019*row,cast:-.107*s,sweep:.112,turn:.041*s,body:.108,phase:.4+i*1.05,tint:.162,density:48});
    }
    // Wispy S-shaped hooks crossing the forehead in front of the fade.
    for(const [x,tipY,bend,sway] of [
      [-.557,.166,-.021,-.065],[-.417,.238,-.061,.042],[-.326,.227,-.084,.067],
      [-.231,.218,.043,-.051],[-.111,.242,-.055,.027],[-.029,.21,-.064,.064],
      [.056,.248,-.063,.035],[.137,.229,-.049,.063],[.234,.273,-.056,.074],
      [.319,.254,-.072,.015],[.464,.239,-.026,.05],[.531,.196,.009,.03]
    ]){
      const count=Math.ceil(57*detail),phase=tau*rnd(),shade0=.119+.037*signed();
      for(let j=0;j<count;j++){
        const off=(j+.5)/count-.5, twist=rnd()*tau,loose=rnd()>.916;
        const radius=(loose?.00069:.00101)+.00112*rnd();
        const tint=shade0+.085*signed()+.068*rnd()**2;
        const tip=tipY+.042*signed()+.046*abs(off),length=.101*signed();
        const raise=.019*signed(),side=.019*signed();
        filaments(19,radius/(.733+.267*detail),t=>{
          const turn=smooth((t-.63)/.37),lift=sin(t*PI);
          const xx=x+off*(.137-.089*turn)+sway*lift+bend*turn+side*t+.013*cos(8*t+twist);
          const y=mix(.594+length,tip+.026*abs(off),t)+.014*lift*sin(10*t+phase+off);
          const z=.642*sqrt(max(.01,1-(xx/width)**2-(y/.72)**2));
          const n=V(xx/width,y/.72,z/.642).normalize();
          const p=V(xx,y,z).addScaledVector(n,.032+lift*(.134+.023*cos(7*t+phase)+raise)+(loose?.038:0)*t);
          p.z+=.036*t+.009*sin(9*t+twist);
          p.y-=.012*t;
          return {p,n,c:shade(tint+.045*cos(8*t+phase+off),.753+.157*lift+.108*turn)};
        });
      }
    }
  }
  if(bald)silver();
  else if(sandy)cropped();
  else {flowing(-1);flowing(1)}
  if(xyz.length){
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
  if(fibres.length){
    const f=new T.BufferGeometry();
    f.setAttribute('position',new T.Float32BufferAttribute(fibres,3));
    f.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    f.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    f.setIndex(tri);
    put(f,0xffffff,undefined,'hair');
  }
}

