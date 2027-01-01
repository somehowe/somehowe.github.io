import { createImpactLight } from "./scene/impact-light.js?v=prism27";
import { createOrbDrop, fractureStep } from "./scene/orb-drop.js?v=prism27";
import { createNameImpact } from "./scene/name-impact.js?v=prism27";
import { createCanvasGlass } from "./scene/canvas-glass.js?v=4a0e8b9";
import{b as we,c as ve,d as Ct,e as ke,f as se,g as Se,h as le,i as $t,j as Bt,k as Ae}from"./scene/chunk-7KQVKJ7R.js?v=296a676";var dt=(n,e=0,g=1)=>Math.min(g,Math.max(e,n)),pt=(n,e,g)=>n+(e-n)*g,Pt=(n,e,g,w)=>"rgba("+Math.round(dt(n,0,255))+","+Math.round(dt(e,0,255))+","+Math.round(dt(g,0,255))+","+dt(w)+")";function Ce(n,e,g){g<0&&(n=-n,e=-e,g=-g);let w=2*g*n,z=2*g*e,u=2*g*g-1,S=.045+.955*(1-g)**3,p=z+.63-.24*w,y=w-.72+.24*z,f=Math.exp(-p*p/.027-(w+.38)**2/.6-(u-.26)**2/1.25),D=Math.exp(-y*y/.008-(z+.1)**2/.5-(u+.04)**2/1.5),G=Math.exp(-((w+.82)**2/.16+(z+.21)**2/.25+(u+.23)**2/1.3)),U=Math.exp(-((w-.43)**2/.42+(z-.66)**2/.093+(u+.07)**2/.79));return{fresnel:S,softbox:f,strip:D,window:G,warm:U}}function It(n,e,g,w,z,u,S,p=-1,y=1){let[f,D,G]=e;if(Math.min(f[2],D[2],G[2])>w||Math.max(f[2],D[2],G[2])<g||Math.min(f[3],D[3],G[3])>u||Math.max(f[3],D[3],G[3])<z||Math.min(f[4],D[4],G[4])>y||Math.max(f[4],D[4],G[4])<p)return;let U=e;for(let[R,_,X]of[[4,p,1],[4,y,-1],[2,g,1],[2,w,-1],[3,z,1],[3,u,-1]]){let O=[];for(let W=0;W<U.length;W++){let N=U[W],b=U[(W+1)%U.length],a=(N[R]-_)*X,h=(b[R]-_)*X;if(a>=0&&O.push(N),a>=0!=h>=0){let M=a/(a-h);O.push(N.map((P,Y)=>pt(P,b[Y],M)))}}if(O.length<3)return;U=O}n.beginPath(),n.moveTo(U[0][0],U[0][1]);for(let R=1;R<U.length;R++)n.lineTo(U[R][0],U[R][1]);n.closePath(),n.fillStyle=S,n.fill()}function Te(n){let e=Ae(),g=Array.from({length:e.count},(a,h)=>h),w=n.createElement("canvas"),z=w.getContext("2d"),u=[],S=2498959017;function p(){return S=Math.imul(S,1664525)+1013904223>>>0,S/4294967296}for(let a=0;a<e.count;a++)for(let h=0;h<2+a%3;h++)u.push({facet:a,delay:.23+.6*p(),offset:(p()-.5)*.45,lead:(p()-.5)*.29,lift:(p()-.5)*.085,phase:p()*2*Math.PI,size:.31+.91*p()**2,light:.36+.64*p(),gold:p()>.38});function y(a,h){let M=e.orbits[a];return 2.65*((.515*(M+h))**-1.5-(.515*M)**-1.5)}for(let a of u)a.shear=y(a.facet,a.offset);let f=[];for(let a=0;a<e.count;a++){let h=7+a%4;for(let M=0;M<h;M++){let P=(M+.08+.77*p())/h,Y=.5-Math.sin(Math.asin(1-2*P)/3),I=$t+Y*(e.erosionEnds[a]-$t),m=(M+a)%3,C=.14+.72*p(),k=(p()-.5)*.44;f.push({facet:a,threshold:P,release:I,edge:m,along:C,offset:k,shear:y(a,k),lead:(p()-.5)*.15,lift:(p()-.5)*.072,phase:p()*Math.PI*2,size:.27+.65*p()**1.8,light:.48+.52*p(),heat:p()})}}let D=["159,208,241","229,210,184","255,188,123","255,164,103"],G=10,U=D.flatMap(a=>Array.from({length:G},(h,M)=>"rgba("+a+","+(.5+M)*.84/G+")")),R=Array.from({length:2},()=>U.map(()=>[]));function _(a,h,M,P){if(P<.02)return;let Y=Math.min(G-1,Math.floor(P*G/.84));R[h][M*G+Y].push(a)}let X=1,O,W=!0;function N(a,h,M,P){e.update(h,M);let Y=Number.isFinite(M.breakAge)?M.breakAge:0;if(W=Y<Bt,W&&g.sort((t,o)=>e.depth[t]-e.depth[o]),W&&z&&e.separation.some(t=>t<.9)){X=e.radius*1.72;let t=dt(Math.ceil(X*2*Math.min(P,1.35)),12,128);(w.width!==t||w.height!==t)&&(w.width=w.height=t),z.clearRect(0,0,t,t),z.drawImage(a.canvas,(h.cx-X)*P,(h.cy-X)*P,2*X*P,2*X*P,0,0,t,t),O=a.createRadialGradient(h.cx,h.cy,0,h.cx,h.cy,e.radius),O.addColorStop(0,"rgba(96,180,212,0)"),O.addColorStop(.69,"rgba(96,180,212,0)"),O.addColorStop(.88,"rgba(105,189,226,.047)"),O.addColorStop(.958,"rgba(173,222,238,.16)"),O.addColorStop(.985,"rgba(209,241,249,.39)"),O.addColorStop(1,"rgba(217,245,249,.55)")}else O=null;let I=Math.cos(h.angle),m=Math.sin(h.angle),C=h.inclination,k=Math.sqrt(1-C*C),E=h.radius,q=dt(E/77,.72,1.34);for(let t of R)for(let o of t)o.length=0;for(let t of u){let o=Y-t.delay;if(t.opacity=0,o<=0)continue;let i=1-Math.exp(-o*1.9),c=t.facet*9,s=e.positions,r=(s[c]+s[c+3]+s[c+6])/3-h.cx,l=(s[c+1]+s[c+4]+s[c+7])/3-h.cy,d=e.depth[t.facet],v=r*I+l*m,T=r*m-l*I,L=T*C-d*k,x=T*k+d*C,A=Math.max(.65,Math.hypot(v,L)/E),J=Math.max(.58,A+t.offset*i),H=Math.atan2(L,v)+i*t.lead+t.shear*o,V=E*J*Math.cos(H),et=E*J*Math.sin(H),ft=x*(1-i*.45)+i*E*t.lift*Math.sin(H+t.phase),mt=et*C+ft*k;t.x=h.cx+V*I+mt*m,t.y=h.cy+V*m-mt*I,t.z=-et*k+ft*C;let bt=e.erosion[t.facet];t.opacity=i*t.light*(.48+.29*Math.cos(H+t.phase)**2)*(1-.26*bt),t.radius=t.size*q*(1-.28*bt)}if(Y>$t)for(let t of f){let o=t.facet,i=e.erosion[o];if(i<t.threshold)continue;let c=Y-t.release;if(c<=0)continue;let s=1-Math.exp(-2.25*c),r=(1-s)**2,l=e.positions,d=o*9,v=d+3*t.edge,T=d+3*((t.edge+1)%3),L=(l[d]+l[d+3]+l[d+6])/3,x=(l[d+1]+l[d+4]+l[d+7])/3,A=pt(L,pt(l[v],l[T],t.along),r)-h.cx,J=pt(x,pt(l[v+1],l[T+1],t.along),r)-h.cy,H=pt(e.depth[o],pt(l[v+2],l[T+2],t.along),r),V=A*I+J*m,et=A*m-J*I,ft=et*C-H*k,mt=(et*k+H*C)*(1-.53*s),bt=Math.atan2(ft,V)+t.lead*s+t.shear*(c-s/2.25),yt=Math.hypot(V,ft)+E*t.offset*s,Rt=yt*Math.cos(bt),Qt=yt*Math.sin(bt),Ft=mt+E*t.lift*s*Math.sin(bt+t.phase),gt=Qt*C+Ft*k;t.x=h.cx+Rt*I+gt*m,t.y=h.cy+Rt*m-gt*I,t.radius=t.size*q*(1-.17*s);let Lt=s*t.light*(.58+.32*Math.cos(bt+t.phase)**2),wt=dt(t.heat*.49+s*(.4+.18*i)),vt=Math.min(3,Math.floor(wt*4)),Gt=dt(.5+(-Qt*k+Ft*C)/(.14*E));_(t,0,vt,Lt*(1-Gt)),_(t,1,vt,Lt*Gt)}return e}function b(a,h,M){let{positions:P,normals:Y,colors:I,opacity:m,depth:C,radius:k,settled:E}=e;a.save(),a.lineJoin="round";for(let t of u)t.opacity<.01||t.z>=0!==M||(a.beginPath(),a.arc(t.x,t.y,t.radius,0,Math.PI*2),a.fillStyle=t.gold?Pt(255,192,121,t.opacity):Pt(196,226,246,t.opacity*.86),a.fill());let q=R[Number(M)];for(let t=0;t<q.length;t++)if(q[t].length){a.beginPath();for(let o of q[t])a.moveTo(o.x+o.radius,o.y),a.arc(o.x,o.y,o.radius,0,Math.PI*2);a.fillStyle=U[t],a.fill()}if(!W){a.restore();return}for(let t of g){if(C[t]>=0!==M||m[t]<.002)continue;let o=t*9,i=t*3,c=P[o],s=P[o+1],r=P[o+3],l=P[o+4],d=P[o+6],v=P[o+7],T=(r-c)*(v-s)-(l-s)*(d-c);if(Math.abs(T)*.5<.035)continue;let x=[c,r,d],A=[s,l,v],J=Y[i],H=Y[i+1],V=Y[i+2],et=Ce(J,H,V),ft=J<0?1:0,mt=e.separation[t],bt=e.crackLight[t],yt=1-mt,Rt=yt*yt*Number(M),Qt=dt(.5+C[t]/k),Ft=m[t]*pt(.55+.45*Qt,1,mt);if(mt>.02){let B=1/0;for(let j=0;j<3;j++){let ut=(j+1)%3,kt=x[ut]-x[j],St=A[ut]-A[j],Dt=P[o+3*ut+2]-P[o+3*j+2];B=Math.min(B,kt*kt+St*St+Dt*Dt)}let at=Math.sqrt(B),Q=Math.min(.048*k,.12*at)*mt,$=V<0?1:-1,tt=$*J*Q,ot=$*H*Q;if(Math.abs(tt)+Math.abs(ot)>.42)for(let j=0;j<3;j++){let ut=(j+1)%3,kt=x[ut]-x[j],St=A[ut]-A[j];if((kt*ot-St*tt)*T>=0)continue;let Dt=Math.hypot(kt,St)||1,At=dt(.5+Math.sign(T)*(.39*kt+.31*St)/Dt);a.beginPath(),a.moveTo(x[j],A[j]),a.lineTo(x[ut],A[ut]),a.lineTo(x[ut]+tt,A[ut]+ot),a.lineTo(x[j]+tt,A[j]+ot),a.closePath(),a.fillStyle=Pt(28+94*At,53+98*At,71+100*At,Ft*.86),a.fill()}}if(a.beginPath(),a.moveTo(c,s),a.lineTo(r,l),a.lineTo(d,v),a.closePath(),Rt>.02&&z){let B=Math.min(c,r,d),at=Math.min(s,l,v),Q=Math.max(c,r,d)-B,$=Math.max(s,l,v)-at,tt=w.width/(2*X),ot=.77+Math.abs(V)*.26,j=((B-h.cx)*ot-J*k*.37+X)*tt,ut=((at-h.cy)*ot-H*k*.37+X)*tt;a.save(),a.clip(),a.globalAlpha=Rt*(.19+.06*Math.abs(V)),a.drawImage(w,j,ut,Q*ot*tt,$*ot*tt,B,at,Q,$),a.restore()}let gt=[],Lt=[],wt=0,vt=0;for(let B=0;B<3;B++){let at=.58*yt,Q=pt(J,(x[B]-h.cx)/k,at),$=pt(H,(A[B]-h.cy)/k,at),tt=pt(V,P[o+B*3+2]/k,at),ot=Math.hypot(Q,$,tt)||1;Q/=ot,$/=ot,tt/=ot;let{fresnel:j,softbox:ut,strip:kt,window:St,warm:Dt}=Ce(Q,$,tt);if(M&&yt>.05){let ne=.86*yt,ae=pt(J,(x[B]-h.cx)/k,ne),ie=pt(H,(A[B]-h.cy)/k,ne),Ot=pt(V,P[o+B*3+2]/k,ne),re=Math.hypot(ae,ie,Ot)||1;ae/=re,ie/=re,Ot/=re,Lt.push({rx:2*ae*Ot,ry:2*ie*Ot,rz:2*Ot*Ot-1})}let At=Dt*(.67+.33*E),xe=.25*j+.24*St+.21*kt,Ut=ut*.89+kt*.66+St*.29,Ge=.07+.14*Math.max(0,$)+.11*Math.max(0,-Q),Ue=Ut+At*.59+j*.56,Ne=dt(Ft*(.37+Ge+.78*Ut+.55*At+.48*j+.2*mt)),He=[11+I[i]*108+168*Ut+188*At+87*j,24+I[i+1]*114+160*Ut+85*At+85*xe+65*j,37+I[i+2]*125+151*Ut+23*At+102*xe+63*j];gt.push({tone:Ue,color:Pt(...He,Ne)}),gt[B].tone<gt[vt].tone&&(vt=B),gt[B].tone>gt[wt].tone&&(wt=B)}if(wt!==vt&&gt[wt].tone-gt[vt].tone>.025){let B=a.createLinearGradient(x[vt],A[vt],x[wt],A[wt]);B.addColorStop(0,gt[vt].color),B.addColorStop(1,gt[wt].color),a.fillStyle=B}else a.fillStyle=gt[wt].color;if(a.fill(),O&&M&&(a.save(),a.globalAlpha=Rt,a.fillStyle=O,a.fill(),a.restore()),M&&yt>.05){a.save(),a.globalAlpha=yt*yt;let B=Lt.map(({rx:$,ry:tt,rz:ot},j)=>[x[j],A[j],tt+.74-.16*$,$,ot]);It(a,B,-.145,.125,-.87,.21,"rgba(129,196,230,.27)",-1,.08),It(a,B,-.071,.07,-.85,.17,"rgba(199,231,242,.53)",-1,.03),It(a,B,-.036,.035,-.83,.14,"rgba(239,249,247,.76)",-1,.02),It(a,B,.043,.065,-.77,.1,"rgba(151,209,250,.43)",-1,0);let at=Lt.map(({rx:$,ry:tt,rz:ot},j)=>[x[j],A[j],$+.77+.24*tt,tt,ot]);It(a,at,-.077,.075,-.73,.17,"rgba(135,204,234,.32)",-.27,1),It(a,at,-.021,.016,-.7,.13,"rgba(225,247,249,.61)",-.23,1);let Q=Lt.map(({rx:$,ry:tt,rz:ot},j)=>[x[j],A[j],tt-.58+.27*$,$,ot]);It(a,Q,-.12,.09,-.42,.87,"rgba(218,145,91,.26)",-1,-.1),It(a,Q,-.024,.036,-.33,.82,"rgba(244,201,143,.55)",-1,-.14),a.restore()}let Gt=dt((et.fresnel*.36+et.softbox*.23+et.window*.21+.04*ft)*Ft);if(Gt>.065){let B=(t+ft)%3,at=(B+1)%3;a.beginPath(),a.moveTo(x[B],A[B]),a.lineTo(x[at],A[at]),a.strokeStyle=Pt(185,220,234,Gt),a.lineWidth=dt(k*.0065,.42,1),a.stroke()}if(bt>.012&&V>.025&&(a.save(),a.beginPath(),a.moveTo(c,s),a.lineTo(r,l),a.lineTo(d,v),a.closePath(),a.clip(),a.lineWidth=2.7,a.strokeStyle=Pt(8,19,29,.47*bt),a.stroke(),a.lineWidth=1.35,a.strokeStyle=Pt(221+20*et.warm,240,248-16*et.warm,.96*bt),a.stroke(),a.restore()),e.seamStrength>.001&&V>.025){let B=e.seamEdges;if(B[i]||B[i+1]||B[i+2]){a.save(),a.beginPath(),a.moveTo(c,s),a.lineTo(r,l),a.lineTo(d,v),a.closePath(),a.clip(),a.lineWidth=dt(k*.0075,.55,.85),a.lineCap="round";let at=dt((V-.025)/.225);for(let Q=0;Q<3;Q++)if(B[i+Q]){let $=(Q+1)%3;a.beginPath(),a.moveTo(x[Q],A[Q]),a.lineTo(x[$],A[$]),a.strokeStyle=Pt(181,218,237,e.seamStrength*B[i+Q]*at),a.stroke()}a.restore()}}}a.restore()}return{prepare:N,draw:b}}var Et=Math.PI*2,st=(n,e=0,g=1)=>Math.min(g,Math.max(e,n)),Yt=(n,e,g)=>n+(e-n)*g,ce=(n,e,g)=>n.map((w,z)=>Yt(w,e[z],g));function Pe(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296)}function We(n,e){let g=new Map,w=[];function z(u,S,p){let y=st((p-u)/(S-u));return y*y*(3-2*y)}for(let u=0;u<e.count;u++){let S=u*4,p=Math.round(e.appearance[S]*4)/4,y=Math.round(e.appearance[S+1]*8)/8,f=Math.round(st(e.appearance[S+3])*4)/4,D=(e.appearance[S+1]*23+e.appearance[S]*1.7)%1,G=f>0&&D>=.5?1:0,U=[p,y,f,G].join("/"),R=g.get(U);if(R){w.push(R);continue}let _=Math.max(7,p*5.2+f*27),X=Math.ceil(_*2),O=n.createElement("canvas");O.width=O.height=X;let W=O.getContext("2d");if(!W)return null;let N=W.createImageData(X,X),b=N.data,a=Math.max(p*.5,.31),h=ce(ce([.62,.78,1],[1,.975,.915],z(.03,.52,y)),[1,.695,.51],z(.55,1,y)),M=ce(h,[1,1,1],.22+.3*z(.4,1.6,a)),P=.12+G*.62,Y=Math.cos(P),I=Math.sin(P);for(let m=0;m<X;m++)for(let C=0;C<X;C++){let k=((C+.5)/X-.5)*_,E=((m+.5)/X-.5)*_,q=Math.hypot(k,E),t=1-z(.36,.5,q/_);if(!t)continue;let o=2**(-(k*k+E*E)/(a*a)),i=.19*Math.exp(-q/(.47+.94*a));if(f>.001){let T=Math.abs(k*Y-E*I),L=Math.abs(k*I+E*Y),x=Math.exp(-L/(.18+.15*f)-T/(2.1+4.2*f)),A=Math.exp(-T/(.16+.13*f)-L/(1.6+3.2*f));i+=f*(.65*x+.46*A+.12*Math.exp(-q/(1.8+1.9*f)))}let c=t,s=(M[0]*o+h[0]*i)*c,r=(M[1]*o+h[1]*i)*c,l=(M[2]*o+h[2]*i)*c,d=st(Math.max(s,r,l));if(d<.002)continue;let v=4*(m*X+C);b[v]=255*s/d,b[v+1]=255*r/d,b[v+2]=255*l/d,b[v+3]=255*d}W.putImageData(N,0,0),R={image:O,extent:_},w.push(R),g.set(U,R)}return w}function Ie(n){let e;try{e=n.getContext("2d",{alpha:!0})}catch{return null}if(!e)return null;let g=Se(),w=We(n.ownerDocument,g),z=Je(n.ownerDocument),u=Te(n.ownerDocument),glass=createCanvasGlass(n.ownerDocument,schedule),S=_e(n.ownerDocument),p=0,y=0,f=1,D=null,G=!1,U=0,R=[],_=0,X=1,O=1,W=Pe(87293),N=["188,229,255","245,245,250","247,201,159","165,176,255","218,172,236","127,221,223"],b=Array.from({length:172},(t,o)=>({u:W(),v:W(),distance:.25+.75*W(),color:N[o%6],seed:W(),beacon:o%37===11})),a=[{x:.26,y:.27,slope:-.52,direction:1,offset:.38,period:7.7,color:N[0]},{x:.72,y:.23,slope:.34,direction:-1,offset:2.31,period:9.7,color:N[2]},{x:.77,y:.69,slope:-.7,direction:1,offset:4.62,period:8.5,color:N[3]},{x:.25,y:.81,slope:.39,direction:-1,offset:6.1,period:10.8,color:N[5]}];function h(t,o,i,c,s,r){t.fillStyle="rgba("+s+","+r+")",t.beginPath(),t.arc(o,i,c,0,Et),t.fill()}function M(t,o){let i=Math.max(Math.abs(t-p*.5)/X,Math.abs(o-_)/O),c=st((i-.68)/.64);return .19+.81*c*c*(3-2*c)}function P(t,o,i,c,s){let r=c*11,l=t.createRadialGradient(o,i,0,o,i,r);l.addColorStop(0,"rgba("+s+",.85)"),l.addColorStop(.07,"rgba("+s+",.48)"),l.addColorStop(.24,"rgba("+s+",.15)"),l.addColorStop(.62,"rgba("+s+",.035)"),l.addColorStop(1,"rgba("+s+",0)"),t.fillStyle=l,t.fillRect(o-r,i-r,2*r,2*r),t.save(),t.translate(o,i),t.rotate(-.14);for(let d=0;d<4;d++){let v=c*(d%2?4.7:6.1),T=t.createLinearGradient(0,0,v,0);T.addColorStop(0,"rgba(254,250,244,.91)"),T.addColorStop(.31,"rgba("+s+",.56)"),T.addColorStop(1,"rgba("+s+",0)"),t.fillStyle=T,t.beginPath(),t.moveTo(0,-c*.22),t.lineTo(v,0),t.lineTo(0,c*.22),t.closePath(),t.fill(),t.rotate(Math.PI/2)}h(t,0,0,c*.56,"252,249,241",.98),t.restore()}function Y(){D=n.ownerDocument.createElement("canvas"),D.width=Math.max(1,Math.round(p*f)),D.height=Math.max(1,Math.round(y*f));let t=D.getContext("2d");if(!t){D=null;return}t.scale(f,f);let o=Pe(372),i=Math.min(1030,Math.round(p*y/1010));for(let s=0;s<i;s++){let r=o()*p,l=o()*y,d=o()**5,v=N[s%6];h(t,r,l,.21+d*.84,v,(.19+d*.72)*M(r,l))}let c=[[.17,.31,.079,.034,-.58,0],[.76,.17,.079,.022,.44,3],[.84,.64,.061,.033,-.45,2],[.24,.8,.052,.03,.22,5]];for(let[s,r,l,d,v,T]of c){let L=Math.cos(v),x=Math.sin(v);for(let A=0;A<54;A++){let J=(o()+o()+o()-1.5)*p*l,H=(o()+o()+o()-1.5)*y*d,V=p*s+J*L-H*x,et=y*r+J*x+H*L,ft=o()**3,mt=N[o()<.67?T:Math.floor(o()*6)];h(t,V,et,.23+ft,mt,(.25+ft*.67)*M(V,et))}}for(let[s,r,l,d]of[[.183,.306,2.4,0],[.766,.171,1.9,3],[.829,.657,2.1,2],[.25,.79,1.5,5]])t.globalAlpha=M(s*p,r*y),P(t,s*p,r*y,l,N[d]);R=N.map(s=>{let r=n.ownerDocument.createElement("canvas");r.width=r.height=64;let l=r.getContext("2d");return l?(l.scale(2,2),P(l,16,16,1.38,s),r):null})}function I(t,o){if(g.update(t,p,y,o),!w)return;let{positions:i,appearance:c,count:s}=g;e.save(),e.globalCompositeOperation="lighter";for(let r=0;r<s;r++){let l=r*3,d=i[l+2];if(!(d>.004))continue;let{image:v,extent:T}=w[r],L=(i[l]+1)*p*.5-T*.5,x=(1-i[l+1])*y*.5-T*.5;L>p||x>y||L+T<0||x+T<0||(e.globalAlpha=st(.92*d*c[r*4+2]),e.drawImage(v,L,x,T,T))}e.restore()}function m(t){for(let o of a){let i=(t+o.offset)%o.period/1.05;if(i>=1)continue;let c=Math.min(480,p*.39),s=Math.min(190,p*.22),r=(i-.5)*c*o.direction,l=o.x*p+r,d=o.y*y+r*o.slope,v=l-s*o.direction,T=d-s*o.direction*o.slope,L=Math.sin(Math.PI*i)*.68*Math.min(M(v,T),M(l,d),M((v+l)*.5,(T+d)*.5)),x=e.createLinearGradient(v,T,l,d);x.addColorStop(0,"rgba("+o.color+",0)"),x.addColorStop(.72,"rgba("+o.color+","+L*.22+")"),x.addColorStop(1,"rgba(239,246,255,"+L*.97+")"),e.strokeStyle=x,e.lineWidth=1.1,e.beginPath(),e.moveTo(v,T),e.lineTo(l,d),e.stroke(),h(e,l,d,1.18,o.color,L*.9)}}function C(){if(G)return;let t=n.getBoundingClientRect();p=Math.max(1,t.width),y=Math.max(1,t.height),f=Math.min(1.75,n.ownerDocument.defaultView?.devicePixelRatio||1),n.width=Math.round(p*f),n.height=Math.round(y*f),U=st(Math.round(p*y/5600),98,b.length),_=(p<=620?.697:.712)*y,X=Math.min(p*.44,Math.max(165,p*.215)),O=Math.max(48,y*.105),Y()}function k(t={}){if(G)return;let o=Ct(p,y,t),i=Number.isFinite(t.time)?t.time:0;if(e.setTransform(1,0,0,1,0,0),e.clearRect(0,0,n.width,n.height),e.setTransform(f,0,0,f,0,0),D){let l=Math.sin(i*.11)*8,d=Math.sin(i*.09)*4;e.drawImage(D,l,d,p,y)}for(let l=0;l<U;l++){let d=b[l],v=d.distance,T=Math.sin(d.seed*Et+i*.12)-Math.sin(d.seed*Et),L=(d.u*p+i*(3+v*8))%(p+24)-12,x=(d.v*y+i*(1+v*1.8)+T*(1+3*v))%(y+24)-12,A=M(L,x)*(.38+.19*Math.sin(i*(.54+.32*v)+d.seed*Et)+v*.29),J=d.beacon&&R[l%N.length];if(J){let H=23+v*7;e.globalAlpha=A,e.drawImage(J,L-H*.5,x-H*.5,H,H),e.globalAlpha=1}else h(e,L,x,.22+v*.65+.18*d.seed**4,d.color,A)}const reveal = t.introHideCore ? 0 : st(t.introReveal ?? 1);
const stellarLens = reveal >= 1 ? o : reveal > 0 ? {...o, einstein:o.einstein*Math.sqrt(reveal)} : null;
I(t,stellarLens);
m(i);
const intact = !Number.isFinite(t.breakAge);
const centerY = intact ? t.introOrbY : t.introFragmentY;
const orb = Number.isFinite(centerY) ? {...o, cy:centerY} : o;
const core = Number.isFinite(t.introLensY)
  ? {...o, cy:t.introLensY, sourceY:o.sourceY + t.introLensY - o.cy} : o;
if (intact) {
  if (reveal > 0) z(e,{...core,radius:core.radius*.2},i,.35*reveal,reveal);
  glass(e,orb,le(orb),f,t);
  return;
}
const shards = u.prepare(e,orb,t,f);
const diskAge = st((shards.disk-.12)/.78);
if (diskAge > 0 && reveal > 0) {
  e.save();
  e.globalAlpha = diskAge*diskAge*(3-2*diskAge)*reveal;
  S(e,core,f);
  e.restore();
}
u.draw(e,orb,false);
if (reveal > 0) {
  const disk = {...core,radius:core.radius*Yt(.2,1,shards.disk)};
  z(e,disk,i,Yt(.35,1,shards.disk)*reveal,reveal);
}
u.draw(e,orb,true);
glass(e,orb,shards.radius,f,t,shards);
}function E(t,o){G||g.hover(t,o)}function q(){G=!0,D=null,R=[],e.setTransform(1,0,0,1,0,0),e.clearRect(0,0,n.width,n.height)}return C(),{render:k,resize:C,brush:E,dispose:q}}function _e(n){let w=new Uint32Array(2048);for(let u=0;u<2048;u++){let S=u*5*5/2047,p=st(1.04*Math.exp(-2.9*S)+.25*Math.exp(-.66*S)+.033*Math.exp(-.15*S)),y=st(1.08*Math.exp(-2.3*S)+.37*Math.exp(-.63*S)+.066*Math.exp(-.15*S)),f=st(1.18*Math.exp(-1.8*S)+.51*Math.exp(-.52*S)+.15*Math.exp(-.16*S)),D=Math.max(p,y,f);D<.002||(w[u]=Math.round(255*p/D)|Math.round(255*y/D)<<8|Math.round(255*f/D)<<16|Math.round(255*D)<<24)}let z=[{},{}].map(()=>{let u=n.createElement("canvas");return{image:u,ctx:u.getContext("2d"),pixels:null,packed:null}});return(u,S,p)=>{let{cx:y,cy:f,sourceX:D,sourceY:G,sourceSize:U,einstein:R}=S,_=D-y,X=G-f,O=Math.hypot(_,X),W=Math.atan2(X,_),N=R*R,b=U*5,a=m=>(m+Math.hypot(m,2*R))*.5,h=a(O+b),M=Math.min(1.5,p),P=2047/(b*b);u.save(),u.globalCompositeOperation="lighter",u.translate(y,f),u.rotate(W);function Y(m,C,k,E){if(!m.ctx)return;let q=Math.floor(C*M)-1,t=-Math.ceil(E*M)-1,o=Math.ceil(k*M)-q+1,i=-2*t;(!m.pixels||o>m.image.width||i>m.image.height)&&(m.image.width=Math.max(m.pixels?m.image.width:1,Math.ceil(o/32)*32),m.image.height=Math.max(m.pixels?m.image.height:1,Math.ceil(i/32)*32),m.pixels=m.ctx.createImageData(m.image.width,m.image.height),m.packed=new Uint32Array(m.pixels.data.buffer));let c=m.image.width,s=m.packed;for(let r=0;r<i/2;r++){let l=(t+r+.5)/M,d=l*l,v=r*c,T=(i-1-r)*c;for(let L=0;L<o;L++){let x=(q+L+.5)/M,A=1-N/(x*x+d),J=x*A-O,H=(J*J+d*A*A)*P,V=H<2048?w[H|0]:0;s[v+L]=s[T+L]=V}}m.ctx.putImageData(m.pixels,0,0,0,0,o,i),u.drawImage(m.image,0,0,o,i,q/M,t/M,o/M,i/M)}if(O<=b)Y(z[0],-h,h,h);else{let m=a(O-b),C=b/O,k=Math.sqrt(1-C*C);Y(z[0],m*k,h,h*C),Y(z[1],-N/m,-N/h*k,N/m*C)}u.restore();let I=st((O/R-.39)/1.1);if(!(I<=.001)){u.save(),u.globalCompositeOperation="lighter";for(let m of ke(S)){let C=U*st(Math.sqrt(m.magnification),0,1.4);if(!(C<.4)){u.save(),u.translate(m.x,m.y),u.rotate(-.13);for(let k=0;k<4;k++){let E=C*(k%2?2.5:3.9),q=u.createLinearGradient(0,0,E,0);q.addColorStop(0,"rgba(233,249,255,"+.8*I+")"),q.addColorStop(.29,"rgba(146,198,255,"+.28*I+")"),q.addColorStop(1,"rgba(111,171,255,0)"),u.fillStyle=q,u.beginPath(),u.moveTo(0,-.5),u.lineTo(E,0),u.lineTo(0,.5),u.closePath(),u.fill(),u.rotate(Math.PI/2)}u.restore()}}u.restore()}}}function Je(n){let y=new Uint8Array(64),f=new Float32Array(64),D=new Uint16Array(5),G=new Float32Array(5),U=new Float32Array(64*512),R=new Uint32Array(64*256),_=(b,a,h)=>{let M=st((h-b)/(a-b));return M*M*(3-2*M)};for(let b=0;b<5;b++){let a=Yt(.66,2.78,b/4);G[b]=2.65/(a*Math.sqrt(a))}for(let b=0;b<64;b++){let a=b/63,h=Yt(.66,2.78,a),M=Math.log(h),P=a*4;y[b]=Math.min(3,Math.floor(P)),f[b]=_(0,1,P-y[b]);let Y=_(.66,.83,h)*Math.exp(-.8*Math.max(0,h-.97))*(1-_(2.02,2.78,h));for(let I=0;I<512;I++){let m=I*Et/512,C=m+2.05*M+.41*Math.sin(m+1.9*h),k=.62*((1+Math.cos(C))*.5)**12+.35*((1-Math.cos(C+.3))*.5)**17,E=0;for(let[i,c,s,r]of[[.94,-.65,.15,1.5],[1.35,-2.25,.19,2.1],[1.96,.55,.23,1.8],[1.62,2.7,.15,.92]]){let l=m-c,d=(h-i-.065*Math.sin(l))/s;E+=r*Math.exp(-d*d-(1-Math.cos(l))*13),E+=r*.33*Math.exp(-((d-.55)**2)-(1-Math.cos(l+.44))*5.2)}let q=h*53+2.1*Math.sin(C*2+h)+2.6*Math.sin(m-2.6*h),t=.68+.24*Math.sin(q)+.13*Math.sin(q*2.3+6*Math.cos(m)),o=Math.exp(-Math.abs(h-.83)/.11)*.46;U[b*512+I]=Y*((.19+k)*t+E*(.7+.36*t)+o)}for(let I=0;I<256;I++){let m=I*2.75/255,C=st(.48+.43/(h*h)-.17*h+.22*m),k=Math.max(0,m-.47)*C*C,E=1-Math.exp(-(m*(.8+.36*C)+.48*k)*1.38),q=1-Math.exp(-(m*(.2+.42*C)+.71*k)*1.28),t=1-Math.exp(-(m*(.073+.19*C)+.85*k)*1.12),o=st(Math.max(E,q,t)*1.15);o<=0||(R[b*256+I]=Math.round(E*255/o)|Math.round(255*q/o)<<8|Math.round(255*t/o)<<16|Math.round(255*o)<<24)}}function X(b,a,h){let M=n.createElement("canvas"),P=Math.ceil(b*72)*2,Y=Math.ceil(a*72)*2;M.width=P,M.height=Y;let I=M.getContext("2d");if(!I)return null;let m=I.createImageData(P,Y),C=new Uint32Array(m.data.buffer),k=[],E=[],q=[],t=[];for(let r=0;r<Y;r++)for(let l=0;l<P;l++){let d=(l+.5-P*.5)/72,v=-(r+.5-Y*.5)/72,T,L,x=1;if(h){let A=v/.32;T=Math.hypot(d,A),L=Math.atan2(A,d)}else if(v>=0){let A=Math.hypot(d*.965,(v+.018)*1.025)-.547;if(A<=0||A>.395)continue;T=.66+3.2*A+6.6*A*A,L=Math.atan2(v,d),x=.83*_(.02,.58,Math.sin(L))}else{let A=Math.hypot(d*.975,(v-.012)*1.12)-.548;if(A<=0||A>.19)continue;T=.68+6.4*A+22*A*A,L=Math.atan2(-v,d),x=.23*_(.12,.86,Math.sin(L))}T<.66||T>2.78||x<=.001||(k.push(r*P+l),E.push(Math.round((T-.66)/(2.78-.66)*63)),q.push(Math.floor(L*512/Et)&511),t.push(x/(1+.24*Math.cos(L)/Math.sqrt(T))**2))}let o=Uint32Array.from(k),i=Uint8Array.from(E),c=Uint16Array.from(q),s=Float32Array.from(t);return{canvas:M,w:P,h:Y,update(){for(let r=0;r<o.length;r++){let l=i[r],d=c[r],v=y[l],T=l*512,L=U[T+(d-D[v]&511)],x=U[T+(d-D[v+1]&511)],A=st(Math.round(Yt(L,x,f[l])*s[r]*(255/2.75)),0,255);C[o[r]]=R[l*256+A]}I.putImageData(m,0,0)}}}let O=X(2.78+.03,(2.78+.03)*.32,!0),W=X(1,1,!1),N=-1;return(b,a,h,M,coreOpacity=1)=>{let{cx:P,cy:Y,radius:I,angle:m,inclination:C}=a,k=I/.515,E=k/72,q=Math.floor(h*30);if(q!==N){for(let r=0;r<5;r++)D[r]=Math.floor(h*G[r]*512/Et)&511;O?.update(),W?.update(),N=q}b.save(),b.translate(P,Y),b.rotate(m),b.globalAlpha=M,b.save(),b.scale(1,C*.82);let t=k*2.78,o=b.createRadialGradient(0,0,I*.15,0,0,t);o.addColorStop(0,"rgba(202,83,37,.12)"),o.addColorStop(.41,"rgba(170,65,25,.08)"),o.addColorStop(.72,"rgba(125,54,26,.031)"),o.addColorStop(1,"rgba(129,52,24,0)"),b.fillStyle=o,b.fillRect(-t,-t,t*2,t*2),b.restore();let i=.025*k,c=E*C/.32;if(O){let{canvas:r,w:l,h:d}=O;b.globalCompositeOperation="screen",b.drawImage(r,0,0,l,d/2,-l*E/2,i-d*c/2,l*E,d*c/2),b.globalCompositeOperation="source-over"}b.globalAlpha=coreOpacity;let s=b.createRadialGradient(0,0,0,0,0,I*1.2);if(s.addColorStop(0,"#010205"),s.addColorStop(.829,"#010205"),s.addColorStop(.84,"rgba(101,72,54,.88)"),s.addColorStop(.854,"rgba(201,159,117,.64)"),s.addColorStop(.865,"rgba(172,101,55,.28)"),s.addColorStop(.907,"rgba(164,76,33,.08)"),s.addColorStop(1,"rgba(145,65,28,0)"),b.fillStyle=s,b.beginPath(),b.arc(0,0,I*1.2,0,Et),b.fill(),W){let{canvas:r,w:l,h:d}=W;b.globalAlpha=M,b.globalCompositeOperation="screen",b.drawImage(r,-l*E/2,-d*E/2,l*E,d*E),b.globalCompositeOperation="source-over"}if(O){let{canvas:r,w:l,h:d}=O;b.globalAlpha=.8*M,b.drawImage(r,0,d/2,l,d/2,-l*E/2,i,l*E,d*c/2)}b.restore()}}var ee=(n,e,g)=>Math.min(g,Math.max(e,n)),Zt=n=>{let e=ee(n,0,1);return e*e*(3-2*e)},Nt=(n,e)=>Math.hypot(n.x-e.x,n.y-e.y),Ee=["186,220,255","209,225,255","155,206,250","226,237,255"];function te(n,e,g){let w=Math.imul(n+1619,374761393)^Math.imul(e+31337,668265263)^Math.imul(g+17,1274126177);return w=Math.imul(w^w>>>13,1274126177),((w^w>>>16)>>>0)/4294967296}function Le(n){let e=n.getContext("2d",{alpha:!0});if(!e)return null;let g=0,w=0,z=1,u=43,S=0,p,y,f,D=0,G=!1,U=!1,R=[];function _(t,o){return{col:t,row:o,x:(t+.14+.72*te(t,o,0))*u,y:(o+.14+.72*te(t,o,1))*u,magnitude:te(t,o,2),tint:Ee[Math.floor(te(t,o,3)*Ee.length)]}}function X(t,o){let i=o.x-t.x,c=o.y-t.y,s=i*i+c*c,r=s?ee(((p.cx-t.x)*i+(p.cy-t.y)*c)/s,0,1):0;return Math.hypot(t.x+r*i-p.cx,t.y+r*c-p.cy)<p.radius*1.43+4}function O(t,o,i,c,s=1.04){let r=Math.floor(t.x/u),l=Math.floor(t.y/u),d,v=1/0;for(let T=l-1;T<=l+1;T++)for(let L=r-1;L<=r+1;L++){let x=_(L,T),A=Nt(t,x)/u;if(A>s||x.x<3||x.y<3||x.x>g-3||x.y>w-3||X(o??t,x)||i?.nodes.some(H=>H.col===L&&H.row===T))continue;let J=A-.1*x.magnitude;if(o){let H=x.x-o.x,V=x.y-o.y,et=Math.hypot(H,V);if(et<u*.47||et>u*1.91)continue;let ft=(H*c.x+V*c.y)/et;if(ft<-.15)continue;J+=.11*(1-ft)+.12*Math.abs(et/u-1)}J<v&&(v=J,d=x)}return d}function W(t=.87){if(f){for(let o of R){let i=C(o),c=o.closed+o.fade;o.remaining=i,o.closed=S,o.fade=ee(c-S,.01,.45)}f.remaining=C(f),f.closed=S,f.fade=t,R.push(f),R.length>2&&R.shift(),f=null}}function N(t){let o=O(t,null,null,null,1.45);o&&(o.born=S,f={nodes:[o],edges:[],head:o,steps:1,latest:S,lastPick:t})}function b(t,o,i,c=!1){i.born=S;let s=.1+.085*Nt(o,i)/u;t.edges.push({from:o,to:i,start:S,duration:s,branch:c}),t.nodes.push(i)}function a(t,o){if(!f){N(t);return}if(Nt(t,f.lastPick)<u*.48)return;if(f.steps>=7){W(),N(t);return}let i=f.head,c=O(t,i,f,o);if(!c){Nt(t,i)>u*2.1&&(W(),N(t));return}if(b(f,i,c),f.head=c,f.lastPick=t,f.latest=S,f.steps++,f.steps===4){let s=f.nodes[0].magnitude>.5?1:-1,r={x:-o.y*s,y:o.x*s},l={x:i.x+u*.92*r.x,y:i.y+u*.92*r.y},d=O(l,i,f,r,.69);d&&b(f,i,d,!0)}}function h(){f&&f.closed===void 0&&(f.remaining=C(f),f.closed=S,f.fade=1.25),y=null,D=0}function M(t,o){if(U||!p||!Number.isFinite(t)||!Number.isFinite(o))return;let i={x:t,y:o};if(t<0||t>g||o<0||o>w||X(i,i)){h();return}let c=y?Nt(y,i):0;if(!y||c>u*3.65||X(y,i)||f&&S-f.latest>1.85){W(.65),N(i),y=i,D=0;return}if(c<.6)return;let s={x:(t-y.x)/c,y:(o-y.y)/c},r=u*.71;for(let l=r-D;l<=c;l+=r)a({x:y.x+s.x*l,y:y.y+s.y*l},s);D=(D+c)%r,y=i}function P(){f=y=null,R.length=0,D=0,G&&e.clearRect(0,0,g,w),G=!1}function Y(t,o,i=z){if(U||!Number.isFinite(t)||!Number.isFinite(o)||!(t>0&&o>0))return;let c=Number.isFinite(i)&&i>0?i:1;if(t===g&&o===w&&c===z)return;P(),g=t,w=o,z=c;let s=Math.min(c,2,Math.sqrt(3e6/(t*o)));n.width=Math.max(1,Math.floor(t*s)),n.height=Math.max(1,Math.floor(o*s)),e.setTransform(n.width/t,0,0,n.height/o,0,0),u=ee(Math.min(t,o)*.071,30,47),p=Ct(t,o)}function I(t,o,i,c,s){e.lineWidth=i,e.strokeStyle=c,e.globalAlpha=s,e.beginPath(),e.moveTo(t.x,t.y),e.lineTo(o.x,o.y),e.stroke()}function m(t,o){let i=.85+t.magnitude*.79,c=e.createRadialGradient(t.x,t.y,0,t.x,t.y,i*4.9);if(c.addColorStop(0,"rgba("+t.tint+",.43)"),c.addColorStop(.27,"rgba("+t.tint+",.18)"),c.addColorStop(1,"rgba("+t.tint+",0)"),e.globalAlpha=o,e.fillStyle=c,e.fillRect(t.x-i*5,t.y-i*5,i*10,i*10),e.fillStyle="rgb("+t.tint+")",e.beginPath(),e.arc(t.x,t.y,i,0,Math.PI*2),e.fill(),t.magnitude>.73){let s=i*2.65;e.globalAlpha=o*.62,e.beginPath(),e.moveTo(t.x,t.y-s),e.lineTo(t.x+i*.3,t.y-i*.23),e.lineTo(t.x+s*.77,t.y),e.lineTo(t.x+i*.3,t.y+i*.23),e.lineTo(t.x,t.y+s),e.lineTo(t.x-i*.3,t.y+i*.23),e.lineTo(t.x-s*.77,t.y),e.lineTo(t.x-i*.3,t.y-i*.23),e.closePath(),e.fill()}e.globalAlpha=o*.92,e.fillStyle="#f1f7ff",e.beginPath(),e.arc(t.x,t.y,i*.49,0,Math.PI*2),e.fill()}function C(t){return t?t.closed!==void 0?t.remaining*(1-Zt((S-t.closed)/t.fade)):1-Zt((S-t.latest-.65)/1.35):0}function k(t,o,i){for(let c of t.edges){let s=i?1:Zt((S-c.start)/c.duration);if(s<=0)continue;let{from:r,to:l}=c,d={x:r.x+(l.x-r.x)*s,y:r.y+(l.y-r.y)*s},v=o*(c.branch?.7:1);I(r,d,2.45,"#719dce",v*.105),I(r,d,.83,"#bedbff",v*.63),s<1&&(e.globalAlpha=v*.7,e.fillStyle="#e6f5ff",e.beginPath(),e.arc(d.x,d.y,1.05,0,Math.PI*2),e.fill())}for(let c of t.nodes){let s=S-c.born,r=i?1:.22+.78*Zt(s/.21);m(c,o*r*(.78+.22*c.magnitude))}}function E(t={},o=g,i=w){if(U||((o!==g||i!==w)&&Y(o,i),!p))return;let c=Number.isFinite(t.time)?t.time:S;c<S&&P(),S=c;let s=C(f);for(let r=R.length-1;r>=0;r--)C(R[r])||R.splice(r,1);if(s||(f=null),!(!G&&!R.length&&!f)&&(e.clearRect(0,0,g,w),G=!!(R.length||f),!!G)){e.save(),e.globalCompositeOperation="lighter",e.lineCap="round";for(let r of R)k(r,C(r),t.reduceMotion);f&&k(f,s,t.reduceMotion),e.restore()}}function q(){P(),U=!0}return{resize:Y,trace:M,leave:h,render:E,clear:P,dispose:q}}

