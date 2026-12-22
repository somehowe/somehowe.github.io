// Browser-only helpers. Work from the visible form, with no network or persistent storage.
const element=id=>document.getElementById(id);
const modal=element('event'),form=element('eventForm'),error=element('error');
const el=(tag,cls='',value='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e};
function notifyUser(message){element('toast').textContent=message;setTimeout(()=>{if(element('toast').textContent===message)element('toast').textContent=''},3400)}
const capture=()=>Object.fromEntries(new FormData(form));
const firstLine=form.querySelector('.line');
const download=el('button','plan localDownload','Download .ics');
download.type='button';
download.title='Save to my calendar (.ics)';
download.setAttribute('aria-label','Save to my calendar (.ics)');
firstLine.insertBefore(download,firstLine.querySelector('.close'));
let original,draft,attempt;
const panel=el('div','savedDraft'),note=el('span'),restore=el('button','plan','Restore draft'),discard=el('button','plan','Discard draft');
restore.type=discard.type='button';
panel.append(note,restore,discard);panel.hidden=true;
firstLine.after(panel);
function showDraft(){
  panel.hidden=!draft;
  if(draft)note.textContent='Unsaved changes to “'+draft.name+'” are available on this tab.';
}
restore.onclick=()=>{
  if(!draft)return;
  for(const [key,value] of Object.entries(draft.changes))form.elements.namedItem(key).value=value;
  draft=null;showDraft();
  form.dispatchEvent(new Event('input',{bubbles:true}));
  notifyUser('Review your changes before saving.');
};
discard.onclick=()=>{draft=null;showDraft()};
new MutationObserver(()=>{
  if(!modal.open)return;
  original={...capture(),id:crypto.randomUUID(),revision:1};
  attempt=null;
  download.hidden=element('remove').hidden;
  showDraft();
}).observe(modal,{attributes:true,attributeFilter:['open']});
download.onclick=()=>downloadEvent(original);
form.addEventListener('submit',()=>{
  const current=capture(),changes={};
  for(const key of Object.keys(current))if(current[key]!==original[key])changes[key]=current[key];
  attempt={changes,name:original.title||current.title||'New event'};
},true);
const keep=el('button','plan','Keep draft on this tab');
keep.type='button';
keep.onclick=()=>{
  draft=attempt;attempt=null;keep.remove();
  notifyUser('Reopen the event to restore the draft.');
};
new MutationObserver(()=>{
  if(!error.hidden&&attempt&&error.textContent&&!error.contains(keep)&&Object.keys(attempt.changes).length){
    error.append(keep);
  }
}).observe(error,{childList:true,attributes:true,attributeFilter:['hidden']});
form.addEventListener('input',()=>{attempt=null});
element('remove').addEventListener('click',()=>{attempt=null});
// Leave list editing available while the calendar connects.
function availability(){
  for(const b of document.querySelectorAll('#ideas .plan,#allLists .idea .plan,#board .schedule')){
    b.disabled=element('add').disabled;
    b.title=b.disabled?'Waiting for the calendar to connect':'Add to the family calendar';
  }
}
const observer=new MutationObserver(availability);
observer.observe(element('add'),{attributes:true,attributeFilter:['disabled']});
for(const id of ['ideas','allLists'])observer.observe(element(id),{childList:true,subtree:true});
availability();

// One-event iCalendar export. Resolve each Pacific wall time separately so
// a clock change during the event affects the elapsed time correctly.
function calendarFile(ev,stamp=Date.now()){
  const utc=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const midnight=Date.parse(ev.day+'T00:00:00Z'),dayMs=86400000;
  const text=s=>s.replace(/([\\,;])/g,'\\$1').replace(/\r\n?|\n/g,'\\n');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Family Christmas//Planner//EN',
    'BEGIN:VEVENT','UID:'+text(ev.id),'SEQUENCE:'+Math.max(0,ev.revision-1),'DTSTAMP:'+utc(stamp)];
  if(!ev.start){
    lines.push('DTSTART;VALUE=DATE:'+utc(midnight).slice(0,8),
      'DTEND;VALUE=DATE:'+utc(midnight+dayMs).slice(0,8));
  }else{
    const local=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',
      year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
    const civil=ms=>{
      const p=Object.fromEntries(local.formatToParts(ms).map(x=>[x.type,Number(x.value)]));
      return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);
    };
    // Prefer the first occurrence of a repeated hour. A missing hour uses
    // the offset before the change, as specified for local iCalendar times.
    const offsets=[midnight-dayMs,midnight+dayMs].map(ms=>ms-civil(ms));
    const wall=h=>Date.parse(ev.day+'T'+h+':00Z');
    const instant=h=>offsets.map(d=>wall(h)+d).find(ms=>civil(ms)===wall(h))??wall(h)+offsets[0];
    const start=instant(ev.start);
    lines.push('DTSTART:'+utc(start));
    if(ev.finish){
      const end=instant(ev.finish);
      // An interval beginning in the skipped hour may otherwise end before
      // it starts. Preserve its wall-clock duration in that case.
      lines.push('DTEND:'+utc(end>start?end:start+wall(ev.finish)-wall(ev.start)));
    }
  }
  lines.push('SUMMARY:'+text(ev.title));
  if(ev.place)lines.push('LOCATION:'+text(ev.place));
  const notes=[ev.notes,ev.host&&'Added by '+ev.host].filter(Boolean).join('\n\n');
  if(notes)lines.push('DESCRIPTION:'+text(notes));
  lines.push('END:VEVENT','END:VCALENDAR');
  const encoder=new TextEncoder();
  // Each physical line permits 75 UTF-8 octets, including continuation space.
  return lines.map(line=>{
    let result='',used=0;
    for(const ch of line){
      const size=encoder.encode(ch).length;
      if(used+size>75){result+='\r\n ';used=1}
      result+=ch;used+=size;
    }
    return result;
  }).join('\r\n')+'\r\n';
}
function downloadEvent(ev){
  try{
    const file=new Blob([calendarFile(ev)],{type:'text/calendar;charset=utf-8'});
    const url=URL.createObjectURL(file),a=el('a');
    a.href=url;a.download='Family-Christmas-'+ev.day+'.ics';a.hidden=true;
    document.body.append(a);
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  }catch{notifyUser("Could not create this calendar file. Please try again.")}
}

