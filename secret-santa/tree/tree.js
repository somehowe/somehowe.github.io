import { model, first, display, list, children, sibs, pathBetween, relation, levels, pack, unpack } from './family.js';
import { records, places, selectPlace } from './story.js?v=2';
import { gedcom } from './archive.js';
const $=sel=>document.querySelector(sel);
const escape=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const icon=i=>`<svg aria-hidden="true"><use href="#${i}"/></svg>`;
const act=(id,label,cls='',attrs='')=>`<button class="${cls}" data-action="${id}" ${attrs}>${label}</button>`;
const storageKey='winter.tree.v1';
let leads=false;
const earlier=[
 {id:'sidney',name:'Sidney F. Vickers',family:'Vickers',record:'wells',side:'vickers'},
 {id:'flora',name:'Flora Wells',family:'Wells',record:'wells',side:'vickers'},
 {id:'george',name:'George E. Dewsnap',family:'Dewsnap',record:'earlier',side:'vickers'},
 {id:'irene',name:'Irene Meese',family:'Meese',record:'earlier',side:'vickers'}
];
let actions=[],all=model(),pov='ryan',page='tree',shared=false,flash='',timer=0,lastFocus='';
const chart=$('#chart'),sheet=$('#sheet');
const href=location.origin+location.pathname;
const persons=()=>Object.values(all).filter(p=>p.name);
function note(message){
 clearTimeout(timer);$('#toast').textContent=message;
 timer=setTimeout(()=>{$('#toast').textContent=''},4250);
}
try{
 const data=JSON.parse(localStorage.getItem(storageKey)||'[]');
 all=model(data);actions=data;
}catch{flash='Saved edits could not be read. Showing the original family tree.'}
function portrait(p,tag=false){
 if(!p.name)return `<span class="relic vacant" aria-hidden="true">${icon('add')}</span>`;
 let parts=p.name.split(' '),initials=[...parts[0]][0]+(parts.length>1?[...parts.at(-1)][0]:'');
 let pic=p.pic?`<span class="inset ${p.pic}"><img alt="" src="../../family-christmas/${p.pic}.webp?v=7" draggable="false"></span>`:`<span class="inset initial ${p.side}">${escape(initials.toUpperCase())}</span>`;
 return `<span class="relic" aria-hidden="true">${pic}${tag&&p.married&&!p.partner?`<span class="ringtag">${icon('rings')}</span>`:''}</span>`;
}
const isNarrow=()=>innerWidth<=700;
function sizeTree(){
 const r=levels(all),m=Math.max(...r.map(row=>row.length));
 const hasOlder=r[0][0].gen>2;
 const extra=leads&&!hasOlder;
 $('#leadBanner').hidden=!extra;
 $('#showLeads span').textContent=extra?'Hide leads':'Earlier leads';
 $('#showLeads').setAttribute('aria-pressed',String(extra));
 const print=matchMedia('print').matches;
 const space=$('#canopy').clientWidth;
 const width=print?925:Math.max(m*(isNarrow()?Math.min(86,space/4):153),Math.min(space*(space<=700?1:space<940?.96:space<1120?.91:.84),1080));
 // Read the rendered medallion diameter, including viewport-dependent clamp values.
 const probe=$('#probe');
 let d=print?Math.min(76,Math.floor(770/m),Math.floor(355/r.length)):probe.offsetWidth;
 let cell=print?Math.min(158,Math.floor(545/r.length)):probe.offsetHeight;
 const pos=Object.create(null);let buttons=[],lines=[],gold=[],groups=new Map();
 const small=isNarrow()&&!print;
 const curve=(x1,y1,x2,y2,c)=>`M${x1} ${y1}V${c-8}Q${x1} ${c} ${x1+Math.min(10,Math.abs(x2-x1)*.5)*Math.sign(x2-x1)} ${c}H${x2-Math.min(10,Math.abs(x2-x1)*.5)*Math.sign(x2-x1)}Q${x2} ${c} ${x2} ${c+8}V${y2}`;
 const diamond=(x,y,scale=1)=>gold.push(`<g class="bud" transform="translate(${x},${y}) scale(${scale})"><path d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z"/></g>`);
 r.forEach((row,i)=>{
   const n=row.length,step=width/Math.max(3,n);
   row.forEach((p,j)=>{
     let x=width*.5+(j-(n-1)/2)*step;
     if(n===4&&!small&&m===4)x=width*([[.118,.32,.66,.862],[.219,.426,.657,.873],[.171,.39,.61,.829]][2-p.gen]?.[j]??((j+.5)/n));
     const y=10+(i+(extra?1:0))*cell;
     pos[p.id]={x,y};
     const rel=relation(all,all[pov],p);
     const label=p.name?first(p):'Add name';
     const sub=p.name?rel:small?'Parent':'Anthony’s parent';
     const name=p.name?`${p.name}, ${rel}${p.married&&!p.partner?', married':''}`:'Add Anthony’s other parent';
     buttons.push(`<button data-person="${p.id}" aria-label="${escape(name)}" aria-pressed="${p.id===pov}" class="node" style="--x:${x}px;--y:${y}px;--delay:${Math.min(i*56+j*28,245)}ms;--col:${Math.floor(step*(small?.97:.8))}px">${portrait(p,true)}<b class="${p.name?'':'blank'}">${escape(label)}</b><small>${escape(sub)}</small></button>`);
     if(p.parents?.length){
       const k=p.parents.slice().sort().join('|');
       if(!groups.has(k))groups.set(k,[]);
       groups.get(k).push(p);
     }
   });
 });
 const drawn=new Set();
 if(extra){
   const cols=[.125,.375,.625,.875];
   earlier.forEach((p,i)=>{
     const x=width*cols[i],y=10;
     buttons.push(`<button class="node lead" style="--x:${x}px;--y:${y}px;--col:${width/4-3}px;--delay:0ms" data-action="record" data-id="${p.record}" aria-label="${p.name}, unconfirmed link. Read the record">${portrait(p)}<b>${first(p)}</b><small>${p.family}</small></button>`);
   });
   for(const [i,dest] of ['geoffrey','susan'].entries()){
     const mid=width*(.25+i*.5),y=10+d/2,q=pos[dest];
     lines.push(`<path stroke-dasharray="4 5" d="M${width*cols[i*2]} ${y}H${width*cols[i*2+1]} ${curve(mid,y,q.x,q.y+4,cell-4)}"/>`);
     diamond(mid,y);
   }
 }
 function pair(a,b){
   const key=[a,b].sort().join('|');
   const a1=pos[a],b1=pos[b],x=(a1.x+b1.x)/2,y=a1.y+d/2;
   if(!drawn.has(key)){
     drawn.add(key);
     lines.push(`<path d="M${a1.x} ${y}H${b1.x}"/>`);
     diamond(x,y,small?.81:1.15);
   }
   return {x,y};
 }
 for(const p of Object.values(all))if(p.partner)pair(p.id,p.partner);
 for(const [k,items] of groups){
   const ids=k.split('|'),par=pos[ids[0]];
   const s=ids.length===2?pair(...ids):{x:par.x,y:par.y+d+(small?43:54)};
   const c=par.y+cell-(small?18:Math.max(13,(cell-d-48)/2));
   const end=items.map(p=>pos[p.id]);
   if(end.length===1&&Math.abs(end[0].x-s.x)<1)lines.push(`<path d="M${s.x} ${s.y}V${end[0].y}"/>`);
   else{
     const left=Math.min(...end.map(q=>q.x)),right=Math.max(...end.map(q=>q.x));
     for(const q of end){
       if(q.x===left||q.x===right)lines.push(`<path d="${curve(s.x,s.y,q.x,q.y+10,c)}"/>`);
       else lines.push(`<path d="M${q.x} ${c}V${q.y+10}"/>`);
     }
     if(end.length>1)diamond(s.x,c,.8);
   }
 }
 const h=cell*(r.length-1+(extra?1:0))+d+(small?65:68);
 chart.style.width=width+'px';chart.style.height=h+'px';chart.style.setProperty('--face',d+'px');
 chart.innerHTML=`<svg class="branch" viewBox="0 0 ${width} ${h}" aria-hidden="true">${lines.join('')}${gold.join('')}</svg>`+buttons.join('');
 $('#perspective').textContent=first(all[pov])+'’s view';
 $('#summary').innerHTML=persons().length+' names &nbsp;·&nbsp; '+r.length+' generations'+(extra?' &nbsp;·&nbsp; 4 leads':'')+(shared?' &nbsp;·&nbsp; '+act('share','Shared version'):actions.length?' &nbsp;·&nbsp; '+act('share','Your edits'):'');
}
function draw(){
 for(const name of ['tree','records','places']){
   $('#'+name+'View').hidden=page!==name;
   const tab=$(`[data-page="${name}"]`);if(name===page)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
 }
 if(page==='tree')sizeTree();
 else if(page==='records')$('#recordsView').innerHTML=records(all,escape,icon);
 else $('#placesView').innerHTML=places(icon);
}
function closeSheet(){
 if(sheet.open)sheet.close();
 if(lastFocus&&page==='tree')$(`[data-person="${lastFocus}"]`)?.focus({preventScroll:true});
 lastFocus='';
}
function show(html,focus='#sheetTitle'){
 $('#sheetBody').innerHTML=html;
 if(!sheet.open)sheet.showModal();
 $('.scroll').scrollTop=0;
 const el=$(focus);if(el){if(focus==='#sheetTitle')el.tabIndex=-1;el.focus({preventScroll:true})}
}
function nav(where,key){
 if(!shared)history.replaceState(null,'',location.pathname+(where==='tree'?'':'#'+where));
 closeSheet();page=where;draw();
 if(key)document.getElementById(key)?.scrollIntoView({block:'start',behavior:'instant'});
 else scrollTo({top:0,behavior:'instant'});
}
function row(p,rel,mode='profile'){
 return `<button class="personLink" data-pick="${p.id}" data-purpose="${mode}">${portrait(p)}<span>${escape(display(p))}<small>${escape(rel??relation(all,all[pov],p))}</small></span>${icon('next')}</button>`;
}
const item=(action,ic,text,description='',extra='')=>act(action,`${icon(ic)}<span>${escape(text)}${description?`<small>${escape(description)}</small>`:''}</span>${icon('next')}`,'item',extra);
const title=(over,heading)=>`<p class="kicker">${icon('shine')}${escape(over)}</p><h2 id="sheetTitle">${escape(heading)}</h2>`;
const group=(name,content)=>content?`<div class="group"><p class="smalltitle">${escape(name)}</p>${content}</div>`:'';
function profile(id){
 const p=all[id],root=all[pov];if(!p)return;
 if(!p.name)return edit(id);
 lastFocus=p.id;
 const path=pathBetween(all,root,p);
 const role=id===pov?'Viewing the tree as '+first(root):relation(all,root,p)+' of '+first(root);
 const links=path.length>1?`<div class="path">${path.map(a=>act('person',escape(first(a)),'',`data-id="${a.id}"`)).join(icon('next'))}</div>`:'';
 let family=all[p.partner]?.name?row(all[p.partner],p.gen===2&&['paul','open'].includes(id)?'Anthony’s other parent':'Partner'):p.married?item('addto','rings','Married','Add a spouse’s name',`data-id="${id}" data-kind="partner"`):'';
 let text=`<div class="profile">${portrait(p)}<h2 id="sheetTitle">${escape(p.name)}</h2>${p.birth?`<p class="nee">Born ${escape(p.birth)}</p>`:''}<p class="kicker">${escape(role)}</p></div>${links}`;
 if(p.story&&!p.edited)text+=`<p class="about">${escape(p.story)}</p>`;
 if(p.record&&!p.edited)text+=act('record',`${icon('book')} Read the record`,'lineLink',`data-id="${p.record}"`);
 if(p.note)text+=`<p class="about">${escape(p.note)}</p>`;
 if(p.edited||p.added)text+=`<p class="fine">${shared?'Shared contribution':'Saved in this browser'}</p>`;
 text+=`<div class="actions">${id!==pov?act('switch',icon('eye')+'View as '+escape(first(p)),'cta',`data-id="${id}"`):act('perspective',icon('eye')+'Change view','cta')}${act('addto',icon('add')+'Relative','neutral',`data-id="${id}"`)}</div>`;
 const familyRows=people=>people.map(a=>row(a,relation(all,p,a))).join('');
 text+=group('Partner',family)+group('Parents',familyRows(list(all,p)))+group('Siblings',familyRows(sibs(all,p)))+group('Children',familyRows(children(all,p)));
 text+=`<div class="group">${act('edit',icon('edit')+'Edit details or add a memory','lineLink',`data-id="${p.id}"`)}</div>`;
 show(text);
}
function pick(mode){
 const head=mode==='add'?'Who are they related to?':mode==='perspective'?'View the tree as…':'Find someone';
 show(`${title('Family directory',head)}<label class="field"><input type="search" autocomplete="off" id="query" placeholder="Search names or birth surnames" aria-label="Search family names"></label><div id="choose"></div>`,'#query');
 const update=()=>{
   const q=$('#query').value.trim().toLocaleLowerCase();
   const results=persons().filter(p=>[p.name,p.birth,p.alias,relation(all,all[pov],p)].join(' ').toLocaleLowerCase().includes(q));
   $('#choose').innerHTML=results.map(p=>row(p,p.birth?'Born '+p.birth+' · '+relation(all,all[pov],p):undefined,mode)).join('')||'<p class="fine">No match. Try a first name or a birth surname.</p>';
 };
 $('#query').oninput=update;update();
}
function save(next,message){
 let nextTree=model(next);
 let local=true;
 try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{local=false}
 all=nextTree;actions=next;shared=false;
 if(!all[pov])pov='ryan';
 history.replaceState(null,'',location.pathname);
 nav('tree');note(local?message:'Changes are temporary in this browser. Save a copy from Save & share.');
}
function edit(id,kind='edit'){
 if(shared)return share();
 const p=all[id],existing=kind==='edit',blank=existing&&!p.name;
 const choices={};
 if(!p.partner)choices.partner=p.married?'Spouse':'Partner';
 if(p.parents.length<2)choices.parent='Parent';
 choices.child='Child';
 if(p.parents.length)choices.sibling='Sibling with the same parents';
 if(!existing&&!choices[kind])kind=p.married&&!p.partner?'partner':'child';
 const name=existing?p.name:'';
 const h=blank?p.slot:existing?'Edit '+first(p):'Relative of '+first(p);
 show(`${title('Your copy',h)}
 <p class="fine">Edits stay in this browser. You can share a copy when you’re ready.</p>
 <form id="personEdit">
 ${existing?'':`<label class="field">Relationship<select name="kind">${Object.entries(choices).map(([k,v])=>`<option value="${k}" ${kind===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field" id="bothbox" hidden>Parents<select name="both"><option value="no">${escape(display(p))} only</option><option value="yes">${escape(first(p))} and ${escape(all[p.partner]?.name||'')}</option></select></label>`}
 <label class="field">Full name<input name="full" required maxlength="60" autocomplete="off" value="${escape(name)}"></label>
 <label class="field">Birth surname (optional)<input name="birth" maxlength="45" autocomplete="off" value="${escape(existing?p.birth:'')}"></label>
 <label class="field">Relationship terms<select name="sex">${[['','Neutral'],['F','Daughter, sister, mother'],['M','Son, brother, father']].map(([k,v])=>`<option value="${k}" ${existing&&p.sex===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">Family memory or source (optional)<textarea rows="2" maxlength="220" name="note" placeholder="A favourite story or a record to check">${escape(existing?p.note:'')}</textarea></label>
 <p class="warning" role="alert"></p>
 <div class="actions"><button type="submit" class="cta">Save on this device</button><button type="button" class="neutral" data-action="cancel">Cancel</button></div>
 </form>`);
 const form=$('#personEdit');
 if(!existing){
   const changed=()=>{$('#bothbox').hidden=form.elements.kind.value!=='child'||!all[p.partner]?.name};
   form.elements.kind.onchange=changed;changed();
 }
 form.onsubmit=e=>{
   e.preventDefault();
   const d=new FormData(form);
   const x={kind:existing?'edit':d.get('kind'),id:existing?p.id:'n'+crypto.randomUUID().replaceAll('-','').slice(0,15),name:d.get('full').trim(),birth:d.get('birth').trim(),sex:d.get('sex'),note:d.get('note').replace(/\s+/g,' ').trim()};
   if(!existing){x.to=p.id;x.both=d.get('both')==='yes'}
   try{
     save([...actions,x],'Saved on this device');
     $(`[data-person="${x.id}"]`)?.scrollIntoView({block:'nearest',inline:'center'});
   }catch(error){$('.warning').textContent=error.message}
 };
}
function share(){
 let html=title('Family keepsakes','Save & share');
 html+=`<p class="fine">Anyone with the link can view the tree. Only include details you’re happy to pass along.</p>`;
 html+=group('Send a link',item('link','link','Copy family tree link','The published version, without personal edits.')+(actions.length?item('version','save','Copy link with edits','Includes all names and memories in this copy.'):''));
 html+=group('Keep a copy',item('print','print','Print this view','Choose landscape to print the tree or save a PDF.')+item('ged','download','Download family tree','A GEDCOM file for family history software.'));
 if(shared){
   html+=group('Shared version',`<p class="fine">You’re previewing someone else’s changes. Saving this version replaces any edits in this browser.</p>`+item('keep','save','Review before saving')+item('original','left','Return to your own tree'));
 }else if(actions.length){
   html+=group('Your changes',item('undo','left','Undo last change',actions.at(-1).name)+item('clear','close','Restore published version'));
 }
 html+='<div id="copyResult" role="status"></div>';show(html);
}
async function copy(version){
 // Share the current details only, without old versions of a name or memory.
 const sanitized=[],seen=new Set();
 for(const a of actions){
   if(seen.has(a.id))continue;
   seen.add(a.id);
   const p=all[a.id];
   const v={id:p.id,name:p.name,kind:a.kind,birth:p.birth||'',sex:p.sex||'',note:p.note||''};
   if(a.kind!=='edit'){v.to=a.to;v.both=!!a.both}
   sanitized.push(v);
 }
 const link=href+(version?'#v='+pack(sanitized):'');
 let msg='';
 if(link.length<7900){
   try{await navigator.clipboard.writeText(link);closeSheet();note(version?'Link copied with your edits':'Family tree link copied');return}catch{}
 }else msg='This link may be too long for some apps. You can use a GEDCOM file instead.';
 if($('#copyResult')){
  $('#copyResult').innerHTML=`<label class="field">Copy this link<textarea readonly>${escape(link)}</textarea></label><p class="fine">${msg}</p>`;
  $('#copyResult textarea').select();
 }
}
function confirmChanges(kind){
 const keeping=kind==='keep';
 const wording=keeping?'Save the shared version?':'Restore the published tree?';
 const msg=keeping?'This replaces this browser’s edits with the version from the link.':'This removes your edits from this browser. The published tree stays the same.';
 show(title('Your copy',wording)+`<p class="about">${msg}</p><div class="actions">${act(keeping?'accept':'restore',keeping?'Save version':'Restore tree','cta')}${act('share','Cancel','neutral')}</div>`);
}
function download(){
 const blob=new Blob([gedcom(all)],{type:'text/plain;charset=utf-8'});
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='Howe-Vickers.ged';a.click();setTimeout(()=>URL.revokeObjectURL(u),12000);
}
function parseLink(){
 let tag=location.hash.slice(1);
 if(tag.startsWith('v=')){
   try{const values=unpack(tag.slice(2));all=model(values);actions=values;shared=true;flash='Previewing a shared tree. Use Save & share to keep it.'}catch{flash='This link is incomplete. Showing your own tree.'}
 }
 if(['records','places'].includes(tag))page=tag;
 draw();if(flash)note(flash);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {page:next,person,pick:chosen,purpose,action,id,kind,place}=b.dataset;
 if(next)return nav(next);
 if(place)return selectPlace(place);
 if(person)return profile(person);
 if(chosen){
   if(purpose==='perspective')return switchTo(chosen);
   if(purpose==='add')return edit(chosen,'add');
   return profile(chosen);
 }
 const dispatch={
   find:()=>pick('find'),perspective:()=>pick('perspective'),add:()=>pick('add'),share,
   leads:()=>{if(levels(all)[0][0].gen>2)return nav('records','wells');leads=!leads;draw();if(leads)$('#leadBanner').scrollIntoView({block:'nearest'});else scrollTo(0,0)},
   switch:()=>switchTo(id),person:()=>profile(id),edit:()=>edit(id),addto:()=>edit(id,kind||'add'),cancel:closeSheet,
   record:()=>nav('records',id),locate:()=>{nav('places');selectPlace(id)},
   link:()=>copy(false),version:()=>copy(true),print:()=>{closeSheet();window.print()},ged:download,
   clear:()=>confirmChanges('clear'),keep:()=>confirmChanges('keep'),restore:()=>save([],'Published tree restored'),
   accept:()=>save(actions,'Shared version saved'),original:()=>{history.replaceState(null,'',location.pathname);location.reload()},
   undo:()=>save(actions.slice(0,-1),'Last change undone')
 };
 dispatch[action]?.();
});
function switchTo(id){
 pov=id;nav('tree');lastFocus='';
 const btn=$(`[data-person="${id}"]`);btn?.focus({preventScroll:true});btn?.scrollIntoView({block:'nearest',inline:'center'});
}
$('#dismiss').onclick=closeSheet;
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});
window.addEventListener('hashchange',()=>location.reload());
let resize;
addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{if(page==='tree')sizeTree()},110)});
addEventListener('beforeprint',()=>{if(page==='tree')sizeTree()});
addEventListener('afterprint',()=>{if(page==='tree')sizeTree()});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 $('.snow').innerHTML=Array.from({length:isNarrow()?32:67},()=>`<i style="--x:${Math.random()*100}%;--a:${.14+Math.random()*.5};--s:${1+Math.random()*2.4}px;--t:${14+Math.random()*19}s;--d:${-Math.random()*34}s"></i>`).join('');
}
$('#canopy').insertAdjacentHTML('beforeend','<i id="probe" aria-hidden="true" style="pointer-events:none;position:absolute;visibility:hidden;left:0;top:0;width:var(--size);height:var(--cell)"></i>');
parseLink();
