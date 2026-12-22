import {depthAt} from './anatomy.js?v=7';
// Holiday figurines use a common anatomical surface and a set of illustration silhouettes.
// Hair, accessories and the generated colour texture are fitted separately.
const {PI,sin,cos,abs,exp,min,max,sqrt}=Math;
const bump=(x,r)=>exp(-(x*x)/(r*r));
const clamp=x=>min(1,max(0,x));
export const chinFor=()=>.86;
const breadth=.65,top=.72,chin=chinFor();
function relief(x,y){
  const u=abs(x),lid=u-.24,lip=y+.50-.037*clamp(u/.23)**2;
  let d=.04*bump(u-.33,.165)*bump(y+.18,.152);
  d+=.032*bump(y-.10,.078)*bump(lid,.17);
  d-=.041*bump(y,.093)*bump(lid,.155);
  d+=.045*bump(lid,.09)*bump(y,.048);
  const t=clamp((.14-y)/.43);
  d+=(.025+.11*t)*bump(x,.08)*bump(max(y-.071,0),.113)*bump(min(y+.29,0),.072);
  d+=.047*bump(y+.28,.078)*bump(x,.10);
  d+=.06*bump(y+.31,.043)*bump(u-.088,.045);
  d-=.012*bump(y+.34,.022)*bump(u-.066,.026);
  d+=.04*bump(x,.24)*bump(y+.5,.14);
  d+=bump(x,.21)*(.027*bump(lip-.028,.029)+.034*bump(lip+.055,.046));
  d+=.062*bump(x,.212)*bump(y+.741,.109);
  return d;
}
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
function contour(x,y,c,z,proportion=1){
  const u=Math.abs(x);
  const edge=smooth((.521-u)/.186)*smooth((y+.827)/.156)*smooth((.295-y)/.167)*smooth((c-.13)/.48);
  const narrow=smooth((y+.37)/.31);
  const bridge=depthAt(x,y);
  return z+edge*(bridge-z)*(.68+.17*narrow)*proportion;
}
function headPoint(u,v,shape){
  const a=(2*u-1)*PI-.71*sin((2*u-1)*PI),ang=(v-.5)*(PI-.0004);
  const y=ang<0?chin*sin(ang):top*sin(ang*(.55+.45*ang/(PI/2)));
  const q=max(0,-y/chin),r=sqrt(max(0,1-(y/(y>0?top:chin))**2));
  const w=breadth*r*(1-.105*q**2+.028*bump(q-.56,.1));
  const width=shape==='heart'?1-.135*smooth((q-.22)/.57):shape==='angle'?1+.038*bump(q-.589,.102)-.083*smooth((q-.61)/.25):shape==='round'?1+.064*bump(q-.475,.36):1;
  const mid=.397*q**5,x=w*sin(a),c=cos(a);
  const front=y<0?.642-.103*q**1.15-.142*q**17:.642*r;
  const back=.642*r*(1-.34*q*q);
  const z=c>0?mid+(front-mid)*c**(.91-.215*bump(q-.38,.39))
    +relief(x,y)*clamp(c*3)*(1-bump(y+chin,.04)):mid+back*c;
  return [x*width,y,contour(x,y,c,z)];
}
export function sculptFace({T,V,place,put,ball,sweep,gold,style}){
  const base=0xeab095,side=[-1,1];
  const p=[],tri=[];
  const shape=style==='blonde'?'angle':style==='curls'?'heart':style==='berry'?'round':'classic';
  for(let j=0;j<=158;j++)for(let i=0;i<=172;i++){
    p.push(...headPoint(i/172,j/158,shape));
    const a=j*173+i;
    if(j<158&&i<172)tri.push(a,a+1,a+174,a,a+174,a+173);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setIndex(tri);geo.computeVertexNormals();
  const N=geo.attributes.normal;
  for(let j=0;j<=158;j++){
    const a=173*j,b=a+172;
    const n=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();
    N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z);
  }
  put(geo,0xffffff,undefined,'complexion-'+style);
  ball(base,0,-chin+.176,-.04,.163,.255,.166);
  for(const s of side){
    place((breadth-.005)*s,-.057,.011,.063,.78*s,-.073*s,()=>{
      pinna(T,put,style,s);
      if(style==='berry')ball(gold,.006*s,-.122,.061,.036,.035,.03,'shine');
    });
  }
}
// Shallow concha with a curled outer rim, paired antihelix folds and a soft lobe.
// The radial surface continues round the back into the side of the head.
export function pinna(T,put,style,side) {
  const geo=new T.SphereGeometry(1,84,56);
  const points=geo.attributes.position,colors=[];
  const tone=({pine:0xde9d83,blue:0xd8947d,berry:0xe2987d,braid:0xebb09b,curls:0xd68974,blonde:0xe1987f})[style];
  const color=new T.Color(),flesh=new T.Color(tone),shade=new T.Color(0x782f22),light=new T.Color(0xffd7b8);
  for(let j=0;j<points.count;j++){
    const x=points.getX(j)*side,y=points.getY(j),z=points.getZ(j);
    const r=Math.hypot(x,y);
    const helix=bump(r-.854,.13)*smooth((y+.76)/.71+.56*x);
    const ear=bump(x+.08,.435)*bump(y+.173,.42);
    const fold=bump(x-.407+.61*(y+.016)**2,.158)*bump(y,.593);
    const fork=bump(y-.315+.42*x,.103)*bump(x-.031,.362);
    const notch=bump(x+.028,.201)*bump(y+.24,.245);
    const lip=bump(x+.316,.183)*bump(y+.255,.197);
    const lobe=bump(y+.713,.348)*bump(x-.035,.46);
    const inside=bump(r-.621,.164)*smooth((y+.49)/.5);
    const low=bump(x-.26,.203)*bump(y+.456,.148);
    const front=smooth(z/.43);
    const h=.045*helix+.032*fold+.018*fork+.042*lip+.021*lobe+.016*low-.021*ear-.012*inside-.017*notch;
    const px=.119*(x*(.902+.201*y-.054*y*y)+.158*y+.032*x*y);
    const py=.165*y+.004*x;
    points.setXYZ(j,px*side,py,.057*z+front*h);
    const brightness=front*(.23*helix+.129*fold+.062*lobe);
    const depth=.139*(1-front)+front*(.27*inside+.28*ear+.49*notch-.16*lip-.09*fold+.09*smooth((-x-.08)/.68));
    color.copy(flesh).lerp(shade,clamp(depth)).lerp(light,brightness);
    colors.push(color.r,color.g,color.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();put(geo,tone,undefined,'skin');
}

