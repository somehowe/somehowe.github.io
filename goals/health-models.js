// Sculptures for the WHOOP tab. The goals' projector supplies light, drag,
// inertia, pause, keyboard control and a single visibility-aware animation loop.
import {feature} from './geometry.js';

const {sin,cos,sqrt,PI,abs,max,min,pow}=Math, tau=2*PI;
function sample(fill){
  let seed=98253;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const list=[];
  const dot=(x,y,z,power=1)=>list.push(x,y,z,power*(.5+rand()));
  fill(dot,rand);
  return new Float32Array(list);
}
function points(g,model,t,roll=0,yaw=0,x=0,y=0,z=0,scale=1,power=1){
  const c=cos(roll)*scale,s=sin(roll)*scale,C=cos(yaw),S=sin(yaw);
  for(let i=0;i<model.length;i+=4){
    const a=C*model[i]+S*model[i+2],b=model[i+1];
    g.dot(x+c*a-s*b,y+s*a+c*b,z+scale*(C*model[i+2]-S*model[i]),model[i+3]*power);
  }
}
function star(g,x,y,z,r,e){
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    g.line([x,y,z],[x+r*cos(a)*(i%2?1:.74),y+r*sin(a),z],28,e);
  }
  g.ball([x,y,z],[r*.17,r*.17,r*.17],54,e);
}

const lunar=sample((dot,rand)=>{
  const craters=[];
  for(let j=0;j<45;j++)craters.push([1.6+3*rand(),.035+.15*rand(),.47+.52*rand()]);
  for(let j=0;j<17500;j++){
    const a=rand()*tau, r=sqrt(rand()),x=r*cos(a),y=r*sin(a),depth=sqrt(1-r*r);
    // Intersection of a lit sphere and an offset circular shadow.
    const rim=Math.hypot(x-.51,y-.35);
    if(rim<.96)continue;
    const surface=.68+.28*sin(9*x+6*y)*cos(11*y-x);
    dot(.76*x+.12,.76*y+.08,.45*depth*(rand()>.2?1:-1),surface*(.55+max(0,r-.77)*3));
  }
  for(let i=0;i<2200;i++){
    const a=tau*i/2200;
    const x=cos(a), y=sin(a);
    if(Math.hypot(x-.51,y-.35)>=.96)dot(.76*x+.12,.76*y+.08,0,.9);
    const X=.51+.96*x,Y=.35+.96*y;
    if(X*X+Y*Y<=1)dot(.76*X+.12,.76*Y+.08,.45*sqrt(1-X*X-Y*Y),.83);
  }
  for(const [a,r,d] of craters){
    for(let j=0;j<64;j++){
      const u=rand()*tau, x=d*cos(a)+r*cos(u),y=d*sin(a)+r*sin(u);
      if(x*x+y*y>.97||Math.hypot(x-.51,y-.35)<.96)continue;
      dot(.76*x+.12,.76*y+.08,.456*sqrt(1-x*x-y*y),.51);
    }
  }
});
function moon(g,t){
  const drift=.04*sin(t*1.13);
  points(g,lunar,t,-.13+.075*sin(t*.75),.07*cos(.45*t),0,drift);
  for(const [i,[x,y,z,r]] of [[.35,.29,.18,.128],[.73,.65,-.02,.072],[.72,-.007,.04,.054],[-.88,.42,-.12,.056],[-.83,-.45,.13,.033]].entries()){
    star(g,x,y+drift*.65,z,r*(1+.13*cos(t*2+i)),.44+.24*sin(2*t+i));
  }
}

const heartBody=sample((dot,rand)=>{
  const edge=a=>[.86*sin(a)**3,.054*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+ .122];
  for(let i=0;i<12500;i++){
    const a=tau*(i+rand())/12500;
    const [x,y]=edge(a);
    const r=rand()>.14?sqrt(rand()):.98+.025*rand();
    const z=sqrt(max(0,1-r*r))*.36*(rand()>.3?1:-1);
    const shine=max(0,cos(a+1.25))**15;
    dot(x*r,y*r,z,(.33+.47*r+.45*shine)*(r>.96?1.45:.77));
  }
});
function heart(g,t){
  const phase=t%1.1;
  const beat=Math.exp(-((phase-.14)**2)/.003)+.51*Math.exp(-((phase-.32)**2)/.006);
  points(g,heartBody,t,-.055,.15*sin(.82*t),0,.04,0,.91+.085*beat,1+beat*.22);
  const ecg=[[-1.25,0],[-.8,0],[-.73,.09],[-.64,0],[-.37,0],[-.28,-.16],[-.12,.31],[.01,-.38],[.16,.07],[.22,0],[.46,0],[.55,.1],[.66,0],[1.23,0]];
  for(let j=1;j<ecg.length;j++){
    const [a,b]=ecg[j-1],[x,y]=ecg[j];
    const pulse=1+2.2*max(0,1-2*abs(x-2.5*(phase/1.1-.5)));
    g.line([a,b,.41],[x,y,.41],Math.ceil(Math.hypot(x-a,y-b)*170),pulse);
  }
}