// Keep the day label in sync with the goals page's Waterloo calendar.
const dayLabel = document.querySelector('#goal-day');
const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Toronto' });
function updateDay() {
  const today = Date.parse(calendar.format(new Date()));
  const day = (today - Date.UTC(2027, 0, 1)) / 86400000 + 1;
  dayLabel.hidden = !(day >= 1 && day <= 365);
  dayLabel.textContent = dayLabel.hidden ? '' : 'Day ' + String(day).padStart(3, '0');
}
updateDay();
setInterval(() => { if (!document.hidden) updateDay() }, 60000);

// Both renderers support the same input, motion and fracture state.
const home = document.querySelector('#space-home');
const sky = document.querySelector('#sky');
const orb = document.querySelector('#orb-target');
const status = document.querySelector('#orb-status');
const controls = document.querySelector('#sky-tools');
const motionButton = document.querySelector('#motion');
const replayButton = document.querySelector('#replay');
const menu = document.querySelector('#sky-menu');
const reformButton = document.querySelector('#reform');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const nameImpact = createNameImpact(document.querySelector('#contact-name'));
const drop = createOrbDrop(nameImpact);
const dust = 'The glass has dissolved into a disk of dust around the black hole.';
const finalAge = ve(Bt);
const state = {
  time: we, reduceMotion: reduced.matches, yaw: 0, pitch: 0, brushX: 0, brushY: 0,
  breakAge: null, orbIntent: 0
};
if (reduced.matches) drop.settle(state, finalAge);

