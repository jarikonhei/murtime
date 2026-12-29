// Only the temporary WebRTC offer/answer use Firestore. Messages are sent on
// a data-only channel with no media tracks, queue, history or offline replay.
function createLivePair(t,{cat,react}){
 const $=id=>document.getElementById(id);
 const dialog=$('phrases'),input=$('lineText'),status=$('liveState'),open=$('sayNow');
 const reactions=['meow','sneeze','purr'];
 let current=null,connection=null,state='',lastOut=0,lastIn=0;
 function set(next){
  state=next;
  status.textContent=t(next);
  open.dataset.link=next;
  for(const node of dialog.querySelectorAll('input,#phraseForm button,#fastPhrases button'))node.disabled=next!=='liveNote';
  status.disabled=next!=='linkFailed';
 }
 function clear(node){
  clearTimeout(node.expire);
  node.hidden=true;node.textContent='';
 }
 function position(mine){
  const node=$(mine?'ownWords':'theirWords');
  if(node.hidden)return;
  const target=cat(mine);
  if(!target?.isConnected||!document.body.classList.contains('together')||document.body.classList.contains('shopping'))return clear(node);
  const rect=target.getBoundingClientRect(),scene=$('scene').getBoundingClientRect();
  const x=rect.x+rect.width/2,w=node.offsetWidth;
  node.style.left=Math.max(scene.left+6,Math.min(x-w/2,scene.right-w-6))+'px';
  node.style.top=Math.max(scene.top+8,rect.top-node.offsetHeight-6)+'px';
 }
 function show(mine,text){
  const node=$(mine?'ownWords':'theirWords');
  clear(node);node.textContent=text;node.hidden=false;position(mine);
  node.expire=setTimeout(()=>clear(node),4200);
 }
 function receive(raw){
  if(typeof raw!=='string'||raw.length>100||Date.now()-lastIn<450||document.hidden)return;
  lastIn=Date.now();
  const kind=raw[0],value=raw.slice(1);
  if(kind===':'&&value.trim()&&value.length<=64)show(false,value);
  if((kind==='+'||kind==='-')&&reactions.includes(value))react(kind==='-',value);
 }
 function drop(){
  const c=connection;connection=null;
  if(!c)return;
  clearTimeout(c.timer);c.stop?.();c.pc?.close();
  if(c.clean)c.clean();
 }
 function close(){
  current=null;drop();dialog.close();input.value='';
  clear($('ownWords'));clear($('theirWords'));
 }
 function send(raw){
  if(!current||state!=='liveNote'||Date.now()-lastOut<550)return false;
  const dc=connection?.channel;
  if(!current.demo){
   if(dc?.readyState!=='open'||dc.bufferedAmount>1024)return false;
   try{dc.send(raw)}catch{return false}
  }
  lastOut=Date.now();return true;
 }
 function phrase(text){
  text=text.trim().slice(0,64);
  if(!text||!send(':'+text))return;
  input.value='';dialog.close();show(true,text);
 }
 function start(pair){
  close();current=pair;lastIn=lastOut=0;
  if(pair.demo){set('liveNote');return}
  connect();
 }
 async function connect(){
  drop();set('linking');
  const pair=current,c=connection={};
  if(!pair)return;
  const fail=err=>{
   if(connection!==c)return;
   drop();set(err?.code==='permission-denied'?'linkRules':'linkFailed');
  };
  c.timer=setTimeout(fail,23000);
  try{
   const {client,ref,uid,host,id}=pair,{api}=client;
   const path=who=>api.doc(ref,'sessions',id,'handshake',who);
   const mine=path(client.uid);
   const pc=c.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
   const dc=c.channel=pc.createDataChannel('murtime',{negotiated:true,id:0,ordered:false,maxPacketLifeTime:3500});
   dc.onmessage=e=>{if(connection===c)receive(e.data)};
   dc.onopen=()=>{
    if(connection!==c)return;
    clearTimeout(c.timer);c.stop?.();c.clean?.();set('liveNote');
   };
   dc.onclose=()=>fail();
   pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')fail()};
   async function offer(description){
    await pc.setLocalDescription(description);
    await new Promise(done=>{
     if(pc.iceGatheringState==='complete')return done();
     const timer=setTimeout(done,4000);
     pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);done()}};
    });
    if(connection!==c)return;
    const {type,sdp}=pc.localDescription;
    c.clean=()=>{c.clean=null;api.deleteDoc(mine).catch(()=>{})};
    await api.setDoc(mine,{session:id,type,sdp,at:api.serverTimestamp()});
   }
   if(host)await offer(await pc.createOffer());
   if(connection!==c)return;
   c.stop=api.onSnapshot(path(uid),async snap=>{
    const d=snap.data();
    if(connection!==c||!d||d.session!==id||d.type!==(host?'answer':'offer')||c.received)return;
    c.received=true;
    try{
     if(!d.sdp.includes('m=application')||/m=(audio|video)/.test(d.sdp))throw Error();
     await pc.setRemoteDescription({type:d.type,sdp:d.sdp});
     if(!host&&connection===c)await offer(await pc.createAnswer());
    }catch(err){fail(err)}
   },fail);
  }catch(err){fail(err)}
 }
 $('closePhrases').onclick=()=>dialog.close();
 dialog.onclose=()=>{input.value=''};
 status.onclick=()=>{if(current&&!current.demo&&state==='linkFailed')connect()};
 open.onclick=()=>{
  if(!current)return;
  $('fastPhrases').replaceChildren(...t('fastPhrases').map(text=>{
   const b=document.createElement('button');b.textContent=text;b.onclick=()=>phrase(text);return b;
  }));
  set(state);dialog.showModal();
 };
 $('phraseForm').onsubmit=e=>{e.preventDefault();phrase(input.value)};
 const move=()=>{position(true);position(false)};
 $('housePan').addEventListener('scroll',move,{passive:true});
 window.addEventListener('resize',move);
 window.addEventListener('pagehide',close);
 return {start,close,tap:(mine,value)=>send((mine?'+':'-')+value)};
}
