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
  return p && ['city','country'].every(key=>typeof p[key]==='string' && p[key].trim()) &&
    Number.isFinite(p.lat) && Math.abs(p.lat)<=90 && Number.isFinite(p.lon) && Math.abs(p.lon)<=180;
}

function placeList(cities){
  const list=get('city-list'), count=cities.length, countries=new Set(cities.map(p=>p.country)).size;
  get('place-count').textContent=count+(count===1?' city':' cities')+' · '+countries+(countries===1?' country':' countries');
  list.replaceChildren();
  return cities.map(({city,region,country},i)=>{
    const li=document.createElement('li'), button=document.createElement('button');
    const num=document.createElement('span'), name=document.createElement('span'), area=document.createElement('span');
    num.className='city-number';
    num.textContent=String(i+1).padStart(2,'0');
    name.className='city-name';
    name.textContent=city;
    area.className='city-region';
    area.textContent=[region,country].filter(Boolean).join(', ');
    name.append(area);
    button.type='button';
    button.title='Zoom to '+city;
    button.setAttribute('aria-label','Zoom to '+city+', '+area.textContent);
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

// A single public list of visited cities. Never ask a visitor for their position.
export async function initMap(){
  const [data,topology]=await Promise.allSettled([load('places.json'),load('world.json')]);
  const seen=new Set();
  if(!Array.isArray(data.value))throw Error('Missing city data');
  const places=data.value.filter(validPlace).filter(p=>{
    const key=[p.city,p.region,p.country].join('|').toLowerCase();
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  });
  if(!places.length)throw Error('Missing places');
  const buttons=placeList(places);
  if(!topology.value){
    buttons.forEach(b=>b.disabled=true);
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
  const min=1,max=36,regionZoom=18;
  const home={lon:wrap(places[0].lon+16),lat:clamp(places[0].lat-9,-70,70),zoom:1};
  let camera={...home}, selected=0, width,height,scale,radius,centerX,centerY,frame,animation;
  let hitboxes=[], caption=null;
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
    const paths=moving?(z<3.6?coarse:medium):full;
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
    if(camera.zoom<10)return;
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
  function marks(){
    const dots=places.map(p=>project(locationOf(p)));
    hitboxes=[];caption=null;
    regionNames(dots);
    for(const [i,pt] of dots.entries()){
      if(!pt)continue;
      hitboxes.push({i,x:pt[0],y:pt[1]});
      if(i!==selected)circle(pt[0],pt[1],4.6,'#ffd28e','#35240e',1.5);
    }
    const point=dots[selected];
    if(!point)return;
    const [x,y]=point;
    const label=places[selected].city;
    ctx.font='500 '+(width<410?14:16)+'px Manrope, sans-serif';
    const span=Math.min(width*.45,ctx.measureText(label).width+25);
    const side=(x>span+52 || x>width/2)?-1:1;
    const left=clamp(x+side*49-(side<0?span:0),5,width-span-5);
    const top=clamp(y+(y<height*.65?39:-39)-16,5,height-37);
    caption={left,top,span};
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+side*24,top+16);
    ctx.lineTo(side===1?left:left+span,top+16);
    stroke('#ffdb9d',1.15);
    ctx.beginPath();ctx.roundRect(left,top,span,32,9);
    ctx.fillStyle='#101621f2';ctx.fill();stroke('#ffda9e75',1);
    ctx.fillStyle='#ffdfad';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(label,left+span/2,top+16,span-12);
    circle(x,y,19,gradient(x,y,0,x,y,19,[[0,'#ffbc6dca'],[1,'#ffa34c00']]));
    circle(x,y,11,'#ffc1654a','#ffd89cbb',1);
    circle(x,y,5,'#ffd993','#382111',1.5);
    circle(x,y,2.4,'#fffcda');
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
  function focusCity(i){
    highlight(i);
    const place=places[i];
    move({lon:place.lon,lat:place.lat,zoom:regionZoom},710);
  }
  function step(factor){
    const base=animation?.to??camera;
    move({...base,zoom:base.zoom*factor},240);
  }
  buttons.forEach((button,i)=>button.onclick=()=>focusCity(i));
  reset.onclick=()=>{highlight(0);move(home,630)};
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
      if(hit && hit.d<20)focusCity(hit.i);
      else if(caption && x>=caption.left && x<=caption.left+caption.span && y>=caption.top && y<=caption.top+32)focusCity(selected);
    }
    tap=null;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);
  canvas.addEventListener('keydown',event=>{
    const actions={ArrowLeft:()=>pan(29,0),ArrowRight:()=>pan(-29,0),ArrowUp:()=>pan(0,29),ArrowDown:()=>pan(0,-29),
      '+':plus.onclick,'=':plus.onclick,'-':minus.onclick,Home:reset.onclick,Enter:()=>focusCity(selected)};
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
  highlight(0);
  document.fonts.ready.then(request);
  controls.hidden=false;
  get('map-status').hidden=true;
}
