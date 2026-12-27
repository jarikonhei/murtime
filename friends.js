function createFriends(t,ui){
 const $=id=>document.getElementById(id);
 let session=null,title='',links=[],last='',error='',titleStops=[];
 const statuses=new Map(),profiles=new Map();
 let selected='',sent='',sentHome='';
 function shareHome(data){
  if(!session)return;
  const fingerprint=JSON.stringify(data);
  if(sentHome===fingerprint)return;
  sentHome=fingerprint;
  const owner=session,{api,db,uid}=owner;
  api.setDoc(api.doc(db,'homes',uid),data).catch(()=>{
   if(session===owner&&sentHome===fingerprint)sentHome='';
  });
 }
 $('visitHouse').onclick=async()=>{
  const owner=session,uid=selected;
  if(!owner||!accepted().some(l=>peer(l)===uid))return;
  const {api,db}=owner;
  const active=()=>session===owner&&selected===uid&&ui.view()==='friendProfile'&&accepted().some(l=>peer(l)===uid);
  $('visitError').hidden=true;
  $('visitHouse').disabled=true;
  try{
   const home=(await api.getDocFromServer(api.doc(db,'homes',uid))).data();
   if(!active())return;
   if(home)ui.visit({uid,home,name:$('peerHero').querySelector('strong').textContent});
   else{
    $('visitError').textContent=t('noHouse');
    $('visitError').hidden=false;
   }
  }catch{
   if(active()){
    $('visitError').textContent=t('houseError');
    $('visitError').hidden=false;
   }
  }finally{$('visitHouse').disabled=false}
 };
 function share(data){
  if(!session)return;
  const fingerprint=JSON.stringify(data);
  if(sent===fingerprint)return;
  sent=fingerprint;
  const owner=session,{api,db,uid}=owner;
  api.setDoc(api.doc(db,'profiles',uid),data).then(()=>{
   if(session===owner)$('profileError').hidden=true;
  }).catch(()=>{
   if(session===owner){sent='';$('profileError').hidden=false}
  });
 }
 function activity(uid){
  const state=statuses.get(uid);
  if(!(state?.at?.toMillis()>Date.now()-180000))return t('offlineFriend');
  return [t(state.focusing?'run':'onlineFriend'),state.title?.trim()].filter(Boolean).join(' · ');
 }
 function detail(uid,fallback){
  const data=profiles.get(uid);
  ui.identity($('peerHero'),data,fallback);
  $('peerActivity').textContent=[activity(uid),data?'':t('noProfile')].filter(Boolean).join(' · ');
  const last=data?.last;
  const date=last?new Date(last+'T12:00:00'):null;
  const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);yesterday.setHours(0,0,0,0);
  $('peerRun').textContent=data?(date>=yesterday?data.streak:0):'—';
  $('peerTime').textContent=data?ui.duration(data.minutes):'—';
  $('peerDate').textContent=date?date.toLocaleDateString(document.documentElement.lang,{dateStyle:'long'}):t('noStudy');
 }
 const notice=k=>{$('friendStatus').textContent=k?t(k):''};
 const peer=x=>x.members.find(id=>id!==session.uid);
 const accepted=()=>links.filter(x=>x.accepted);
 function render(){
  $('friendCode').placeholder=t('friendCode');
  $('friendTools').hidden=!session||!!error;
  $('friendLogin').hidden=!!session;
  ui.checkVisit(accepted().map(peer));
  const count=accepted().length;
  $('friendsTotal').textContent=count;
  $('friendCount').textContent=count||'';
  notice(error);
  if(ui.view()==='friendProfile'&&!accepted().some(l=>peer(l)===selected))ui.show('friends');
  $('friendList').replaceChildren();
  if(!session)return;
  $('myCode').textContent=session.uid;
  // Incoming invitations first, then friends studying now and online friends.
  const rank=l=>{
   if(!l.accepted)return l.members[1]===session.uid?0:4;
   const state=statuses.get(peer(l));
   return state?.at?.toMillis()>Date.now()-180000?(state.focusing?1:2):3;
  };
  for(const link of [...links].sort((a,b)=>rank(a)-rank(b))){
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
   const fallback=link.names[incoming?0:1]||uid.slice(0,7);
   if(link.accepted){
    const data=profiles.get(uid);
    const open=document.createElement('button');
    open.className='friendOpen';
    const pic=document.createElement('div');
    pic.style.backgroundColor=ui.palette[data?.color]||ui.palette[0];
    pic.innerHTML=ui.avatar(data?.skin);
    const text=document.createElement('div');
    const name=document.createElement('b'),label=document.createElement('small');
    name.textContent=data?.name||fallback;
    label.textContent=activity(uid);
    text.append(name,label);open.append(pic,text);
    open.onclick=()=>{selected=uid;$('visitError').hidden=true;detail(uid,fallback);ui.show('friendProfile')};
    if(selected===uid&&ui.view()==='friendProfile')detail(uid,fallback);
    const visit=document.createElement('button');
    visit.className='quickVisit';
    visit.textContent='🏠';
    visit.title=t('visitHouse')+' · '+name.textContent;
    visit.setAttribute('aria-label',visit.title);
    visit.onclick=()=>{open.click();$('visitHouse').click()};
    row.append(open,visit);
   }else add('b',fallback);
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
   $('friendList').append(row);
  }
 }
 function nickname(){
  return ui.name()||prompt(t('nickname'))?.trim().slice(0,30);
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
  const visible=!document.hidden&&accepted().length>0;
  const text=ui.shareTask()?title.slice(0,1024):'',focusing=ui.focusing();
  const signature=visible?JSON.stringify([text,focusing]):'';
  if(signature===last&&(!visible||!force))return;
  last=signature;
  const ref=api.doc(db,'activity',uid);
  const write=visible?api.setDoc(ref,{title:text,focusing,at:api.serverTimestamp()}):api.deleteDoc(ref);
  write.catch(()=>{if(session?.uid===uid){last='';notice('friendError')}});
 }
 function clearPeers(){
  titleStops.forEach(stop=>stop());titleStops=[];statuses.clear();profiles.clear();
 }
 function bind(next){
  if(session){links=[];publish();session.stop()}
  sentHome='';sent='';$('profileError').hidden=true;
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
    titleStops.push(api.onSnapshot(api.doc(db,'profiles',id),d=>{
     if(session!==next)return;
     profiles.set(id,d.data());render();
    },()=>{if(session===next){profiles.delete(id);render();notice('profileError')}}));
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
 return {bind,publish,render,share,shareHome};
}