function squareFrame(dot,rand,x,y,w,h,r,z,power=1,n=900){
  for(let j=0;j<4;j++){
    const angle=j*PI/2;
    const xi=x+(w/2-r)*(j===0||j===3?1:-1),yi=y+(h/2-r)*(j<2?1:-1);
    const length=j%2?h-2*r:w-2*r;
    for(let k=0;k<n/4;k++){
      const f=rand(),u=angle+PI/2*f;
      if(k<n*.04)dot(xi+cos(u)*r,yi+sin(u)*r,z,power);
      else dot(xi-sin(angle+PI/2)*length*f+cos(angle+PI/2)*r,
        yi+cos(angle+PI/2)*length*f+sin(angle+PI/2)*r,z,power);
    }
  }
}
const shell=sample((dot,rand)=>{
  for(let j=0;j<3;j++)squareFrame(dot,rand,-.07,0,2.01,.99,.175,.18-j*.18,.98-j*.22,1230);
  for(let j=0;j<2;j++)squareFrame(dot,rand,1.04,0,.16,.425,.06,.155-j*.31,.9,420);
  for(let j=0;j<1400;j++){
    const x=(rand()-.5)*1.68-.07,z=(rand()-.5)*.36;
    dot(x,.495*(j%2?1:-1),z,.26);
    dot(-1.075,(rand()-.5)*.63,z,.38);
  }
});
const cell=sample((dot,rand)=>{
  squareFrame(dot,rand,0,0,.234,.65,.04,.125,.7,225);
  for(let j=0;j<850;j++)dot((rand()-.5)*.218,(rand()-.5)*.63,(rand()-.5)*.25,.52);
});
function battery(g,t){
  const a=.17+.05*sin(t*1.7),rot=-.21+.21*sin(.8*t),lift=.04*sin(1.53*t);
  points(g,shell,t,a,rot,0,lift);
  for(let j=0;j<6;j++){
    const k=(j-2.5)*.28-.07;
    const glow=.15+.97*min(1,max(0,((t*.36+.61)%1)*9-j));
    points(g,cell,t,a,rot,k*cos(a)*cos(rot),lift+k*sin(a)*cos(rot),-sin(rot)*k,1,glow);
  }
}

