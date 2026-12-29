// Invitations live on the private friendship document. Only the two tabs
// that actually invited/accepted may start a timer from a snapshot.
function createDuo(t,ui){
 const $=id=>document.getElementById(id);
 let owner=null,links=[],selected='',armed='',pending=false,nextExpiry=0,joining='';
 // Keep the 36-character invitation schema. A stopwatch has a one-hour
 // stale invitation lease, independent of how long both clocks run.
 const watch=d=>d.id.startsWith('sw-');
 const label=d=>watch(d)?t('watch'):d.minutes+' '+t('min');
 const live=l=>{
  const d=l?.duo,at=d?.at?.toMillis();
  return at&&Date.now()<at+60000*(d.running?d.minutes:2)?d:null;
 };
 const find=id=>links.find(l=>l.members.includes(id));
 const mine=l=>l.duo?.host===owner.uid;
 const peer=l=>l.members.find(id=>id!==owner.uid);
 function note(key){$('duoNote').textContent=key?t(key):''}
 function render(){
  const link=find(selected),d=live(link);
  const waiting=links.find(l=>live(l)&&!l.duo.running&&mine(l));
  const incoming=links.filter(l=>live(l)&&!l.duo.running&&!mine(l));
  $('friendsButton').classList.toggle('hasInvite',!!incoming.length);
  const alert=$('invitationAlert');
  alert.hidden=!incoming.length;
  if(incoming.length){
   const sender=peer(incoming[0]);
   alert.textContent='✉ '+ui.name(sender)+' · '+t('duoTitle')+' · '+label(incoming[0].duo);
   alert.onclick=()=>ui.open(sender);
  }
  $('duoInbox').replaceChildren();
  for(const l of [...incoming,...(waiting?[waiting]:[])]){
   const b=document.createElement('button');
   b.textContent=(mine(l)?t('duoWaiting'):t('duoJoin'))+' · '+ui.name(peer(l))+' · '+label(l.duo);
   b.onclick=()=>ui.open(peer(l));
   $('duoInbox').append(b);
  }
  $('duoBox').hidden=!link;
  if(!link)return;
  const busy=!ui.available();
  $('duoLength').hidden=!!d;
  $('duoSend').hidden=!!d;
  $('duoAccept').hidden=!d||d.running||mine(link);
  $('duoCancel').hidden=!d||d.running;
  $('duoCancel').textContent=d&&mine(link)?t('cancel'):t('duoDecline');
  $('duoSend').disabled=pending||busy||!!waiting||!!joining;
  $('duoAccept').disabled=pending||busy||!!waiting||!!joining;
  $('duoCancel').disabled=pending;
  $('duoInfo').textContent=d?(d.running?t('duoStarted'):mine(link)?t('duoWaiting'):t('duoIncoming'))+' · '+label(d):busy?t('finishFirst'):waiting?t('duoWaiting'):t('duoHint');
 }
 async function change(action){
  const pair=find(selected),client=owner;
  if(!client||!pair||pending||action!=='cancel'&&!ui.available())return;
  const {db,api,uid}=client;
  const clock=$('duoLength').value==='watch';
  const id=action!=='send'?pair.duo?.id:clock?'sw-'+crypto.randomUUID().slice(3):crypto.randomUUID();
  const minutes=clock?60:Number($('duoLength').value);
  if(!id)return;
  pending=true;note('');render();
  try{
   await api.runTransaction(db,async tx=>{
    const current=(await tx.get(pair.ref)).data();
    const d=live(current);
    if(client!==owner||!current?.accepted)throw Error();
    if(action==='send'){
     if(d)throw Error();
     tx.update(pair.ref,{duo:{host:uid,id,minutes,running:false,at:api.serverTimestamp()}});
    }else{
     if(!d||d.id!==id||d.running)throw Error();
     tx.update(pair.ref,{duo:action==='cancel'?api.deleteField():{...d,running:true,at:api.serverTimestamp()}});
    }
   });
   if(client===owner)armed=action==='cancel'?(armed===id?'':armed):id;
  }catch{note('duoError')}
  finally{pending=false;render();check()}
 }
 async function check(){
  if(!owner||!armed||pending||document.hidden||joining)return;
  const link=links.find(l=>l.duo?.id===armed);
  if(!link||!link.duo.running||!link.duo.at)return;
  const {api,db}=owner,client=owner,id=armed,uid=peer(link),d=link.duo;
  armed='';joining=id;
  try{
   const home=(await api.getDocFromServer(api.doc(db,'homes',uid))).data();
   if(owner!==client||!home||document.hidden||!ui.available()||find(uid)?.duo?.id!==id||!live(link)||Date.now()-d.at.toMillis()>30000)throw Error();
   ui.start({client,ref:link.ref,uid,name:ui.name(uid),home,host:d.host===client.uid,id,watch:watch(d),minutes:d.minutes,at:d.at.toMillis()});
  }catch{note('duoError')}
  finally{joining='';render()}
 }
 function sync(client,accepted){
  if(client!==owner){armed='';owner=client;note('')}
  links=accepted;
  clearTimeout(nextExpiry);
  const times=links.filter(l=>live(l)).map(({duo:d})=>d.at.toMillis()+60000*(d.running?d.minutes:2));
  if(times.length)nextExpiry=setTimeout(()=>sync(owner,links),Math.min(...times)-Date.now()+100);
  render();check();
 }
 function finish(id){
  const link=links.find(l=>l.duo?.id===id);
  if(!link||!owner)return;
  const {api,db}=owner;
  api.runTransaction(db,async tx=>{
   if((await tx.get(link.ref)).data()?.duo?.id===id)tx.update(link.ref,{duo:api.deleteField()});
  }).catch(()=>note('duoError'));
 }
 $('duoSend').onclick=()=>change('send');
 $('duoAccept').onclick=()=>change('accept');
 $('duoCancel').onclick=()=>change('cancel');
 document.addEventListener('visibilitychange',check);
 return {sync,finish,select(id){if(id!==selected){note('');$('duoLength').value=ui.watch()?'watch':'25'}selected=id;render()}};
}
