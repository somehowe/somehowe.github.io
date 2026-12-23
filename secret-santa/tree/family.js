const base=[
 {id:'paul',name:'Paul Howe',sex:'M',gen:2,order:1,side:'howe',partner:'open',story:'Paul is Anthony’s father. The family recalls his first name. The surname Howe follows Anthony’s and still needs checking.'},
 {id:'open',name:'',gen:2,order:2,side:'howe',partner:'paul',slot:'Anthony’s other parent'},
 {id:'geoffrey',name:'Geoffrey W. Vickers',alias:'Geoff',sex:'M',gen:2,order:3,side:'vickers',partner:'susan',story:'Geoffrey taught mechanical engineering at the University of Victoria. In 1989 he and three colleagues patented a machine that used spinning motion to help turn salt water into fresh water.',record:'invention'},
 {id:'susan',name:'Susan J. Vickers',birth:'Dewsnap',sex:'F',gen:2,order:4,side:'vickers',partner:'geoffrey',story:'Susan’s name connects the Vickers and Dewsnap branches. In the Leicester marriage index, her entry and Geoffrey’s point to the same page.',record:'marriage'},
 {id:'anthony',name:'Anthony Howe',sex:'M',gen:1,order:1,side:'howe',partner:'josephine',parents:['paul','open'],pic:'pine'},
 {id:'josephine',name:'Josephine Howe',birth:'Vickers',sex:'F',gen:1,order:2,side:'vickers',partner:'anthony',parents:['geoffrey','susan'],pic:'berry'},
 {id:'simon',name:'Simon Vickers',sex:'M',gen:1,order:3,side:'vickers',married:true,parents:['geoffrey','susan']},
 {id:'adrian',name:'Adrian Vickers',sex:'M',gen:1,order:4,side:'vickers',married:true,parents:['geoffrey','susan']},
 ...[['ryan','Ryan','M','blue'],['ashleigh','Ashleigh','F','blonde'],['chloe','Chloe','F','braid'],['elliot','Elliot','M','curls']].map(([id,name,sex,pic],i)=>({id,name:name+' Howe',sex,pic,parents:['anthony','josephine'],order:i+1,gen:0,side:'both'}))
];
const first=p=>p.name.split(' ')[0]||'Add name';
const display=p=>p.name||p.slot;
const list=(all,p)=>p.parents?.map(id=>all[id]).filter(Boolean)||[];
const children=(all,p)=>Object.values(all).filter(n=>n.parents?.includes(p.id));
const sibs=(all,p)=>Object.values(all).filter(n=>n.id!==p.id&&n.parents?.some(id=>p.parents?.includes(id)));
function pathBetween(all,start,end){
 const queue=[[start]], seen=new Set([start.id]);
 for(const seq of queue){
   const p=seq.at(-1);
   if(p.id===end.id)return seq;
   for(const n of [...list(all,p),...sibs(all,p),...children(all,p),all[p.partner]]){
     if(n?.name&&!seen.has(n.id)){seen.add(n.id);queue.push([...seq,n])}
   }
 }
 return [];
}
function ancestors(all,who){
 let d=new Map([[who.id,0]]);
 for(const [id,n] of d)for(const p of list(all,all[id]))if(!d.has(p.id))d.set(p.id,n+1);
 return d;
}
function relation(all,focus,target,spouses=true){
 const g=(male,female,other)=>target.sex==='M'?male:target.sex==='F'?female:other;
 if(!target.name)return target.slot;
 if(focus.id===target.id)return 'Your view';
 if(focus.partner===target.id)return ['paul','open'].includes(target.id)?'Co-parent':g('Husband','Wife','Partner');
 const f=ancestors(all,focus), t=ancestors(all,target);
 const up=f.get(target.id),down=t.get(focus.id);
 const great=n=>!n?'':n===1?'Great-':n===2?'Great-great-':n+'× great-';
 if(up)return up===1?g('Father','Mother','Parent'):great(up-2)+g('Grandfather','Grandmother','Grandparent');
 if(down)return down===1?g('Son','Daughter','Child'):great(down-2)+g('Grandson','Granddaughter','Grandchild');
 const lca=[...f.keys()].filter(k=>t.has(k)).sort((a,b)=>f.get(a)+t.get(a)-f.get(b)-t.get(b))[0];
 if(lca){
   let u=f.get(lca),d=t.get(lca);
   if(u===1&&d===1)return g('Brother','Sister','Sibling');
   if(d===1)return great(u-2)+g('Uncle','Aunt','Parent’s sibling');
   if(u===1)return great(d-2)+g('Nephew','Niece','Sibling’s child');
   const deg=Math.min(u,d)-1,removed=Math.abs(u-d);
   return (['','First','Second','Third','Fourth','Fifth'][deg]||deg+'th')+' cousin'+(removed===1?' once removed':removed===2?' twice removed':removed?' '+removed+'× removed':'');
 }
 if(spouses){
   // The partner's parents, siblings and children have their own relationships.
   if(children(all,focus).some(c=>all[c.partner]?.parents?.includes(target.id)))return 'In-law';
   if(all[focus.partner]?.name){
     const p=all[focus.partner];
     if(sibs(all,p).some(a=>a.id===target.id))return g('Brother','Sister','Sibling')+'-in-law';
     if(p.parents?.includes(target.id))return g('Father','Mother','Parent')+'-in-law';
     if(target.parents?.includes(p.id))return 'Partner’s child';
   }
   if(all[target.partner]?.name){
     const p=all[target.partner];
     if(sibs(all,focus).some(a=>a.id===p.id))return g('Brother','Sister','Sibling')+'-in-law';
     if(p.parents?.includes(focus.id))return g('Son','Daughter','Child')+'-in-law';
     if(['Uncle','Aunt','Parent’s sibling'].includes(relation(all,focus,p,false)))return g('Uncle','Aunt','Uncle’s partner');
     return first(p)+'’s partner';
   }
   if(all[focus.partner]?.name)return first(all[focus.partner])+'’s '+relation(all,all[focus.partner],target,false).toLowerCase();
 }
 return 'Relative';
}
function clean(input,n){
 if(typeof input!=='string'||input.length>n||/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(input))throw Error('Please check the text in this entry.');
 return input.trim().replace(/\s+/g,' ');
}
function model(actions=[]){
 const all=Object.create(null);
 for(const original of base)all[original.id]={...original,parents:[...(original.parents||[])]};
 if(!Array.isArray(actions)||actions.length>300)throw Error('This version is too large to open.');
 for(const a of actions){
   if(!a||typeof a.id!=='string'||!/^[a-z0-9]{2,24}$/.test(a.id))throw Error('Invalid person.');
   const name=clean(a.name,60), birth=clean(a.birth||'',45), note=clean(a.note||'',220);
   if(!name)throw Error('Please enter a name.');
   const sex=['F','M'].includes(a.sex)?a.sex:'';
   if(a.kind==='edit'&&all[a.id]){
     let old=all[a.id];
     Object.assign(old,{name,birth,note,sex,edited:true});
     continue;
   }
   const p=all[a.to];
   if(!p?.name||all[a.id]||!/^n[a-z0-9]+$/.test(a.id))throw Error('Invalid connection.');
   const person={id:a.id,gen:p.gen,order:p.order+.28,side:p.side,parents:[],name,sex,birth,note,added:true};
   if(a.kind==='parent'&&p.parents.length<2){
     person.gen++;
     const previous=all[p.parents[0]];
     person.order=previous?previous.order+.3:p.order;
     p.parents.push(person.id);
   }else if(a.kind==='child'){
     person.gen--;
     person.parents=[p.id];
     if(a.both&&p.partner&&all[p.partner].name)person.parents.push(p.partner);
     const prior=children(all,p);
     person.order=prior.length?Math.max(...prior.map(q=>q.order))+.2:p.order+.1;
   }else if(a.kind==='partner'&&!p.partner){
     person.partner=p.id;p.partner=person.id;
   }else if(a.kind==='sibling'&&p.parents.length){
     person.parents=p.parents.slice();
   }else throw Error('This relationship needs a different connection.');
   all[a.id]=person;
 }
 return all;
}
function levels(all){
 const rows=new Map();
 for(const p of Object.values(all)){
   if(!rows.has(p.gen))rows.set(p.gen,[]);
   rows.get(p.gen).push(p);
 }
 const ordered=[...rows.keys()].sort((a,b)=>b-a).map(k=>rows.get(k).sort((a,b)=>a.order-b.order));
 for(const row of ordered){
   // Keep partners adjacent even after several insertions at the same level.
   for(let i=0;i<row.length;i++){
     const j=row.findIndex(n=>n.id===row[i].partner);
     if(j>i+1)row.splice(i+1,0,...row.splice(j,1));
   }
 }
 return ordered;
}
function pack(actions){
 const bin=new TextEncoder().encode(JSON.stringify(actions));
 let s='';for(const b of bin)s+=String.fromCharCode(b);
 return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function unpack(raw){
 if(raw.length>280000||!/^[A-Za-z0-9_-]+$/.test(raw))throw Error('Invalid version link.');
 const data=Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
 const a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
 model(a);return a;
}
export { model, first, display, list, children, sibs, pathBetween, relation, levels, pack, unpack };
