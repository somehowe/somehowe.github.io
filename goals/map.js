import {geoOrthographic,geoPath,geoGraticule,geoDistance,feature,mesh} from './geometry.js';

const get=id=>document.getElementById(id);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const wrap=x=>((x+180)%360+360)%360-180;
const rad=Math.PI/180;
const range=(a,b,t)=>a+(b-a)*t;
const locationOf=p=>[p.lon,p.lat];

async function load(name) {
  const request=await fetch(new URL(name,import.meta.url),{cache:'no-cache',credentials:'omit'});
  if(!request.ok)throw Error('Unavailable map data');
  return request.json();
}
function validPlace(p){
  return p && ['name','country'].every(key=>typeof p[key]==='string' && p[key].trim()) &&
    Number.isFinite(p.lat) && Math.abs(p.lat)<=90 && Number.isFinite(p.lon) && Math.abs(p.lon)<=180;
}

function placeList(places){
  const list=get('city-list'), visited=places.filter(p=>!p.upcoming&&!p.archived);
  const count=visited.length, countries=new Set(visited.map(p=>p.country)).size;
  get('place-count').textContent=count+' visited'+' · '+countries+(countries===1?' country':' countries');
  list.classList.toggle('one-region',new Set(places.map(p=>[p.region,p.country].join('|'))).size===1);
  list.replaceChildren();
  let active=0;
  return places.map(({name:city,region,country,upcoming,climb,archived,photoDate},i)=>{
    const li=document.createElement('li'), button=document.createElement('button');
    const num=document.createElement('span'), name=document.createElement('span'), area=document.createElement('span');
    num.className='city-number';
    num.textContent=archived?'↶':upcoming?'○':String(++active).padStart(2,'0');
    if (archived) {
      li.classList.add('earlier-stop');
      if (!places[i-1]?.archived) {
        const heading=document.createElement('span');
        heading.className='earlier-label';
        heading.textContent='Before 2027';
        li.append(heading);
      }
    }
    if(upcoming)button.className='upcoming';
    name.className='city-name';
    name.textContent=city;
    if(climb)name.insertAdjacentHTML('beforeend','<svg class="peak" viewBox="0 0 24 20" aria-hidden="true"><path d="M1 18 10 2l9 16Zm14-9 2-3 6 12h-4M7 8l3 2 3-2"/></svg>');
    area.className='city-region';
    area.textContent=(upcoming?'Upcoming · ':'')+[region,country].filter(Boolean).join(', ');
    if (archived) area.textContent=photoDate;
    name.append(area);
    button.type='button';
    button.title='Zoom to '+city;
    button.setAttribute('aria-label','Zoom to '+city+(climb?', climb':'')+', '+area.textContent);
    button.append(num,name);
    button.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m11 7h-4m-7 11v-4M1 12h4"/></svg>');
    li.append(button);
    list.append(li);
    return button;
  });
}

// Coarser paths keep dragging fluid. At rest, always draw the full outlines.
function previewGeometry(land,lakes,borders,spacing){
  function thin(path){
    const points=[path[0]];
    for(let i=1;i<path.length-1;i++){
      const [lon,lat]=points[points.length-1], p=path[i];
      if(Math.abs(lon-p[0])+Math.abs(lat-p[1])>spacing)points.push(p);
    }
    points.push(path[path.length-1]);
    return points;
  }
  function polygons(data){
    const coordinates=[];
    for(const {geometry} of data.features){
      const polys=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
      for(const polygon of polys){
        const ring=polygon[0];
        if(ring.length<14)continue;
        const edge=thin(ring);
        if(edge.length>6)coordinates.push([edge,...polygon.slice(1)]);
      }
    }
    return {type:'MultiPolygon',coordinates};
  }
  return {land:polygons(land),lakes:polygons(lakes),borders:{type:'MultiLineString',coordinates:borders.coordinates.map(thin)}};
}

