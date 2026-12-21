// Calendar dates are local YYYY-MM-DD strings. Never convert these to the device's UTC day.
const plannerModel=(()=>{
 const id=()=>crypto.randomUUID();
 const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const date=s=>new Date(s+'T12:00:00');
 function shift(s,n){
  const d=date(s);
  d.setDate(d.getDate()+n);
  return day(d);
 }
 function next(task){
  if(task.repeat!=='monthly')return shift(task.due,task.repeat==='daily'?1:7);
  const d=date(task.due),wanted=task.monthDay||d.getDate();
  d.setMonth(d.getMonth()+2,0);
  d.setDate(Math.min(d.getDate(),wanted));
  return day(d);
 }
 // One version per object per installation. Retain deletion markers across offline edits.
 function merge(sources){
  const current=new Map();
  for(const source of sources){
   for(const row of Object.values(source||{})){
    if(!row||!['task','list'].includes(row.kind)||typeof row.id!=='string'||!Number.isSafeInteger(row.updated))continue;
    const old=current.get(row.id);
    if(!old||row.updated>old.updated||(row.updated===old.updated&&row.revision>old.revision))current.set(row.id,row);
   }
  }
  return current;
 }
 function changes(current,rows){
  const delta={};
  for(const row of rows){
   const old=current.get(row.id);
   const updated=Math.max(Date.now(),(old?.updated||0)+1);
   const item=row.deleted?{id:row.id,kind:row.kind,deleted:true,google:row.google||null}:row;
   delta[row.id]={...item,updated,revision:id()};
  }
  return delta;
 }
 // Upcoming first. Overdue tasks follow, most recently missed first.
 function deadlines(tasks,today){
  return tasks.filter(x=>x.deadline).sort((a,b)=>{
   const past=a.deadline<today,other=b.deadline<today;
   return Number(past)-Number(other)||(past?-1:1)*a.deadline.localeCompare(b.deadline)||a.title.localeCompare(b.title);
  });
 }
 function complete(task,current){
  const completed=task.completed?null:new Date().toISOString();
  const rows=[{...task,completed}];
  if(completed&&task.repeat&&task.due){
   const due=next(task);
   const days=Math.round((date(due)-date(task.due))/86400000);
   const deadline=task.deadline?shift(task.deadline,days):'';
   const series=task.series||task.id;
   const newId=series+'_'+due;
   if(!current.has(newId))rows.push({...task,series,id:newId,due,deadline,created:Date.now(),google:null,
    subtasks:task.subtasks.map(sub=>({...sub,id:id(),completed:null,google:null}))});
  }
  return rows;
 }
 // Pure Google Tasks v1 boundary. IDs, etags and parent relationships are not writable fields.
 // Google subtasks have separate IDs and retain their parent references.
 function toGoogle(row){
  if(row.kind==='list')return {title:row.title};
  const [year,month,day]=row.deadline?row.deadline.split('-').map(Number):[];
  return {deadline:year?{date:{year,month,day}}:{},title:row.title,notes:row.notes||'',due:row.due?row.due+'T00:00:00.000Z':null,
   status:row.completed?'completed':'needsAction',completed:row.completed||null};
 }
 function fromGoogle(remote,local,listId){
  const row={...local,title:remote.title||'',deleted:!!remote.deleted,
   google:{id:remote.id,etag:remote.etag||null,updated:remote.updated||null,listId:listId||null,parent:remote.parent||null}};
  if(local.kind==='list')return row;
  const d=remote.deadline?.date;
  const deadline=d?.year&&d.month&&d.day?[d.year,String(d.month).padStart(2,'0'),String(d.day).padStart(2,'0')].join('-'):'';
  return {...row,deadline,notes:remote.notes||'',due:remote.due?.slice(0,10)||'',
   completed:remote.status==='completed'?(remote.completed||remote.updated):null};
 }
 return {id,day,date,shift,merge,changes,deadlines,complete,toGoogle,fromGoogle};
})();
