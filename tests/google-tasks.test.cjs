const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const code=['planner-model','google-tasks'].map(file=>readFileSync(require.resolve('../'+file+'.js'),'utf8')).join('\n');
const load=(globals={})=>vm.runInNewContext(code+'\ngoogleTasks;', {URLSearchParams,Response,AbortController,...globals});
const list={id:'one/+a',title:'Homework',etag:'v1'};
const task={id:'remote',title:'Reading',due:'2026-03-01T00:00:00.000Z',status:'needsAction',etag:'a'};
const page=(items,nextPageToken)=>Response.json({kind:'tasks#tasks',items,nextPageToken});
function mock(handler){
 return load().service('demo',undefined,(url,init)=>{
  assert.equal(init.headers.Authorization,'Bearer demo');
  assert.equal(init.cache,'no-store');
  const {pathname,searchParams}=new URL(url);
  return handler(pathname,searchParams,init);
 });
}
test('all pages of lists and tasks, stable IDs, no hidden or deleted tasks',async()=>{
 const api=mock((path,q)=>{
  if(path.endsWith('@me/lists'))return q.has('pageToken')?page([{id:'two',title:'Other'}]):page([list],'n+1');
  if(path.endsWith('two/tasks'))return page([task]);
  assert.ok(path.includes('/one%2F%2Ba/'));
  return q.has('pageToken')?page([{...task,id:'child',parent:task.id},{...task,id:'hidden',hidden:true}]):page([task,{...task,id:'gone',deleted:true}],'next');
 });
 const rows=await api.read();
 assert.deepEqual(rows,await api.read());
 assert.equal(Object.keys(rows).length,5);
 const child=Object.values(rows).find(t=>t.google.parent);
 assert.equal(rows[child.parentKey].due,'2026-03-01');
 assert.equal(rows[child.list].title,'Homework');
});
test('only patches changed fields, avoids stale writes and explicitly deletes',async()=>{
 const writes=[];
 let existing=task;
 const api=mock((path,q,req)=>{
  if(req.method==='GET'){
   if(path.endsWith('lists'))return page([list]);
   if(path.endsWith('tasks'))return page([existing]);
   return Response.json(existing);
  }
  writes.push(req);
  if(req.method==='DELETE')return new Response(null,{status:204});
  return Response.json({...task,...JSON.parse(req.body),etag:'b'});
 });
 const [group,row]=Object.values(await api.read());
 const done=await api.write({...row,completed:'2026-01-01T10:00:00Z'},row,group);
 assert.deepEqual(JSON.parse(writes[0].body),{status:'completed'});
 assert.equal(writes[0].headers['If-Match'],'a');
 await assert.rejects(api.write({...done,deleted:true},done,group),{gt:'taskChanged'});
 assert.equal(writes.length,1);
 assert.equal(await api.write({...row,deleted:true},row,group),null);
 assert.equal(writes[1].method,'DELETE');
 await api.write({kind:'task',title:'New',list:group.id},null,group);
 assert.deepEqual(JSON.parse(writes[2].body),{title:'New',notes:''});
});
test('API failures preserve the last full snapshot and revoke stale access',async()=>{
 const memory=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
 const localStorage=memory(),sessionStorage=memory();
 let status=200;
 const env={addEventListener(){},getElementById(){}};
 const gt=load({window:env,document:env,localStorage,sessionStorage,setTimeout,clearTimeout,setInterval(){},
  fetch:async url=>url.includes('@me')?page([list]):status===200?page([task]):Response.json({error:{}},{status})});
 const client=gt.create({authorize:async()=>'access-demo',render(){},refresh(){},enabled:()=>true});
 client.bind('account');
 assert.equal(await client.connect(),null);
 const before=client.read();
 assert.equal(Object.keys(before).length,2);
 assert.ok(!localStorage.getItem('mur.google.lists').includes('access-demo'));
 for(const [n,gt] of [[429,'gtLimit'],[500,'gtFailed'],[401,'gtExpired']]){
  status=n;
  assert.equal(await client.sync(),gt);
  assert.equal(client.read(),before);
 }
 assert.equal(client.state().active,false);
 assert.equal(sessionStorage.getItem('mur.google.session'),undefined);
 client.bind('other');
 assert.equal(Object.keys(client.read()).length,0);
 assert.equal(localStorage.getItem('mur.google.lists'),undefined);
});

test('foreground timer refreshes the snapshot, and disconnect discards a late response',async()=>{
 let poll,resolvePage,pending=false,reading=task;
 const data=new Map();
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const env={addEventListener(){},getElementById(){}};
 let now=100000;
 class Clock extends Date{static now(){return now}}
 const gt=load({Date:Clock,window:env,document:env,localStorage:storage,sessionStorage:storage,
  setTimeout,clearTimeout,setInterval(fn,ms){assert.equal(ms,180000);poll=fn},
  fetch:async url=>{
   if(url.includes('@me'))return page([list]);
   if(pending)return new Promise(resolve=>{resolvePage=resolve});
   return page([reading]);
  }});
 const client=gt.create({authorize:async()=>'demo',render(){},refresh(){},enabled:()=>true});
 client.bind('account');
 await client.connect();
 reading={...task,title:'New name',etag:'next'};
 now+=180000;poll();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(Object.values(client.read()).find(x=>x.kind==='task').title,'New name');
 assert.equal(Object.keys(client.read()).length,2);
 pending=true;now+=180000;poll();
 await new Promise(resolve=>setImmediate(resolve));
 client.disconnect();
 resolvePage(page([task]));
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(Object.keys(client.read()).length,0);
 assert.equal(data.size,0);
});
test('sends or clears only the deadline when a scheduled task stays on the same date',async()=>{
 const writes=[];
 const api=mock((path,q,req)=>{
  if(req.method==='GET'){
   if(path.endsWith('lists'))return page([list]);
   if(path.endsWith('tasks'))return page([task]);
   return Response.json(task);
  }
  const fields=JSON.parse(req.body);
  writes.push(fields);
  return Response.json({...task,...fields});
 });
 const [group,row]=Object.values(await api.read());
 const stamped=await api.write({...row,deadline:'2026-03-12'},row,group);
 await api.write({...stamped,deadline:''},stamped,group);
 await api.write({kind:'task',title:'New',deadline:'2026-03-12'},null,group);
 assert.deepEqual(writes[0],{deadline:{date:{year:2026,month:3,day:12}}});
 assert.deepEqual(writes[1],{deadline:{}});
 assert.deepEqual(writes[2].deadline,writes[0].deadline);
});