// A single public list of places. Never ask a visitor for their position.
export async function initMap(){
  const photos = import('./place-photos.js?v=3').catch(()=>null);
  const [data,topology,album]=await Promise.allSettled([
    load('places.json'),load('world.json'),photos.then(m=>m?.loadAlbum())
  ]);
  const seen=new Set();
  if(!Array.isArray(data.value))throw Error('Missing place data');
  // Hidden place keys suppress older entries in both the base data and the public album.
  const placeKey=p=>[p?.name??p?.city,p?.region,p?.country].map(s=>(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()).join('|');
  const hidden=new Set(data.value.filter(p=>p?.hidden===true).map(placeKey));
  let places=data.value.filter(p=>p?.hidden!==true).map(p=>({...p,name:p?.name??p?.city})).filter(validPlace).filter(p=>{
    const key=[p.name,p.region,p.country].join('|').toLowerCase();
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  });
  const viewer=await photos;
  if(album.value) viewer?.mergeAlbum(places,album.value);
  places=places.filter(p=>!hidden.has(placeKey(p)));
  if(!places.length)throw Error('Missing places');
  const buttons=placeList(places);
  const openPhoto=viewer?.attachPlacePhotos(places,buttons);
  if(!topology.value){
    openPhoto?.follow();
    buttons.forEach(b=>b.disabled=!b.hasAttribute('aria-haspopup'));
    throw Error('Map unavailable');
  }
  const world=topology.value;
  const land=feature(world,world.objects.land);
  const lakes=feature(world,world.objects.lakes);
  const borders=mesh(world,world.objects.countries,(a,b)=>a!==b);
  const full={land,lakes,borders};
  const coarse=previewGeometry(land,lakes,borders,.9);
  const medium=previewGeometry(land,lakes,borders,.22);
  const grids=[15,5,2,1].map(step=>geoGraticule().precision(6).step([step,step])());
  const canvas=get('earth'), ctx=canvas.getContext('2d');
  const projection=geoOrthographic().precision(.4);
  const draw=geoPath(projection,ctx);
  const controls=canvas.parentElement.querySelector('.map-tools');
  const minus=get('zoom-out'), plus=get('zoom-in'), reset=get('reset-map');
  const globeButton=get('map-scale');
  const min=1,max=255;
  // Fit the recorded stops, including across the antimeridian. For widely
  // separated trips the globe and the place list remain the overview.
  const first=places[0];
  const lonOffsets=places.map(p=>wrap(p.lon-first.lon)),lats=places.map(p=>p.lat);
  const mid=xs=>(Math.min(...xs)+Math.max(...xs))/2;
  const center=[wrap(first.lon+mid(lonOffsets)),mid(lats)];
  const extent=Math.max(...places.map(p=>geoDistance(center,locationOf(p))));
  const overview=extent>0 ? {lon:center[0],lat:center[1],zoom:clamp(.78/extent,1,100)} : null;
  const home={lon:wrap(places[0].lon+16),lat:clamp(places[0].lat-9,-70,70),zoom:1};
  const start=overview??home;
  let camera={...start}, selected=-1, width,height,scale,radius,centerX,centerY,frame,animation;
  let hitboxes=[], captions=[];
  const down=new Map();
  let lastPinch, tap, background;
  const motionAllowed=()=>!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;

  function gradient(x1,y1,r1,x2,y2,r2,colors){
    const g=ctx.createRadialGradient(x1,y1,r1,x2,y2,r2);
    for(const [offset,c] of colors)g.addColorStop(offset,c);
    return g;
  }
  function circle(x,y,r,color,stroke,lw=1){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(color){ctx.fillStyle=color;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
  }
  function stroke(color,lw){
    ctx.strokeStyle=color;
    ctx.lineWidth=lw;
    ctx.stroke();
  }
  function sky(){
    background=document.createElement('canvas');
    background.width=canvas.width;background.height=canvas.height;
    const b=background.getContext('2d');
    b.scale(scale,scale);
    let seed=2027;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<width*height/400;i++){
      const x=random()*width, y=random()*height;
      b.globalAlpha=(.13+.58*random())*Math.min(x/80,1);
      b.fillStyle=i%5?'#c9dfff':'#ffdb9e';
      b.beginPath();b.arc(x,y,i%23?.25+random()*.32:.84,0,2*Math.PI);b.fill();
    }
  }
  function surface(moving){
    const x=centerX,y=centerY,r=radius,z=camera.zoom;
    const paths=moving && z<12?(z<3.6?coarse:medium):full;
    ctx.drawImage(background,0,0,width,height);
    if(z<2.7){
      circle(x,y,r*1.23,gradient(x,y,r*.97,x,y,r*1.23,[[0,'#76bbff36'],[.18,'#649fff18'],[1,'#568dff00']]));
    }
    const ocean=gradient(x+r*.38,y-r*.65,0,x,y,r*1.09,[[0,'#204665'],[.61,'#102b4a'],[1,'#081625']]);
    const continent=ctx.createLinearGradient(x-r*.72,y+r*.8,x+r*.55,y-r);
    continent.addColorStop(0,'#102d4a');continent.addColorStop(.51,'#33618a');continent.addColorStop(1,'#9bbcc8');
    circle(x,y,r,ocean);
    ctx.save();
    ctx.clip();
    ctx.beginPath();draw(paths.land);
    ctx.fillStyle=continent;ctx.fill();
    stroke('#a8dcffbd',z>5?1:.7);
    ctx.beginPath();draw(paths.lakes);ctx.fillStyle=ocean;ctx.fill();stroke('#b5dfff75',.5);
    ctx.beginPath();draw(grids[z<2.7?0:z<6?1:z<13?2:3]);stroke('#b3deff28',.62);
    ctx.beginPath();draw(paths.borders);
    ctx.setLineDash(z>=6?[4,4]:[]);
    stroke(z>=6?'#dfecffb8':'#daedffa1',z>5?1:.6);
    ctx.setLineDash([]);
    // The last band of atmosphere and rim light follow the projected sphere.
    if(z<2.7){
      circle(x,y,r,gradient(x,y,r*.75,x,y,r,[[0,'#306ab300'],[.73,'#3379ca20'],[.95,'#77bdff5c'],[1,'#a2e0ffb5']]));
      const limb=ctx.createLinearGradient(x-r*.5,y+r*.7,x+r*.55,y-r*.92);
      limb.addColorStop(0,'#01051385');limb.addColorStop(.56,'#09163505');limb.addColorStop(.85,'#ffc98c0d');limb.addColorStop(1,'#ffe4b68c');
      circle(x,y,r,limb);
    }
    ctx.restore();
    if(z<2.7){
      const sx=x+.6*r,sy=y-.8*r;
      circle(x,y,r,null,'#bbddffb0',.9);
      circle(sx,sy,.42*r,gradient(sx,sy,0,sx,sy,r*.42,[[0,'#ffefc4'],[.11,'#ffe3ac80'],[.36,'#f9ac4d39'],[1,'#f9ac4d00']]));
      ctx.beginPath();ctx.arc(x,y,r,-1.34,-.49);
      const shine=ctx.createLinearGradient(x+.23*r,y,x+.88*r,y);
      shine.addColorStop(0,'#fff4db00');shine.addColorStop(.55,'#fff2ce');shine.addColorStop(1,'#fff4db00');
      stroke(shine,1.9);
    }
  }
  function project(coords){
    if(geoDistance([camera.lon,camera.lat],coords)>Math.PI/2)return;
    const [x,y]=projection(coords);
    if(x>=0 && y>=0 && x<=width && y<=height)return [x,y];
  }
  // Context labels are distinct from the pins for actual visits.
  function regionNames(dots){
    if(camera.zoom<10 || camera.zoom>105)return;
    ctx.save();
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font=(width>440?'11px':'10px')+' Mono,monospace';
    for(const [label,coords,rotation] of [
      ['BRITISH COLUMBIA',[-121.9,50.6],0],
      ['WASHINGTON',[-121.1,47.05],0],
      ['VANCOUVER ISLAND',[-125.4,49.45],.52],
      ['PACIFIC OCEAN',[-126.84,46.5],0]
    ]){
      const pt=project(coords);
      if(!pt)continue;
      const [x,y]=pt,half=ctx.measureText(label).width*.5+6;
      if(x<half||x+half>width||y<12||y>height-16||
          dots.some(p=>p && Math.abs(p[0]-x)<half+42 && Math.abs(p[1]-y)<55))continue;
      if(rotation && camera.zoom<21)continue;
      ctx.save();
      ctx.translate(x,y);ctx.rotate(rotation);
      ctx.fillStyle='#e4f1ffe0';ctx.lineWidth=2.5;ctx.strokeStyle='#102e4cc9';
      ctx.strokeText(label,0,0);ctx.fillText(label,0,0);
      ctx.restore();
    }
    ctx.restore();
  }
  // Keep the anchors in their true positions. Put close neighbours on
  // opposite sides of the pins, and let their full labels act as tap targets.
  function callout(i,dots,count=1){
    const [x,y]=dots[i], place=places[i], focused=i===selected;
    const ink=place.upcoming?'#b2e1ff':'#ffdfad';
    const fontSize=width<410?12:14;
    ctx.font='500 '+fontSize+'px Manrope, sans-serif';
    const title=count>1?place.name+' · '+count+' stops':place.name;
    const span=Math.min(width*.56,ctx.measureText(title).width+18);
    const near=dots.find((pt,j)=>j!==i && pt && Math.hypot(pt[0]-x,pt[1]-y)<44);
    const side=near?(near[0]>x?-1:1):(x>width/2?-1:1);
    const neighbours=dots.filter(pt=>pt && Math.hypot(pt[0]-x,pt[1]-y)<80);
    const first=neighbours.every(pt=>pt[1]>=y);
    const direction=neighbours.length>=3?(first?-1:1):(y>height*.62?-1:1);
    const bumps=near?[38,-38,73,-73]:[29,-29,60,-60];
    for(const sign of [side,-side]){
      for(const dy of bumps){
        const left=clamp(x+sign*29-(sign<0?span:0),6,width-span-6);
        const top=y+direction*dy-15;
        if(top<5 || top+30>height-5 || (top<53 && left+span>width-117) ||
          (top+30>height-64 && left+span>width-154) ||
          (width>470 && top+30>height-168 && left+span>width-60))continue;
        if(captions.some(c=>left<c.left+c.span+4 && left+span>c.left-4 && Math.abs(c.top-top)<36))continue;
        if(dots.some(pt=>pt && pt[0]>left-7 && pt[0]<left+span+7 && pt[1]>top-8 && pt[1]<top+38))continue;
        if(near && (sign===1?left+span<x:left>x))continue;
        const edge=sign===1?left:left+span;
        const anchor=clamp(edge,left+9,left+span-9);
        const end=sign===1?Math.max(anchor,x+8):Math.min(anchor,x-8);
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+sign*15,top+15);
        ctx.lineTo(clamp(end,left+5,left+span-5),top+15);
        if(place.upcoming)ctx.setLineDash([3,3]);
        stroke(ink,1.15);ctx.setLineDash([]);
        ctx.beginPath();ctx.roundRect(left,top,span,30,8);
        ctx.fillStyle=focused?'#0a1421':'#0a1421ed';ctx.fill();
        stroke(focused?ink:ink+'88',focused?1.5:1);
        ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(title,left+span/2,top+15,span-12);
        captions.push({left,top,span,i});
        return;
      }
    }
  }
  function marks(){
    const dots=places.map(p=>project(locationOf(p)));
    hitboxes=[];captions=[];
    // Group dense clusters at island scale. Tapping the city reveals its
    // individual stops, all of which remain accessible from the list.
    const counts=places.map(()=>1);
    if(camera.zoom>=9 && camera.zoom<125){
      dots.forEach((pt,i)=>{
        if(!pt || places[i].upcoming)return;
        const nearby=dots.map((p,j)=>p && !places[j].upcoming &&
          Math.hypot(p[0]-pt[0],p[1]-pt[1])<19?j:-1).filter(j=>j>=0);
        if(nearby.length<3 || nearby.includes(selected))return;
        counts[i]=nearby.length;
        for(const j of nearby)if(j!==i)dots[j]=null;
      });
    }
    regionNames(dots);
    const indices=dots.map((_,i)=>i).filter(i=>dots[i]);
    if(selected>=0 && dots[selected])callout(selected,dots);
    if(camera.zoom>=9)for(const i of indices)if(i!==selected)callout(i,dots,counts[i]);
    for(const i of indices){
      const [x,y]=dots[i];
      const planned=places[i].upcoming;
      const ink=planned?'#9ddaff':'#ffd28e';
      const close=dots.some((pt,j)=>j!==i && pt && Math.hypot(pt[0]-x,pt[1]-y)<16);
      hitboxes.push({i,x,y});
      if(i===selected || !close){
        const glow=i===selected?18:13;
        circle(x,y,glow,gradient(x,y,0,x,y,glow,[[0,ink+'a0'],[1,ink+'00']]));
        circle(x,y,i===selected?10:8,ink+'28',ink+'ad',1);
      }
      circle(x,y,close?3.5:4.6,planned?'#0e253b':ink,planned?ink:'#382111',1.5);
    }
    if(camera.zoom<9 && selected<0 && indices.length){
      const [x,y]=dots[indices[0]];
      if(indices.every(i=>Math.hypot(dots[i][0]-x,dots[i][1]-y)<26)){
        const left=clamp(x-101,4,width-40),top=clamp(y+15,4,height-40);
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-18,top+15);ctx.lineTo(left+66,top+15);stroke('#ffda9e',1);
        ctx.beginPath();ctx.roundRect(left,top,70,30,8);ctx.fillStyle='#0a1421ed';ctx.fill();stroke('#ffda9e99',1);
        ctx.fillStyle='#ffdfad';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='13px Manrope,sans-serif';
        ctx.fillText(indices.length+(indices.length===1?' stop':' stops'),left+35,top+15);
        captions.push({left,top,span:70,i:-1});
      }
    }
  }
  function render(){
    if(!width||!height||get('travel').hidden)return;
    radius=Math.min(width*.446,height*.437)*camera.zoom;
    const x=centerX=width/2,y=centerY=height/2-(width<470?10*clamp(2-camera.zoom,0,1):0);
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.lineJoin='round';
    projection.rotate([-camera.lon,-camera.lat,0]).scale(radius).translate([x,y])
      .clipExtent(camera.zoom>1?[[0,0],[width,height]]:null);
    surface(animation || down.size);marks();
    globeButton.querySelector('span').textContent=camera.zoom<=1.1?'All stops':'Globe';
    minus.disabled=camera.zoom<=min;
    plus.disabled=camera.zoom>=max;
  }
  function tick(t){
    frame=0;
    if(animation){
      const {from,to,start,duration}=animation;
      const progress=clamp((t-start)/duration,0,1);
      const u=progress**2*(3-2*progress);
      camera={lon:from.lon+wrap(to.lon-from.lon)*u,lat:range(from.lat,to.lat,u),zoom:Math.exp(range(Math.log(from.zoom),Math.log(to.zoom),u))};
      if(progress>=1||!motionAllowed()||get('travel').hidden){camera=to;animation=null}
      else request();
    }
    render();
  }
  function request(){if(!frame)frame=requestAnimationFrame(tick)}
  function move(next,duration=0){
    const to={lon:wrap(next.lon),lat:clamp(next.lat,-90,90),zoom:clamp(next.zoom,min,max)};
    animation=null;
    if(duration&&motionAllowed())animation={from:{...camera},to,start:performance.now(),duration};
    else camera=to;
    request();
  }
  function highlight(i){
    selected=i;
    buttons.forEach((button,j)=>{
      if(i===j)button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
  }
  function focusPlace(i,trigger=canvas){
    highlight(i);
    const place=places[i];
    const near=places.some((p,j)=>i!==j && geoDistance(locationOf(p),locationOf(place))<.003);
    move({lon:place.lon,lat:place.lat,zoom:near?210:Math.max(18,Math.min(94,start.zoom*1.5))},560);
    openPhoto?.(i,trigger);
  }
  function step(factor){
    const base=animation?.to??camera;
    move({...base,zoom:base.zoom*factor},240);
  }
  buttons.forEach((button,i)=>button.onclick=()=>focusPlace(i,button));
  reset.onclick=()=>{highlight(-1);move(start,520)};
  globeButton.onclick=()=>{highlight(-1);move(camera.zoom<=1.1?start:home,720)};
  minus.onclick=()=>step(1/1.85);
  plus.onclick=()=>step(1.85);
  function pan(dx,dy){
    const speed=1/(rad*radius);
    move({...camera,lon:camera.lon-dx*speed/Math.max(.25,Math.cos(camera.lat*rad)),lat:camera.lat+dy*speed});
  }
  function separation(){
    const [a,b]=down.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    animation=null;
    canvas.setPointerCapture(event.pointerId);
    down.set(event.pointerId,{x:event.clientX,y:event.clientY});
    tap=down.size===1?{x:event.clientX,y:event.clientY}:null;
    if(down.size===2)lastPinch=separation();
  });
  canvas.addEventListener('pointermove',event=>{
    const previous=down.get(event.pointerId);
    if(!previous)return;
    const x=event.clientX,y=event.clientY;
    if(tap && Math.hypot(x-tap.x,y-tap.y)<5)return;
    tap=null;
    down.set(event.pointerId,{x,y});
    if(down.size===1)pan(x-previous.x,y-previous.y);
    else if(down.size===2){
      const current=separation();
      move({...camera,zoom:camera.zoom*current/lastPinch});
      lastPinch=current;
    }
  });
  function release(event){
    if(!down.delete(event.pointerId))return;
    request();
    if(event.type==='pointerup' && tap){
      const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
      const hit=hitboxes.map(pt=>({...pt,d:Math.hypot(x-pt.x,y-pt.y)})).sort((a,b)=>a.d-b.d)[0];
      const label=captions.find(c=>x>=c.left && x<=c.left+c.span && y>=c.top && y<=c.top+30);
      if(label)label.i<0?reset.onclick():focusPlace(label.i);
      else if(hit && hit.d<20){
        if(camera.zoom<9 && start.zoom>9)reset.onclick();
        else focusPlace(hit.i);
      }
    }
    tap=null;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);
  canvas.addEventListener('keydown',event=>{
    const actions={ArrowLeft:()=>pan(29,0),ArrowRight:()=>pan(-29,0),ArrowUp:()=>pan(0,29),ArrowDown:()=>pan(0,-29),
      '+':plus.onclick,'=':plus.onclick,'-':minus.onclick,Home:reset.onclick,Enter:()=>focusPlace(Math.max(0,selected))};
    if(!Object.hasOwn(actions,event.key))return;
    event.preventDefault();actions[event.key]();
  });
  canvas.addEventListener('wheel',event=>{
    if(!event.ctrlKey && !event.metaKey)return;
    event.preventDefault();
    move({...camera,zoom:camera.zoom*Math.exp(-event.deltaY*.009)});
  },{passive:false});
  new ResizeObserver(([{contentRect:rect}])=>{
    if(!rect.width||!rect.height)return;
    width=rect.width;height=rect.height;
    scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    sky();request();
  }).observe(canvas);
  highlight(-1);
  globeButton.hidden=false;
  document.fonts.ready.then(request);
  controls.hidden=false;
  get('map-status').hidden=true;
  openPhoto?.follow();
  if(openPhoto) window.addEventListener('hashchange',()=>queueMicrotask(openPhoto.follow));
}
