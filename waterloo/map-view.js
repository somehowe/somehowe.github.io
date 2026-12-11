// Lightweight, heading-up campus view for browsers without a WebGL 2 context.
// The road atlas stays north-up. Only the local buildings need reprojection.
window.makeMapView = function makeMapView(canvas, world) {
  const ctx = canvas.getContext('2d', {alpha: false});
  const floor = document.createElement('canvas'), ground = floor.getContext('2d', {alpha: false});
  const layer = document.createElement('canvas'), paint = layer.getContext('2d', {alpha: false});
  const TAU = 2 * Math.PI;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo,v));
  const rand = (x,z) => {
    const n = Math.sin(x * 12.983 + z * 78.113) * 43758.545;
    return n - Math.floor(n);
  };
  const dot = (c,x,y,r,fill,ry=r) => {
    c.fillStyle=fill; c.beginPath(); c.ellipse(x,y,r,ry,0,0,TAU); c.fill();
  };
  const ink = '#143431', gold = '#ffd14e';
  const walkways = new Set(['footway','steps','path','cycleway']);
  const areaPal = {wood:'#659d67',grass:'#a9ce79',park:'#88b867',pitch:'#80b768',parking:'#b3b89f',plaza:'#dcd1b0',flowerbed:'#b6cc69',water:'#60b8c7'};
  const styles = [
    ['#d9dfd7','#d29d74','#a8654a','#6d4139','#495e62'],
    ['#ccdbd6','#a4bfc4','#71939c','#476575','#316277'],
    ['#eee6cf','#e4d2a9','#c2af90','#948677','#525f64'],
    ['#e7d5b9','#c7835c','#aa6046','#774237','#5d5052'],
    ['#aecbd1','#66a4b6','#4a859c','#305a75','#225578']
  ];
  const prominent = new Set(['E7','DP','MC','DC','SLC','CMH','PAC','QNC','CIF','SCH','STC','REV','M3','M4','E5','RCH','UWP']);
  function feature(data,i) {
    const pts = data.ring || data.points;
    const path = new Path2D();
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity, area=0;
    let longest=0, angle=0;
    for(let j=0;j<pts.length;j++){
      const [x,z]=pts[j], [nx,nz]=pts[(j+1)%pts.length];
      path.lineTo(x,z);
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
      area+=x*nz-z*nx;
      const len=(nx-x)**2+(nz-z)**2;
      if (len>longest){ longest=len; angle=Math.atan2(nz-z,nx-x); }
    }
    if(data.ring) path.closePath();
    for(const hole of data.holes||[]){
      if(!hole.length) continue;
      path.moveTo(...hole[0]);
      for(const v of hole) path.lineTo(...v);
      path.closePath();
    }
    const x=(left+right)/2,z=(bottom+top)/2;
    const short=data.short;
    const variant=short==='E7'||short==='QNC'||short==='E5'?4:short==='MC'||short==='DP'?2:short==='DC'?1:i%4;
    return {path,data,left,top,right,bottom,x,z,area,angle,radius:Math.hypot(right-left,bottom-top)/2,
      style:styles[variant],height:Math.min(data.renderHeight||data.height||8,74)};
  }
  const areas=world.areas.map(feature), paths=world.paths.filter(p=>!p.tunnel).map(feature);
  const buildings=world.buildings.filter(b=>b.ring?.length>2).map(feature);
  const trees=(world.trees||[]).concat(world.streetTrees||[]);
  let width,height,ratio,cache,atlas,labels=[];
  let padding;
  const lowMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function resize(){
    width=canvas.clientWidth || innerWidth;
    height=canvas.clientHeight || innerHeight;
    padding=clamp(Math.ceil(.083*Math.max(width,height)),70,145);
    ratio=Math.min(devicePixelRatio||1,1.65,Math.sqrt(2100000/(width*height)));
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    layer.width=Math.ceil((width+padding*2)*ratio);layer.height=Math.ceil((height+padding*2)*ratio);
    cache=null;atlas=null;
  }
  function prepareGround(x,z,radius,scale){
    if(atlas && radius+Math.max(Math.abs(x-atlas.x),Math.abs(z-atlas.z))<atlas.extent-4 && atlas.extent<radius*2.6)return;
    const extent=Math.ceil(radius*1.28+24);
    floor.width=floor.height=Math.min(2200,Math.ceil(2*extent*Math.min(3.5,scale*1.05)));
    const k=floor.width/(extent*2);
    atlas={x,z,extent,k};
    const included=p=>p.right>=x-extent-10 && p.left<=x+extent+10 && p.bottom>=z-extent-10 && p.top<=z+extent+10;
    ground.setTransform(k,0,0,k,(extent-x)*k,(extent-z)*k);
    ground.fillStyle='#98bf74';ground.fillRect(x-extent,z-extent,2*extent,2*extent);
    ground.lineCap='round';ground.lineJoin='round';
    for(const feature of areas) {
      if(!included(feature)) continue;
      const path=feature.path;
      const type=feature.data.type;
      ground.fillStyle=areaPal[type]||'#9abc71';
      ground.fill(path,'evenodd');
      if(type==='pitch'||type==='water'||type==='parking'){
        ground.strokeStyle=type==='water'?'#a7e2d0':type==='pitch'?'#d4dfae':'#9ca896';
        ground.lineWidth=type==='water'?2:.65;ground.stroke(path);
      }
      if(type==='wood') {
        const spacing=7;
        ground.save();ground.clip(path,'evenodd');
        for(let u=Math.max(feature.left,x-extent);u<Math.min(feature.right,x+extent);u+=spacing){
          for(let v=Math.max(feature.top,z-extent);v<Math.min(feature.bottom,z+extent);v+=spacing){
            const seed=rand(u,v);
            dot(ground,u+seed*5,v+rand(v,u)*4,2.1+seed*3,seed>.5?'#4e8c5f':'#7cb861');
          }
        }
        ground.restore();
      }
    }
    const lines=paths.filter(included).sort((a,b)=>!!a.data.bridge-!!b.data.bridge);
    for(const base of [true,false]){
      for(const p of lines) {
        const {type,width,bridge}=p.data, thin=walkways.has(type);
        ground.lineWidth=width+(base?(thin?.85:1.45):0);
        ground.strokeStyle=type==='water'?(base?'#afe8cc':'#54afc5'):
          thin?(base?'#7a925586':'#f5e7c2'):base?'#e9debb':type==='service'?'#a6aa9b':'#838e8d';
        if(bridge&&!base){ground.strokeStyle='#cfad84'}
        ground.stroke(p.path);
      }
    }
    ground.setLineDash([3.7,3.7]);ground.lineWidth=.46;ground.strokeStyle='#fff1bd';
    for(const p of lines) if(p.data.width>=8&&p.data.type!=='water')ground.stroke(p.path);
    ground.setLineDash([]);
    for(const p of buildings){
      if(!included(p))continue;
      ground.save();
      ground.translate(p.height*.31,p.height*.42);
      ground.fillStyle='#13353139';ground.fill(p.path,'evenodd');
      ground.restore();
      ground.lineWidth=2.1;ground.strokeStyle='#2c513239';ground.stroke(p.path);
    }
    for(const [u,v,,ht,r] of trees){
      if(Math.abs(u-x)>extent+8||Math.abs(v-z)>extent+8)continue;
      const seed=rand(u,v), size=(r||2.5)*(.87+seed*.5);
      dot(ground,u+size*.56,v+size*.87,size*1.05,'#193e354a',size*.83);
      dot(ground,u,v,size,seed>.62?'#2a6748':'#427d43');
      dot(ground,u-size*.13,v-size*.2,size*.85,seed>.62?'#41895c':'#67a143');
      dot(ground,u-size*.27,v-size*.39,size*.49,seed>.62?'#6faa65':'#97c457');
    }
  }
  function drawBlock(p,k,X,Y,q,heightScale,dark) {
    const {data,path,area,style,angle}=p;
    const ring=data.ring, rise=p.height*heightScale;
    const high=Math.max(1.5,rise);
    const base=(data.minHeight||0)*heightScale;
    if(base>=high)return;
    const floors=clamp(Math.round((high-base)/heightScale/3.6),1,13);
    const stories=Math.min(floors,Math.max(1,Math.round((high-base)/3)));
    const sign=area>0?1:-1;
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i], [nx,nz]=ring[(i+1)%ring.length];
      const ax=X(x,z), bx=X(nx,nz), ay=Y(x,z), by=Y(nx,nz);
      const dx=bx-ax;
      if(dx*sign>-.38) continue;
      const shade=((nz-z)-.58*(nx-x))*sign/(Math.hypot(nx-x,nz-z)||1);
      paint.fillStyle=style[shade>.13?3:shade<-.66?1:2];
      paint.beginPath();
      paint.moveTo(ax,ay-base);paint.lineTo(bx,by-base);paint.lineTo(bx,by-high);paint.lineTo(ax,ay-high);
      paint.closePath();paint.fill();
      if(Math.abs(dx)<3.4||high-base<3.3)continue;
      const dh=(high-base)/stories;
      paint.lineWidth=Math.max(1,dh*.47);paint.strokeStyle=dark?'#ffde91':style[4];
      paint.beginPath();
      for(let f=0;f<stories;f++){
        const y=(f+.53)*dh+base;
        paint.moveTo(ax+dx*.05,ay+(by-ay)*.05-y);paint.lineTo(bx-dx*.05,by-(by-ay)*.05-y);
      }
      paint.stroke();
      if(Math.abs(dx)>9){
        const n=Math.ceil(Math.abs(dx)/Math.max(2.7,2.9*k));
        paint.beginPath();
        for(let j=1;j<n;j++){
          const u=ax+dx*j/n,v=ay+(by-ay)*j/n;
          paint.moveTo(u,v-base);paint.lineTo(u,v-high);
        }
        paint.strokeStyle=style[1];paint.lineWidth=Math.max(.7,k*.6);
        paint.stroke();
      }
    }
    paint.save();
    paint.translate(0,-high);
    paint.transform(k*q.c,k*q.s*q.r,-k*q.s,k*q.c*q.r,q.ox,q.oy);
    paint.fillStyle=style[0];paint.fill(path,'evenodd');
    paint.lineJoin='round';paint.lineWidth=1.3/k;paint.strokeStyle='#43595792';paint.stroke(path);
    if(Math.abs(area)>220&&p.radius*k>10){
      paint.clip(path,'evenodd');
      paint.lineWidth=2.6/k;paint.strokeStyle='#fff7ddc7';paint.stroke(path);
      paint.translate(p.x,p.z);paint.rotate(angle);
      const end=p.radius;
      paint.lineWidth=.56/k;paint.strokeStyle='#65859145';paint.beginPath();
      for(let j=-end;j<end;j+=6){
        paint.moveTo(-end,j);paint.lineTo(end,j);
      }
      paint.stroke();
      paint.fillStyle='#67858750';
      for(let j=-1;j<2;j++){
        const u=end*.48*j-4, v=end*.35*(j%2)-2;
        paint.fillRect(u+.7,v+1.2,7,4);
        paint.fillStyle='#8aa0a0';paint.fillRect(u,v,7,4);
        paint.fillStyle='#f3eede';paint.fillRect(u,v,6.5,2.3);
        paint.fillStyle='#67858750';
      }
    }
    paint.restore();
  }
  function drawScene(x,z,angle,k,r,ox,oy,mode,light){
    const c=Math.cos(angle),s=Math.sin(angle);
    const a=k*(c*x-s*z),b=k*r*(s*x+c*z);
    // Reuse a slightly overscanned projection for small changes of heading.
    // Rotate in ground coordinates so streets stay precisely aligned to the gates.
    if(cache && cache.mode===mode && cache.light===light){
      const turn=angle-cache.angle;
      const du=k*((cache.x-x)*cache.c-(cache.z-z)*cache.s);
      const dv=k*r*((cache.x-x)*cache.s+(cache.z-z)*cache.c);
      const reach=Math.max(ox, width-ox, oy/r, (height-oy)/r);
      if(Math.abs(turn)<.083 && Math.max(Math.abs(du),Math.abs(dv))+Math.abs(turn)*reach < padding-4){
        return [du,dv,Math.cos(turn),Math.sin(turn)];
      }
    }
    cache={mode,light,angle,x,z,c,s};
    const dx=ox+padding-a,dy=oy+padding-b;
    const q={c,s,r,ox:dx,oy:dy};
    const X=(u,v)=>dx+k*(u*c-v*s), Y=(u,v)=>dy+k*r*(u*s+v*c);
    const lift=k*(mode==='title'?.74:mode==='ground'?.24:.47);
    const margin=padding*2;
    const radius=Math.hypot(Math.max(ox,width-ox)+padding,(Math.max(oy,height-oy)+padding)/r)/k+24;
    prepareGround(x,z,radius,k);
    paint.setTransform(ratio,0,0,ratio,0,0);
    paint.save();
    paint.transform(c*k,s*k*r,-s*k,c*k*r,dx,dy);
    paint.drawImage(floor,atlas.x-atlas.extent,atlas.z-atlas.extent,2*atlas.extent,2*atlas.extent);
    paint.restore();
    const blocks=[];
    for(const p of buildings) {
      const u=X(p.x,p.z),v=Y(p.x,p.z),range=p.radius*k;
      if(u < -range || v < -range || u>width+margin+range || v>height+margin+range+p.height*lift) continue;
      blocks.push({p,u,v});
    }
    blocks.sort((a,b)=>a.v-b.v||a.p.height-b.p.height);
    labels=[];
    for(const {p,u,v} of blocks){
      drawBlock(p,k,X,Y,q,lift,light==='night');
      if(p.data.short && !p.data.part && p.data.short.length<5){
        labels.push({x:u-padding,y:v-padding-p.height*lift,code:p.data.short,major:prominent.has(p.data.short)});
      }
    }
    labels.sort((a,b)=>b.major-a.major);
    if(light==='golden'||light==='night'||light==='morning'){
      const wash=paint.createLinearGradient(0,0,width,height);
      if(light==='golden'){wash.addColorStop(0,'#ffb54352');wash.addColorStop(1,'#a63f4e26')}
      if(light==='night'){wash.addColorStop(0,'#0c2445a8');wash.addColorStop(1,'#091f3c9e')}
      if(light==='morning'){wash.addColorStop(0,'#f8f1c02c');wash.addColorStop(1,'#66b9d224')}
      paint.fillStyle=wash;paint.fillRect(0,0,width+margin,height+margin);
    }
    return [0,0,1,0];
  }
  function textLabels(offset,active,ox,oy,race,r){
    const used=[];
    ctx.font='700 12px Inter, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(const p of labels){
      const u=p.x+offset[0]-ox,v=(p.y+offset[1]-oy)/r;
      const x=ox+offset[2]*u-offset[3]*v,y=oy+r*(offset[3]*u+offset[2]*v);
      if((race||!active)&&!p.major) continue;
      if(x<35||x>width-35||y<60||y>height-45||!active&&x<width*.48)continue;
      if(active && Math.abs(x-ox)<48 && Math.abs(y-oy)<46)continue;
      if(used.some(a=>Math.abs(x-a.x)<92&&Math.abs(y-a.y)<46))continue;
      used.push({x,y});
      const half=ctx.measureText(p.code).width/2+7;
      ctx.beginPath();ctx.roundRect(x-half,y-10,2*half,20,5);
      ctx.fillStyle='#143731d9';ctx.fill();
      ctx.lineWidth=1;ctx.strokeStyle='#fffae486';ctx.stroke();
      ctx.fillStyle='#fffbea';ctx.fillText(p.code,x,y+.6);
    }
  }
  function goose(x,y,scale,angle,beat,player=false){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(angle);
    ctx.lineJoin='round';ctx.strokeStyle='#1f3533';ctx.lineWidth=1.4;
    const stretch=Math.sin(beat);
    for(const side of [1,-1]){
      ctx.save();ctx.scale(side,1);
      ctx.beginPath();ctx.moveTo(1,-2);ctx.lineTo(9,-6-stretch);
      ctx.lineTo(18+stretch*3,1-stretch*4);ctx.lineTo(15,3-stretch*2);
      ctx.lineTo(15,5-stretch*2);ctx.lineTo(9,2);ctx.lineTo(2,4);
      ctx.closePath();ctx.fillStyle=player?gold:'#f1efdd';ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(9,-6-stretch);ctx.lineTo(18+stretch*3,1-stretch*4);
      ctx.lineTo(15,4-stretch*2);ctx.lineTo(12,3);ctx.closePath();ctx.fillStyle='#263636';ctx.fill();
      ctx.restore();
    }
    dot(ctx,0,5,2.8,'#223531',4);dot(ctx,0,0,3.5,'#182d2b',7);
    dot(ctx,0,0,2.65,player?'#edaa2f':'#c3b89d',6);
    dot(ctx,0,-8,1.55,'#152e2a',6);
    dot(ctx,0,-13,2.4,'#142525',3.3);dot(ctx,0,-12,1.7,'#fff7df',1);
    ctx.restore();
  }
  function actor(state,t,ox,oy,k,r,X,Y) {
    const {flying,cycling,riding,flock,ghost,yaw}=state;
    if(ghost && Number.isFinite(ghost.x+ghost.z)){
      ctx.globalAlpha=.48;
      goose(X(ghost.x,ghost.z),Y(ghost.x,ghost.z),1.25,yaw-ghost.yaw,t*6);
      ctx.globalAlpha=1;
    }
    if(flying)dot(ctx,ox+10,oy+33,20,'#0b2d3440',7);
    const n=Math.min(Math.round(flock)||0,16);
    for(let i=0;i<n;i++){
      const row=Math.floor(i/2)+1, side=i%2?-1:1;
      const dx=side*(flying?34:21)*row+3*Math.cos(i+t),dy=(flying?23:20)*row+3*Math.sin(i+t*2);
      goose(ox+dx,oy+dy,flying?.82:.57,side*.07,t*6+i*.67);
    }
    ctx.save();ctx.translate(ox,oy);
    ctx.shadowColor='#13252e69';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
    if(flying)goose(0,0,1.54,0,t*6,true);
    else if(riding){
      ctx.fillStyle='#f7f5e9';ctx.strokeStyle='#244247';ctx.lineWidth=2;
      ctx.beginPath();ctx.roundRect(-10,-29,20,58,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='#176283';ctx.fillRect(-9,-18,18,36);
      ctx.fillStyle='#172e3a';ctx.fillRect(-7,-25,14,6);
    } else {
      dot(ctx,0,6,13,'#15373163',6);
      if(cycling){
        dot(ctx,0,-14,3.5,'#263538',9);dot(ctx,0,13,3.5,'#263538',10);
        ctx.fillStyle='#233333';ctx.fillRect(-10,-12,20,3);
      }
      ctx.shadowBlur=0;ctx.shadowOffsetY=0;
      dot(ctx,0,0,11,'#193833',8);dot(ctx,0,-1,9.5,state.jacket||gold,7);
      dot(ctx,0,-4,6.8,'#4a392a',6.5);
      dot(ctx,0,-5.3,5.8,'#a15c30',5.4);
      ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(7,-17);ctx.lineTo(-7,-17);ctx.closePath();
      ctx.strokeStyle=ink;ctx.lineWidth=2.8;ctx.stroke();ctx.fillStyle=gold;ctx.fill();
    }
    ctx.restore();
  }
  function racePath(course,gate,t,X,Y,ox,oy,scale,r){
    if(!course?.[gate])return;
    const next=course[gate],gx=X(next.x,next.z),gy=Y(next.x,next.z);
    ctx.save();
    ctx.beginPath();ctx.moveTo(ox,oy);
    for(let i=gate;i<course.length;i++)ctx.lineTo(X(course[i].x,course[i].z),Y(course[i].x,course[i].z));
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=6;ctx.strokeStyle='#303e3799';ctx.stroke();
    ctx.strokeStyle='#fff5d8';ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(gx,gy);ctx.setLineDash([9,9]);ctx.lineDashOffset=-t*17;
    ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.stroke();ctx.setLineDash([]);
    const radius=(next.radius||next.r||16)*scale;
    ctx.beginPath();ctx.ellipse(gx,gy,radius,radius*r,0,0,TAU);
    ctx.fillStyle='#ffdd4440';ctx.fill();
    ctx.lineWidth=9;ctx.strokeStyle='#554b22ad';ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle=gold;ctx.stroke();
    ctx.beginPath();ctx.ellipse(gx,gy,radius+3+3*Math.sin(t*4),r*(radius+3+3*Math.sin(t*4)),0,0,TAU);
    ctx.strokeStyle='#fff8db';ctx.lineWidth=1.7;ctx.stroke();
    dot(ctx,gx,gy,13,ink);dot(ctx,gx,gy,11,gold);
    ctx.fillStyle=ink;ctx.font='800 14px Inter, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(gate+1,gx,gy+1);
    ctx.restore();
  }
  function render(state) {
    if(!width||!height)resize();
    const {x,z,active,yaw=0,flying,cycling,riding,course,gate,time}=state;
    const t=lowMotion?0:performance.now()/1000;
    const title=!active, mobile=width<650;
    const mode=title?'title':flying?'flight':riding?'ride':cycling?'bike':'ground';
    const ox=width*(title&&!mobile?.69:.5),oy=height*(title?.45:flying?.64:.54);
    const angle=title?.55:Math.PI+yaw;
    const k=title?Math.max(width/400,height/304):flying?Math.max(width/540,height/360):
      riding?Math.max(width/278,height/210):cycling?Math.max(width/240,height/179):Math.max(width/172,height/128);
    const r=title?.66:flying?.78:.90;
    const c=Math.cos(angle),s=Math.sin(angle);
    const X=(u,v)=>ox+k*((u-x)*c-(v-z)*s),Y=(u,v)=>oy+k*r*((u-x)*s+(v-z)*c);
    const offset=drawScene(x,z,angle,k,r,ox,oy,mode,time);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.save();
    ctx.transform(offset[2],r*offset[3],-offset[3]/r,offset[2],ox,oy);
    ctx.drawImage(layer,offset[0]-padding-ox,offset[1]-padding-oy,layer.width/ratio,layer.height/ratio);
    ctx.restore();
    textLabels(offset,active,ox,oy,!!course,r);
    if(title) {
      const center=width*(mobile?.51:.69)+Math.sin(t*.23)*width*.075;
      for(let i=-3;i<=3;i++){
        const u=center+i*(mobile?31:46),v=height*.21+Math.abs(i)*(mobile?17:26)+9*Math.cos(t*.41+i*.42);
        dot(ctx,u+15,v+80,15,'#1a384733',5);
        goose(u,v,mobile?.81:1.17,.19,t*5.8+i*.83);
      }
    } else {
      racePath(course,gate,t,X,Y,ox,oy,k,r);
      actor(state,t,ox,oy,k,r,X,Y);
    }
  }
  return {render,resize};
};
