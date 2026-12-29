function createFriends(t,ui){
 const $=id=>document.getElementById(id);
 let session=null,title='',links=[],last='',error='',titleStops=[];
 const statuses=new Map(),profiles=new Map();
 let selected='',sent='',sentHome='',sending=false,feedback='';
 function friendName(id){
  const pair=links.find(l=>l.members.includes(id));
  return profiles.get(id)?.name||pair?.names[pair.members.indexOf(id)]||id.slice(0,7);
 }
 function openPeer(id){
  selected=id;$('visitError').hidden=true;detail(id,friendName(id));ui.show('friendProfile');
 }
 const duo=createDuo(t,{watch:ui.watch,name:friendName,open:openPeer,start:pair=>ui.start({...pair,dead:!!profiles.get(pair.uid)?.remaining}),available:ui.available});
 function shareHome(data){
  if(!session)return;
  const fingerprint=JSON.stringify(data);
  if(sentHome===fingerprint)return;
  sentHome=fingerprint;
  const owner=session,{api,db,uid}=owner;
  const ref=api.doc(db,'homes',uid);
  api.setDoc(ref,data).catch(e=>{
   if(e.code!=='permission-denied')throw e;
   // Legacy rules can still receive a room without new furniture.
   const old={...data};
   delete old.decor;delete old.curtain;
   // Show a compatible approximation until the room rules have been upgraded.
   for(const [id] of catHouse.readDecor(data.decor)){
    const slot=catHouse.items.find(i=>i[0]===id)?.slice(5).find(k=>!old[k]);
    if(slot)old[slot]=id;
   }
   for(const [slot,item] of Object.entries(data)){
    if(/^(moonClock|lantern|lanternMint|lanternLilac)$/.test(item))old[slot]='';
    else if(/^(yarnBall|starPillow|cocoa|candleJar|bearToy)(Mint|Lilac)$/.test(item))old[slot]=item.replace(/(Mint|Lilac)$/,'');
   }
   return api.setDoc(ref,old);
  }).catch(()=>{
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
   if(home)ui.visit({uid,home,dead:!!profiles.get(uid)?.remaining,name:$('peerHero').querySelector('strong').textContent});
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
  const ref=api.doc(db,'profiles',uid);
  api.setDoc(ref,data).catch(e=>{
   if(e.code!=='permission-denied')throw e;
   const {deaths,remaining,week,...legacy}=data;
   return api.setDoc(ref,legacy);
  }).then(()=>{
   if(session===owner)$('profileError').hidden=true;
  }).catch(()=>{
   if(session===owner){sent='';$('profileError').hidden=false}
  });
 }
 function activity(uid){
  if(profiles.get(uid)?.remaining)return '👻 '+t('catLost')+' · '+ui.duration(profiles.get(uid).remaining);
  const state=statuses.get(uid);
  if(!(state?.at?.toMillis()>Date.now()-180000))return t('offlineFriend');
  return [t(state.focusing?'run':'onlineFriend'),state.title?.trim()].filter(Boolean).join(' · ');
 }
 function detail(uid,fallback){
  const data=profiles.get(uid);
  ui.identity($('peerHero'),data,fallback);
  ui.stats($('peerStats'),data);
  duo.select(uid);
  $('peerActivity').textContent=data?.remaining?'':[activity(uid),data?'':t('noProfile')].filter(Boolean).join(' · ');
  const last=data?.last;
  const date=last?new Date(last+'T12:00:00'):null;
  $('peerDeaths').textContent=data?.deaths??'—';
  $('peerDate').textContent=date?date.toLocaleDateString(document.documentElement.lang,{dateStyle:'long'}):t('noStudy');
 }
 const notice=k=>{$('friendStatus').textContent=k?t(k):''};
 const peer=x=>x.members.find(id=>id!==session.uid);
 const accepted=()=>links.filter(x=>x.accepted);
 function drawerPeers(show){
  $('drawerFriends').setAttribute('aria-pressed',String(show));
  $('drawerTasks').setAttribute('aria-pressed',String(!show));
  $('homeTasks').classList.toggle('showPeers',show);
  $('studyPeers').hidden=!show;
  if(show)render();
 }
 $('drawerTasks').onclick=()=>drawerPeers(false);
 $('drawerFriends').onclick=()=>drawerPeers(true);
 function render(){
  $('friendCode').placeholder=t('friendCode');
  const {uid,status}=ui.account();
  const signed=!!(session||uid);
  $('friendTools').hidden=!signed;
  $('friendLogin').hidden=signed;
  $('friendRetry').hidden=!signed||(!error&&!!session)||status==='wrongProfile';
  $('myCode').textContent=session?.uid||uid||'';
  $('invite').querySelector('button').disabled=!session||sending;
  ui.checkVisit(accepted().map(peer),profiles,links);
  duo.sync(session,accepted());
  const count=accepted().length;
  $('friendsTotal').textContent=count;
  $('friendCount').textContent=count;
  const shortcuts=$('friendShortcuts');
  shortcuts.replaceChildren();
  $('openFriends').classList.toggle('incoming',links.some(l=>!l.accepted&&l.members[1]===session?.uid));
  notice(error||feedback||(!session&&uid?status:''));
  if(ui.view()==='friendProfile'&&!accepted().some(l=>peer(l)===selected))ui.show('friends');
  $('friendList').replaceChildren();
  const peers=$('studyPeers');
  peers.replaceChildren();
  if(!count){
   const add=document.createElement('button');
   add.textContent='+ '+t('friends');
   add.onclick=()=>$('friendsButton').click();
   peers.append(add);
  }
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
    pic.classList.toggle('ghostCat',!!data?.remaining);
    const text=document.createElement('div');
    const name=document.createElement('b'),label=document.createElement('small');
    name.textContent=data?.name||fallback;
    label.textContent=activity(uid);
    text.append(name,label);open.append(pic,text);
    open.onclick=()=>openPeer(uid);
    if(shortcuts.childElementCount<4){
     const card=document.createElement('button');
     const portrait=pic.cloneNode(true),caption=document.createElement('span');
     portrait.classList.toggle('online',rank(link)<3);
     caption.textContent=name.textContent;
     card.append(portrait,caption);card.onclick=open.onclick;
     shortcuts.append(card);
    }
    const quick=open.cloneNode(true),invite=document.createElement('span');
    const d=link.duo;
    invite.textContent=d&&!d.running&&d.at?.toMillis()>Date.now()-120000?
     t(d.host===session.uid?'duoWaiting':'duoJoin'):t('duoSend');
    quick.append(invite);
    quick.onclick=()=>{ui.closeDrawer();openPeer(uid)};
    peers.append(quick);
    if(data){
     const score=document.createElement('small');
     score.className='friendScore';
     score.textContent='🔥 '+ui.streak(data)+'   👻 '+(data.deaths??'—');
     text.append(score);
    }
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
  return (ui.name()||prompt(t('nickname'))||'').trim().slice(0,30);
 }
 $('friendRetry').onclick=()=>{
  if(session&&error)bind({uid:session.uid,db:session.db,api:session.api});
  else ui.retry();
 };
 $('myCode').onclick=async()=>{
  const uid=session?.uid||ui.account().uid;
  if(!uid)return;
  try{await navigator.clipboard.writeText(uid);notice('copied')}
  catch{prompt(t('friendCode'),uid)}
 };
 const code=$('friendCode');
 code.oninput=()=>{feedback='';notice(error)};
 $('invite').onsubmit=async e=>{
  e.preventDefault();
  if(!session||sending)return;
  const owner=session,{uid,api,db}=owner;
  const to=code.value.replace(/[\s\u200B-\u200F\uFEFF]/gu,'');
  const tell=k=>{feedback=k;notice(k)};
  if(!/^[A-Za-z0-9_-]{10,128}$/.test(to)||to===uid)return tell('friendInvalid');
  const existing=links.find(x=>peer(x)===to);
  if(existing)return tell(existing.accepted?'friendExisting':existing.members[1]===uid?'friendIncoming':'pending');
  const name=nickname();
  if(!name)return;
  sending=true;tell('friendSending');$('invite').querySelector('button').disabled=true;
  const sep=(uid+to).includes('_')?'~':'_';
  try{
   await api.setDoc(api.doc(db,'links',uid+sep+to),{members:[uid,to],names:[name,''],accepted:false});
   if(owner===session){code.value='';tell('friendSent')}
  }catch(err){
   if(owner===session)tell(err.code==='permission-denied'?'friendDenied':'friendError');
  }finally{
   if(owner===session){sending=false;$('invite').querySelector('button').disabled=false}
  }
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
  session=next;links=[];last='';error='';feedback='';sending=false;code.value='';clearPeers();render();
  if(!session)return;
  const {uid,db,api}=session;
  const q=api.query(api.collection(db,'links'),api.where('members','array-contains',uid));
  session.stop=api.onSnapshot(q,{includeMetadataChanges:true},snap=>{
   if(session!==next)return;
   if(snap.metadata.hasPendingWrites)return;
   links=snap.docs.map(d=>({...d.data(),ref:d.ref}));
   error='';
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
  },()=>{if(session===next){error='friendDenied';render()}});
 }
 document.addEventListener('visibilitychange',()=>publish());
 setInterval(()=>{if(session&&links.length){publish(title,true);render()}},90000);
 window.addEventListener('online',()=>{if(session&&error)$('friendRetry').click()});
 return {bind,publish,render,share,shareHome,finish:duo.finish};
}
