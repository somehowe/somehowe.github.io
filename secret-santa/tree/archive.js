function gedcom(all){
 const people=Object.values(all).filter(p=>p.name),families=new Map();
 const ids=new Map(people.map((p,i)=>[p.id,`@I${i+1}@`]));
 const field=s=>String(s).replace(/[\u0000-\u001f\u007f]/g,' ').replace(/^@/,'@@').replaceAll('/','∕');
 function group(groupIds,child){
   const names=groupIds.filter(id=>all[id]?.name);if(!names.length)return;
   const key=names.slice().sort().join('/');
   if(!families.has(key))families.set(key,{id:`@F${families.size+1}@`,parents:names,children:[]});
   if(child)families.get(key).children.push(child);
 }
 for(const p of people){group(p.parents||[],p.id);if(p.partner)group([p.id,p.partner])}
 const out=['0 HEAD','1 GEDC','2 VERS 7.0','1 SOUR FamilyTree','2 NAME Howe and Vickers family archive','1 LANG en'];
 for(const p of people){
   const parts=field(p.name).split(' '),surname=parts.length>1?parts.pop():'';
   const given=parts.join(' ');
   out.push(`0 ${ids.get(p.id)} INDI`,`1 NAME ${given}${p.birth||surname?' /'+(field(p.birth||surname))+'/':''}`);
   if(p.birth)out.push('2 TYPE BIRTH',`1 NAME ${given}${surname?' /'+surname+'/':''}`,'2 TYPE MARRIED');
   if(p.sex)out.push(`1 SEX ${p.sex}`);
   if(p.id==='paul'&&!p.edited)out.push('1 NOTE Surname inferred from Anthony and still to be confirmed.');
   if(p.married&&!p.partner)out.push('1 NOTE Married. Spouse name still to be added.');
   if(p.id==='geoffrey'&&!p.edited)out.push('1 OCCU Professor of mechanical engineering at the University of Victoria','2 SOUR @S3@','1 NOTE Named as a co-inventor of US4886597A.','2 SOUR @S4@');
   if(p.note)out.push('1 NOTE '+field(p.note));
   if(!p.added&&!p.edited)out.push('1 SOUR @S1@');
   else out.push('1 NOTE Contributed to a personal copy of the tree.');
   for(const f of families.values()){
     if(f.parents.includes(p.id))out.push(`1 FAMS ${f.id}`);
     if(f.children.includes(p.id))out.push(`1 FAMC ${f.id}`);
   }
 }
 for(const f of families.values()){
   out.push(`0 ${f.id} FAM`);
   const [a,b]=f.parents;
   const slot=all[a].sex==='F'||all[b]?.sex==='M'?'WIFE':'HUSB';
   out.push(`1 ${slot} ${ids.get(a)}`);
   if(b)out.push(`1 ${slot==='WIFE'?'HUSB':'WIFE'} ${ids.get(b)}`);
   for(const id of f.children)out.push(`1 CHIL ${ids.get(id)}`);
   if(f.parents.includes('geoffrey')&&f.parents.includes('susan')&&!all.susan.edited&&!all.geoffrey.edited){
     out.push('1 MARR Y','2 SOUR @S2@','3 PAGE Leicester, second quarter 1966, volume 3A, page 1155','1 NOTE Registration district and quarter do not establish the wedding venue or day.','1 NOTE Simon and Adrian are recorded here as sharing Josephine’s parents on the basis of the family’s sibling account.');
   }
   if(f.parents.includes('paul')&&!all.open.name)out.push('1 NOTE The name of Anthony’s other parent is unknown.');
 }
 out.push('0 @S1@ SOUR','1 TITL Family account recorded in December 2026','0 @S2@ SOUR','1 TITL England and Wales civil marriage registration index, transcribed by FreeBMD','1 NOTE https://www.freebmd.org.uk/','0 @S3@ SOUR','1 TITL University of Victoria calendar, 1986–87, engineering faculty listing','1 NOTE https://dspace.library.uvic.ca/bitstreams/854bec09-97ec-4ade-ab6b-da1aeeb5966b/download#page=171','0 @S4@ SOUR','1 TITL US4886597A, Centrifugal reverse-osmosis desalination unit','1 NOTE https://patents.google.com/patent/US4886597A/en','0 TRLR');
 return out.join('\r\n')+'\r\n';
}
export { gedcom };
