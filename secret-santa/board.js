const API = 'https://list-sync-winter-86a2f9.mr-methodical.chatgpt.site/board';
const $ = id => document.getElementById(id);
const board = $('board'), editor = $('editor'), form = $('editor-form'), fields = $('fields');
const error = form.querySelector('.error'), notice = $('notice');
const avatars = ['🎄','🎅','⛄','🦌','🎁','🧦','🍪','🐧'];
const names = ['Pine tree','Santa','Snowman','Reindeer','Gift','Stocking','Cookie','Penguin'];
const tints = ['#e0efdf','#fce2d9','#dbeff7','#f6e9d9','#f7dfde','#e6efeb','#ffefc9','#e2e9f6'];
let lists = [], loaded = false, busy = false, reading = false, generation = 0, timer;
// The gallery and the editable board display the same server revision.
export const currentLists = () => loaded ? lists : null;
const uid = () => crypto.randomUUID();
function el(tag,cls='',str='') {
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(str)e.textContent=str;
  return e;
}
function icon(name) {
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.classList.add('ico');s.setAttribute('aria-hidden','true');
  const u=document.createElementNS(s.namespaceURI,'use');
  u.setAttribute('href','#'+name);s.append(u);return s;
}
function button(cls,label,fn,symbol='',only=false) {
  const b=el('button',cls);
  b.type='button';
  if(symbol)b.append(icon(symbol));
  if(only){b.setAttribute('aria-label',label);b.title=label}
  else b.append(label);
  b.addEventListener('click',fn);
  return b;
}
function flash(text) {
  $('toast').textContent=text;
  clearTimeout(timer);timer=setTimeout(()=>{if($('toast').textContent===text)$('toast').textContent=''},3000);
}
function showNotice(message) {
  notice.hidden=!message;
  notice.replaceChildren();
  if(message)notice.append(message,button('','Refresh',()=>refresh()));
}
async function api(data) {
  const response=await fetch(API,{method:'POST',body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout?.(13000)});
  const result=await response.json();
  if(!response.ok) {
    const err=new Error(result.error || 'Could not save changes.');
    err.feedback=true;err.lists=result.lists;
    throw err;
  }
  if(!Array.isArray(result.lists))throw new Error();
  return result.lists;
}
function update(data) {
  if(loaded && JSON.stringify(data)===JSON.stringify(lists))return;
  const active = document.activeElement?.dataset.focusId;
  loaded=true;lists=data;
  $('new').disabled=busy;
  const items=lists.flatMap(list=>list.items);
  const wishes=items.filter(item=>item.type==='wish').length, tasks=items.length-wishes;
  $('summary').textContent=lists.length ?
    [lists.length+(lists.length===1?' list':' lists'),wishes+(wishes===1?' gift idea':' gift ideas'),
     tasks?tasks+(tasks===1?' to-do':' to-dos'):''].filter(Boolean).join(' · ') : 'Start a list for your gift ideas and to-dos.';
  board.setAttribute('aria-busy','false');
  board.replaceChildren(...(lists.length? lists.map(card):[empty()]));
  board.dispatchEvent(new Event('lists-rendered'));
  if(active)board.querySelector('[data-focus-id="'+CSS.escape(active)+'"]')?.focus({preventScroll:true});
}
async function refresh() {
  if(busy||reading||document.hidden)return;
  reading=true;
  const current=generation;
  try {
    const data=await api({action:'read'});
    if(current!==generation)return;
    update(data);showNotice('');
  } catch {
    if(current===generation) {
      if(!loaded)$('summary').textContent='Waiting for a connection…';
      showNotice(loaded?'Sync paused. Your view may be out of date.':'Could not load the family lists. Check your connection.');
    }
  } finally {reading=false}
}
function pending(value) {
  busy=value;board.inert=value;$('new').disabled=value||!loaded;
  form.querySelectorAll('button,input,textarea').forEach(b=>b.disabled=value);
  board.setAttribute('aria-busy',String(value));
}
async function save(list,message,action='save') {
  if(busy)return false;
  generation++;pending(true);error.hidden=true;
  try {
    const data=await api({...list,action});
    update(data);showNotice('');
    if(editor.open)editor.close();
    if(message)flash(message);
    return true;
  } catch(e) {
    if(e.lists)update(e.lists);
    const msg=e.feedback?e.message:'Could not confirm that change. Check your connection and refresh.';
    if(editor.open){error.textContent=msg;error.hidden=false}
    else showNotice(msg);
    return false;
  } finally {pending(false)}
}
function empty() {
  const box=el('div','empty'), art=el('img'), text=el('div');
  art.src='sleigh.svg?v=7';art.alt='';art.width=480;art.height=255;
  const p=el('p');
  p.append('Start with your name, then add things to do or gifts you’d love. Everyone here can join in.');
  text.append(el('h3','','First on the nice list?'),p);
  box.append(art,text);return box;
}
export function link(url) {
  const u = new URL(/^https?:\/\//i.test(url)?url:'https://'+url);
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password||!u.hostname.includes('.')||u.href.length>1200)throw new Error('Use a valid http or https link.');
  return u.href;
}
export function planItem(text) {
  window.dispatchEvent(new CustomEvent('planwish',{detail:text}));
}
function card(list) {
  const c=el('article','listPanel'), top=el('div','card-top'), person=el('div','person');
  c.dataset.listId=list.id;
  c.tabIndex=-1;c.setAttribute('aria-label',list.name+'’s list');
  const avatar=el('div','avatar',avatars[list.avatar]), title=el('div');
  avatar.style.setProperty('--tint',tints[list.avatar]);avatar.setAttribute('aria-hidden','true');
  const todos=list.items.filter(i=>i.type==='todo'), wishes=list.items.filter(i=>i.type==='wish'), count=todos.filter(i=>i.done).length;
  const stats=[todos.length?count+' of '+todos.length+' done':'',wishes.length?wishes.length+(wishes.length===1?' wish':' wishes'):''].filter(Boolean).join(' · ');
  title.append(el('h3','',list.name));
  if(stats)title.append(el('p','meta',stats));
  person.append(avatar,title);
  const edit=button('icon','Edit '+list.name+'’s list',()=>editList(list),'pencil',true);
  edit.dataset.focusId=list.id;
  top.append(person,edit);c.append(top);
  if(todos.length){
    const bar=el('div','progress'), fill=el('span');
    fill.style.width=count/todos.length*100+'%';bar.append(fill);c.append(bar);
  }
  if(!list.items.length)c.append(el('p','no-items','Ready for your first to-do or gift idea.'));
  for(const [heading,items] of [['To-dos',todos],['Gift ideas',wishes]]){
    if(!items.length)continue;
    c.append(el('h4','group-label',heading));
    for(const item of items) {
      const row=el('div','row'), todo=item.type==='todo';
      if(todo){
        const check=el('input');check.type='checkbox';check.checked=item.done;
        check.id=list.id+'-'+item.id;check.dataset.focusId=check.id;
        check.onchange=async()=>{
          const done=check.checked;
          const updated={...list,items:list.items.map(i=>i===item?{...i,done}:i)};
          const ok=await save(updated,'');
          if(!ok)check.checked=item.done;
          else if(done) {
            window.dispatchEvent(new CustomEvent('merry',{detail:{all:count+1===todos.length}}));
            if(count+1===todos.length)flash('All wrapped up, '+list.name+'!');
          }
        };
        row.append(check);
      } else row.append(icon('gift'));
      const label=el(todo?'label':'span','item-text',item.text);
      if(todo)label.htmlFor=list.id+'-'+item.id;
      row.append(label);
      if(item.url) {
        try{
          const a=el('a','icon');a.href=link(item.url);a.rel='noopener noreferrer';a.target='_blank';
          a.title='Open '+new URL(a.href).hostname;a.setAttribute('aria-label',a.title+' for '+item.text);
          a.append(icon('link'));row.append(a);
        }catch{}
      }
      const plan=button('icon schedule','Plan this',()=>planItem(item.text),'cal',true);
      plan.title='Plan this on the family calendar';
      plan.dataset.focusId='plan-'+list.id+'-'+item.id;
      row.append(plan);
      const editItemButton=button('icon','Edit '+item.text,()=>editItem(list,item.type,item),'pencil',true);
      editItemButton.dataset.focusId=list.id+item.id;row.append(editItemButton);
      c.append(row);
    }
  }
  const add=el('div','add-row');
  add.append(button('','To-do',()=>editItem(list,'todo'),'plus'),button('','Gift idea',()=>editItem(list,'wish'),'plus'));
  c.append(add);return c;
}
function field(label,value,placeholder,max,optional=false,multi=false) {
  const f=el('label','',label);
  if(optional)f.append(el('small','','  (optional)'));
  const input=el(multi?'textarea':'input');
  input.value=value;input.maxLength=max;input.required=!optional;
  input.placeholder=placeholder;input.autocomplete='off';
  if(multi)input.rows=3;
  f.append(input);fields.append(f);
  return input;
}
function openEditor(title,submit,handler,remove=null,cancel=()=>editor.close()) {
  fields.replaceChildren();error.hidden=true;
  $('edit-title').textContent=title;
  const actions=$('actions');actions.replaceChildren();
  if(remove)actions.append(button('danger','Delete',remove));
  actions.append(button('secondary','Cancel',cancel));
  const go=el('button','red',submit);go.type='submit';actions.append(go);
  form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    try{await handler()}catch(err){error.textContent=err.message;error.hidden=false}
  };
  if(!editor.open)editor.showModal();
  requestAnimationFrame(()=>fields.querySelector('input,textarea')?.focus());
}
function confirmDelete(title,copy,handler) {
  // Keep the original controls, including any unsaved field values.
  const actions=$('actions'), heading=$('edit-title').textContent, submit=form.onsubmit;
  const draft=[...fields.children],controls=[...actions.children];
  openEditor(title,'Delete',handler,null,()=>{
    $('edit-title').textContent=heading;error.hidden=true;
    fields.replaceChildren(...draft);actions.replaceChildren(...controls);
    form.onsubmit=submit;
    fields.querySelector('input,textarea')?.focus();
  });
  fields.append(el('p','',copy));
  $('actions').querySelector('.secondary').focus();
}
function editList(current=null) {
  const isNew=!current;
  const base=current||{id:uid(),name:'',avatar:lists.length%8,revision:0,items:[]};
  let initial;
  openEditor(isNew?'Start a list':'Edit list',isNew?'Create list':'Save',async()=>{
    const name=input.value.trim();
    if(!name)throw new Error('Enter a name for your list.');
    const list={...base,name,avatar:Number(form.elements.avatar.value)};
    if(isNew) {
      const lines=initial.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
      if(lines.length>60||lines.some(s=>s.length>180))throw new Error('Use up to 60 lines, with 180 characters per to-do.');
      list.items=lines.map(text=>({id:uid(),text,type:'todo',done:false,url:''}));
    }else{
      const now=lists.find(l=>l.id===base.id);
      if(!now||now.name!==base.name||now.avatar!==base.avatar)throw new Error('This list changed. Close this window and reopen it to edit.');
      list.items=now.items;list.revision=now.revision;
    }
    if(await save(list,isNew?'List created!':'List saved') && isNew){
      window.dispatchEvent(new CustomEvent('merry',{detail:{all:true}}));
      board.dispatchEvent(new Event('show-lists'));
      board.querySelector('[data-focus-id="'+list.id+'"]')?.closest('article').scrollIntoView({block:'nearest'});
    }
  },isNew?null:()=>confirmDelete('Delete list?','Remove '+base.name+'’s entire list for everyone? This cannot be undone.',()=>save(base,'List deleted','delete')));
  const input=field('Your name',base.name,'First name or nickname',32);
  const group=el('fieldset'), choices=el('div','choice');
  group.append(el('legend','','Choose an icon'),choices);
  avatars.forEach((a,i)=>{
    const label=el('label','avatar-label',a), radio=el('input');
    radio.type='radio';radio.name='avatar';radio.value=String(i);radio.checked=i===base.avatar;radio.setAttribute('aria-label',names[i]);
    label.append(radio);choices.append(label);
  });
  fields.append(group);
  if(isNew)initial=field('To-dos','','One per line, like “Wrap presents”',5000,true,true);
}
function editItem(list,type,item=null) {
  const wish=type==='wish', noun=wish?'gift idea':'to-do', id=item?.id||uid();
  function latest(deleting=false){
    const now=lists.find(l=>l.id===list.id);
    const current=now?.items.find(i=>i.id===id);
    if(!now||(item&&(!current||current.type!==type||current.text!==item.text||
        current.url!==item.url||deleting&&current.done!==item.done)))
      throw new Error('Someone changed this item. Close this window to see the latest list.');
    return now;
  }
  openEditor((item?'Edit ':'Add ')+noun,item?'Save':'Add '+noun,async()=>{
    const text=desc.value.trim(), now=latest();
    if(!text)throw new Error('Enter a '+noun+'.');
    let href='';
    if(url.value.trim()){
      try{href=link(url.value.trim())}catch{throw new Error('Check the link, for example https://example.com/gift.')}
    }
    const current=now.items.find(i=>i.id===id);
    // A save can reach the server even if the phone never gets its reply.
    if(!item&&current){
      if(current.type!==type||current.text!==text||current.url!==href)
        throw new Error('Your earlier save went through. Check the saved item before editing it again.');
      editor.close();flash('Already saved');return;
    }
    if(!item&&now.items.length>=60)throw new Error('This list already has 60 items.');
    const next={id,type,text,url:href,done:current?.done||false};
    const items=item?now.items.map(i=>i.id===id?next:i):[...now.items,next];
    if(await save({...now,items},item?'Changes saved':wish?'Gift idea added':'To-do added'))
      window.dispatchEvent(new CustomEvent('merry',{detail:{all:false}}));
  },item?()=>confirmDelete('Delete '+noun+'?','Remove “'+item.text+'” for everyone?',()=>{
    const now=latest(true);return save({...now,items:now.items.filter(i=>i.id!==id)},'Item removed');
  }):null);
  const desc=field(wish?'Gift idea':'To-do',item?.text||'',wish?'A book, a cozy sweater…':'Pick up wrapping paper',180);
  const url=field('Link',item?.url||'','https://…',1200,true);url.inputMode='url';
}
$('new').onclick=()=>editList();
$('closeEditor').onclick=()=>$('actions').querySelector('.secondary').click();
editor.oncancel=e=>{e.preventDefault();if(!busy)$('closeEditor').click()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
window.addEventListener('online',refresh);
setInterval(refresh,12000);
refresh();
