// Shared holiday figurine blank. The same geometry and UVs are used by every character.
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
function headPoint(u,v){
  const a=(2*u-1)*PI-.71*sin((2*u-1)*PI),ang=(v-.5)*(PI-.0004);
  const y=ang<0?chin*sin(ang):top*sin(ang*(.55+.45*ang/(PI/2)));
  const q=max(0,-y/chin),r=sqrt(max(0,1-(y/(y>0?top:chin))**2));
  const w=breadth*r*(1-.105*q**2+.028*bump(q-.56,.1));
  const mid=.397*q**5,x=w*sin(a),c=cos(a);
  const front=y<0?.642-.103*q**1.15-.142*q**17:.642*r;
  const back=.642*r*(1-.34*q*q);
  const z=c>0?mid+(front-mid)*c**(.91-.215*bump(q-.38,.39))
    +relief(x,y)*clamp(c*3)*(1-bump(y+chin,.04)):mid+back*c;
  return [x,y,z];
}
export function sculptFace({T,V,place,put,ball,sweep,gold,style}){
  const base=0xeab095,side=[-1,1];
  const p=[],tri=[];
  for(let j=0;j<=158;j++)for(let i=0;i<=172;i++){
    p.push(...headPoint(i/172,j/158));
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
  // Recessed ear, helix and tragus.
  for(const s of side){
    place((breadth-.013)*s,-.055,.006,.115,.384*s,-.052*s,()=>{
      ball(base,0,0,0,.106,.166,.067);
      ball(0xe09279,.017*s,.007,.042,.067,.111,.027);
      ball(0xbf6e59,.006*s,-.012,.063,.031,.051,.008);
      sweep(0xffc1a1,[[.013*s,-.11,.056],[.08*s,-.048,.069],[.092*s,.068,.048],[.061*s,.133,.045],[-.006*s,.139,.047],[-.039*s,.084,.052]],[.006,.017,.02,.019,.017,.004]);
      sweep(0xffbda0,[[.024*s,-.064,.07],[.045*s,-.025,.077],[.039*s,.037,.07],[.011*s,.064,.071]],[.003,.012,.014,.001]);
      ball(base,-.02*s,-.029,.069,.027,.03,.014);
      if(style==='berry')ball(gold,.017*s,-.122,.061,.036,.035,.03,'shine');
    });
  }
}

