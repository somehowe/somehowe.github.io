// Swept sandy hair. Coordinates are local to the portrait head, front = +Z.
// A continuous hairline supports the larger locks, with smaller tapered
// strands following the surface of each lock from a dark root to a light tip.
export function quiff({T,put,V,portrait=false}) {
  const {sin,cos,PI,abs,pow,max,min}=Math, tau=2*PI;
  const clip=t=>min(1,max(0,t));
  const ease=t=>{t=clip(t);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,u)=>ease((u-a)/(b-a));
  let sequence=1267;
  const rand=()=>((sequence=Math.imul(sequence,1664525)+1013904223>>>0)/4294967296);
  const pos=[],idx=[],col=[],colors=[0x342729,0x604c3e,0x876e59,0xb29b7c,0xdcc298,0xffedc1].map(c=>new T.Color(c));
  const tint=new T.Color();
  function point(p,t) {
    const value=clip(t)*4.9999,i=Math.floor(value);
    tint.copy(colors[i]).lerp(colors[i+1],value-i);
    pos.push(p.x,p.y,p.z);
    col.push(tint.r,tint.g,tint.b);
  }
  function grid(start,n,m,flip=false) {
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=start+j*(n+1)+i,b=a+n+1;
      if(flip)idx.push(a,b,a+1,a+1,b,b+1);
      else idx.push(a,a+1,b,a+1,b+1,b);
    }
  }
  // Smooth transition from the forehead to the narrow temple, over the ears,
  // then behind them to the soft, uneven hairline at the nape.
  const rim=[[0,.423],[.27,.468],[.61,.446],[.76,.398],[.86,.323],
    [1.04,.29],[1.14,.051],[1.20,.021],[1.29,.109],[1.45,.152],
    [1.59,.149],[1.72,.104],[1.83,-.157],[1.99,-.298],[2.34,-.444],[2.74,-.5],[PI,-.534]];
  function boundary(a) {
    const angle=abs(a);
    let i=1;
    while(i<rim.length-1&&rim[i][0]<angle)i++;
    const [x1,y1]=rim[i-1],[x2,y2]=rim[i];
    return mix(y1,y2,smooth(x1,x2,angle))+.008*sin(15*a)+.006*cos(32*a);
  }
  function shell(a,y,extra=0) {
    const height=.846;
    const r=Math.sqrt(max(0,1-(y/height)**2));
    const side=smooth(.19,.62,y);
    const swell=side*(.019+.017*sin(a*3+y*7))+.005*cos(35*a+8*y);
    const q=.646+extra+swell;
    return V(q*r*sin(a),y,(q+.022)*r*cos(a));
  }
  {
    const start=pos.length/3,steps=100,levels=19;
    for(let j=0;j<=levels;j++)for(let i=0;i<=steps;i++){
      const a=(i/steps-.5)*tau;
      const y0=boundary(a),v=j/levels;
      const y=j===0?y0+.009:j===1?y0:mix(y0,.8458,1-pow(1-(j-1)/(levels-1),1.36));
      const p=shell(a,y,j===0?-.153:0);
      const grain=cos(53*a+12*y)*.017+sin(32*a+13*y)*.014;
      point(p,.095+smooth(-.17,.68,y)*.165+smooth(0,.16,v)*.032+grain);
    }
    grid(start,steps,levels);
  }

  // Sculpt each lock on a changing tangent frame. Sections are flattened,
  // fluted and slightly twisted rather than circular. A few finer highlights
  // trace the same contours without crossing the outer silhouette.
  function lock(coords,width,depth,tone,detail=1,twist=0){
    const path=new T.CatmullRomCurve3(coords.map(p=>V(...p)));
    const steps=(portrait?[13,19,27]:[10,14,20])[detail];
    const sections=(portrait?[16,27,41]:[9,16,23])[detail];
    const strands=(portrait?[11,25,48]:[3,7,14])[detail];
    const rows=[],phase=tau*rand(),sweep=rand()-.5;
    let prev;
    for(let j=0;j<=steps;j++){
      const u=j/steps,p=path.getPoint(u),tangent=path.getTangent(u);
      const outward=V(p.x,p.y*.71,p.z).normalize();
      const across=tangent.clone().cross(outward);
      if(across.lengthSq()<.035&&prev)across.copy(prev);
      else across.normalize();
      if(prev){
        if(prev.dot(across)<0)across.negate();
        across.lerp(prev,.36);
        across.addScaledVector(tangent,-tangent.dot(across)).normalize();
      }
      prev=across.clone();
      across.applyAxisAngle(tangent,twist*u+.102*sin(u*5.8+phase));
      const n=across.clone().cross(tangent).normalize();
      const amount=.013+pow(max(0,sin(PI*pow(u,.895))),.71)*(.96+.064*sin(phase+u*8));
      rows.push({p,n,across,w:width*amount,h:depth*amount});
    }
    function sample(row,u,a,above=0){
      const {p,across,n,w,h}=row;
      const flow=a+phase+.113*sin(6*u)+u*sweep;
      const grain=.063*sin(flow*4)+.034*cos(7*flow+.29*u)+.019*sin(11*a+phase);
      return p.clone().addScaledVector(across,w*sin(a))
        .addScaledVector(n,h*(cos(a)+grain)+above);
    }
    const start=pos.length/3;
    // Allocate more of the cross section to the visible face of the lock.
    // Lengthwise pigment and normals follow the twist of the underlying hair.
    const angles=Array.from({length:sections+1},(_,i)=>{
      const x=2*i/sections-1;
      return 1.92*x+(PI-1.92)*x**5;
    });
    const grain=angles.map((_,k)=>.066*sin(k*4.8+phase)+.049*cos(k*8.82+phase*.51));
    for(let j=0;j<=steps;j++){
      const u=j/steps,row=rows[j];
      for(let k=0;k<=sections;k++){
        const a=angles[k],f=cos(a);
        const glint=.037*sin(5*a+phase+.41*sin(4*u))+.026*cos(a*8+phase-u);
        const value=tone+.022-.101*(1-f)-.154*(1-smooth(.03,.42,u))+.045*cos(phase+4*u)+glint;
        point(sample(row,u,a,row.h*.14*grain[k]),value+grain[k]*(.74+.26*sin(3*u+phase)));
      }
    }
    grid(start,sections,steps);
    // Sample fine exposed fibers from the actual mesh. Each follows an
    // independent flow along that surface with tapering widths, slight frizz,
    // varying sheen and occasional lifted ends. A separate seed keeps the
    // haircut identical when the higher resolution studio option is enabled.
    let seed=sequence;
    const random=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/4294967296);
    for(let f=0;f<4*[1,3,5][detail];f++)rand();
    for(let f=0;f<strands;f++){
      const base=pos.length/3;
      const offset=(2*(f+.15+.7*random())/strands-1)*1.325;
      const radius=min(.003,.062*width)*(.51+random())*(portrait?.633:1);
      const shade=random()<.43?-.077-.12*random():.075+.16*random();
      const arc=(random()-.5)*.396, fly=random()<.132;
      const lift=fly?random()*.022:.001+random()*.003;
      const startPhase=random()*tau;
      for(let j=0;j<=steps;j++){
        const u=j/steps,row=rows[j];
        const a=offset+.118*sin(5*u+phase)+arc*(u-.5)+.032*sin(8*u+startPhase);
        const r=radius*(.012+sin(u*PI));
        const v=V(),w=V();
        let k=0;while(k<sections-1&&angles[k+1]<a)k++;
        const t=(a-angles[k])/(angles[k+1]-angles[k]);
        const q=3*(start+j*(sections+1)+k);
        const center=v.fromArray(pos,q).lerp(w.fromArray(pos,q+3),t);
        const tangent=w.fromArray(pos,q+3).sub(center);
        if(tangent.lengthSq()<1e-12)tangent.copy(row.across);
        tangent.normalize();
        const h=.00035+lift*sin(u*PI)*(.68+.3*cos(startPhase+u*5));
        center.addScaledVector(row.n,h*cos(a)).addScaledVector(row.across,h*sin(a));
        const sheen=shade+tone+.039*sin(startPhase+u*6)-.143*(1-smooth(.086,.48,u));
        for(let edge=-1;edge<=1;edge+=2){
          const p=center.clone().addScaledVector(tangent,r*edge);
          point(p,sheen+.033*edge);
        }
      }
      grid(base,1,steps);
    }
  }

  // Hair above the ears is much shorter and darker. This section follows
  // the curvature of the head back toward the crown and fades to the nape.
  for(const sign of [-1,1]){
    for(let i=0;i<9;i++){
      const t=i/8;
      const a=1.185-.442*t+.026*rand(),y0=boundary(a)+.011*rand();
      const rise=.428*t+.104;
      const flow=[[2.164,.464+.166*t,.022],[1.707,.354+.258*t,.031],
        [1.489-.24*t,rise+.096,.032],[a+.106,rise+.03,.013],[a+.006,y0,-.015]];
      lock(flow.map(([a,y,d])=>shell(a*sign,y,d).toArray()),.061+t*.041,.019+t*.014,.257+t*.112+rand()*.068,i%4?0:1,sign*.41);
    }
    for(let i=0;i<4;i++){
      const a=1.16-.041*i;
      lock([[a+.087,.217+.072*i],[a+.019,.115+.054*i],[a,.015+.05*i]]
        .map(([a,y])=>shell(sign*a,y,.002).toArray()),.024,.011,.227+.008*i,0);
    }
    for(let i=0;i<8;i++){
      const a=1.948+i*.158+.054*rand();
      const end=boundary(a)+.044*rand()-.021;
      const flow=[[a-.152,.673,-.017],[a+.059,.51,.015],[a+.114,.221,.021],
        [a+.049,-.051,.036],[a-.008,(end-.056)*.58,.043],[a-.077,end,.036]];
      lock(flow.map(([a,y,d])=>shell(sign*a,y,d).toArray()),.099+rand()*.047,.034+rand()*.03,.295+rand()*.079,i%3?1:0,-sign*.197);
    }
    for(let i=0;i<4;i++){
      const a=1.87+i*.165;
      const y=boundary(a)-.013;
      lock([[a-.131,.17,.001],[a+.04,.034,.037],[a+.009,y*.73,.078],[a-.081,y,.129-.024*i]]
        .map(([a,y,d])=>shell(sign*a,y,d).toArray()),.047+rand()*.02,.026,.297+rand()*.051,0,-.34);
    }
  }
  // Gently overlapping arcs on the back of the head.
  for(let i=0;i<8;i++){
    const angle=2.013+.31*i;
    const flow=[[angle+.08,.843,0],[angle-.071,.727,.079],[angle-.106,.479,.06],[angle+.088,.181,.034],[angle+.124,-.141,.014]];
    lock(flow.map(([a,y,d])=>shell(a,y,d).toArray()),.145,.047,.322+.062*rand(),1);
  }

  // Asymmetric swept-back crown. The right side carries the weight up and
  // across; a smaller loose wave breaks over the left temple.
  lock([[.232,.392,-.549],[.14,.704,-.309],[-.069,.795,-.235],[-.328,.704,-.17],[-.469,.557,-.261]],.167,.068,.407,1,.39);
  lock([[.439,.497,-.281],[.269,.756,-.186],[.074,.864,-.106],[-.122,.924,-.036],[-.314,.828,-.089],[-.57,.538,-.207]],.218,.136,.447,2,.32);
  lock([[.526,.379,-.127],[.498,.574,-.066],[.401,.708,.024],[.193,.836,.072],[-.107,.938,.102],[-.323,.807,-.074]],.196,.089,.433,1,.28);
  lock([[.567,.318,.21],[.501,.53,.24],[.333,.711,.299],[.082,.824,.335],[-.127,.943,.208],[-.329,.918,.117],[-.48,.731,-.012]],.189,.12,.49,2,-.72);
  lock([[-.499,.314,.171],[-.57,.526,.093],[-.54,.65,.067],[-.394,.787,.139],[-.202,.851,.265]],.161,.108,.394,1);
  lock([[-.543,.281,.26],[-.544,.467,.231],[-.453,.65,.265],[-.318,.847,.246],[-.194,.902,.152]],.139,.102,.39,1,-.22);
  // Softly rounded front locks. Their paths intentionally overlap and cross
  // in silhouette so the crest reads as a single windswept shape from afar.
  lock([[.414,.324,.339],[.395,.458,.461],[.259,.604,.501],[.033,.748,.525],[-.185,.856,.435],[-.346,.77,.277],[-.493,.602,.19]],.178,.13,.517,2,-.43);
  lock([[.171,.432,.424],[.096,.509,.536],[-.146,.603,.574],[-.347,.686,.463],[-.496,.614,.345],[-.551,.418,.241]],.147,.097,.471,2,-.293);
  lock([[-.377,.347,.362],[-.37,.489,.465],[-.437,.595,.443],[-.537,.661,.357],[-.58,.627,.182]],.112,.077,.451,1,.58);
  lock([[.076,.414,.425],[-.069,.501,.567],[-.258,.57,.536],[-.393,.633,.487],[-.541,.625,.436],[-.623,.676,.332]],.092,.061,.477,2,-.4);
  lock([[.296,.397,.42],[.192,.508,.521],[.022,.576,.604],[-.218,.687,.588],[-.353,.835,.464],[-.343,.907,.299],[-.405,.938,.211]],.122,.095,.555,2,.24);
  lock([[.414,.376,.365],[.385,.514,.462],[.217,.64,.531],[.033,.757,.54],[-.119,.897,.469],[-.246,.977,.314],[-.395,.943,.204],[-.506,.865,.174]],.144,.082,.546,2,-.138);
  lock([[.292,.464,.44],[.162,.535,.564],[.019,.64,.633],[-.194,.794,.564],[-.246,.923,.477],[-.318,.983,.334]],.067,.045,.661,2,-.23);
  lock([[.194,.576,.478],[.116,.717,.561],[-.089,.895,.477],[-.22,.979,.392],[-.364,1.008,.331],[-.435,.97,.269]],.062,.047,.58,2,.18);
  lock([[.509,.273,.311],[.488,.413,.404],[.427,.56,.421],[.275,.686,.453],[.126,.776,.411],[.094,.838,.269]],.105,.075,.471,2);
  lock([[.53,.37,.292],[.556,.515,.261],[.486,.632,.25],[.367,.73,.243],[.272,.815,.106]],.081,.045,.409,1);
  // Flyaways and glancing highlights above the wave and along the part.
  lock([[.002,.567,.55],[-.126,.622,.607],[-.289,.682,.548],[-.49,.744,.449],[-.604,.78,.371]],.045,.028,.664,1);
  lock([[-.297,.587,.442],[-.397,.616,.516],[-.561,.621,.438],[-.621,.58,.329]],.034,.024,.606,0);
  lock([[.335,.49,.488],[.299,.549,.621],[.142,.648,.662],[-.023,.711,.634],[-.143,.833,.555]],.018,.012,.661,1);
  lock([[-.229,.887,.365],[-.222,.987,.347],[-.315,1.064,.19],[-.449,1.023,.114]],.033,.024,.633,1);
  lock([[-.134,.748,.547],[-.159,.927,.449],[-.207,1.033,.28],[-.341,1.048,.149]],.025,.017,.708,0);
  lock([[-.23,.525,.53],[-.403,.522,.482],[-.561,.586,.395],[-.638,.636,.301]],.053,.039,.465,1,-.62);
  lock([[.535,.33,.195],[.547,.433,.341],[.491,.587,.306],[.374,.722,.248],[.221,.781,.126]],.062,.035,.527,1,.48);
  lock([[.414,.434,.383],[.34,.563,.521],[.162,.695,.624],[.037,.836,.572],[-.177,.933,.493]],.034,.021,.631,1,-.19);
  lock([[-.384,.503,.39],[-.397,.637,.464],[-.531,.707,.403],[-.611,.713,.342],[-.666,.665,.286]],.048,.03,.545,1);
  lock([[-.164,.762,.512],[-.302,.846,.464],[-.442,.854,.388],[-.593,.835,.329]],.036,.021,.621,0);
  lock([[.035,.611,.584],[-.163,.746,.595],[-.374,.784,.506],[-.604,.771,.429],[-.733,.687,.323]],.068,.041,.522,1,.39);
  // Tie the temple edges into the swept crown. A warm streak crosses over
  // several darker layers, most apparent when the portrait is turned.
  for(const d of [-1,1]){
    lock([[.237*d,.726,.316],[.468*d,.593,.361],[.594*d,.431,.319],[.607*d,.319,.28],[.575*d,.238,.272]],.065,.03,d===1?.468:.4,1,d*.26);
    lock([[.484*d,.539,.351],[.562*d,.447,.351],[.594*d,.287,.292],[.575*d,.241,.297]],.029,.016,.514,0);
    lock([[.573*d,.396,.201],[.617*d,.326,.256],[.618*d,.201,.23],[.618*d,.091,.231]],.022,.013,.417,0);
  }
  lock([[.092,.482,.491],[.002,.493,.576],[-.16,.547,.604],[-.309,.59,.531],[-.407,.616,.514]],.047,.034,.454,0);
  // Lift the crest off-center, leaving a wide open forehead and an airy top.
  for(let i=0;i<pos.length;i+=3) {
    const x=pos[i],y=pos[i+1],z=pos[i+2];
    const crest=Math.exp(-(((x+.132)/.298)**2+((z-.208)/.491)**2));
    const lift=smooth(.571,1.026,y)*crest;
    pos[i+1]+=.079*lift+.069*smooth(.234,.418,y)*(1-smooth(.449,.688,y))*smooth(.223,.459,z);
    pos[i]-=.03*lift;
    pos[i+2]+=.037*lift;
    pos[i+1]-=.122*smooth(.73,1.19,y);
    pos[i+1]+=.112*smooth(.04,.51,-y)*smooth(.03,.28,-z);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  put(geo,0x976947);
}