let stage = document.querySelector('#space-stage');
let renderer, webgl = false, disposed = false;
let previousFrame, frame = 0, width = 1, height = 1;
let pointer, drag, touchTimeout, trail;
let moved = false, hovered = false, focused = false;
let reassembling = false, relaunch = false, crackCueElapsed = 0;
const impactLight = createImpactLight(sky);

function resize() {
  const box = sky.getBoundingClientRect();
  width = Math.max(1, box.width);
  height = Math.max(1, box.height);
  const lens = Ct(width, height, state);
  drop.resize(box, lens, le(lens));
  impactLight?.resize(width, height);
  drop.pose(state);
  sky.style.setProperty('--orb-diameter', 2 * le(lens) + 'px');
  trail?.resize(width, height, window.devicePixelRatio || 1);
}
function draw() {
  renderer.render(state);
  impactLight?.render(state, Ct(width, height, state), reassembling);
  trail?.render(state, width, height);
  home.setAttribute('data-rendered', '');
}
function schedule() {
  if (!disposed && renderer && !frame && !document.hidden) frame = requestAnimationFrame(tick);
}
function paintControls() {
  const intact = state.breakAge === null;
  const busy = drop.active || reassembling;
  orb.hidden = !renderer || drop.active;
  orb.setAttribute('aria-disabled', String(busy));
  orb.setAttribute('aria-label', intact ? 'Shatter the glass orb' : 'Re-form the glass orb');
  if (orb.hidden) hovered = focused = false;
  controls.hidden = !renderer;
  replayButton.hidden = !renderer || state.reduceMotion;
  replayButton.setAttribute('aria-disabled', String(busy));
  reformButton.disabled = false;
  reformButton.setAttribute('aria-disabled', String(busy));
  reformButton.querySelector('span').textContent = intact && !busy ? 'Shatter orb' : 'Re-form orb';
  motionButton.classList.toggle('paused', state.reduceMotion);
  motionButton.title = state.reduceMotion ? 'Play sky animation' : 'Pause sky animation';
  motionButton.setAttribute('aria-label', motionButton.title);
}
function activate(enabled) {
  paintControls();
  home.toggleAttribute('data-static', !enabled);
  if (enabled) {
    sky.tabIndex = 0;
    sky.setAttribute('aria-describedby', 'instructions');
    sky.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown Home');
  } else {
    trail?.clear();
    impactLight?.clear();
    sky.removeAttribute('tabindex');
    sky.removeAttribute('aria-describedby');
    sky.removeAttribute('aria-keyshortcuts');
    home.removeAttribute('data-rendered');
  }
}
function finishAssembly() {
  state.breakAge = null;
  reassembling = false;
  crackCueElapsed = 0;
  if (relaunch && !state.reduceMotion) {
    drop.restart(state);
    status.textContent = 'The glass orb is falling again.';
  } else status.textContent = 'The glass orb is whole again.';
  relaunch = false;
  paintControls();
}
function replayDrop() {
  if (!renderer || drop.active || state.reduceMotion || reassembling) return;
  relaunch = true;
  brush();
  leaveTrail();
  if (state.breakAge === null) finishAssembly();
  else {
    // Fold the same orbit back into glass before the next launch.
    if (state.breakAge > Bt) state.breakAge = Bt + (state.breakAge - Bt) % 15;
    reassembling = true;
    status.textContent = 'The fragments are gathering for another drop.';
    paintControls();
  }
  schedule();
}
replayButton.addEventListener('click', replayDrop);
function toggleOrb(event) {
  if (!renderer || drop.active || reassembling) return;
  const directHit = event.currentTarget === orb && (event.pointerType || event.detail);
  if (directHit && moved) return;
  if (state.breakAge !== null) {
    // The lensed star repeats every 15 seconds. Discard only whole cycles
    // after the final shard dissolves, even if the tab has been open all day.
    if (state.breakAge > Bt) state.breakAge = Bt + (state.breakAge - Bt) % 15;
    if (state.reduceMotion) finishAssembly();
    else {
      reassembling = true;
      status.textContent = 'Dust is drawing back into the glass orb.';
    }
  } else {
    crackCueElapsed = Infinity;
    state.crackGlint = -1;
    state.impactOnName = false;
    state.impactYaw = state.yaw;
    state.impactPitch = state.pitch;
    if (directHit) {
      const lens = Ct(width, height, state);
      const point = coordinates(event);
      const dx = point.x * width - lens.cx, dy = point.y * height - lens.cy;
      const scale = Math.max(le(lens), Math.hypot(dx, dy));
      state.impactX = dx / scale;
      state.impactY = dy / scale;
    } else {
      state.impactX = -.24;
      state.impactY = -.16;
    }
    state.breakAge = state.reduceMotion ? finalAge : 0;
    status.textContent = state.reduceMotion ? dust : 'Glass fragments are orbiting the black hole.';
  }
  paintControls();
  schedule();
}
orb.addEventListener('pointerenter', () => { hovered = true; schedule() });
orb.addEventListener('pointerleave', () => { hovered = false; schedule() });
orb.addEventListener('pointercancel', () => { hovered = false; schedule() });
orb.addEventListener('focus', () => { focused = orb.matches(':focus-visible'); schedule() });
orb.addEventListener('blur', () => { focused = false; schedule() });
orb.addEventListener('click', toggleOrb);
reformButton.addEventListener('click', toggleOrb);

