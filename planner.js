function createPlanner({t,read,write,googleWrite,selectHome,onComplete,onPageChange,working,onWorking}){
 const $=id=>document.getElementById(id);
 const model=plannerModel,{id,day,date,shift}=model;
 const today=()=>day(new Date());
 const icons={
  target:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  tasks:'M3 6l2 2 4-5M12 6h9M3 16l2 2 4-5M12 16h9',
  plus:'M5 12h14M12 5v14',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  close:'M6 6l12 12M18 6L6 18',check:'M5 12l5 5L20 6',
  star:'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z',
  sort:'M3 6h11M3 12h8M3 18h5M18 4v16l-4-4m4 4 4-4',
  list:'M4 6h16M4 12h16M4 18h11',calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 15h3',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  edit:'M4 16L17 3l4 4-13 13-5 1zM14 6l4 4'
 };
 function icon(el,name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',icons[name]);svg.append(path);el.prepend(svg);
 }
 document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
 function el(tag,cls,text){
  const node=document.createElement(tag);
  node.className=cls;
  if(text!=null)node.textContent=text;
  return node;
 }
 function button(cls,name,label,action){
  const b=el('button',cls);
  b.type='button';b.title=label;b.setAttribute('aria-label',label);
  if(name)icon(b,name);
  b.onclick=action;
  return b;
 }
 const panel=$('planner'),editor=$('pEditor');
 const format=(value,options)=>date(value).toLocaleDateString(document.documentElement.lang,options);
 const shortDate=value=>value===today()?t('today'):value===shift(today(),1)?t('tomorrow'):
  format(value,{day:'numeric',month:'short',...(value.slice(0,4)!==today().slice(0,4)?{year:'numeric'}:{})});
 const monthStart=d=>d.slice(0,7)+'-01';
 let active;
 let month,current,lists,tasks,home,view='today',selected='',byDate=true,editing,subs;
 const main=document.querySelector('main');
 const drawer=$('taskDrawer'),toggle=$('taskToggle');
 const running=()=>document.body.dataset.mode==='run';
 let gesture=null,lastRun=false;
 function reveal(open){
  main.classList.toggle('tasksOpen',open);
  toggle.setAttribute('aria-expanded',String(open));
  $('homeTasks').inert=!open;
 }
 toggle.onclick=()=>reveal($('homeTasks').inert);
 main.addEventListener('pointerdown',e=>{
  if(!drawer.contains(e.target))reveal(false);
 });
 // Accept a swipe on the handle or list without stealing vertical list scroll.
 drawer.addEventListener('touchstart',e=>{
  gesture=e.touches.length===1?e.touches[0]:null;
 },{passive:true});
 drawer.addEventListener('touchcancel',()=>{gesture=null});
 drawer.addEventListener('touchend',e=>{
  const start=gesture;
  gesture=null;
  if(!start||e.touches.length)return;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX;
  if(Math.abs(dx)>32&&Math.abs(dx)>1.4*Math.abs(end.clientY-start.clientY)){
   if(e.cancelable)e.preventDefault();
   reveal(dx<0);
  }
 },{passive:false});
 function refresh(){
  if(lastRun!==running()){lastRun=running();reveal(false)}
  const data=read();
  current=model.merge(data.sources);
  const live=[...current.values()].filter(x=>!x.deleted);
  lists=new Map([['inbox',t('myTasks')]]);
  for(const row of live.filter(x=>x.kind==='list').sort((a,b)=>a.created-b.created))lists.set(row.id,row.google?'Google · '+row.title:row.title);
  tasks=live.filter(x=>x.kind==='task').map(x=>lists.has(x.list)?x:{...x,list:'inbox'});
  window.studyAlerts?.tasks(tasks,today());
  active=tasks.find(x=>x.id===data.working&&!x.completed);
  const banner=$('working');
  banner.hidden=!active;
  banner.querySelector('span').textContent=active?.title||'';
  banner.setAttribute('aria-label',t('markDone')+' · '+(active?.title||''));
  banner.onclick=()=>active&&commit(model.complete(active,current));
  onWorking(active);
  home=lists.has(data.home)||data.home==='deadlines'?data.home:'today';
  if(!lists.has(view)&&!['today','deadlines','all','starred'].includes(view))view='inbox';
  $('plannerButton').title=t('planner');
  $('pSearch').placeholder=t('findTask');
  $('pNotes').placeholder=t('notes');
  $('homeList').replaceChildren(new Option(t('today'),'today'),new Option(t('deadlines'),'deadlines'),...options());
  $('homeList').value=home;
  const rows=home==='deadlines'?model.deadlines(tasks,today()):sorted(tasks.filter(task=>home==='today'?task.due===today():task.list===home));
  const pending=rows.filter(x=>!x.completed);
  $('homeCount').textContent=rows.length?(rows.length-pending.length)+' / '+rows.length:'';
  fillRows($('homeRows'),pending,true);
  if(!pending.length){
   const hint=t(rows.length?'allDone':home==='deadlines'?'dlEmpty':'noTasks');
   const b=button('pHint',null,hint,openHome);
   b.textContent=hint;$('homeRows').append(b);
  }
  if(panel.open)render();
 }
 const options=()=>Array.from(lists,([key,name])=>new Option(name,key));
 async function commitGoogle(row){
  const old=current.get(row.id);
  const result=await googleWrite(row);
  if(result){alert(t(result));return false}
  if(!old?.completed&&row.completed&&!row.deleted)onComplete();
  return true;
 }
 function commit(rows){
  if(rows[0].google)return commitGoogle(rows[0]);
  if(!write(model.changes(current,rows))){alert(t('saveError'));return false}
  if(rows.some(row=>{
   const old=current.get(row.id);
   if(!old||row.kind!=='task'||row.deleted)return false;
   return (row.completed&&!old.completed)||row.subtasks.some(sub=>sub.completed&&old.subtasks.some(prev=>prev.id===sub.id&&!prev.completed));
  }))onComplete();
  refresh();return true;
 }
 function sorted(rows,chronological=true){
  const stamp=x=>(x.due||'9999-12-31')+(x.time||'24:00');
  return rows.sort((a,b)=>(chronological?stamp(a).localeCompare(stamp(b)):0)||b.created-a.created);
 }
 function fillRows(target,rows,small){
  const show=(small?home:view)==='deadlines';
  let late=false;
  target.replaceChildren();
  for(const task of rows){
   if(show&&!late&&task.deadline<today()){
    target.append(el('div','dlHeading',t('dlLate')));late=true;
   }
   target.append(taskRow(task,small));
  }
 }
 function taskRow(task,small=false){
  const done=!!task.completed;
  const row=el('div','pRow'+(done?' isDone':''));
  const check=button('pCheck',done?'check':null,t(done?'markOpen':'markDone')+' · '+task.title,()=>commit(model.complete(task,current)));
  check.setAttribute('aria-pressed',done);
  const text=button('pText',null,task.title,()=>edit(task));
  text.append(el('strong','',task.title));
  const deadlines=(small?home:view)==='deadlines';
  if(task.deadline){
   const label=t('deadline')+' · '+shortDate(task.deadline);
   text.append(el('small',!done&&task.deadline<today()?'dlDate pLate':'dlDate',label));
  }
  const meta=[];
  if(task.parentKey&&current.get(task.parentKey))meta.push('↳ '+current.get(task.parentKey).title);
  if(task.google&&small&&home==='today')meta.push('Google');
  if(task.due&&(small?home!=='today':view!=='today'))meta.push(shortDate(task.due));
  if(task.time)meta.push(task.time);
  if(task.repeat)meta.push('↻ '+t(task.repeat));
  if(!small&&!lists.has(view))meta.push(lists.get(task.list));
  if(task.subtasks.length)meta.push('✓ '+task.subtasks.filter(x=>x.completed).length+'/'+task.subtasks.length);
  if(!small&&task.notes)text.append(el('span','pMemo',task.notes));
  if(meta.length&&!(small&&deadlines))text.append(el('small',!done&&!task.deadline&&task.due&&task.due<today()?'pLate':'',meta.join(' · ')));
  const star=button('pStar','star',t('starred')+' · '+task.title,()=>commit([{...task,starred:!task.starred}]));
  star.setAttribute('aria-pressed',task.starred);
  star.hidden=!!task.google;
  row.append(check,text);
  if(small){
   const pin=button('pinTask','target',t('workOn')+' · '+task.title,()=>{
    working(active===task?'':task.id);
    refresh();reveal(false);
   });
   pin.setAttribute('aria-pressed',active===task);
   row.append(pin);
  }
  row.append(star);
  if(!small&&task.subtasks.length){
   const group=el('div','pNested');
   for(const sub of task.subtasks){
    const b=button(sub.completed?'subDone':'',sub.completed?'check':'plus',sub.title,()=>{
     commit([{...task,subtasks:task.subtasks.map(s=>s===sub?{...s,completed:s.completed?null:new Date().toISOString()}:s)}]);
    });
    b.setAttribute('aria-pressed',!!sub.completed);b.append(el('span','',sub.title));group.append(b);
   }
   row.append(group);
  }
  return row;
 }
 const forDate=()=>selected||today();
 function matches(x,k){
  if(k==='today')return x.due===forDate();
  if(k==='deadlines')return !!x.deadline&&(!selected||x.deadline===selected);
  if(k==='all')return true;
  if(k==='starred')return x.starred;
  return x.list===k;
 }
 function switchView(k){
  view=k;selected='';month=monthStart(today());$('pSearch').value='';$('pFinished').open=false;
  render();$('pLists').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function render(){
  const nav=$('pLists'),top=nav.scrollTop,left=nav.scrollLeft;
  nav.replaceChildren();
  const views=new Map([['today',t('today')],['deadlines',t('deadlines')],['all',t('allTasks')],['starred',t('starred')],...lists]);
  for(const [k,label] of views){
   const b=button('pTab',({today:'calendar',deadlines:'calendar',all:'tasks',starred:'star'})[k]||'list',label,()=>switchView(k));
   b.append(el('span','',label));b.setAttribute('aria-pressed',view===k);
   const count=tasks.filter(x=>!x.completed&&(k==='today'?x.due===today():k==='deadlines'?!!x.deadline:matches(x,k))).length;
   if(count)b.append(el('small','',count));
   nav.append(b);
  }
  nav.scrollTop=top;nav.scrollLeft=left;
  $('pTitle').textContent=view==='today'&&forDate()!==today()?shortDate(forDate()):views.get(view);
  $('pEditList').hidden=!lists.has(view)||view==='inbox'||!!current.get(view)?.google;
  $('pCalendar').hidden=view!=='today';
  if(view==='today')calendar();
  $('pSort').hidden=view==='deadlines';
  $('dlCalendar').hidden=view!=='deadlines';
  if(view==='deadlines')deadlineCalendar();
  const order=t(byDate?'sortNew':'sortDate');
  $('pSort').title=order;$('pSort').setAttribute('aria-label',order);
  $('pSort').setAttribute('aria-pressed',!byDate);
  renderRows();
 }
 function renderRows(){
  const query=$('pSearch').value.trim().toLocaleLowerCase();
  const filtered=tasks.filter(x=>matches(x,view)&&[x.title,x.notes,...x.subtasks.map(s=>s.title)].some(v=>v.toLocaleLowerCase().includes(query)));
  const rows=view==='deadlines'?model.deadlines(filtered,today()):sorted(filtered,byDate);
  const open=rows.filter(x=>!x.completed),done=rows.filter(x=>x.completed);
  fillRows($('pOpen'),open,false);
  if(!open.length){
   const empty=el('div','pEmpty');
   const picture=el('div','pArt');
   picture.innerHTML='<svg viewBox="0 0 160 96" aria-hidden="true"><ellipse cx="80" cy="85" rx="71" ry="7" fill="var(--line)"/><g fill="#edaa5a" stroke="#80452d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M77 76Q120 87 124 57Q123 44 134 46C153 58 130 96 82 84Z"/><path d="M41 78Q18 72 27 42L28 13Q29 8 49 26Q67 21 81 27Q102 7 101 18L101 41Q139 80 98 82Z"/><path d="M38 62Q56 41 65 57Q80 45 93 65Q82 79 59 76Q42 74 38 62" fill="#fff4db" stroke="none"/><path d="M43 46q5 6 11 0m21 0q5 6 11 0M58 59q4 5 7-1q4 5 8 0m-11-4h6l-3 3Z" fill="none"/><path d="M57 27l2 7m7-8v10m8-9-2 7M112 57l-8 4M115 66l-8 4" stroke="#b66432"/><path d="M15 70l46 5 41-6 3 13-44 6-48-6Z" fill="#66ae92"/><path d="M19 65q21-5 42 8 19-12 38-8l1 12-39 7-43-8Z" fill="#fff9da"/><path d="M27 69c0-13 17-10 17 2 0 8-17 7-17-2Zm53 1c0-12 17-14 17-1s-17 10-17 1Z" fill="#fff4db"/></g></svg>';
   empty.append(picture,el('span','',done.length?t('allDone'):query?t('noMatch'):t('noTasks')));
   $('pOpen').append(empty);
  }
  $('pFinished').hidden=!done.length;
  $('pCount').textContent=t('completedTasks')+' · '+done.length;
  $('pDone').replaceChildren(...done.map(x=>taskRow(x)));
 }
 function deadlineCalendar(){
  const first=date(month);
  const offset=(first.getDay()+6)%7;
  const counts=new Map();
  for(const x of tasks)if(x.deadline&&!x.completed)counts.set(x.deadline,(counts.get(x.deadline)||0)+1);
  $('dlMonth').textContent=format(month,{month:'long',year:'numeric'});
  const grid=$('dlGrid');
  grid.replaceChildren();
  for(let i=0;i<7;i++)grid.append(el('small','',format(shift(month,i-offset),{weekday:'short'})));
  const end=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  for(let i=0;i<end;i++){
   const d=shift(month,i),count=counts.get(d)||0;
   const b=button('',null,format(d,{dateStyle:'full'})+' · '+count,()=>{
    selected=selected===d?'':d;
    $('pSearch').value='';render();
   });
   if(!i)b.style.gridColumnStart=offset+1;
   b.textContent=i+1;
   b.dataset.day=d;
   b.setAttribute('aria-pressed',selected===d);
   if(d===today())b.setAttribute('aria-current','date');
   if(count)b.classList.add(d<today()?'dlPast':'dlMark');
   grid.append(b);
  }
  $('dlSelection').textContent=selected?shortDate(selected):t('dlAll');
  $('dlReset').textContent=t(selected?'dlAll':'today');
 }
 function stepMonth(n){
  const d=date(month);d.setMonth(d.getMonth()+n);
  month=day(d);selected='';render();
 }
 $('dlPrev').onclick=()=>stepMonth(-1);
 $('dlNext').onclick=()=>stepMonth(1);
 $('dlReset').onclick=()=>{
  selected=selected?'':today();
  if(selected)month=monthStart(selected);
  render();
 };
 function calendar(){
  const dayKey=forDate(),start=shift(dayKey,-((date(dayKey).getDay()+6)%7));
  $('pDate').value=dayKey;
  $('pMonthName').textContent=format(dayKey,{month:'long',year:'numeric'});
  $('pDays').replaceChildren();
  for(let i=0;i<7;i++){
   const d=shift(start,i);
   const b=button('',null,format(d,{dateStyle:'full'}),()=>pick(d));
   b.append(el('small','',format(d,{weekday:'short'})),el('b','',date(d).getDate()));
   b.setAttribute('aria-pressed',d===dayKey);
   if(d===today())b.setAttribute('aria-current','date');
   if(tasks.some(x=>x.due===d&&!x.completed))b.classList.add('pDot');
   $('pDays').append(b);
  }
 }
 function pick(d){selected=d===today()?'':d;render()}
 $('pPrev').onclick=()=>pick(shift(forDate(),-7));
 $('pNext').onclick=()=>pick(shift(forDate(),7));
 $('pDate').onchange=e=>pick(e.target.value);
 $('pSearch').oninput=renderRows;
 $('pSort').onclick=()=>{byDate=!byDate;render()};
 function show(k=view){
  reveal(false);
  panel.show();
  onPageChange();
  panel.scrollTop=0;
  switchView(k);
 }
 function closePanel(){
  panel.close();
  onPageChange();
 }
 function openHome(){show(home)}
 $('pBack').onclick=closePanel;
 $('homeOpen').onclick=openHome;
 $('homeList').onchange=e=>{selectHome(e.target.value);$('homeRows').scrollTop=0;refresh()};
 function add(k,due){
  edit({kind:'task',list:lists.has(k)?k:'inbox',due:k==='today'?due:'',deadline:k==='deadlines'?due:'',starred:k==='starred'});
 }
 $('homeAdd').onclick=()=>add(home,today());
 $('pAdd').onclick=()=>add(view,view==='deadlines'&&!selected&&month!==monthStart(today())?month:forDate());
 $('pNewList').onclick=()=>edit({kind:'list'});
 $('pEditList').onclick=()=>edit(current.get(view));
 function addSub(sub){
  const row=el('div','pSub');
  const input=el('input','');
  input.type='text';input.maxLength=160;input.value=sub.title;input.placeholder=t('subName');
  input.setAttribute('aria-label',t('subName'));
  const item={sub,input};
  subs.push(item);
  row.append(input,button('','close',t('deleteItem'),()=>{subs=subs.filter(x=>x!==item);row.remove()}));
  $('pSubs').append(row);return input;
 }
 function listFields(){
  const google=!!current.get($('pList').value)?.google;
  for(const node of [$('pTime').closest('label'),$('pRepeat').closest('label'),$('pAddSub'),$('pSubs')])node.hidden=google;
  $('pImportant').hidden=editing.kind==='list'||google;
  $('pPrivacy').textContent=t(google?'gtEditor':'taskPrivacy');
 }
 $('pList').onchange=listFields;
 function edit(item){
  const list=item.kind==='list';
  editing=item;
  $('pForm').reset();
  $('pAction').textContent=t(list?item.id?'editList':'newList':item.id?'editTask':'addTask');
  $('pName').placeholder=t(list?'listName':'taskName');
  $('pName').setAttribute('aria-label',$('pName').placeholder);
  $('pName').value=item.title||'';
  $('pImportant').hidden=$('pFields').hidden=$('pFields').disabled=list;
  $('pImportant').setAttribute('aria-pressed',!!item.starred);
  $('pDelete').hidden=!item.id||!!item.assigned||!!(item.google&&tasks.some(x=>x.parentKey===item.id));
  $('pNotes').value=item.notes||'';
  $('pList').replaceChildren(...options().filter(opt=>!item.id||item.google||!current.get(opt.value)?.google));
  $('pList').value=item.list||'inbox';
  $('pList').disabled=!!item.google;
  $('pNotes').readOnly=!!item.assigned;
  listFields();
  $('pDeadline').value=item.deadline||'';
  $('pDue').value=item.due||'';$('pTime').value=item.time||'';$('pRepeat').value=item.repeat||'';
  subs=[];$('pSubs').replaceChildren();
  for(const sub of item.subtasks||[])addSub(sub);
  editor.showModal();editor.scrollTop=0;
  if(!item.id)$('pName').focus();
 }
 $('pAddSub').onclick=()=>addSub({id:id(),title:'',completed:null}).focus();
 $('pImportant').onclick=e=>e.currentTarget.setAttribute('aria-pressed',e.currentTarget.getAttribute('aria-pressed')!=='true');
 $('dlClear').onclick=()=>{$('pDeadline').value=''};
 $('pToday').onclick=()=>$('pDue').value=today();
 $('pTomorrow').onclick=()=>$('pDue').value=shift(today(),1);
 $('pNone').onclick=()=>{$('pDue').value='';$('pDue').onchange()};
 $('pDue').onchange=()=>{if(!$('pDue').value){$('pTime').value='';$('pRepeat').value=''}};
 $('pTime').onchange=$('pRepeat').onchange=()=>{if(!$('pDue').value)$('pDue').value=today()};
 $('pCancel').onclick=()=>editor.close();
 function stale(){
  if(!editing.id||current.get(editing.id)?.revision===editing.revision)return false;
  alert(t('taskChanged'));return true;
 }
 async function sendGoogle(row){
  const original=editing;
  if($('pSave').disabled)return false;
  $('pSave').disabled=$('pDelete').disabled=true;
  try{return await commitGoogle(row)&&editing===original&&editor.open}
  finally{$('pSave').disabled=$('pDelete').disabled=false}
 }
 $('pDelete').onclick=async()=>{
  if(stale()||!confirm(t(editing.google?'gtRemove':editing.kind==='list'?'removeList':'removeTask')))return;
  const removed={...editing,deleted:true};
  if(editing.google?await sendGoogle(removed):commit([removed]))editor.close();
 };
 $('pForm').onsubmit=async e=>{
  e.preventDefault();
  const title=$('pName').value.trim();
  if(!title){$('pName').focus();return}
  if(stale())return;
  const row={id:id(),created:Date.now(),google:null,...editing,title};
  if(row.kind==='task'){
   const due=$('pDue').value,list=$('pList').value;
   if(!lists.has(list)){alert(t('taskChanged'));return}
   Object.assign(row,{list,due,deadline:$('pDeadline').value,notes:$('pNotes').value.trim(),time:due?$('pTime').value:'',
    repeat:due?$('pRepeat').value:'',monthDay:due===editing.due&&editing.monthDay?editing.monthDay:due?date(due).getDate():0,
    completed:editing.completed||null,starred:$('pImportant').getAttribute('aria-pressed')==='true',
    subtasks:subs.map(({input,sub})=>({...sub,title:input.value.trim()})).filter(sub=>sub.title)});
  }
  const remote=row.kind==='task'&&current.get(row.list)?.google;
  if(remote&&row.assigned)row.notes=editing.notes;
  if(remote?await sendGoogle(row):commit([row])){
   editor.close();
   if(row.kind==='list')switchView(row.id);
   else if(panel.open){
    $('pSearch').value='';
    if(view==='deadlines'&&row.deadline){
     if(selected)selected=row.deadline;
     month=monthStart(row.deadline);
     render();
    }else if(!matches(row,view))switchView(row.list);
    else renderRows();
   }
  }
 };
 function back(){
  if(editor.open){editor.close();return true}
  if(panel.open){closePanel();return true}
  if(main.classList.contains('tasksOpen')){reveal(false);toggle.focus();return true}
  return false;
 }
 function todayTitles(){
  const date=today();
  return tasks.filter(task=>task.due===date&&!task.completed).map(task=>task.title);
 }
 return {refresh,back,show,todayTitles,close(){editor.close();reveal(false);if(panel.open)closePanel()}};
}
