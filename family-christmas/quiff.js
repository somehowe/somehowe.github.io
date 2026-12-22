// Chestnut waves with dark roots and sandy filaments. Coordinates are local to the portrait head, front = +Z.
// A continuous hairline supports the larger locks, with smaller tapered
// strands following the surface of each lock from a dark root to a light tip.
export function quiff({T,put,V,portrait=false,density=portrait?1:.55}) {
  const {sin,cos,PI,abs,pow,max,min}=Math, tau=2*PI;
  const clip=t=>min(1,max(0,t));
  const ease=t=>{t=clip(t);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,u)=>ease((u-a)/(b-a));
  let sequence=1267;
  const rand=()=>((sequence=Math.imul(sequence,1664525)+1013904223>>>0)/4294967296);
  const pos=[],idx=[],col=[],colors=[0x201610,0x3c281b,0x5e3e27,0x916443,0xdcb379,0xffebbc].map(c=>new T.Color(c));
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
  const rim=[[0,.506],[.27,.536],[.53,.535],[.72,.482],[.95,.329],
    [1.047,.233],[1.156,.058],[1.246,-.016],[1.415,.074],[1.562,.084],
    [1.702,-.071],[1.781,-.158],[1.951,-.268],[2.31,-.318],[2.78,-.362],[PI,-.376]];
  function boundary(a) {
    let t=abs(a)%tau;
    if(t>PI)t=tau-t;
    let i=1;
    while(i<rim.length-1&&rim[i][0]<t)i++;
    const [a0,h0]=rim[i-1],[a1,h1]=rim[i];
    return mix(h0,h1,smooth(a0,a1,t))+.004*sin(13*a)+.003*cos(29*a);
  }
  const bell=(v,w)=>Math.exp(-(v*v)/(w*w));
  function shell(a,y,extra=0){
    const c=cos(a),s=sin(a),back=(1-c)*.5,front=max(0,c);
    const r=Math.sqrt(max(.0001,1-(y/(y>0?.923:.931))**2));
    const side=1-smooth(.348,.805,front);
    const swell=.062+.036*bell(y-.286,.391)+.035*abs(s);
    const noise=.032*sin(4*a+7*y+.56*sin(9*y))+.012*cos(13*a-6*y)+.008*sin(27*a+6*y);
    const ear=bell(c,.318)*bell(y+.011,.184);
    const nape=.185*smooth(.023,.419,-y)*side;
    const depth=(swell+noise)*side+.009*(1-side)-.155*ear-nape+.093*back*bell(y-.615,.244);
    const q=(.647+depth+extra)*r;
    return V(q*s,y,q*c-.039*back+.127*smooth(.351,.68,-y));
  }
  // Dark continuous underlayer. The sides meet the nape with no hard
  // cut line; the visible ends are left to the longer, lighter fibres.
  {
    const start=pos.length/3,steps=124,levels=29;
    for(let j=0;j<=levels;j++)for(let i=0;i<=steps;i++){
      const a=(i/steps-.5)*tau,y0=boundary(a),v=j/levels;
      const y=j===0?y0+.022:j===1?y0:mix(y0,.92298,1-pow(1-(j-1)/(levels-1),1.22));
      const p=shell(a,y,(j===0?-.247:j===1?-.099:j===2?-.039:0)-.198*smooth(.135,.303,-y));
      const grain=.026*cos(38*a+7*y)+.017*sin(62*a-12*y);
      point(p,.134+.064*smooth(0,.29,v)+grain);
    }
    grid(start,steps,levels);
  }

  // Sweep the flat face of a ribbon along a curved guide. The cross-section
  // is recomputed at every point, so it stays in the surface of the curl.
  const left=V(),right=V(),tangent=V(),cross=V();
  function ribbon(guide,radius,shade,accent,phase){
    const base=pos.length/3,n=guide.length-1;
    for(let j=0;j<=n;j++){
      const t=j/n,p=guide[j];
      tangent.subVectors(guide[min(n,j+1)],guide[max(0,j-1)]).normalize();
      cross.crossVectors(tangent,V(p.x,p.y*.64,p.z)).normalize();
      const w=radius*(.079+.921*smooth(0,.117,t))*(1-.981*smooth(.718,1,t));
      left.copy(p).addScaledVector(cross,-w);
      right.copy(p).addScaledVector(cross,w);
      const hue=shade+.061*sin(9*t+phase)+.042*sin(4*t+phase)+accent*bell(t-.52,.341)-.216*(1-smooth(0,.30,t));
      point(left,hue-.011);
      point(right,hue+.011);
    }
    grid(base,1,n);
  }
  // Massage nearby hairs into broad waves without letting the ends converge.
  // The lower density option keeps the same guide paths for group portraits.
  function brush(coords,span,height,tone,amount,seed,full=true){
    let state=seed;
    const random=()=>((state=Math.imul(state,1103515245)+12345>>>0)/4294967296);
    const signed=()=>2*random()-1,phase=random()*tau;
    const controls=coords.map(q=>V(...q));
    const soft=[controls[0]];
    for(let i=1;i<controls.length;i++){
      const p=controls[i-1],q=controls[i];
      soft.push(p.clone().lerp(q,.23),p.clone().lerp(q,.77));
    }
    soft.push(controls[controls.length-1]);
    const curve=new T.CatmullRomCurve3(soft);
    const count=Math.ceil(amount*density);
    const steps=Math.round((full?26:18)*(.72+.28*density));
    const row=[],across=V(),axis=V();
    let previous;
    for(let k=0;k<=steps;k++){
      const t=k/steps,p=curve.getPoint(t),h=curve.getTangent(t),up=V(p.x,p.y*.67,p.z).normalize();
      across.crossVectors(h,up).normalize();
      if(previous){
        if(previous.dot(across)<0)across.negate();
        across.lerp(previous,.47).normalize();
      }
      previous=across.clone();
      axis.crossVectors(across,h).normalize();
      if(axis.dot(up)<0)axis.negate();
      const width=span*(.135+.89*pow(max(.001,sin(t*PI)),.667)+.077*t);
      row.push({p,h,n:axis.clone(),a:across.clone(),width});
    }
    function track(k,v){
      const {p,a,n,width}=row[k],t=k/steps;
      const turn=.119*sin(7*t+phase)+.064*cos(9*t+phase*.7);
      const u=v+turn*t;
      const swell=height*(1-v*v)*(.82+.14*sin(8*t+phase)+.102*sin(11*v+phase))*(.068+.932*sin(t*PI));
      return p.clone().addScaledVector(a,width*u).addScaledVector(n,swell);
    }
    if(full){
      const base=pos.length/3,lead=Math.round(steps*.207);
      for(let k=lead;k<=steps;k++)for(let j=0;j<=6;j++){
        const t=k/steps,v=(j-3)/3;
        const q=track(k,v);
        q.addScaledVector(row[k].n,-.019-.094*smooth(.58,1,t)-.035*v*v-.083*(1-smooth(.036,.193,t)));
        point(q,tone-.097+.043*sin(11*v+phase)-.15*(1-smooth(.041,.352,t))-.071*v*v);
      }
      grid(base,6,steps-lead);
    }
    for(let j=0;j<count;j++){
      const v=2*(j+.5+.38*signed())/count-1;
      const phi=random()*tau,raise=random()*.021,glint=random(),fly=random()<.055;
      const reach=signed()*(full?.113:.089),spread=signed()*.073;
      const radius=(.00132+.00128*random())*(fly?.56:1)/(.64+.36*density);
      const hue=tone+.154*signed()+.039*sin(9*v+phase);
      const accent=glint>.88?.182+.118*random():.076*signed();
      const points=[];
      for(let k=0;k<=steps;k++){
        const {n,a,h}=row[k],t=k/steps,f=sin(PI*t),end=smooth(.638,1,t);
        const u=v+.067*sin(7*t+phi)*f+.042*sin(12*t+phi);
        const p=track(k,u);
        p.addScaledVector(n,.003+raise*f+(.009+(fly?.044:.007))*sin(6*t+phi)*f+.016*end);
        p.addScaledVector(a,spread*end+.008*sin(10*t+phi)+(fly?.057:0)*sin(5*t+phi)*f);
        p.addScaledVector(h,reach*end-.021*glint*(1-smooth(0,.13,t)));
        points.push(p);
      }
      ribbon(points,radius,hue,accent,phi);
    }
  }
  // Combed-down back with individually curling tips behind both ears.
  for(const s of [-1,1]){
    for(let i=0;i<22;i++){
      const a=1.523+1.74*i/21;
      const y0=boundary(s*a)-.059-.189*rand(),phase=rand()*tau;
      const curve=[];
      for(let j=0;j<=7;j++){
        const f=j/7,y=mix(.839+.062*sin(6*a+phase),y0,f);
        const angle=a+.23*(1-f)+.112*sin(8*f+phase*.39)+.063*sin(9*f+phase);
        const d=.052+.02*sin(f*PI)+.123*f*f+.031*sin(f*8+phase);
        curve.push(shell(angle*s,y,d).toArray());
      }
      brush(curve,.129,.045,.317+.097*rand(),32,733+347*i+s*51,false);
    }
    // The ear is partially visible under the lower arc. A few longer locks
    // spill onto the far side of its top edge, then wave back into the nape.
    for(let i=0;i<9;i++){
      const v=i/8,d=.027*sin(9*v);
      brush([
        [.476*s,.512-.127*v,.295+.03*v],[.606*s,.383-.149*v,.38-.14*v],
        [.747*s,.232-.137*v,.313-.242*v],[(.835+d)*s,.199-.207*v,.132-.25*v],
        [(.845+d)*s,.236-.393*v,-.078-.182*v],[.752*s,.193-.49*v,-.284],
        [.684*s,.123-.467*v,-.332-.074*v]
      ],.107,.054,.331+.084*rand(),28,9301+i*371+s*246,i%3===0);
    }
    for(let i=0;i<4;i++){
      const a=1.094+.057*i;
      const q=[[a+.003,.398,.003],[a+.053,.214,.016],[a+.114,.094,.026],[a+.081,-.038,.009],[a+.112,-.113+.029*i,.009]];
      brush(q.map(([u,y,d])=>shell(s*u,y,d-.074).toArray()),.042,.014,.263+.063*rand(),21,546+i*541+s*99,false);
    }
  }
  // Diverging, unequal sides of an off-centre part. Each root starts
  // inside the frontal hairline before arching upwards and folding over.
  for(const s of [-1,1]){
    const heavy=s>0,total=heavy?13:9;
    for(let i=0;i<total;i++){
      const v=i/(total-1),turn=Math.sin(v*PI),w=rand()-.5;
      const a=mix(-.399,s*1.079,v);
      const start=shell(a,boundary(a)+.022,-.068);
      const x=start.x,y=start.y,z=start.z;
      const scalp=.586*Math.sqrt(max(.01,1-(y/.763)**2));
      const crest=heavy?1.087-.502*v-.078*v*v:.857-.397*v-.008*v*v;
      const ridge=heavy?.028+.674*v:-.448-.253*v;
      const lean=heavy?.042+.083*v:.086;
      const curve=[
        [scalp*sin(a),y-.033,scalp*cos(a)],[x-s*.061+.019*w,y+.112,z+.128],
        [x+s*lean*.71,y+.166+.137*(1-v),z+.134+.058*turn],
        [ridge+s*.049*w,crest-.03+.092*w,.34+.081*v],
        [s*(heavy?.357+.411*v:.622+.172*v),crest-.035+.084*w,.236+.169*v],
        [s*(heavy?.697+.193*v:.785+.101*v),.753-.393*v+.075*w,.159+.095*v],
        [s*(.781+.086*v+.057*w),.56-.37*v,.004+.107*v],
        [s*(.75+.092*v),.396-.16*v,-.179+.044*v],
        [s*(.664+.083*v),.286-.22*v,-.368]
      ];
      const tone=.369+.089*rand()-.104*v;
      brush(curve,.145-.051*v,.088-.027*v,tone,74,41355+447*i+s*227);
    }
  }
  // A second wave runs over the crown, moving back rather than down.
  for(let i=0;i<12;i++){
    const t=i/11,side=-1+2*t,h=.891-.203*side*side;
    const path=[
      [-.175,.691,.259],[-.201+.184*t,.777,.243],
      [-.499+.933*t,h+.064*cos(8*t)+.021,.174],
      [-.568+1.119*t,h+.087,-.029],
      [-.601+1.156*t,h-.138,-.364],
      [-.602+1.196*t,h-.286,-.526+.074*side*side],
      [-.56+1.146*t,.309,-.589+.136*side*side]
    ];
    brush(path,.141,.085,.366+.094*rand(),42,910+i*88,i%2===1);
  }
  // Soft nape flares just behind the ear and narrows into the neck.
  // Short curls follow a darker underlayer to maintain coverage in profile.
  for(const s of [-1,1]){
    const family=(u,t)=>{
      const front=1-smooth(0,.66,u);
      const a=1.636+1.525*u+.109*t+.062*sin(t*8+2*u+3.2)*front;
      const y=.372-.894*t-.031*sin(14*u+s)*t;
      const r=.695+.042*sin(t*4)+.026*sin(9*u+7*t)-.167*smooth(.592,1,t);
      return V(s*r*sin(a),y,r*cos(a)-.028+.023*sin(5*t+7*u));
    };
    const base=pos.length/3;
    for(let k=0;k<=14;k++)for(let j=0;j<=44;j++){
      const t=k/14,u=j/44;
      const p=family(u,t*.883);
      const pinch=.247*smooth(.618,1,t)+.108*(1-smooth(0,.15,u));
      p.x*=1-pinch;p.z*=1-pinch;
      point(p,.159+.026*sin(49*u+3*t));
    }
    grid(base,44,14,s>0);
    let seed=197+s;
    const random=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/4294967296);
    const count=Math.ceil(419*density);
    for(let i=0;i<count;i++){
      const u=pow((i+random())/count,1.32),phi=tau*random(),d=.012+.032*random();
      const lo=.016+.239*random(),hi=.759+.257*random(),pts=[];
      for(let k=0;k<=14;k++){
        const w=k/14,t=mix(lo,hi,w),p=family(u+.023*sin(6*t+phi),t);
        p.x+=s*d*(.71+.46*sin(6*t+phi));
        p.z+=.037*sin(6*t+phi);
        pts.push(p);
      }
      ribbon(pts,.00148+.00127*random(),.242+.187*random(),.099*random(),phi);
    }
    for(let i=0;i<5;i++){
      const d=i/4;
      brush([[.42*s,.511,.273],[.553*s,.503,.354],[.686*s,.454-.062*d,.398],
        [.79*s,.317-.038*d,.302],[.846*s,.242-.067*d,.146],[.808*s,.124-.064*d,.054],
        [.749*s,.065-.095*d,-.156]],.095,.051,.329+.085*d,34,56321+s*99+i*346,i===2);
    }
  }
  // Curls from the high crest roll back into the parting and fan over
  // the lower waves at the crown so no seams show when the head turns.
  for(let i=0;i<11;i++){
    const t=i/10,a=2*t-1,h=.988-.168*a*a+.022*sin(7*t);
    brush([[-.226,.779,.372],[-.192+.491*t,.928+.059*cos(4*t),.304],
      [.53*a,h+.039,.109],[.589*a,h+.019,-.135],
      [.576*a,h-.115,-.409+.067*a*a],[.493*a,.599,-.641+.094*a*a],
      [.411*a,.412,-.773+.091*a*a]],.128,.043,.366+.065*cos(6*t),24,2204+i*71,false);
  }
  // Broken curves sit proud of the main sweep. A few loose, sunlit
  // strands double back at the crown and flick away next to each ear.
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const f=i/5,band=.034*sin(4*i+s);
      brush([
        [.634*s,.481,.089],[.736*s,.296,.043],[.822*s,.156,-.038-.064*f],
        [(f*.071+.789+band)*s,.066-.093*f,-.135-.054*f],
        [(.79-.044*f)*s,-.151,-.094-.171*f],
        [(.649+.069*f)*s,-.327+.041*f,-.198-.184*f],
        [(.537+.055*f)*s,-.44-.064*f,-.271-.146*f],
        [.44*s,-.481-.057*f,-.303-.088*f]
      ],.063,.035,.362+.129*rand(),30,21775+i*122+s*220,false);
    }
    for(let i=0;i<3;i++){
      const f=i/2;
      brush([
        [.415*s,.527,.321],[.554*s,.516,.39],[.67*s,.343,.426-.05*f],
        [.777*s,.206-.064*f,.292],[.873*s,.224-.051*f,.173],
        [(.954-.051*f)*s,.266-.082*f,.068],[.88*s,.353-.111*f,-.051]
      ],.055,.041,.528+.042*f,22,6193+127*i+s*320,false);
    }
  }
  brush([[-.219,.567,.422],[-.22,.776,.514],[-.102,.972,.44],
    [.081,1.136,.316],[.306,1.088,.204],[.566,.814,.205],[.671,.631,.155]],
    .062,.021,.607,43,49985,false);
  brush([[-.122,.532,.439],[-.119,.733,.57],[.084,.924,.575],[.321,.943,.488],
    [.574,.801,.408],[.712,.62,.342],[.817,.438,.321],[.868,.333,.116]],
    .065,.019,.594,42,14074,false);
  brush([[-.242,.568,.389],[-.327,.809,.432],[-.452,.993,.267],[-.593,.981,.082],
    [-.721,.681,.013],[-.764,.471,-.146]],.052,.033,.511,33,551029,false);
  brush([[-.302,.544,.406],[-.431,.713,.449],[-.657,.769,.276],[-.843,.549,.169],
    [-.841,.324,.083],[-.91,.199,.141],[-.982,.227,.196]],.039,.029,.539,35,2331,false);
  // Small roots rise directly from the forehead, diffusing the line between
  // the broad arch and the skin and lifting away at the sides of the part.
  const rootCount=Math.ceil(477*density);
  for(let i=0;i<rootCount;i++){
    const a=mix(-1.239,1.239,(i+rand())/rootCount),s=a<-.399?-1:1;
    const y0=boundary(a)+.021*rand()-.019,r=Math.sqrt(max(.02,1-(y0/.753)**2));
    const side=smooth(.65,1.22,abs(a));
    const x=.624*r*sin(a),z=.621*r*cos(a);
    const arch=.137+.149*rand(),sway=.056*(rand()-.5),points=[];
    for(let k=0;k<=9;k++){
      const t=k/9,h=sin(.5*PI*t);
      points.push(V(x+(.068*sin(a)+sway)*h+s*(.095*t*t-.018*h),
        y0+arch*t,
        z+(.109-.036*side)*h+.017*sin(PI*t)-.046*t*t));
    }
    ribbon(points,.0014+.001*rand(),.237+.119*rand(),.051*rand(),tau*rand());
  }
  for(const s of [-1,1]){
    // Dark soft underhairs turn in behind the jaw. Individual curls break
    // up the outline around each ear rather than making a blunt edge.
    for(let i=0;i<7;i++){
      const v=i/6;
      brush([[.569*s,.182,.003],[.656*s,.053,-.086-.118*v],
        [(.653+.051*v)*s,-.127,-.098-.113*v],[.647*s,-.236,-.117-.081*v],
        [(.571+.043*v)*s,-.326,-.132-.126*v],[.516*s,-.392,-.166-.144*v]],
        .079,.018,.268+.038*v,28,8126+i*421+s*321,false);
    }
    for(let i=0;i<6;i++){
      const v=i/5,d=.059*sin(i*4+s);
      brush([[.463*s,.673,.282],[.636*s,.637-.171*v,.391-.092*v],
        [(.771+d)*s,.511-.162*v,.281-.062*v],
        [(.861+d)*s,.388-.151*v,.184],
        [(.886-.064*v)*s,.291-.136*v,.118+d],
        [(.963+d)*s,.316-.241*v,.137],[.929*s,.386-.251*v,.106]],
        .028,.019,.474+.079*v,10,7593+i*178+s*193,false);
    }
    for(let i=0;i<4;i++){
      const t=i/3,p=.042*sin(3.7*i+s);
      brush([[.735*s,.166,-.068],[.829*s,.047,-.039-.062*t],
        [(.893+p)*s,-.091-.049*t,-.103],[.826*s,-.169-.056*t,-.173],
        [(.772+p)*s,-.199-.068*t,-.136],[(.803+p)*s,-.279-.01*t,-.116]],
        .033,.016,.481+.052*t,9,11692+i*445+s*121,false);
    }
  }
  // Fine sun-bleached strands gather into a few discontinuous streaks.
  brush([[-.144,.641,.49],[-.182,.784,.566],[-.06,.934,.574],
    [.079,1.066,.467],[.224,1.068,.341],[.487,.917,.256],[.705,.716,.194]],
    .023,.019,.794,18,81803,false);
  brush([[-.252,.608,.394],[-.329,.74,.498],[-.446,.816,.446],
    [-.607,.83,.283],[-.756,.661,.201],[-.815,.483,.094]],
    .029,.016,.769,15,31313,false);
  brush([[.047,.589,.475],[.12,.784,.599],[.256,.882,.563],
    [.493,.831,.49],[.66,.747,.349],[.791,.572,.271],[.832,.436,.132]],
    .021,.016,.738,18,88925,false);
  // Ease the upper nape into the skull, keeping volume over the part.
  for(let k=0;k<pos.length;k+=3){
    const y=pos[k+1],rear=smooth(.123,.901,-pos[k+2]);
    pos[k+2]+=.128*rear*(.52+.48*bell(y-.428,.567));
    pos[k+1]-=.052*rear*smooth(.222,.788,y);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  put(geo,0xffffff,undefined,'hair');
}
