'use strict';

(()=>{
  const sprint=$('#sprint');
  $('.hero-actions').hidden=false;
  $('.switcher').hidden=false;
  $('#race').onclick=()=>window.startSprint();
  sprint.querySelector('.close').onclick=()=>sprint.close();
  sprint.onclick=e=>{if(e.target===sprint)sprint.close()};
  for (const card of document.querySelectorAll('.goal')){
    const button=card.querySelector('button');
    button.title='Progress and history';
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
    card.addEventListener('click',e=>{
      if(e.target.closest('.art,button,a,[role=slider]') || getSelection()?.toString())return;
      if(card.id==='run')location.hash='whoop-running';
      else button.click();
    });
    card.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse' || $('#motion').classList.contains('paused'))return;
      const rect=card.getBoundingClientRect();
      card.style.setProperty('--mx',(e.clientX-rect.left)+'px');
      card.style.setProperty('--my',(e.clientY-rect.top)+'px');
    });
  }
  let mapRequest;
  function loadMap(){
    if(mapRequest)return;
    mapRequest=import('./map.js?v=5').then(module=>module.initMap()).catch(()=>{
      const status=$('#map-status');
      status.hidden=false;
      status.textContent='Map unavailable. ';
      const retry=element('button','Try again');
      retry.onclick=()=>{status.textContent='Loading map…';loadMap()};
      status.append(retry);
      mapRequest=null;
    });
  }
  let healthRequest;
  function showHealth(){
    const route=location.hash;
    healthRequest??=import('./whoop.js?v=1').catch(()=>{
      healthRequest=null;
      $('#whoop-state').textContent='Couldn’t open this view.';
      const retry=$('#reload-whoop');
      retry.hidden=false;
      retry.onclick=()=>{retry.hidden=true;showHealth()};
    });
    healthRequest.then(module=>{
      if(module && route===location.hash && !$('#performance').hidden)module.show(route);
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
    $('#performance').hidden=next!=='whoop';
    $('#whoop-summary').hidden=next!=='goals';
    $('#sync-note').hidden=next!=='whoop';
    if(next==='whoop')showHealth();
    if(next==='map')loadMap();
  }
  for (const link of document.querySelectorAll('[data-view]')){
    link.onclick=e=>{
      if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
      e.preventDefault();
      if(link.getAttribute('aria-current')&&location.hash===link.hash)return;
      history.pushState(null,'',link.dataset.view==='goals'?location.pathname:link.hash);
      switchView(link.dataset.view);
    };
  }
  function route(){
    const hash=location.hash;
    if($('#photo-view').open)$('#photo-view').close();
    if(dialog.open && !hash.startsWith('#goal-'))dialog.close();
    const racing=/^#race(?:-30|-59)?$/.test(hash);
    if(sprint.open && !racing)sprint.close();
    if(hash==='#timeline'||hash==='#poster')history.replaceState(null,'',location.pathname+location.search);
    switchView(/^#map(?:\/|$)/.test(hash)?'map':/^#whoop(?:-|$)/.test(hash)?'whoop':'goals');
    if(hash==='#firsts')$('#firsts').scrollIntoView({block:'start'});
    if(hash.startsWith('#goal-'))showGoal(hash.slice(6));
    if(racing&&!sprint.open)window.startSprint();
  }
  window.addEventListener('hashchange',route);
  route();
})();
