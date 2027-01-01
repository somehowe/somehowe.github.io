'use strict';

// Thresholds measured in milliseconds from the beginning of Ryan's January 1
// practice round. Use just the arithmetic and completion marks, no input log.
// Public source: somehowe/q-prac, practice/zetamac/sessions/2027-01/
// 2027-01-01-z-7e8b4737-fd59-4382-abc1-ac101c31dda0.json
(()=>{
  const splits=[["4 × 76",304,2749],
    ["140 ÷ 7",20,3594],
    ["77 - 65",12,4543],
    ["66 + 50",116,5625],
    ["3 × 47",141,9947],
    ["2 × 65",130,11919],
    ["90 + 38",128,13729],
    ["10 + 73",83,14830],
    ["6 × 9",54,16427],
    ["4 × 41",164,18055],
    ["4 × 16",64,20062],
    ["12 × 84",1008,23661],
    ["114 - 45",69,26591],
    ["318 ÷ 6",53,28717],
    ["5 × 52",260,30391],
    ["10 × 55",550,31615],
    ["710 ÷ 10",71,32500],
    ["9 × 49",441,38300],
    ["10 × 7",70,39001],
    ["220 ÷ 11",20,40079],
    ["47 - 43",4,41001],
    ["23 + 81",104,42542],
    ["11 × 44",484,43932],
    ["70 ÷ 10",7,44659],
    ["141 - 65",76,47317],
    ["155 - 90",65,48603],
    ["54 ÷ 3",18,55135],
    ["18 - 9",9,55935],
    ["53 - 47",6,58648],
    ["7 × 15",105,61746],
    ["80 - 25",55,63140],
    ["146 - 95",51,64823],
    ["21 - 12",9,65706],
    ["48 - 40",8,66702],
    ["4 × 83",332,70085],
    ["10 × 87",870,71139],
    ["28 + 77",105,75011],
    ["9 × 57",513,79667],
    ["98 - 92",6,80678],
    ["17 + 18",35,81950],
    ["142 - 60",82,83560],
    ["109 - 20",89,85915],
    ["159 - 67",92,88780],
    ["50 ÷ 10",5,89522],
    ["9 × 91",819,90884],
    ["5 × 50",250,92411],
    ["4 + 37",41,93776],
    ["117 ÷ 3",39,95545],
    ["118 ÷ 2",59,99615],
    ["66 - 56",10,100718],
    ["5 × 21",105,101752],
    ["95 - 84",11,103003],
    ["105 - 35",70,107512],
    ["80 ÷ 10",8,108187],
    ["26 + 25",51,109874],
    ["11 × 28",308,113140],
    ["7 × 38",266,117548],
    ["4 + 88",92,118739],
    ["970 ÷ 10",97,119595]];
  const game=$('#game'), modal=$('#sprint');
  const clock = ms=>(Math.round(ms/10)/100).toFixed(2)+'s';
  const finish=()=>splits[size-1][2];
  let times=[], size=10, started=0, index=0, buffer='', frame, playing=false, input, entry, prompt, user, ghost, timer;
  const heading=(tag,title)=>{
    const h=element('h2',title);
    h.id='sprint-title';
    game.replaceChildren(element('p',tag,'eyebrow'),h);
  };
  const raceURL=()=>new URL(location.pathname+'#race'+(size===10?'':'-'+size),location.origin).href;
  function intro(){
    heading('Mental math  /  Jan 1','Beat my time');
    game.append(element('p','I solved 59 problems in two minutes on Zetamac. Try the same questions in order and race my recorded times.','brief'));
    const choices=element('div',undefined,'courses');
    const challenge=element('button',undefined,'action primary start');
    const settings=element('p',undefined,'rival');
    const update=()=>{
      for(const b of choices.children)b.setAttribute('aria-pressed',String(+b.value===size));
      settings.textContent='My time for '+size+' questions';
      settings.append(element('strong',clock(finish())));
      challenge.textContent='Start race';
    };
    for(const n of [10,30,59]){
      const b=element('button',n===59?'All 59':n+' questions');
      b.value=n;
      b.onclick=()=>{size=n;update()};
      choices.append(b);
    }
    update();
    challenge.onclick=begin;
    const link=element('button','Copy race link','text-link');
    link.onclick=async()=>{
      const url=raceURL();
      try{await navigator.clipboard.writeText(url);link.textContent='Link copied'}
      catch{link.textContent=url}
    };
    game.append(choices,settings,element('p','Type or tap the answer. Correct answers advance instantly. The timer starts when you press Start race.','help'),challenge,link);
    challenge.focus({preventScroll:true});
  }
  function lane(label){
    const track=element('div',undefined,'race-track'), score=element('span','0');
    const bar=element('i'), meter=element('div',undefined,'meter');
    meter.append(bar);track.append(element('span',label),meter,score);game.append(track);
    let prev=-1;
    return n=>{
      if(n===prev)return;
      prev=n;score.textContent=n+' / '+size;
      bar.style.width=(100*n/size)+'%';
    };
  }
  function raceClock(){
    if(!playing)return;
    const elapsed=performance.now()-started;
    timer.textContent=clock(elapsed);
    let idx=0;
    while(idx<size && splits[idx][2]<=elapsed)idx++;
    ghost(idx);
    frame=requestAnimationFrame(raceClock);
  }
  function stop(){
    playing=false;
    cancelAnimationFrame(frame);
    modal.classList.remove('racing');
  }
  function results(ms){
    stop();
    const lead=finish()-ms;
    heading(size+' questions  /  Finish',lead>0?'You won!':lead===0?'Dead heat':'I got you');
    const margin=element('p',undefined,'margin');
    margin.append(element('strong',clock(ms)),element('span',lead===0?'Tied':clock(Math.abs(lead))+(lead>0?' ahead':' behind')));
    game.append(margin);
    const compare=element('div',undefined,'compare');
    for (const [name,time] of [['You',ms],['Ryan',finish()]]){
      const track=element('div',undefined,'race-track');
      const fill=element('i'), meter=element('div',undefined,'meter');
      fill.style.width=(100*time/Math.max(ms,finish()))+'%';
      meter.append(fill);track.append(element('span',name),meter,element('span',clock(time)));
      compare.append(track);
    }
    const again=element('button','Race again','action primary start'), change=element('button','Change distance','text-link');
    again.onclick=begin;
    change.onclick=intro;
    // The difference between consecutive timestamps is the time spent
    // on one question. Highlight the biggest individual swing in each direction.
    const swings=times.map((t,i)=>{
      const [question,,at]=splits[i];
      const yours=t-(times[i-1]||0), theirs=at-(splits[i-1]?.[2]||0);
      return {question,delta:theirs-yours};
    }).sort((a,b)=>b.delta-a.delta);
    const summary=element('div',undefined,'swings');
    for (const [name,point] of [['Biggest gain',swings[0]],['Biggest loss',swings.at(-1)]]){
      if(name==='Biggest gain'?point.delta<=0:point.delta>=0)continue;
      const row=element('p',name);
      row.append(element('span',point.question),element('strong',clock(Math.abs(point.delta))));
      summary.append(row);
    }
    const copy=element('button','Copy result','text-link');
    copy.onclick=async()=>{
      const message='I solved '+size+' questions in '+clock(ms)+' against Ryan’s '+clock(finish())+'. Can you beat us? '+raceURL();
      try{await navigator.clipboard.writeText(message);copy.textContent='Copied'}
      catch{copy.textContent=message}
    };
    const actions=element('div',undefined,'save-row');
    actions.append(change,copy);
    game.append(compare,summary,again,actions);
    again.focus({preventScroll:true});
  }
  function answer(key){
    if(!playing)return;
    if(key==='Backspace')buffer=buffer.slice(0,-1);
    else if(key==='Delete')buffer='';
    else if(/^[0-9]$/.test(key) && buffer.length<4)buffer+=key;
    else return;
    if(buffer===String(splits[index][1])){
      const elapsed=Math.round(performance.now()-started);
      times.push(elapsed);
      index++;
      if(index===size){ results(elapsed);return }
      buffer='';
      prompt.textContent=splits[index][0];
      user(index);
    }
    entry.textContent=buffer||'?';
    entry.classList.toggle('mistake',!String(splits[index][1]).startsWith(buffer));
    input.setAttribute('aria-label',prompt.textContent+' equals '+(buffer||'blank'));
  }
  function begin(){
    modal.classList.add('racing');
    heading('Mental math','Race to '+size);
    timer=element('span','0.00s','timer');$('#sprint-title').append(timer);
    index=0;buffer='';times=[];
    user=lane('You');ghost=lane('Ryan');user(0);ghost(0);
    input=element('div',undefined,'problem');
    input.setAttribute('aria-live','polite');input.setAttribute('aria-atomic','true');input.tabIndex=-1;
    prompt=element('span',splits[0][0]);
    entry=element('span','?');
    input.append(prompt,element('span','='),entry);
    const pad=element('div',undefined,'keypad');
    for(const key of ['1','2','3','4','5','6','7','8','9','Delete','0','Backspace']){
      const b=element('button',key==='Delete'?'Clear':key);
      if(key==='Backspace')b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5H9l-7 7 7 7h12zM12 9l6 6m0-6-6 6"/></svg>';
      if(key.length>1)b.setAttribute('aria-label',key==='Delete'?'Clear answer':'Backspace');
      b.onclick=()=>answer(key);
      pad.append(b);
    }
    const exit=element('button','End race','text-link');
    exit.onclick=()=>{stop();intro()};
    game.append(input,pad,exit);
    modal.scrollTop=0;
    input.focus({preventScroll:true});
    started=performance.now();
    playing=true;
    raceClock();
  }
  modal.addEventListener('keydown',e=>{
    if(!playing||e.metaKey||e.ctrlKey||e.altKey)return;
    if(!/^([0-9]|Backspace|Delete)$/.test(e.key))return;
    e.preventDefault();
    if(!e.repeat || e.key==='Backspace')answer(e.key);
  });
  modal.addEventListener('close',()=>{
    stop();
    game.replaceChildren();
    if(/^#race(?:-30|-59)?$/.test(location.hash))history.replaceState(null,'',location.pathname);
  });
  window.startSprint=()=>{
    timeline.stop();
    if(location.hash.startsWith('#race'))size=Number(location.hash.split('-')[1])||10;
    if(![10,30,59].includes(size))size=10;
    modal.showModal();
    intro();
  };
})();
