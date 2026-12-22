// Individual face measurements. All lengths are in local head coordinates.
// width, chin length, jaw taper, malar fullness, eye half-spacing, fissure,
// lid height, eye level, nasal tip, projection, smile span, lip, rise, smile gap.
const people={
 blue:  [.605,.849,-.042,.018,.22,.113,.057,.007,-.249,.161,.214,-.433,.042,.076],
 curls: [.663,.733,-.143,.033,.234,.127,.063,-.029,-.212,.111,.202,-.361,.063,.098],
 blonde:[.65,.761,-.148,.038,.244,.136,.075,-.015,-.216,.112,.209,-.364,.065,.092],
 braid: [.642,.788,-.087,.024,.243,.129,.067,-.009,-.224,.121,.177,-.390,.022,.004],
 pine:  [.736,.769, .041,.022,.257,.12,.056,-.018,-.248,.154,.235,-.414,.045,.087],
 berry: [.686,.764,-.046,.046,.245,.127,.053,-.026,-.215,.125,.229,-.372,.069,.093]
};
export const chinFor=style=>people[style][1];
const {cos,sin,exp,abs,sqrt,PI,max,min,pow}=Math;
const clamp=t=>min(1,max(0,t)), bell=(x,w)=>exp(-(x*x)/(w*w)),mix=(a,b,t)=>a+(b-a)*t;
export function sculptFace({style,T,V,ball,place,put,xform,sweep,skin,gold}){
  const [breadth,chin,jaw,cheek,gap,ew,eh,ey,ny,proj,mw,my,rise,opening]=people[style];
  const blue=style==='blue',dad=style==='pine',mom=style==='berry',curls=style==='curls',blonde=style==='blonde',braid=style==='braid';
  const girl=mom||blonde||braid,adult=dad||mom,top=dad?.791:blue?.785:.717;
  const [base,iris,brow,hair,lip,rouge]={
    blue:[0xffcca9,0x6495ab,0x80604a,0xb08b65,0xb96a67,0xee9485],
    curls:[0xffc399,0x648884,0x724225,0xb77638,0xc1665a,0xf78d71],
    blonde:[0xffcfac,0x549bc6,0x9c6844,0xce955b,0xd0545d,0xf3847a],
    braid:[0xffcaa9,0x839fb5,0x865639,0xbd8352,0xd6626e,0xe9807c],
    pine:[0xf9c09d,0x628294,0x866d58,0xc5a590,0xb65950,0xe98975],
    berry:[0xffc9a7,0x84623e,0x99623d,0xd19755,0xc95556,0xf38b80]
  }[style];
  const side=[-1,1],C=v=>v?.isColor?v:new T.Color(v);
  const palette=new Map();
  function swatch(c){if(c?.isColor)return c;if(!palette.has(c))palette.set(c,C(c));return palette.get(c)}
  const blend=(a,b,t)=>swatch(a).clone().lerp(swatch(b),clamp(t));
  let seed=82;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Sample painted, sculpted patches. Preserve continuous normals where a ring closes.
  function patch(n,m,fn,winding=1,finish='paint',join=false){
    const pos=[],col=[],idx=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,color]=fn(i/n,j/m),c=swatch(color);
      pos.push(x,y,z);col.push(c.r,c.g,c.b);
      const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;
      if(i<n&&j<m)winding>0?idx.push(a,b,e,a,e,d):idx.push(a,e,b,a,d,e);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(idx);g.computeVertexNormals();
    const N=g.attributes.normal;
    if(join)for(let j=0;j<=m;j++){
      const a=j*(n+1),b=a+n,v=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z);
    }
    put(g,0xffffff,undefined,finish);
  }
  function width(y){
    const w=breadth*(1+jaw*clamp(-y/chin)+cheek*bell(y+.18,.167)+(blue?.034:dad?.036:.011)*bell(y+.5,.166));
    if(!blonde||y>=-.17)return w;
    // Pull in below the cheekbone, then turn at the jaw angle into a
    // straighter diagonal. Soften the turn and round off the chin.
    const t=clamp((-y-.17)/.32),corner=-y-.49;
    return w-.036*t*t*(3-2*t)-.35*(corner+Math.hypot(corner,.021))+.04*bell(y+chin,.062);
  }
  const dz=y=>y/(y<0?chin:top);
  const radius=y=>sqrt(max(0,1-dz(y)**2));
  const shift=y=>(blue?.196:dad?.138:.144)*clamp(-y/chin)**3;
  const ala=dad?.108:blue?.086:girl?.069:.081;
  function sculpt(x,y){
    const u=abs(x),d=u-gap,k=y-ey;
    const browLine=.126+.024*bell(d,.083);
    // Brow ridge, orbital recess, cheekbones, buccal plane and jaw.
    let z=.038*bell(k-browLine,.069)*bell(d,.179)-.051*bell(k,.098)*bell(d,.168);
    z+=(girl?.045:.038)*bell(u-.325,.167)*bell(k+.162,.129);
    z-=(blue?.023:.009)*bell(u-.373,.09)*bell(y+.354,.11);
    z+=.053*bell(x,.285)*bell(y-my,.158);
    z+=(blue?.113:dad?.078:.064)*bell(x,.226)*bell(y+chin*.777,.15);
    if(blonde){
      // Define the plane beneath the cheek and the forward point of the chin.
      z-=.024*bell(u-.376,.106)*bell(y+.35,.115);
      z+=.034*bell(x,.157)*bell(y+.603,.116);
    }
    z-=.011*bell(x,.144)*bell(y-my+.163,.04);
    // Nose is sculpted into the head, from the glabella to the alar groove.
    const r=clamp((.14-y)/(.14-ny)),slope=bell(max(0,ny-y-.01),.055);
    z+=proj*(.18+.54*r)*bell(x,.058+.025*r)*slope*bell(max(0,y-.076),.128);
    z+=proj*.56*bell(y-ny,.059)*bell(x,ala*.98);
    z+=.068*bell(u-ala,.042)*bell(y-ny+.02,.044)-.013*bell(u-ala*1.55,.02)*bell(y-ny+.012,.046);
    z+=.021*bell(x,.026)*bell(y-ny+.064,.035);
    z+=.009*(bell(u-.031,.019)-bell(x,.018))*bell(y-(ny+my)/2+.017,.04);
    const creasex=ala+.048+.117*clamp((ny-y+.047)/.179);
    z-=(adult?.021:.01)*bell(u-creasex,.027)*bell(y-ny+.07,.121);
    z-=.022*bell(u-mw-.008,.042)*bell(y-my-rise,.042);
    return z;
  }
  function zAt(x,y){
    const w=width(y),r=radius(y),d=sqrt(max(0,r*r-(x/w)**2));
    return shift(y)+.642*d+sculpt(x,y)*clamp(d*3.8);
  }
  function path(c,points,rr,off=.004,finish='paint'){
    sweep(c,points.map(([x,y,d=0])=>[x,y,zAt(x,y)+off+d]),rr,finish,3);
  }
  function skinPaint(x,y,v){
    const u=abs(x),d=u-gap,sk=blend(base,0xd27f65,.095*(1-v)+.073*clamp(-y));
    if(v<.12)return sk;
    const flush=(girl?.68:.53)*bell(u-.34,.191)*bell(y-ey+.19,.123);
    sk.lerp(swatch(rouge),flush);
    sk.lerp(swatch(0x904335),.35*bell(d,.152)*bell(y-ey-.024,.091));
    sk.lerp(swatch(0xbc7257),.18*bell(d,.162)*bell(y-ey+.092,.053));
    sk.lerp(swatch(0xed9071),.59*bell(x,.112)*bell(y-ny,.078));
    sk.lerp(swatch(0xaf6549),.147*bell(u-.091,.032)*bell(y-ny-.116,.12));
    sk.lerp(swatch(0xffedca),.36*bell(x,.043)*bell(y-ny-.027,.023));
    sk.lerp(swatch(0x914334),.22*bell(x,.082)*bell(y-ny+.068,.019));
    sk.lerp(swatch(0x9a4e41),.19*bell(x,.123)*bell(y-my+.14,.04));
    sk.lerp(swatch(0xffedcc),.13*bell(x,.048)*bell(y-ny-.1,.161));
    sk.lerp(swatch(0xffe6bf),.13*bell(u-.294,.116)*bell(y-ey+.12,.059));
    if(blue||dad)sk.lerp(swatch(0x9e8478),.11*bell(y-my+.131,.155)*bell(x,.38));
    if(adult)for(let j=0;j<(dad?3:2);j++){
      const h=.289+j*.066+.024*bell(x,.17)+.011*sin(15*x+j);
      sk.lerp(swatch(0xa96957),(dad?.24:.152)*bell(y-h,.011)*bell(x,.295));
    }
    return sk.multiplyScalar(.987+random()*.026);
  }
  patch(158,108,(u,v)=>{
    // More rings near the eyes, mouth and nose than around the back of the head.
    const a=(u*2-1)*PI-.99*sin((u*2-1)*PI);
    const t=(v-.5)*(PI-.0004),y=sin(t)*(t<0?chin:top),x=width(y)*sin(a)*cos(t);
    const z=cos(a)*cos(t)*.642;
    return [x,y,shift(y)+z+sculpt(x,y)*clamp(z/.642*3.8),skinPaint(x,y,cos(a))];
  },1,'skin',true);

  // Recessed ear, helix and tragus.
  for(const s of side){
    place((breadth-.013)*s,-.055,.006,.115,.384*s,-.052*s,()=>{
      ball(base,0,0,0,.106,.166,.067);
      ball(0xe09279,.017*s,.007,.042,.067,.111,.027);
      ball(0xbf6e59,.006*s,-.012,.063,.031,.051,.008);
      sweep(0xffc1a1,[[.013*s,-.11,.056],[.08*s,-.048,.069],[.092*s,.068,.048],[.061*s,.133,.045],[-.006*s,.139,.047],[-.039*s,.084,.052]],[.006,.017,.02,.019,.017,.004]);
      sweep(0xffbda0,[[.024*s,-.064,.07],[.045*s,-.025,.077],[.039*s,.037,.07],[.011*s,.064,.071]],[.003,.012,.014,.001]);
      ball(base,-.02*s,-.029,.069,.027,.03,.014);
      if(mom)ball(gold,.017*s,-.122,.061,.036,.035,.03,'shine');
    });
  }
  // Almond-shaped eyes. Both lids, their folds and the corneal surface
  // share the same rim, so the expression also reads at three quarters.
  for(const s of side){
    const tilt=blue?-.002:dad?-.009:braid?.009:blonde?.011:mom?-.004:.006;
    const center=ey+(curls?.009:blue?.004:.003)*s;
    const pupil=girl?.063:curls?.058:blue?.055:.052;
    const light=0xfff9f1,lash=girl?0x472526:0x68382d;
    function edge(t,upper){
      const arc=pow(max(0,1-t*t),.71);
      return center+tilt*t+eh*arc*(upper?.946-.104*t:-.721+.15*t);
    }
    const eyePoint=(t,y)=>[s*(gap+t*ew),y,zAt(s*(gap+t*ew),y)];
    function glass(t,y){
      const k=clamp((y-edge(t,false))/max(.001,edge(t,true)-edge(t,false)));
      return .011+.030*(1-t*t)*4*k*(1-k);
    }
    patch(52,26,(u,v)=>{
      const t=2*u-1,y=mix(edge(t,false),edge(t,true),v),[x,,z]=eyePoint(t,y);
      const a=x-s*(gap-.007),b=y-center-.005;
      const r=sqrt(a*a+b*b)/pupil,theta=Math.atan2(b,a);
      let color=blend(0xfff7e8,0xd58578,pow(abs(t),5)*.68);
      if(r<1.075){
        const ray=.124*sin(theta*22+r*3)+.087*cos(35*theta-r*4);
        color=blend(iris,0xf0c883,.33*bell(r-.59,.095)+ray);
        color.multiplyScalar(1.06-.29*b/pupil+ray);
        color.lerp(swatch(0x172433),clamp((r-.775)*4.4));
        color.lerp(swatch(0x101223),clamp((.613-r)*12));
      }
      color.multiplyScalar(1-.29*v*v-.16*pow(v,9));
      return [x,y,z+glass(t,y),color];
    },s,'eye');
    for(const [dx,dy,r] of [[-.017,.026,.0105],[.018,-.009,.004]]){
      const x=s*(gap-.007)+dx,y=center+.005+dy,t=(x*s-gap)/ew;
      ball(light,x,y,zAt(x,y)+glass(t,y)+.002,r,r,.005,'glow');
    }
    for(const upper of [true,false]){
      const span=upper?.053:.044;
      patch(40,7,(u,v)=>{
        const t=u*2-1,h=pow(max(0,1-t*t),.56);
        const y=edge(t,upper)+(upper?1:-1)*v*(span*h+.006);
        const [x,,z]=eyePoint(t,y);
        const color=upper?blend(0xc17c64,base,.13+.62*sin(PI*v)):blend(0xce816a,base,.24+.72*sin(PI*v*.82));
        return [x,y,z+.002+.011*(1-v)+.012*h*sin(v*PI),color];
      },s*(upper?1:-1));
      function lid(offset,len,weight,c,depth){
        const list=[],rr=[];
        for(let i=0;i<=10;i++){
          const t=(i/5-1)*len,h=pow(max(.0001,1-t*t),.6),y=edge(t,upper)+offset*h;
          list.push([s*(gap+t*ew),y]);rr.push(.0006+weight*sin(PI*i/10)**.68*(1+.24*t));
        }
        path(c,list,rr,depth);
      }
      lid(0,1,upper?(girl?.009:.006):.0036,upper?lash:0xa46252,.014);
      if(upper)lid(.036,.987,.0035,0xcd896a,.014);
      else lid(-.027,.904,.0027,0xf5b992,.016);
    }
    if(girl)for(let j=0;j<7;j++){
      const t=.275+j*.115,x=s*(gap+t*ew),y=edge(t,true);
      const l=(mom?.014:.021)*(.65+j*.096);
      path(lash,[[x,y,.013],[x+s*l*.64,y+l*.47,.019],[x+s*l*1.03,y+l,.012]],[.0048,.0036,.00025],.002);
    }
    // Brows follow asymmetric arches. Individual strokes feather the edges.
    const elevate=blue?.009:curls?.02:braid?.008:dad?.005:.004;
    function arch(t){
      const x=.106+t*(blonde?.313:dad?.323:blue?.291:.301);
      const y=ey+(blue?.121:dad?.117:mom?.147:braid?.153:.161)+s*elevate+
        (blue?.023:dad?.026:mom?.045:.049)*sin(PI*(.9*t+.019))-
        (blue?.022:dad?.041:.046)*t**4+(blue?.015:0)*t;
      const r=(dad?.014:mom?.015:blue?.018:braid?.013:.015)*pow(max(0,sin(PI*(.036+.964*t))),.69)*(1.27-.72*t);
      return [s*x,y,r];
    }
    patch(32,5,(u,v)=>{
      const [x,y,r]=arch(u),h=y+(v*2-1)*r;
      return [x,h,zAt(x,h)+.006+.006*sin(v*PI),blend(brow,hair,.18+.16*cos(u*49+v))];
    },s);
    for(let i=0;i<(dad?25:39);i++){
      const u=random()*.94,[x,y,r]=arch(u),len=.007+u*.016,dy=r*(.49+random()*.65);
      path(i%4===0?hair:brow,[[x,y-dy],[x+len*s*.48,y+.004],[x+len*s,y+r*(.72+random()*.64)]],[.0004,.0013+random()*.0015,.0001],.014);
    }
    // Upper alar rim and nostril, philtrum, cheek creases and laugh lines.
    const ax=ala*.69;
    path(0x813b34,[[s*(ax-.028),ny-.045],[s*ax,ny-.034],[s*(ax+.021),ny-.038],[s*(ax+.029),ny-.047]],[.001,.012,.008,.001],.004);
    path(0xc17c62,[[s*(ala+.028),ny+.017],[s*(ala+.034),ny-.017],[s*(ala+.022),ny-.045],[s*(ala+.004),ny-.049]],[.0004,.0035,.003,.0001],.003);
    path(0xffd7ac,[[s*(ala+.01),ny-.025],[s*ax,ny-.023],[s*(ax-.029),ny-.026]],[.0007,.003,.0005],.005);
    if(adult){
      for(let j=0;j<3;j++){
        const x=gap+ew,y=center+tilt-.006-j*.013;
        path(0xce896b,[[s*(x-.015),y],[s*(x+.041),y+.02-j*.015],[s*(x+.081),y+.032-j*.026]],[.0004,.0039,.0002],.002);
      }
      path(0xd98f6b,[[s*(ala+.052),ny+.019],[s*(ala+.108),ny-.042],[s*(mw+.022),my+rise+.039],[s*(mw+.044),my+rise-.054]],[.0003,.0039,.0035,.0007],.004);
      path(0xc98e71,[[s*(gap-.106),center-.074],[s*(gap+.018),center-.099],[s*(gap+.111),center-.078]],[.0001,.0033,.0002],.003);
    }
    const freckles=curls?14:blonde?8:blue?5:braid?6:3;
    for(let j=0;j<freckles;j++){
      const x=s*(.155+.225*random()),y=ey-.124-random()*.086,r=.0016+.004*random();
      ball(j%3?0xe49e7c:0xcc8766,x,y,zAt(x,y)+.001,r,r*.87,r*.64);
    }
  }
  // Sculpt the lip line and dental arch along the same moving smile curve.
  const slant=blue?.013:curls?.012:blonde?-.007:braid?.008:dad?.005:-.007;
  const sm=t=>my+rise*t*t+slant*t+.005*bell(abs(t)-.24,.21);
  const arch=t=>pow(max(0,1-t*t),.83);
  const upper=t=>sm(t)+opening*arch(t)*.195;
  const lower=t=>sm(t)-opening*arch(t)*.805;
  patch(60,10,(u,v)=>{
    const t=u*2-1,x=mw*t,y=mix(lower(t),upper(t),v);
    return [x,y,zAt(x,y)+.012+.014*arch(t),blend(0x57222a,0x31111c,.54*abs(t))];
  });
  if(!braid){
    const teeth=blue?.79:curls?.59:dad?.708:.79;
    const divs=[0,.196,.368,.517,.66,.788,.89];
    for(const s of side)for(let i=0;i<divs.length-1;i++){
      patch(8,5,(u,v)=>{
        const t=mix(divs[i],divs[i+1],u)*s,x=t*mw;
        const curve=pow(abs(2*u-1),5)*.006;
        const y=upper(t)-mix(opening*teeth*arch(t)-curve-.005,.001,v);
        const c=blend(0xfff8eb,0xc9a78f,.12+.47*abs(t)**2+.34*v**3+.24*pow(abs(2*u-1),7));
        return [x,y,zAt(x,y)+.019+.011*arch(t)+.0028*sin(u*PI),c];
      },s);
    }
    patch(24,5,(u,v)=>{
      const t=(2*u-1)*.62,x=t*mw,y=lower(t)+opening*(curls?.238:.123)*arch(t/.62)*v;
      return [x,y,zAt(x,y)+.027,blend(0xa83341,0xef8081,v*.86)];
    });
  }
  for(const high of [true,false]){
    patch(58,8,(u,v)=>{
      const t=2*u-1,x=t*mw,w=arch(t);
      const h=high?(girl?.036:.026)+.007*bell(abs(t)-.23,.17)-.011*bell(t,.105):(girl?.043:.031);
      const y=high?upper(t)+h*w*v:lower(t)-h*w*v;
      const c=blend(lip,high?0x913e41:0xffaba1,high?.35*(1-v):.43*sin(PI*v));
      c.lerp(swatch(base),clamp((v-.62)*2.1)).multiplyScalar(.96+.05*cos(59*u));
      const z=.005+(.016+.014*w)*(1-v)+.018*w*sin(v*PI);
      return [x,y,zAt(x,y)+z,c];
    },high?1:-1);
  }
  for(const s of side){
    const y=sm(s),x=mw*s;
    path(0xa34f4b,[[x-.016*s,y-.006],[x,y],[x+.012*s,y+.014]],[.002,.007,.0004],.012);
    path(0xd48368,[[x+.008*s,y+.033],[x+.024*s,y+.002],[x+.042*s,y-.047]],[.0006,.004,.0001]);
  }
}

