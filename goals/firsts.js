'use strict';

// The public update listing doubles as a chronological index. Do not request
// any photos until the wall approaches the screen.
const firstWall=(()=>{
  const get=id=>document.getElementById(id);
  const wall=get('firsts'), grid=get('first-grid'), progress=get('first-progress');
  const count=get('first-count'), notice=get('first-notice'), viewer=get('photo-view');
  const previous=get('photo-back'),next=get('photo-next'),close=get('photo-close');
  const large=viewer.querySelector('img');
  const date=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const label=i=>String(i+1).padStart(2,'0');
  const limit=12;
  let index=[], photos=[], active=0, version=0, known=false, bad=false, loaded=false;
  let near=!('IntersectionObserver' in window);
  for(let i=0;i<limit;i++){
    const mark=document.createElement('span');
    mark.textContent=label(i);
    progress.append(mark);
  }

  function status(message,retry){
    notice.textContent=message;
    notice.hidden=!message;
    if(retry){
      const button=element('button','Try again');
      button.onclick=retry;
      notice.append(' ',button);
    }
  }
  function tally(n){
    count.textContent=n+' / '+limit;
    count.setAttribute('aria-label',n+' of '+limit+' firsts');
    [...progress.children].forEach((mark,i)=>mark.classList.toggle('filled',i<n));
    get('first-empty').hidden=n!==0;
  }
  function story(item){
    const place=element('strong',item.location);
    const when=element('time',date.format(Date.parse(item.day)));
    when.dateTime=item.day;
    const caption=element('p',item.caption);
    return [when,place,caption];
  }
  function show(i){
    if(!photos.length)return;
    active=(i+photos.length)%photos.length;
    const item=photos[active];
    large.src=item.url;
    large.alt=item.caption;
    get('photo-number').textContent='First '+label(active)+' / '+label(photos.length-1);
    get('photo-story').replaceChildren(...story(item));
    previous.hidden=next.hidden=photos.length===1;
    if(!viewer.open)viewer.showModal();
    viewer.scrollTop=0;
  }
  previous.onclick=()=>show(active-1);
  next.onclick=()=>show(active+1);
  close.onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      show(active+(e.key==='ArrowLeft'?-1:1));
    }
  };
  let start;
  large.onpointerdown=e=>{
    if(e.isPrimary && e.pointerType==='touch'){
      start=[e.clientX,e.clientY];
      large.setPointerCapture(e.pointerId);
    }
  };
  large.onpointercancel=()=>{start=null};
  large.onpointerup=e=>{
    if(!start || !e.isPrimary)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5)show(active+(dx>0?-1:1));
  };

  function draw(){
    const fragment=document.createDocumentFragment();
    photos.forEach((item,i)=>{
      const frame=element('figure',undefined,'first-frame');
      const open=element('button',undefined,'first-photo');
      open.type='button';
      open.setAttribute('aria-haspopup','dialog');
      open.setAttribute('aria-label','Enlarge photo '+(i+1)+', '+item.location);
      const img=new Image();
      img.alt=item.caption;
      img.src=item.url;
      const badge=element('span',label(i));
      badge.setAttribute('aria-hidden','true');
      open.append(img,badge);
      open.onclick=()=>show(i);
      const words=element('figcaption');
      words.append(...story(item));
      frame.append(open,words);
      fragment.append(frame);
    });
    grid.replaceChildren(fragment);
  }

  // The editor exports a single downscaled JPEG and three plain text fields.
  // Convert the bytes to a local object URL, never an external image address.
  async function load(entry){
    const data=await readJSON('updates/'+entry.name+(entry.sha?'?v='+entry.sha:''));
    const text=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max;
    const prefix='data:image/jpeg;base64,';
    if(data?.day!==entry.day || !text(data.location,80) || !text(data.caption,240) ||
       !text(data.photo,1600000) || !data.photo.startsWith(prefix))throw Error('Invalid first');
    const raw=atob(data.photo.slice(prefix.length));
    if(!raw.startsWith('\xff\xd8\xff'))throw Error('Invalid photo');
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
    try{
      const test=new Image();
      test.src=url;
      await test.decode();
      return {...entry,url,location:data.location.trim(),caption:data.caption.trim()};
    }catch(err){URL.revokeObjectURL(url);throw err}
  }

  async function populate(){
    if(loaded || !near || !known || !index.length)return;
    loaded=true;
    const current=version;
    status('Loading photos…');
    const batch=await Promise.allSettled(index.map(load));
    const ready=batch.filter(r=>r.status==='fulfilled').map(r=>r.value);
    if(version!==current){
      ready.forEach(item=>URL.revokeObjectURL(item.url));
      return;
    }
    const selected=photos[active]?.name;
    const old=photos;
    photos=ready;
    bad=ready.length!==index.length;
    tally(ready.length);
    draw();
    if(viewer.open)photos.length?show(Math.max(0,photos.findIndex(p=>p.name===selected))):viewer.close();
    old.forEach(item=>URL.revokeObjectURL(item.url));
    if(bad)status('Some photos couldn’t load.',()=>{loaded=false;populate()});
    else status('');
  }
  if(!near){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){near=true;observer.disconnect();populate()}
    },{rootMargin:'400px 0px'});
    observer.observe(wall);
  }
  function update(files,through){
    const rows=new Map();
    for(const file of files){
      if(file?.type!=='file' || file.size>1600000 || typeof file.name!=='string')continue;
      const match=/^first-(2027-\d\d-\d\d)-\d{13}\.json$/.exec(file.name);
      if(match && validDay(match[1]) && match[1]<=through){
        rows.set(file.name,{name:file.name,day:match[1],sha:/^[0-9a-f]{40}$/.test(file.sha)?file.sha:''});
      }
    }
    const sorted=[...rows.values()].sort((a,b)=>a.name.localeCompare(b.name)).slice(0,limit);
    if(known && !bad && JSON.stringify(index)===JSON.stringify(sorted)){
      if(photos.length===index.length)status('');
      return;
    }
    known=true;
    index=sorted;
    version++;
    loaded=bad=false;
    tally(index.length);
    if(!index.length){
      if(viewer.open)viewer.close();
      photos.forEach(item=>URL.revokeObjectURL(item.url));
      photos=[];
      grid.replaceChildren();
      status('');
    }else populate();
  }
  function unavailable(){
    if(!known)count.textContent='– / 12';
    status(known?'Showing the last available firsts.':'Couldn’t check for new photos.',async()=>{
      status('Checking for photos…');
      try{
        const files=await readJSON(updatesURL);
        if(!Array.isArray(files)||files.length>=1000)throw Error('Missing entries');
        update(files,dayFormat.format(new Date()));
      }catch{unavailable()}
    });
  }
  return {update,unavailable,count:()=>known?(bad?photos.length:index.length):null};
})();
