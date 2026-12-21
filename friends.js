function createFriends(t){
 const $=id=>document.getElementById(id);
 let session=null,title='',links=[],last='',error='',titleStops=[];
 const statuses=new Map();
 const notice=k=>{$('friendStatus').textContent=k?t(k):''};
 const peer=x=>x.members.find(id=>id!==session.uid);
 const accepted=()=>links.filter(x=>x.accepted);
 function render(){
  $('friendCode').placeholder=t('friendCode');
  $('friendTools').hidden=!session||!!error;
  notice(!session?'googleLogin':error);
  $('friendList').replaceChildren();
  if(!session)return;
  $('myCode').textContent=session.uid;
  for(const link of links){
   const uid=peer(link),incoming=link.members[1]===session.uid;
   const row=document.createElement('div');
   row.className='friendRow';
   function add(tag,value,action){
    const node=document.createElement(tag);
    node.textContent=value;
    if(action)node.onclick=async()=>{
     node.disabled=true;
     try{await action()}catch{notice('friendError')}
     finally{node.disabled=false}
    };
    row.append(node);
   }
   const {api}=session;
   add('b',link.names[incoming?0:1]||uid.slice(0,7));
   if(!link.accepted){
    if(incoming)add('button',t('accept'),()=>{
     const name=nickname();
     if(name)return api.updateDoc(link.ref,{accepted:true,names:[link.names[0],name]});
    });
    else add('span',t('pending'));
   }
   add('button',t(link.accepted?'removeFriend':'cancel'),()=>{
    if(!link.accepted||confirm(t('removeFriend')+'?'))return api.deleteDoc(link.ref);
   });
   const state=statuses.get(uid);
   if(link.accepted&&state?.at?.toMillis()>Date.now()-180000)add('small',state.title);
   $('friendList').append(row);
  }
 }
 function nickname(){
  return prompt(t('nickname'))?.trim().slice(0,30);
 }
 $('myCode').onclick=async()=>{
  try{await navigator.clipboard.writeText(session.uid);notice('copied')}
  catch{prompt(t('friendCode'),session.uid)}
 };
 $('invite').onsubmit=async e=>{
  e.preventDefault();
  if(!session)return;
  const {uid,api,db}=session;
  const to=$('friendCode').value.trim();
  if(!/^[A-Za-z0-9]{10,128}$/.test(to)||to===uid||links.some(x=>peer(x)===to))return notice('invalidCode');
  const name=nickname();
  if(!name)return;
  try{
   await api.setDoc(api.doc(db,'links',uid+'_'+to),{members:[uid,to],names:[name,''],accepted:false});
   $('friendCode').value='';
  }catch{notice('friendError')}
 };
 function publish(value=title,force=false){
  title=value;
  if(!session)return;
  const {api,db,uid}=session;
  const text=!document.hidden&&accepted().length?title.slice(0,1024):'';
  if((!text&&!last)||(text===last&&!force))return;
  last=text;
  const ref=api.doc(db,'activity',uid);
  const write=text?api.setDoc(ref,{title:text,at:api.serverTimestamp()}):api.deleteDoc(ref);
  write.catch(()=>{if(session?.uid===uid){last='';notice('friendError')}});
 }
 function clearPeers(){
  titleStops.forEach(stop=>stop());titleStops=[];statuses.clear();
 }
 function bind(next){
  if(session){const current=title;publish('');title=current;session.stop()}
  session=next;links=[];last='';error='';clearPeers();render();
  if(!session)return;
  const {uid,db,api}=session;
  const q=api.query(api.collection(db,'links'),api.where('members','array-contains',uid));
  session.stop=api.onSnapshot(q,snap=>{
   if(session!==next)return;
   links=snap.docs.map(d=>({...d.data(),ref:d.ref}));
   clearPeers();
   for(const item of accepted()){
    const id=peer(item);
    titleStops.push(api.onSnapshot(api.doc(db,'activity',id),d=>{
     if(session!==next)return;
     statuses.set(id,d.data());render();
    },()=>{statuses.delete(id);render()}));
   }
   render();publish();
  },()=>{if(session===next){error='friendError';render()}});
 }
 document.addEventListener('visibilitychange',()=>publish());
 setInterval(()=>{if(session&&links.length){publish(title,true);render()}},90000);
 return {bind,publish,render};
}