function setMotion(paused) {
  state.reduceMotion = paused;
  previousFrame = undefined;
  if (paused) {
    brush();
    trail?.clear();
    if (drop.active) drop.settle(state, finalAge);
    if (reassembling) finishAssembly();
  }
  paintControls();
  schedule();
}
motionButton.addEventListener('click', () => setMotion(!state.reduceMotion));
reduced.addEventListener('change', () => setMotion(reduced.matches));

// Keep the tools tucked behind the orbit hint until requested. Tabbing into
// the controls reveals them too, including on keyboards without shortcuts.
function showTools(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => showTools(menu.getAttribute('aria-expanded') !== 'true'));
controls.addEventListener('focusin', event => {
  if (!menu.contains(event.target)) showTools(true);
});
document.addEventListener('focusin', event => {
  if (!controls.contains(event.target)) showTools(false);
});
document.addEventListener('pointerdown', event => {
  if (!controls.contains(event.target)) showTools(false);
});
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.isContentEditable || event.target.matches?.('input,textarea,select')) return;
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showTools(false);
    menu.focus({ preventScroll: true });
  }
  if (event.key.toLowerCase() === 'r') replayDrop();
  if (event.key.toLowerCase() === 'p' && renderer) setMotion(!state.reduceMotion);
});

function updateCrackCue(elapsed) {
  state.crackGlint = -1;
  if (drop.active || state.breakAge !== null || state.reduceMotion || crackCueElapsed >= 4.35) return;
  crackCueElapsed += elapsed;
  const phase = crackCueElapsed - (crackCueElapsed >= 3.25 ? 3.25 : .70);
  if (phase >= 0 && phase < 1.10) state.crackGlint = phase / 1.10;
}
function tick(now) {
  frame = 0;
  if (!renderer || disposed || document.hidden) return;
  const dt = Math.max(0, Math.min(.1, (now - (previousFrame ?? now)) / 1000));
  previousFrame = now;
  updateCrackCue(dt);
  const intent = Number((hovered || focused) && !orb.hidden && !sky.hasAttribute('data-dragging'));
  state.orbIntent = state.reduceMotion ? intent : intent + (state.orbIntent - intent) * Math.exp(-dt * 12);
  if (!state.reduceMotion) {
    state.time += dt;
    if (reassembling) {
      // Reverse the same 3D fracture simulation, slowing near the point of contact.
      state.breakAge = Math.max(0, (state.breakAge + .35) * Math.exp(-(relaunch ? 5.6 : 2.45) * dt) - .35);
      if (state.breakAge === 0) finishAssembly();
    } else if (state.breakAge !== null) {
      const before = state.breakAge;
      const step = fractureStep(before, dt);
      state.breakAge += step;
      state.time -= dt - step;
      if (before < Bt && state.breakAge >= Bt) status.textContent = dust;
    }
    let dx = 0, dy = 0;
    if (pointer) {
      const center = Ct(width, height, { ...state, brushX: 0, brushY: 0 });
      const offset = se(center, pointer.x * width, pointer.y * height, width, height);
      dx = offset.x;
      dy = offset.y;
    }
    const smooth = 1 - Math.exp(-dt * 10);
    state.brushX += (dx - state.brushX) * smooth;
    state.brushY += (dy - state.brushY) * smooth;
  }
  const wasDropping = drop.active;
  drop.advance(state, state.reduceMotion ? 0 : dt);
  if (wasDropping && !drop.active) {
    status.textContent = 'Glass fragments are orbiting the black hole.';
    paintControls();
  }
  try { draw() }
  catch {
    if (webgl) fallback();
    else {
      renderer?.dispose();
      renderer = undefined;
      activate(false);
    }
  }
  if (!state.reduceMotion) schedule();
}
function leaveTrail() {
  if (state.reduceMotion) trail?.clear();
  else trail?.leave();
}
function trace(point) {
  if (point.x < 0 || point.y < 0 || point.x > 1 || point.y > 1) return leaveTrail();
  if (trail === undefined) {
    const canvas = document.createElement('canvas');
    canvas.id = 'constellation-trail';
    canvas.setAttribute('aria-hidden', 'true');
    trail = Le(canvas);
    if (!trail) return;
    sky.append(canvas);
    trail.resize(width, height, window.devicePixelRatio || 1);
    trail.render(state, width, height);
  }
  trail?.trace(point.x * width, point.y * height);
  if (state.reduceMotion) trail?.render(state, width, height);
}
function brush(point) {
  pointer = point;
  if (point && !state.reduceMotion) renderer?.brush(2 * point.x - 1, 1 - 2 * point.y);
  else renderer?.brush();
}
function coordinates(event) {
  const box = sky.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) / Math.max(1, box.width),
    y: (event.clientY - box.top) / Math.max(1, box.height)
  };
}
function orbit(dx, dy) {
  state.yaw = Math.max(-1.45, Math.min(1.45, state.yaw + dx));
  state.pitch = Math.max(-.7, Math.min(.7, state.pitch + dy));
  schedule();
}
function stopDrag() {
  drag = undefined;
  sky.removeAttribute('data-dragging');
}
sky.addEventListener('pointerdown', event => {
  if (!renderer || event.isPrimary === false || event.button !== 0) return;
  clearTimeout(touchTimeout);
  const p = coordinates(event);
  const lens = Ct(width, height, state);
  const distance = Math.hypot(p.x * width - lens.cx, p.y * height - lens.cy);
  const offset = se(lens, p.x * width, p.y * height, width, height);
  const turn = event.pointerType !== 'touch' || distance < 2.1 * lens.einstein || offset.weight < .15;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, turn };
  moved = false;
  const target = orb.contains(event.target) ? orb : sky;
  target.setPointerCapture?.(event.pointerId);
  trace(p);
  brush(p);
});
sky.addEventListener('pointermove', event => {
  if (!renderer || event.isPrimary === false) return;
  const p = coordinates(event);
  trace(p);
  if (drag?.id === event.pointerId && drag?.turn) {
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    sky.setAttribute('data-dragging', '');
    moved = true;
    const factor = Math.PI / Math.max(320, Math.min(850, width));
    orbit(dx * factor, -dy * factor);
    drag.x = event.clientX;
    drag.y = event.clientY;
    brush();
  } else brush(p);
});
sky.addEventListener('pointerup', event => {
  if (!drag || event.pointerId !== drag.id) return;
  stopDrag();
  if (event.pointerType === 'touch') {
    leaveTrail();
    touchTimeout = setTimeout(() => brush(), 180);
  }
});
sky.addEventListener('lostpointercapture', stopDrag);
sky.addEventListener('pointercancel', () => { stopDrag(); brush(); leaveTrail() });
sky.addEventListener('pointerleave', () => { if (!drag) { brush(); leaveTrail() } });
sky.addEventListener('keydown', event => {
  const keys = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .09], ArrowDown: [0, -.09] };
  if (event.key === 'Home') {
    event.preventDefault();
    state.yaw = state.pitch = state.brushX = state.brushY = 0;
    brush();
    trail?.clear();
    schedule();
  } else if (Object.hasOwn(keys, event.key)) {
    event.preventDefault();
    orbit(...keys[event.key]);
  }
});

