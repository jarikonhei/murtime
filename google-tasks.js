// Google Tasks is a separate source. These rows never enter Murtime's Firestore ledger.
const googleTasks=(()=>{
 const base='https://tasks.googleapis.com/tasks/v1/';
 const encode=encodeURIComponent;
 const listKey=id=>'gt:list:'+encode(id);
 const taskKey=(list,id)=>'gt:task:'+encode(list)+':'+encode(id);
 const error=code=>Object.assign(new Error(code),{gt:code});
 function service(token,signal,send=fetch){
  async function request(path,method='GET',body,etag){
   const headers={Authorization:'Bearer '+token};
   if(body)headers['Content-Type']='application/json';
   if(etag)headers['If-Match']=etag;
   const res=await send(base+path,{method,headers,signal,body:body?JSON.stringify(body):undefined,
    cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok){
    const data=await res.json().catch(()=>({}));
    const reason=data.error?.details?.find(d=>d.reason)?.reason||data.error?.errors?.[0]?.reason;
    if(res.status===401)throw error('gtExpired');
    if([404,410,412].includes(res.status))throw error('taskChanged');
    if(['SERVICE_DISABLED','accessNotConfigured'].includes(reason))throw error('gtDisabled');
    if(res.status===429||/quota|rateLimit/i.test(reason))throw error('gtLimit');
    if(res.status===403)throw error('gtDenied');
    throw error('gtFailed');
   }
   return res.status===204?null:res.json();
  }
  async function pages(path,params={}){
   const query=new URLSearchParams({maxResults:'100',...params});
   const items=[];
   do{
    const page=await request(path+'?'+query);
    if(!page||!page.kind)throw error('gtFailed');
    items.push(...(page.items||[]));
    if(!page.nextPageToken)return items;
    query.set('pageToken',page.nextPageToken);
   }while(true);
  }
  const tasksPath=id=>'lists/'+encode(id)+'/tasks';
  async function read(){
   const lists=await pages('users/@me/lists');
   const rows={};
   // Publish only a complete snapshot, even if the last page fails.
   for(const list of lists){
    const key=listKey(list.id);
    rows[key]=record(list,{kind:'list',id:key,created:Object.keys(rows).length});
    const tasks=await pages(tasksPath(list.id),{showCompleted:'true',showAssigned:'true',showHidden:'false'});
    for(const item of tasks){
     if(item.hidden||item.deleted)continue;
     const id=taskKey(list.id,item.id);
     rows[id]=record(item,{kind:'task',id,list:key,subtasks:[]},list.id);
    }
   }
   return rows;
  }
  function record(item,local,list){
   const row=plannerModel.fromGoogle(item,local,list);
   row.updated=Date.parse(item.updated)||0;
   row.created=local.created??row.updated;
   row.revision=item.etag||item.updated||item.id;
   if(item.assignmentInfo)row.assigned=true;
   if(item.parent)row.parentKey=taskKey(list,item.parent);
   return row;
  }
  async function write(row,old,list){
   const listId=list.google.id;
   const path=tasksPath(listId);
   const fields=plannerModel.toGoogle(row);
   let result;
   if(!old){
    result=await request(path,'POST',{title:fields.title,notes:fields.notes,...(row.deadline?{deadline:fields.deadline}:{}),...(fields.due?{due:fields.due}:{})});
   }else{
    if(!old.google||listId!==old.google.listId)throw error('taskChanged');
    const target=path+'/'+encode(old.google.id);
    const now=await request(target);
    if(now.deleted||now.etag!==old.google.etag)throw error('taskChanged');
    if(row.deleted){
     await request(target,'DELETE',null,now.etag);
     return null;
    }
    const prior=plannerModel.toGoogle(old);
    const patch={};
    for(const key of ['title','notes','due','status']){
     if(fields[key]!==prior[key])patch[key]=fields[key];
    }
    if((row.deadline||'')!==(old.deadline||''))patch.deadline=fields.deadline;
    if(!Object.keys(patch).length)return old;
    result=await request(target,'PATCH',patch,now.etag);
   }
   return record(result,{kind:'task',list:row.list,id:taskKey(listId,result.id),subtasks:[]},listId);
  }
  return {read,write};
 }

 function create({authorize,refresh,render,enabled}){
  // Google access tokens are short-lived. Never save them in localStorage or Firebase.
  const authKey='mur.google.session',cacheKey='mur.google.lists';
  let owner='',session=null,rows={},last=0,status='',controller=null,serial=0,writing=false;
  const get=(storage,key)=>{try{return JSON.parse(storage.getItem(key))}catch{return null}};
  function store(storage,key,value){
   try{if(value)storage.setItem(key,JSON.stringify(value));else storage.removeItem(key)}
   catch{try{storage.removeItem(key)}catch{}}
  }
  function cache(){store(localStorage,cacheKey,{owner,rows,last})}
  function invalidate(){
   serial++;controller?.abort();controller=null;writing=false;
   session=null;store(sessionStorage,authKey,null);
  }
  function disconnect(){
   invalidate();store(localStorage,cacheKey,null);
   rows={};status='';last=0;refresh();render();
  }
  function bind(uid){
   if(uid===owner){
    if(!uid&&(get(localStorage,cacheKey)||get(sessionStorage,authKey)))disconnect();
    return;
   }
   if(owner||!uid)disconnect();
   owner=uid;
   if(!uid)return;
   const saved=get(localStorage,cacheKey),auth=get(sessionStorage,authKey);
   if(saved?.owner===uid){rows=saved.rows;last=saved.last;status='gtExpired'}
   else if(saved)store(localStorage,cacheKey,null);
   if(auth?.owner===uid&&auth.until>Date.now())session=auth;
   else store(sessionStorage,authKey,null);
   refresh();render();
   if(session)sync();
  }
  function active(){
   if(session&&session.until<=Date.now()&&!controller){invalidate();status='gtExpired'}
   return !!session;
  }
  async function run(connect=false,row=null){
   if(!owner||!enabled()||writing)return 'gtBusy';
   if(!connect&&!active()){render();return 'gtExpired'}
   if(controller&&!row)return 'gtBusy';
   const key=++serial;
   const uid=owner;
   controller?.abort();
   controller=new AbortController();
   const signal=controller.signal;
   const timeout=setTimeout(()=>{if(key===serial)controller.abort()},connect?150000:60000);
   writing=!!row;
   status='gtWorking';render();
   try{
    if(connect){
     const token=await authorize(uid);
     if(key!==serial||!enabled())return 'gtFailed';
     if(signal.aborted)throw error('gtFailed');
     session={owner:uid,token,until:Date.now()+55*60000};
     store(sessionStorage,authKey,session);
    }
    const api=service(session.token,signal);
    if(row){
     const old=rows[row.id],list=rows[row.list];
     if(!list?.google||list.kind!=='list'||(row.google&&!old)||old?.revision!==row.revision)throw error('taskChanged');
     const saved=await api.write(row,old,list);
     if(key!==serial||!enabled())return 'gtFailed';
     if(saved)rows[saved.id]=saved;
     else delete rows[row.id];
    }else{
     const next=await api.read();
     if(key!==serial||!enabled())return 'gtFailed';
     last=Date.now();
     if(JSON.stringify(next)!==JSON.stringify(rows)){rows=next;refresh()}
    }
    cache();status='gtReady';
    if(row)refresh();
    return null;
   }catch(e){
    if(key!==serial)return 'gtFailed';
    status=e.gt||({'auth/popup-blocked':'googlePopup','auth/user-mismatch':'gtMismatch',
     'auth/popup-closed-by-user':'gtCancelled','auth/cancelled-popup-request':'gtCancelled'}[e.code])||'gtFailed';
    if(status==='gtExpired'||status==='gtDenied'||status==='gtDisabled')invalidate();
    if(status==='taskChanged')setTimeout(sync,0);
    return status;
   }finally{
    clearTimeout(timeout);
    if(key===serial){controller=null;writing=false}
    render();
   }
  }
  function sync(){return run()}
  function resume(){
   if(document.hidden||!enabled()||!owner||controller)return;
   if(!active()){render();return}
   if(Date.now()-last>4000)sync();
  }
  setInterval(resume,180000);
  document.addEventListener('visibilitychange',resume);
  document.getElementById('plannerButton')?.addEventListener('click',resume);
  window.addEventListener('online',resume);
  window.addEventListener('storage',e=>{
   if(owner&&e.key===cacheKey&&!e.newValue){
    invalidate();rows={};last=0;status='';refresh();render();
   }
  });
  return {bind,disconnect,pause:invalidate,sync,connect:()=>run(true),write:row=>run(false,row),
   read:()=>owner&&enabled()?rows:null,
   state:()=>({owner,active:active(),last,status,busy:!!controller})};
 }
 return {create,service};
})();
