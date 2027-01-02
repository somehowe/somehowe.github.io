// Read-only Pinroll overlay. Only the site's fixed album and digest paths are
// allowed to supply images. The Wall of Firsts has a separate data source.
const album = 'https://pinroll-map-2027.pages.dev/v1/';
const photoPath = /^photos\/[0-9a-f]{64}\.jpg$/;
const hasPhoto = photo => typeof photo === 'string' && photoPath.test(photo);
const make = tag => document.createElement(tag);
const normalize = s => (s||'').normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();
const key = p => JSON.stringify([p.name,p.region,p.country].map(normalize));
const label = value => typeof value === 'string' && value.length<=120 && !/[<>\p{C}]/u.test(value);
const position = (n,limit) => Number.isFinite(n) && Math.abs(n)<=limit && n===Number(n.toFixed(2));
const valid = p => label(p?.name) && p.name.trim() && label(p.country) && p.country.trim() &&
  label(p.region||'') && position(p.lat,90) && position(p.lon,180) && !p.upcoming &&
  (!p.kind || ['city','park','landmark','mountain'].includes(p.kind)) &&
  (p.photo===undefined || hasPhoto(p.photo));

const monthName = month=>new Intl.DateTimeFormat('en-CA',{month:'long',year:'numeric',timeZone:'UTC'})
  .format(new Date(month+'-01T00:00:00Z'));
const slug = name=>name.toLowerCase().normalize('NFKD').replace(/\p{Mark}/gu,'')
  .replace(/^the /,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

async function loadList(source) {
  try {
    const result = await fetch(album+source,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
      cache:'no-store',signal:AbortSignal.timeout(3000)});
    if (!result.ok || Number(result.headers.get('content-length'))>1_000_000) return [];
    const list = await result.json();
    if (!Array.isArray(list) || list.length>2000) return [];
    return list.filter(valid).filter(pin=>source==='places' ? !pin.photoMonth :
      hasPhoto(pin.photo) && typeof pin.photoMonth==='string' && /^2026-(0[1-9]|1[012])$/.test(pin.photoMonth));
  } catch { return []; }
}

export async function loadAlbum() {
  const [current,memories]=await Promise.all([loadList('places'),loadList('memories')]);
  return [...current,...memories];
}

export function mergeAlbum(places,approved) {
  const table = new Map(places.map(p=>[key(p),p]));
  for (const pin of approved) {
    const id = key(pin);
    let p = table.get(id);
    if (!p) {
      p = {name:pin.name,region:pin.region||'',country:pin.country,lat:pin.lat,lon:pin.lon,kind:pin.kind};
      if (pin.photoMonth) p.archived = true;
      places.push(p);
      table.set(id,p);
    } else if (Math.abs(pin.lat-p.lat)>.15 || Math.abs(pin.lon-p.lon)>.25) continue;
    if (pin.photoMonth && p.upcoming) continue;
    if (!pin.photoMonth) delete p.upcoming;
    if (!hasPhoto(p.photo) && hasPhoto(pin.photo)) {
      p.photo = pin.photo;
      p.album = true;
      if (pin.photoMonth) p.photoDate=monthName(pin.photoMonth);
    }
  }
  return places;
}

export function attachPlacePhotos(places,buttons) {
  const frames = [];
  const open = (index,trigger) => {
    const live = frames.filter(f=>f.button.isConnected);
    const first = live.find(f=>f.index===index);
    if (first && !document.querySelector('dialog[open]')) openViewer(first,live,trigger);
  };
  places.forEach(({name,region,country,upcoming,photo,photoDate,album:remote},index)=>{
    if (upcoming || !hasPhoto(photo)) return;
    const zoom = buttons[index], row = zoom?.parentElement;
    if (!row || row.querySelector('.place-thumb')) return;
    const button = make('button'), thumb = make('img');
    button.className = 'place-thumb';
    button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label','Open photo of '+name);
    const frame = {name,slug:slug(name),area:[[region,country].filter(Boolean).join(', '),photoDate].filter(Boolean).join(' · '),
      src:new URL(photo,remote===true?album:import.meta.url).href,button,index};
    frames.push(frame);
    button.onclick = ()=>open(index,button);
    const old = zoom.getAttribute('aria-label');
    zoom.setAttribute('aria-label',old+' and view photo');
    zoom.setAttribute('aria-haspopup','dialog');
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.decoding = 'async';
    thumb.referrerPolicy = 'no-referrer';
    thumb.onerror = ()=>{
      zoom.setAttribute('aria-label',old);
      zoom.removeAttribute('aria-haspopup');
      row.classList.remove('with-place-photo');
      button.remove();
    };
    thumb.src = frame.src;
    button.append(thumb);
    row.classList.add('with-place-photo');
    row.append(button);
    zoom.onclick = ()=>open(index,zoom);
  });
  // Direct links can only select a known place in this sanitized list.
  const follow=()=>{
    if (!location.hash.startsWith('#map/')) return;
    const matches=frames.filter(f=>f.slug && f.slug===location.hash.slice(5));
    if(matches.length===1) matches[0].button.click();
  };
  open.follow=follow;
  return open;
}