function newCanvas() {
  const canvas = document.createElement('canvas');
  canvas.id = 'space-stage';
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}
function useCanvas() {
  try {
    renderer = Ie(stage);
    if (!renderer) return;
    if (pointer) brush(pointer);
    draw();
    activate(true);
  } catch {
    renderer?.dispose();
    renderer = undefined;
    activate(false);
  }
}
function fallback() {
  webgl = false;
  renderer?.dispose();
  renderer = undefined;
  const next = newCanvas();
  stage.replaceWith(next);
  stage = next;
  activate(false);
  useCanvas();
  schedule();
}
async function boot() {
  resize();
  useCanvas();
  schedule();
  let next;
  try {
    // Skip the Three.js bundle on devices that can only use the canvas renderer.
    const canvas = newCanvas();
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!context) return activate(!!renderer);
    const { createRenderer } = await import('./scene/renderer-QM5ILGWF.js?v=fe38526');
    if (disposed) return;
    if (context.isContextLost()) return activate(!!renderer);
    canvas.style.visibility = 'hidden';
    sky.append(canvas);
    try {
      next = createRenderer(canvas, schedule);
      if (pointer && !state.reduceMotion) next.brush(2 * pointer.x - 1, 1 - 2 * pointer.y);
      next.render(state);
    } catch (error) {
      canvas.remove();
      next?.dispose();
      throw error;
    }
    canvas.style.visibility = '';
    renderer?.dispose();
    stage.remove();
    stage = canvas;
    renderer = next;
    webgl = true;
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      if (!disposed && stage === canvas) fallback();
    }, { once: true });
    activate(true);
    home.setAttribute('data-rendered', '');
    schedule();
  } catch { activate(!!renderer) }
}
function suspend() {
  previousFrame = undefined;
  cancelAnimationFrame(frame);
  frame = 0;
  stopDrag();
  clearTimeout(touchTimeout);
  brush();
  leaveTrail();
}
function resume() {
  previousFrame = undefined;
  updateDay();
  schedule();
}
document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume());
window.addEventListener('resize', () => { brush(); resize(); renderer?.resize(); schedule() });
window.addEventListener('pagehide', event => {
  suspend();
  if (!event.persisted) {
    disposed = true;
    renderer?.dispose();
    trail?.dispose();
    nameImpact.dispose();
    impactLight?.dispose();
  }
});
window.addEventListener('pageshow', resume);
boot();