// A sampled sphere uses the globe's existing Natural Earth land / lake layers.
// No personal routes or inferred positions are ever requested.
let surface;
const textured=async()=>{
  const response=await fetch(new URL('world.json',import.meta.url),{credentials:'omit',cache:'default'});
  if(!response.ok)return;
  const world=await response.json();
  const c=document.createElement('canvas');
  c.width=1080;c.height=540;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  if(!ctx)return;
  for(const [layer,ink] of [['land','#fff'],['lakes','#000']]){
    ctx.fillStyle=ink;
    for(const {geometry} of feature(world,world.objects[layer]).features){
      const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
      for(const polygon of polygons){
        ctx.beginPath();
        for(const ring of polygon){
          let first=true;
          for(const [lon,lat] of ring){ctx[first?'moveTo':'lineTo']((lon+180)*3,(90-lat)*3);first=false}
          ctx.closePath();
        }
        ctx.fill('evenodd');
      }
    }
  }
  const pixels=ctx.getImageData(0,0,c.width,c.height).data;
  surface=sample((dot,rand)=>{
    for(let j=0;j<32000;j++){
      const y=1-2*(j+.5)/32000,r=sqrt(1-y*y),lon=(j*2.399963229728653%tau)-PI;
      const x=r*sin(lon),z=r*cos(lon);
      const index=Math.floor((lon+PI)*1080/tau)+Math.floor((PI/2-Math.asin(y))*1080/tau)*1080;
      if(pixels[4*index]!==0)dot(x,y,z,1.07);
      else if(rand()<.19)dot(x,y,z,.26);
    }
  });
};
export function prepareEarth(redraw){textured().then(redraw).catch(()=>{})}
function globe(g,t,amount=0,big=false){
  const a=1.42-t*.22;
  const radius=big?.84:.745;
  // Far hemisphere is deliberately dim. The user can rotate the whole globe.
  if(surface){
    const c=cos(a),s=sin(a);
    for(let i=0;i<surface.length;i+=4){
      const x=surface[i]*c+surface[i+2]*s,z=surface[i+2]*c-surface[i],y=surface[i+1];
      g.dot(x*radius,y*radius,z*radius,surface[i+3]*(z<-.1?.36:1.05));
    }
  }
  for(let j=0;j<360;j++){
    const theta=tau*j/360;
    for(let n=-2;n<=2;n++){
      const b=n*PI/6;
      g.dot(radius*cos(b)*sin(theta),radius*sin(b),radius*cos(b)*cos(theta),.21);
    }
    for(let n=0;n<6;n++){
      const b=n*PI/6+a;
      g.dot(radius*sin(theta)*cos(b),radius*cos(theta),radius*sin(theta)*sin(b),.19);
    }
  }
  for(let j=0;j<1650;j++){
    const angle=tau*j/1650,r=radius*(1+.02*g.rand());
    g.dot(r*sin(angle),r*cos(angle),.03,.69);
    const b=angle+1.25;
    g.dot(1.23*sin(b),.365*sin(b),1.11*cos(b),j<amount*1650?2.3:big?.42:.66);
  }
  const b=tau*(big?amount:-t*.12)+1.25;
  if(!big || amount>0)g.ball([1.23*sin(b),.365*sin(b),1.11*cos(b)],[.036,.036,.036],136,1.33);
}
const tread=sample((dot,rand)=>{
  // Asymmetric sneaker last, instep and a herringbone tread pattern.
  const outline=[[-.68,0,0],[-.62,.13,0],[-.49,.153,-.01],[-.27,.14,-.023],[-.12,.119,-.044],[.01,.132,-.04],
    [.19,.196,-.012],[.35,.212,.01],[.51,.176,.032],[.60,.114,.046],[.65,0,.052]];
  for(let j=0;j<7400;j++){
    const y=rand()*1.329-.68;
    let k=1;while(outline[k][0]<y)k++;
    const [ay,aw,ac]=outline[k-1],[by,bw,bc]=outline[k],f=(y-ay)/(by-ay);
    const side=rand()*2-1,x=ac+f*(bc-ac)+(aw+f*(bw-aw))*side;
    const edge=abs(side)>.9;
    const groove=((y+.75-.065*abs(side))/.094)%1;
    if(!edge && (groove<.25||abs(y+.23)<.04 || abs(x-.005)<.012))continue;
    dot(x,y,(edge?rand()-.5:.5)*.067,edge?.88:.49);
  }
});
function steps(g,t){
  for(const sign of [-1,1]){
    const a=sign*PI*.5+t*3.3,forward=sin(a),lift=(1+cos(a))*.5;
    points(g,tread,t,sign*.1-.27,sign*.12,sign*.309+.06*forward,.215*forward,.15*lift,.88,.35+.72*lift);
  }
}

const iron=sample((dot,rand)=>{
  for(let j=0;j<1700;j++){
    const x=(rand()-.5)*1.42,a=tau*rand(),r=.077+(Math.floor(x*40)%2===0?.006:0);
    dot(x,r*sin(a),r*cos(a),.68);
  }
  for(const sign of [-1,1]){
    for(const [cx,w,r] of [[.53,.11,.225],[.7,.18,.426],[.91,.16,.387],[1.05,.09,.281],[1.14,.08,.133]]){
      for(let j=0;j<1300;j++){
        const a=tau*rand(),x=cx+(rand()-.5)*w;
        dot(sign*x,r*cos(a),r*sin(a),.58);
        if(j<800){
          const d=j<495?r:r*sqrt(rand());
          dot(sign*(cx+(j%2?.5:-.5)*w),d*cos(a),d*sin(a),j<495?.87:.52);
        }
      }
    }
  }
});
function weight(g,t){
  const h=.5-.5*cos(t*2.17);
  points(g,iron,t,.46-.21*h,-.46+.17*sin(t*1.35),0,.265*(h-.5),0,.94);
}
export const figures={
  'wh-sleep':[moon,0,.04,2.02,2.56,1.2,[127,176,255]],
  'wh-resting':[heart,.07,.015,2.08,2.83,1.42,[255,90,93]],
  'wh-recovery':[battery,0,.18,1.92,2.86,1.45,[67,233,172]],
  'wh-running':[globe,0,-.12,1.98,2.94,1.52,[71,161,255]],
  'wh-orbit':[(g,t,f)=>globe(g,t,f,true),0,-.12,2.17,2.95,1.49,[71,161,255]],
  'wh-steps':[steps,.02,.14,2.06,2.13,1.6,[192,149,255]],
  'wh-training':[weight,.05,-.08,2.25,2.95,1.48,[255,158,67]]
};
