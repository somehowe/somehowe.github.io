import {validSummary,validDashboard} from './health-data.js?v=1';

// Goals needs just the counts. The full projection is loaded on the WHOOP tab
// and then supplies both views. A visitor's browser cannot initiate a sync.
const endpoint='https://rh-consistency-2027.pages.dev/v1/';
const go=document.querySelector('#whoop-summary');
const ttl=5*60000;
let counts=null,details=null,seen=0,seenDetails=0,pendingCount,pendingDetails;
const stamp=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});

async function read(path,validate){
  const response=await fetch(endpoint+path,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
    redirect:'error',signal:AbortSignal.timeout(9000)});
  if(response.status===204)return null;
  if(!response.ok || Number(response.headers.get('content-length'))>80_000)throw Error('No data');
  const d=await response.json();
  if(!validate(d))throw Error('Invalid summary');
  return d;
}
function draw(data){
  const result=go.querySelector('#goal-sleep-result'),note=go.querySelector('#goal-sleep-note');
  const total=go.querySelector('#goal-sleep-total');
  go.classList.toggle('measured',!!data?.trackedNights);
  result.textContent=data?.trackedNights?data.nights+' of '+data.trackedNights:'Sleep calendar';
  total.textContent=data?.trackedNights?(data.trackedNights===1?'tracked night':'tracked nights'):'Explore WHOOP';
  note.textContent=data?.trackedNights?'Through '+stamp.format(Date.parse(data.through)):'Each night I track';
  go.style.setProperty('--met',data?.trackedNights?100*data.nights/data.trackedNights+'%':'0%');
}
export async function loadCounts(force=false){
  if(!force && Date.now()-seen<ttl)return counts;
  if(pendingDetails)return pendingDetails.catch(()=>counts);
  const revision=seenDetails;
  pendingCount??=read('summary',validSummary).then(d=>{
    if(revision===seenDetails){
      counts=d;seen=Date.now();draw(d);
    }
    return counts;
  }).catch(()=>{draw(null);return null}).finally(()=>{pendingCount=null});
  return pendingCount;
}
export async function loadDashboard(force=false){
  if(!force && Date.now()-seenDetails<ttl)return details;
  pendingDetails??=read('dashboard',validDashboard).then(d=>{
    details=d;
    counts=d;
    seenDetails=seen=Date.now();
    draw(d);
    return d;
  }).finally(()=>{pendingDetails=null});
  return pendingDetails;
}
function checkGoals(){if(!go.hidden&&!document.hidden)void loadCounts()}
new MutationObserver(checkGoals).observe(go,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',checkGoals);
window.addEventListener('pageshow',checkGoals);
setInterval(checkGoals,ttl);
checkGoals();