function openViewer(first,frames,trigger) {
  const viewer = make('dialog'), bar = make('div'), image = make('img');
  const title = make('h2'), area = make('p'), counter = make('span'), message = make('p');
  // Safari does not always focus a clicked button. Remember the actual opener.
  trigger = trigger || first.button;
  let index = frames.indexOf(first);
  viewer.id = 'place-view';
  title.id = 'place-view-title';
  viewer.setAttribute('aria-labelledby',title.id);
  bar.className = 'place-controls';
  bar.append(counter);
  const controls = [
    ['Previous place photo','M15 5l-7 7 7 7',()=>show(-1)],
    ['Next place photo','M9 5l7 7-7 7',()=>show(1)],
    ['Close place photo','M6 6l12 12M6 18 18 6',()=>viewer.close()]
  ];
  for (const [i,[label,d,action]] of controls.entries()) {
    if (i<2 && frames.length===1) continue;
    const button = make('button');
    button.type = 'button';
    button.className = 'round';
    button.autofocus = i===2;
    button.setAttribute('aria-label',label);
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path = document.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',d);
    svg.append(path);
    button.append(svg);
    button.onclick = action;
    bar.append(button);
  }
  function show(delta) {
    index = (index+delta+frames.length)%frames.length;
    const frame = frames[index];
    counter.textContent = 'PINROLL   /   '+(index+1)+' of '+frames.length;
    title.textContent = frame.name;
    if (frame.slug && frames.filter(f=>f.slug===frame.slug).length===1)
      history.replaceState(null,'','#map/'+frame.slug);
    area.textContent = frame.area;
    image.alt = 'Photo taken at '+frame.name;
    image.hidden = false;
    image.classList.add('waiting');
    message.hidden = true;
    image.src = frame.src;
  }
  title.setAttribute('aria-live','polite');
  message.textContent = 'Photo unavailable.';
  message.setAttribute('role','status');
  image.referrerPolicy = 'no-referrer';
  image.onload = ()=>image.classList.remove('waiting');
  image.onerror = ()=>{image.hidden=true;message.hidden=false};
  let start;
  image.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  image.addEventListener('touchend',e=>{
    if (!start || !e.changedTouches[0] || frames.length<2) return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5)) show(dx<0?1:-1);
    start=null;
  },{passive:true});
  // A touch that opens the viewer on the globe's pointerup can also
  // synthesize a click against the new dialog. Require a fresh press for
  // pointer clicks while preserving keyboard and assistive activations.
  let pressed=false;
  viewer.addEventListener('pointerdown',()=>{pressed=true},true);
  viewer.addEventListener('pointercancel',()=>{pressed=false},true);
  viewer.addEventListener('click',e=>{
    if (!pressed && e.detail>0) {e.preventDefault();e.stopImmediatePropagation()}
    pressed=false;
  },true);
  viewer.onclick = e=>{if (e.target===viewer) viewer.close()};
  viewer.onkeydown = e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key) || frames.length<2) return;
    e.preventDefault();
    e.stopPropagation();
    show(e.key==='ArrowRight'?1:-1);
  };
  const leave = ()=>viewer.close();
  window.addEventListener('hashchange',leave);
  viewer.onclose = ()=>{
    window.removeEventListener('hashchange',leave);
    if (location.hash==='#map/'+frames[index].slug) history.replaceState(null,'','#map');
    viewer.remove();
    if (trigger?.isConnected && !trigger.closest('[hidden]')) trigger.focus({preventScroll:true});
  };
  viewer.append(bar,image,message,title,area);
  document.body.append(viewer);
  show(0);
  viewer.showModal();
}
