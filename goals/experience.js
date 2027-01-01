'use strict';

(()=>{
  const poster=$('#export'), sprint=$('#sprint'), save=$('#save'), preview=$('#preview'),
        preparing=$('#preparing'), share=$('#share');
  let url, file, generation=0;
  $('.hero-actions').hidden=false;
  $('.switcher').hidden=false;
  $('#race').onclick=()=>window.startSprint();
  for (const modal of [sprint,poster]){
    modal.querySelector('.close').onclick=()=>modal.close();
    modal.onclick=e=>{if(e.target===modal)modal.close()};
  }
  for (const card of document.querySelectorAll('.goal')){
    const button=card.querySelector('button');
    button.title='Progress and history';
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
    card.addEventListener('click',e=>{
      if(!e.target.closest('.art,button,[role=slider]') && !getSelection()?.toString())button.click();
    });
    card.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse' || $('#motion').classList.contains('paused'))return;
      const rect=card.getBoundingClientRect();
      card.style.setProperty('--mx',(e.clientX-rect.left)+'px');
      card.style.setProperty('--my',(e.clientY-rect.top)+'px');
    });
  }
  const titles={probability:'Probability solves',books:'Books finished'};
  $('#poster').onclick=async()=>{
    const current=++generation;
    preparing.hidden=false;
    preparing.textContent='Rendering poster…';
    share.hidden=save.hidden=preview.hidden=true;
    poster.showModal();
    // A link to #poster can open before the first network responses arrive.
    await pendingResults;
    if(!poster.open || generation!==current)return;
    const info=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
    const today=dayFormat.format(new Date());
    const date=info.format(Date.parse(today>'2027-12-31'?'2027-12-31':today));
    const data={...records,...practice.series};
    const goals=ids.map(id=>({id,title:titles[id]||$('#'+id+' h2').textContent,
      current:formatValue(id,data[id].at(-1).value),target:id==='run'?'Sub-18:00':formatValue(id,targets[id])}));
    try{
      const {makePoster}=await import('./poster.js?v=10');
      const png=await makePoster({goals,date,firsts:typeof firstWall==='undefined'?null:firstWall.count()});
      if(!poster.open || generation!==current)return;
      if(url)URL.revokeObjectURL(url);
      url=URL.createObjectURL(png);
      preview.src=save.href=url;
      preview.hidden=save.hidden=false;
      const missing=[];
      if(!$('#snapshot').hidden)missing.push('practice');
      if(!$('#history-fallback').hidden)missing.push('manual');
      preparing.hidden=missing.length===0;
      if(missing.length)preparing.textContent='Using saved '+missing.join(' and ')+' results. Check the dates before sharing.';
      if(typeof File!=='undefined' && navigator.canShare){
        file=new File([png],save.download,{type:'image/png'});
        share.hidden=!navigator.canShare({files:[file]});
      }
    }catch{
      preparing.textContent='Couldn’t load the poster. Check your connection and try again.';
    }
  };
  share.onclick=async()=>{
    try{await navigator.share({files:[file],title:'Ryan Howe · 2027 Goals'})}
    catch(e){if(e.name!=='AbortError'){preparing.hidden=false;preparing.textContent='Use Save PNG to share this poster.'}}
  };
  let mapRequest;
  function loadMap(){
    if(mapRequest)return;
    mapRequest=import('./map.js?v=2').then(module=>module.initMap()).catch(()=>{
      const status=$('#map-status');
      status.hidden=false;
      status.textContent='Map unavailable. ';
      const retry=element('button','Try again');
      retry.onclick=()=>{status.textContent='Loading map…';loadMap()};
      status.append(retry);
      mapRequest=null;
    });
  }
  function switchView(next){
    for(const link of document.querySelectorAll('[data-view]')){
      if(link.dataset.view===next)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    $('.collection').hidden=next!=='goals';
    $('#travel').hidden=next!=='map';
    $('#firsts').hidden=next!=='goals';
    if(next==='map')loadMap();
  }
  for (const link of document.querySelectorAll('[data-view]')){
    link.onclick=e=>{
      if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
      e.preventDefault();
      if(link.getAttribute('aria-current'))return;
      history.pushState(null,'',link.dataset.view==='goals'?location.pathname:link.hash);
      switchView(link.dataset.view);
    };
  }
  function route(){
    const hash=location.hash;
    if($('#photo-view').open)$('#photo-view').close();
    if(poster.open && hash!=='#poster')poster.close();
    if(dialog.open && !hash.startsWith('#goal-'))dialog.close();
    const racing=/^#race(?:-30|-59)?$/.test(hash);
    if(sprint.open && !racing)sprint.close();
    if(hash==='#timeline')history.replaceState(null,'',location.pathname+location.search);
    switchView(hash==='#map'?'map':'goals');
    if(hash==='#firsts')$('#firsts').scrollIntoView({block:'start'});
    if(hash.startsWith('#goal-'))showGoal(hash.slice(6));
    if(racing&&!sprint.open)window.startSprint();
    if(hash==='#poster'&&!poster.open)$('#poster').click();
  }
  poster.addEventListener('close',()=>{
    if(location.hash==='#poster')history.replaceState(null,'',location.pathname);
    if(url) {
      URL.revokeObjectURL(url);
      preview.removeAttribute('src');
      url=null;
    }
  });
  window.addEventListener('hashchange',route);
  route();
})();
