(function(){
"use strict";
const $=id=>document.getElementById(id);
const load=()=>{try{return JSON.parse(localStorage.getItem('mur')||'{}')}catch(e){return {}}};
let audio=null, wake=null, waiting=false;
const screenLock=window.MurtimeNative?.screenLock||navigator.wakeLock;
$('screenRow').hidden=!screenLock;
const mix=createAmbience();
function syncAudio(){
 const level=s.sound&&!document.hidden&&!recovery().left?s.ambience:0;
 mix(audio,$('newScene').dataset.place,document.body.classList.contains('night'),level,room.burning(),document.body.classList.contains('houseScene'));
}
function audioReady(){
 if(!s.sound)return;
 try {
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!audio)audio=new AC();
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch(e){}
}
// Fetch before the first tap, but unlock audio only on a user gesture.
const recordings=new Map();
function recording(name){
 if(!recordings.has(name)){
  recordings.set(name,fetch('./'+name+'.wav').then(response=>{
   if(!response.ok)throw new Error(response.status);
   return response.arrayBuffer();
  }).catch(()=>{recordings.delete(name);return null}));
 }
 return recordings.get(name);
}
recording('meow');recording('sneeze');recording('purr');
let voice=null,reactionTimer;
function stopReaction(){
 clearTimeout(reactionTimer);
 delete $('kitten').dataset.reaction;
 if(voice){voice.stop();voice=null}
}
async function playKitten(name){
 if(!s.sound)return;
 audioReady();
 if(!audio)return;
 const bytes=await recording(name);
 if(!bytes)return;
 try{
  const buffer=await audio.decodeAudioData(bytes.slice(0));
  if(!s.sound||document.hidden||recovery().left||$('kitten').dataset.reaction!==name)return;
  const source=audio.createBufferSource();
  source.buffer=buffer;
  voice=source;
  source.onended=()=>{if(voice===source)voice=null};
  source.connect(audio.destination);
  source.start();
 }catch(e){recordings.delete(name)}
}
function effect(kind){
 if(!s.sound)return;
 audioReady();
 if(!audio)return;
 const notes=kind==='task'?[659.25,987.77,1318.51]:kind==='pause'?[659.25,523.25,392]:kind==='start'?[392,523.25,659.25]:[987.77,1318.51];
 notes.forEach((hz,i)=>{
  const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+.012+i*.105;
  osc.frequency.value=hz;
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(kind==='task' ? .066 : .135,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+.65);
  osc.connect(g);g.connect(audio.destination);
  osc.start(t);osc.stop(t+.66);
 });
}
function touchKitten(reaction){
 const kitten=$('kitten');
 if(recovery().left||kitten.dataset.reaction===reaction)return;
 if(kitten.dataset.reaction&&kitten.dataset.reaction!=='purr'&&reaction!=='purr')return;
 stopReaction();
 stopAct();
 kitten.dataset.reaction=reaction;
 if(visitor?.id)livePair.tap(reaction);
 reactionTimer=setTimeout(()=>delete kitten.dataset.reaction,reaction==='purr'?3100:950);
 playKitten(reaction);
}
const kittenButton=$('kitten');
let pointerTap=false;
kittenButton.onpointerdown=()=>{
 pointerTap=true;
 kittenButton.classList.remove('keyFocus');
 setTimeout(()=>{pointerTap=false},600);
};
kittenButton.onclick=e=>{
 if(e.target===$('nose'))return touchKitten('sneeze');
 const head=$('head');
 // Test in head coordinates so the region follows the cat during naps and grooming.
 if(head.contains(e.target)){
  const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(head.getScreenCTM().inverse());
  if(point.y<=224)return touchKitten('purr');
 }
 touchKitten('meow');
};
kittenButton.onfocus=()=>kittenButton.classList.toggle('keyFocus',!pointerTap&&kittenButton.matches(':focus-visible'));
kittenButton.onblur=()=>kittenButton.classList.remove('keyFocus');
kittenButton.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '||e.key==='ArrowUp'){
  e.preventDefault();
  if(!e.repeat)touchKitten(e.key==='ArrowUp'?'purr':e.key===' '?'sneeze':'meow');
 }
};
function ring(){
 if(!audio||document.hidden||audio.state!=='running')return;
 [523.25,659.25,784,1046.5].forEach((freq,i)=>{
  const t=audio.currentTime+i*.2,osc=audio.createOscillator(),gain=audio.createGain();
  osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(.18,t+.018);
  gain.gain.exponentialRampToValueAtTime(.0001,t+1.45);
  osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+1.5);
 });
}
async function screen(){
 if(!screenLock)return;
 if(document.hidden||s.mode!=='run'||!s.awake){
  if(wake){const old=wake;wake=null;await old.release().catch(()=>{});}
  return;
 }
 if(waiting||wake&&!wake.released)return;
 waiting=true;
 try{wake=await screenLock.request('screen');if(s.mode!=='run'||!s.awake||document.hidden){await wake.release();wake=null}}
 catch(e){}finally{waiting=false}
}
const defaults=()=>({
 watch:false,watchMs:0,mode:'idle', minutes:25,breaks:false,interval:15,pauseLength:5,playful:true, sound:true, ambience:32, awake:false, shareTask:false, strict:false, history:{},
 deaths:0,shields:1,spent:0,bonusCoins:0,theme:'auto',giftUnlocked:false,pairUnlocked:false,belgorodUnlocked:false,
 lang:'en', room:{}, purchases:{}, wearing:{skin:'ginger',hat:'bare',suit:'classic',place:'meadow'}
});
let testing=false;
let s=Object.assign(defaults(),load());
// A completed session is saved in history. Its celebration belongs to this view only.
if(s.mode==='win'){s.mode='idle';s.gained=0}
// A legacy interrupted session has no recovery ledger yet.
if(s.mode==='dead'&&!s.recovery)s.recovery={since:1,minutes:0};
const opts=['sound','awake','strict','shareTask'];
const t=key=>words[key][languages.indexOf(s.lang)];
let offline=false;
function translate(){
 if(!languages.includes(s.lang))s.lang='en';
 document.documentElement.lang=s.lang;
 document.title=t('brand');
 document.querySelector('meta[name="description"]').content=t('description');
 document.querySelector('meta[name="apple-mobile-web-app-title"]').content=t('brand');
 document.querySelectorAll('[data-text]').forEach(el=>el.textContent=t(el.dataset.text));
 document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));
 for(const button of $('navigation').children)button.title=t(button.dataset.label);
 $('language').value=s.lang;
 $('theme').value=s.theme;
 promoMessage('');
 if(currentSheet)$('heading').textContent=t(currentSheet);
 if(offline)$('offlineState').textContent=t('offline');
 presets.forEach(b=>b.textContent=parseInt(b.textContent)+' '+t('min'));
}
$('language').onchange=()=>{
 s.lang=$('language').value;save();translate();update();
};
$('theme').onchange=()=>{
 s.theme=$('theme').value;save();syncTime();
};
function promoMessage(message,error=false){
 $('wearGift').hidden=true;
 $('promoResult').classList.toggle('invalid',error);
 $('promoResult').textContent=message;
}
$('promo').oninput=()=>promoMessage('');
// Keep the surprise phrase out of the published source. Rewards are local to this device.
let giftPreview=null;
async function giftForCode(code){
 if(!code||(!window.crypto?.subtle&&!window.MurtimeNative))return false;
 const bytes=new TextEncoder().encode(code.normalize('NFC'));
 const digest=window.MurtimeNative?window.MurtimeNative.giftDigest(bytes):await crypto.subtle.digest('SHA-256',bytes);
 const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 if(hex==='d5c176cd4970f1d93a1e1e0f6bd3d12d7f946b82ff66c717667b84b88074290a')return 'pairUnlocked';
 return hex==='7363ef06f908a829b957552b352fc4cdb6605289e628cb16b6b03b7baa666b21'?'giftUnlocked':null;
}
$('redeem').onsubmit=async e=>{
 e.preventDefault();
 const code=$('promo').value.trim();
 if(code==='Гость!'){
  if(s.mode==='run'&&!testing){promoMessage(t('finishFirst'),true);return}
  if(!testing){
   testing=true;friends.bind(null);
   taskSync.pause();
   s={...s,mode:'idle',recovery:null,strict:false,bonusCoins:s.bonusCoins+999,shields:99,giftUnlocked:true};
   $('adminButton').hidden=false;
   $('clearProgress').hidden=true;
   document.body.classList.remove('fall');
   update();
  }
  $('promo').value='';
  showTests();return;
 }
 if(code.normalize('NFC').toLowerCase()==='белгород'){
  if(!s.belgorodUnlocked){
   s.belgorodUnlocked=true;
   if(!save()){s.belgorodUnlocked=false;return promoMessage(t('saveError'),true)}
  }
  $('promo').value='';$('promo').blur();
  promoMessage(t(owned(belgorod)&&owned(belgorod2)?'belgorodOwned':'belgorodFound'));
  return;
 }
 const coins=code==='98Akl';
 if(!coins&&code!=='7575'){
  const reward=await giftForCode(code);
  if(currentSheet!=='options'||$('promo').value.trim()!==code)return;
  if(!reward)return promoMessage(t('invalidCode'),true);
  const already=s.giftUnlocked||s[reward];
  s[reward]=true;
  if(!already&&!save()){s[reward]=false;return promoMessage(t('saveError'),true)}
  $('promo').value='';
  giftPreview=reward;
  promoMessage(t(already?'giftOwned':reward==='pairUnlocked'?'pairFound':'giftFound'));
  $('promo').blur();
  $('wearGift').hidden=false;
  return;
 }
 const previous=s;
 s=coins?{...s,bonusCoins:s.bonusCoins+10}:{...s,shields:s.shields+1};
 if(!save()){s=previous;return promoMessage(t('saveError'),true)}
 showBalance();
 $('promo').value='';
 promoMessage(coins?t('bonusCoins')+' · '+balance():t('bonusShield')+' · '+progress().shields);
};
$('wearGift').onclick=()=>{
 if(!giftPreview||!(s[giftPreview]||s.giftUnlocked))return;
 const previous=s;
 s={...s,wearing:{...progress().wearing},wearingAt:Date.now()};
 for(const [key,item] of Object.entries(giftSet)){
  if(key==='suit'&&giftPreview==='pairUnlocked')continue;
  s.wearing[key]=item[0];
 }
 if(!save()){s=previous;promoMessage(t('saveError'),true);return}
 closeSheet();update();greet();
};
const presets=Array.from($('choices').children);
let currentSheet='',lastDay='',timer=0;
function left(){return s.end-Date.now()}
const two=n=>('0'+n).slice(-2);
const key=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
const duration=n=>n<60?n+' '+t('min'):Math.floor(n/60)+' '+t('hour')+(n%60?' '+n%60+' '+t('min'):'');
// Both the desktop companion and Android chronometer use wall time so
// their clocks keep ticking while the browser is suspended.
let publishedClock='';
function syncClock(){
 const host=window.studyAlerts||window.murDesktop;
 if(!host?.timer||(testing&&!window.murDesktop))return;
 const active=s.mode==='run'&&!s.interrupted;
 const state={active,watch:!!s.watch,start:s.startedAt||0,end:s.end||0,
  ...progress().wearing,dead:!!recovery().left,lang:s.lang};
 const value=JSON.stringify(state);
 if(value!==publishedClock){publishedClock=value;host.timer(state)}
}
function save(){
 if(testing){screen();return true}
 let ok=true;
 try{localStorage.setItem('mur',JSON.stringify(s.mode==='win'?{...s,mode:'idle',gained:0}:s))}catch(e){ok=false}
 if(ok&&syncHistory)queueMicrotask(syncHistory);
 queueMicrotask(syncClock);
 screen();return ok;
}
// Keep the local ledger intact for offline use and shop accounting.
let otherDevices=[],syncHistory=null,cloudAction=null,cloudStatus='syncing',accountEmail='',accountUid='';
function studyHistory(){
 return testing||!otherDevices.length?s.history:studyCloud.merge(s.history,otherDevices);
}
// Each device contributes only its own purchases, rewards and service charges.
// The starter shield is shared. A negative contribution spends a remote shield.
function exportDays(){
 const {bonusCoins,spent,purchases,wearing,wearingAt=0,shields,deaths,resetAt=0,giftUnlocked,pairUnlocked,belgorodUnlocked}=s;
 return {...studyCloud.encode(s.history),_watchMs:s.watchMs,_member:s.member||null,_planner:s.planner||{},_progress:{room:s.room,recovery:s.recovery||null,bonusCoins,spent,purchases,wearing,wearingAt,shields,deaths,resetAt,giftUnlocked,pairUnlocked,belgorodUnlocked}};
}
// Each device stores only the minutes it finished since the latest loss.
const revivalGoal=240;
function recovery(){
 const rows=[s.recovery];
 if(!testing&&taskCache?.uid===s.cloudSource?.uid)rows.push(...(taskCache?.recoveries||[]));
 let since=0,minutes=0;
 for(const row of rows){
  if(!Number.isSafeInteger(row?.since)||row.since<since||!Number.isSafeInteger(row.minutes)||row.minutes<0)continue;
  if(row.since>since){since=row.since;minutes=0}
  minutes+=row.minutes;
 }
 return {since,left:since?Math.max(0,revivalGoal-minutes):0};
}
function renderRecovery(){
 const {left}=recovery();
 if(!left&&s.mode==='dead')s.mode='idle';
 if(left)stopReaction();
 if(left&&$('pet').dataset.act)stopAct();
 document.body.classList.toggle('recovering',!!left);
 const mode=left&&s.mode!=='run'?'dead':s.mode;
 const before=document.body.dataset.mode;
 document.body.dataset.mode=mode;
 if(before&&mode!==before&&!left&&!reducedMotion.matches){
  if(mode==='run'||mode==='idle'){
   $('bodycat').animate([{scale:'1 1'},{scale:'1.025 .956',offset:.3},{scale:'.986 1.027',offset:.7},{scale:'1 1'}],
    {duration:480,easing:'ease-in-out'});
  }
  if(before==='idle'&&mode==='run'&&!document.body.matches('.dressed,.shopping')){
   const book=$('book');
   book.classList.add('putAway');
   const motion=book.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(18px) rotate(-5deg)',opacity:.9,offset:.42},
    {transform:'translateY(92px) rotate(-13deg) scale(.75)',opacity:0}],{duration:410,easing:'ease-in'});
   motion.onfinish=motion.oncancel=()=>book.classList.remove('putAway');
  }
 }
 speech.sync();
 if(left)$('scene').dataset.mode='dead';
 else delete $('scene').dataset.mode;
 $('kitten').setAttribute('tabindex',left?'-1':'0');
 $('revival').hidden=!left;
 if(left){
  $('revivalLabel').textContent=t('revival')+' · '+duration(left);
  $('revivalFill').style.width=(revivalGoal-left)/revivalGoal*100+'%';
 }
 syncAudio();
}
function progress(){
 if(testing)return s;
 const rows=[s,...otherDevices.map(d=>d?._progress).filter(Boolean)];
 const total={bonusCoins:0,spent:0,shields:1,deaths:0,purchases:{},wearing:defaults().wearing};
 const number=n=>Number.isSafeInteger(n)?n:0;
 total.room=catHouse.merge(rows.map(r=>r.room));
 total.resetAt=Math.max(...rows.map(r=>number(r.resetAt)));
 let latest=-1;
 for(const r of rows){
  total.bonusCoins+=number(r.bonusCoins);
  total.spent+=number(r.spent);
  total.shields+=number(r.shields)-1;
  if(number(r.resetAt)===total.resetAt)total.deaths+=number(r.deaths);
  total.giftUnlocked ||= r.giftUnlocked===true;
  total.belgorodUnlocked ||= r.belgorodUnlocked===true;
  total.pairUnlocked ||= r.pairUnlocked===true;
  for(const [id,cost] of Object.entries(r.purchases||{})){
   if(Number.isSafeInteger(cost)&&cost>=0)total.purchases[id]=Math.max(total.purchases[id]||0,cost);
  }
  const rank=number(r.wearingAt)||Number(Object.keys(catalog).some(k=>r.wearing?.[k]!==catalog[k][0][0]));
  const tieKey=outfit=>Object.keys(catalog).map(k=>outfit[k]).join('/');
  if(r.wearing&&(rank>latest||(rank===latest&&tieKey(r.wearing)>tieKey(total.wearing)))){latest=rank;total.wearing={...r.wearing}}
 }
 total.shields=Math.max(0,total.shields);
 for(const [k,items] of Object.entries(catalog)){
  const id=total.wearing[k];
  const gift=giftSet[k]&&giftSet[k][0]===id&&(total.giftUnlocked||(total.pairUnlocked&&k!=='suit'));
  if(!gift&&!items.some(([name,cost])=>name===id&&(!cost||Object.hasOwn(total.purchases,id))))total.wearing[k]=items[0][0];
 }
 return total;
}
function renderGoogleTasks(){
 const {owner,active,last,status,busy}=taskSync.state();
 const allowed=owner&&cloudAction&&!testing;
 $('gtPanel').hidden=testing;
 $('gtConnect').hidden=!allowed||active;
 $('gtConnect').disabled=busy||s.mode==='run';
 $('gtConnect').textContent=t(last?'gtRenew':'gtConnect');
 $('gtSync').hidden=!active;
 $('gtSync').disabled=busy;
 $('gtOff').hidden=!active&&!last;
 const message=!allowed?'gtLogin':status||'';
 $('gtStatus').textContent=[message?t(message):'',last?t('gtLast')+' '+new Date(last).toLocaleString(s.lang,{dateStyle:'short',timeStyle:'short'}):''].filter(Boolean).join(' · ');
 const problem=!!status&&!['gtReady','gtWorking'].includes(status);
 $('gtStatus').classList.toggle('invalid',problem);
 $('gtReminder').hidden=!allowed||!last||!problem;
 $('gtReminder').textContent=problem?'Google Tasks · '+t(status):'';
}
let loginPending=false,loginError='';
function renderAccount(){
 renderGoogleTasks();
 $('account').hidden=!firebaseConfig||testing||(currentSheet==='profile'&&!!(accountUid||accountEmail));
 const run=s.mode==='run'||loginPending;
 $('googleButton').disabled=run||!cloudAction;
 $('joinGoogle').disabled=run||!cloudAction||!!accountEmail;
 const message=loginPending&&!accountEmail?t('loggingIn'):t(cloudStatus)+(loginError?' · '+loginError:'');
 $('joinStatus').textContent=cloudStatus==='signedOut'&&!loginPending?'':message;
 if(currentSheet==='profile')renderProfile();
 $('googleButton').textContent=t(accountEmail?'googleLogout':'googleLogin');
 $('syncNow').hidden=!accountEmail||testing||cloudStatus==='wrongProfile';
 const info=cloudStatus==='synced'?[t('devices')+' '+(otherDevices.length+1),duration(minutesEarned()),t('sessions')+' '+Object.values(studyHistory()).reduce((n,row)=>n+row[1],0)]:[];
 $('accountStatus').textContent=[accountEmail,message,...info,run?t('finishFirst'):''].filter(Boolean).join(' · ');
 $('clearProgress').disabled=run||!!accountEmail;
 $('finishFirst').hidden=!run&&!accountEmail;
 $('finishFirst').textContent=t(run?'finishFirst':'logoutFirst');
}
async function connectAccount(){
 if(!firebaseConfig)return;
 const client={
  friends:connection=>friends.bind(connection),
  source(uid,explicit){
   if(testing)return null;
   if(s.cloudSource)return s.cloudSource.uid===uid?s.cloudSource.id:null;
   if(!explicit)return '';
   s.cloudSource={uid,id:crypto.randomUUID()};
   if(!save()){delete s.cloudSource;return null}
   return s.cloudSource.id;
  },
  local:uid=>testing||s.cloudSource?.uid!==uid?null:exportDays(),
  restore(days){
   if(testing||!days)return;
   let changed=false;
   if(days._member?.updated>(s.member?.updated||0)){s.member=days._member;changed=true}
   if(Number.isSafeInteger(days._watchMs)&&days._watchMs>s.watchMs){s.watchMs=days._watchMs;changed=true}
   for(const [day,row] of Object.entries(studyCloud.merge({},[days]))){
    if(row[1]>(s.history[day]?.[1]||0)){s.history[day]=row;changed=true}
   }
   // Recover newer revisions saved by this installation before sending local changes.
   if(days._progress?.room){
    const merged=catHouse.merge([s.room,days._progress.room]);
    if(Object.keys(merged).some(k=>merged[k]!==s.room[k])){s.room=merged;changed=true}
   }
   if(days._planner){
    const newest=plannerModel.merge([s.planner,days._planner]);
    for(const [id,row] of newest){
     if(row===s.planner?.[id])continue;
     s.planner??={};s.planner[id]=row;changed=true;
    }
   }
   if(changed){save();summary();showBalance()}
  },
  listen(push){syncHistory=push;return ()=>{syncHistory=null}},
  replace(days,uid){
   otherDevices=days;
   if(uid&&uid===s.cloudSource?.uid){
    for(const d of days){
     if(d?._member?.updated>(s.member?.updated||0)){s.member=d._member;save()}
    }
    const merged=plannerModel.merge(days.map(d=>d?._planner));
    const recoveries=days.map(d=>d?._progress?.recovery).filter(Boolean);
    cacheTasks({uid,rows:Object.fromEntries(merged),recoveries});
   }
   if(testing)return;
   renderRecovery();summary();showBalance();showStatus();
   if(shopping)showSection(category,true);
   else dress(progress().wearing);
   if(currentSheet==='reset'||currentSheet==='shields')renderService(currentSheet);
   if(currentSheet==='report')stats();
  },
  state(status,email='',uid=''){
   if(status==='signedOut'||status==='wrongProfile'||status==='confirmSync')taskSync.bind('');
   else if(uid&&!testing)taskSync.bind(!s.cloudSource||s.cloudSource.uid===uid?uid:'');
   cloudStatus=status;accountEmail=email;accountUid=uid;
   loginError='';
   if(uid&&status==='syncing'&&intro.open&&!$('welcome').hidden){
    intro.close();openSheet('profile');
   }
   if(status==='signedOut'||status==='wrongProfile'){
    cacheTasks(null);planner.refresh();renderRecovery();showStatus();
   }
   renderAccount();syncProfile();
   if(currentSheet==='friends')friends.render();
   if(status==='signedOut'||status==='synced'||status==='syncError')onboarding();
   if(accountEmail&&intro.open&&!$('welcome').hidden&&['syncError','cloudBlocked','wrongProfile','confirmSync'].includes(status)){
    intro.close();openSheet('profile');
   }
  }
 };
 try{
  cloudAction=await studyCloud.connect(firebaseConfig,client);
  renderAccount();
 }catch{client.state('syncError')}
}
$('syncNow').onclick=()=>{if(!testing)cloudAction?.retry()};
window.addEventListener('online',()=>{
 if(!testing&&s.cloudSource&&accountEmail&&cloudStatus==='syncError')cloudAction?.retry();
});
$('googleButton').onclick=async()=>{
 if(testing||s.mode==='run'||!cloudAction||loginPending)return;
 loginPending=true;loginError='';renderAccount();
 let timeout;
 try{
  const operation=cloudAction();
  if(accountEmail||window.MurtimeNative)await operation;
  else await Promise.race([operation,new Promise((resolve,reject)=>{
   timeout=setTimeout(()=>accountEmail?resolve(true):reject({code:'auth/timeout'}),90000);
  })]);
 }catch(error){
  const messages={
   'auth/timeout':'loginInterrupted','auth/popup-closed-by-user':'loginInterrupted','auth/cancelled-popup-request':'loginInterrupted',
   'auth/unauthorized-domain':'googleDomain','auth/operation-not-allowed':'googleSetup',
   'auth/native-setup':'nativeSetup','auth/configuration-not-found':'googleSetup','auth/popup-blocked':'googlePopup'
  };
  cloudStatus=messages[error.code]||'syncError';
  if(/^auth\/[a-z-]+$/.test(error.code))loginError=error.code;
 }finally{clearTimeout(timeout);loginPending=false;renderAccount()}
};
function summary(){
 lastDay=key(new Date());
 planner.refresh();
 const history=studyHistory();
 $('total').textContent=duration((history[lastDay]||[0])[0]);
 $('allTime').textContent=duration(minutesEarned());
 updateStreak(history);
 if(currentSheet==='profile')renderProfile();
}
// Local calendar boundaries keep day keys stable through clock changes.
let period='week',selectedDate=null;
const dateAt=(d,days=0,months=0)=>new Date(d.getFullYear(),d.getMonth()+months,d.getDate()+days,12);
// Use calendar days, so a daylight-saving change cannot break a streak.
function updateStreak(history=studyHistory()){
 const today=dateAt(new Date());
 const studied=d=>history[key(d)]?.[1]>0;
 const done=studied(today);
 let current=0;
 for(let d=done?today:dateAt(today,-1);studied(d);d=dateAt(d,-1))current++;
 $('streakValue').textContent=current;
 syncProfile();
 $('streakButton').classList.toggle('lit',done);
 $('streakButton').setAttribute('aria-label',t('streak')+' · '+t('inARow')+' '+current);
 if(currentSheet!=='streak')return;
 let previous='',run=0,best=0;
 for(const day of Object.keys(history).sort()){
  if(day>key(today)||!history[day][1])continue;
  const date=new Date(day+'T12:00:00');
  run=key(dateAt(date,-1))===previous?run+1:1;
  best=Math.max(best,run);previous=day;
 }
 $('currentRun').textContent=current;
 $('bestRun').textContent=best;
 $('dailyStatus').textContent=t(done?'dayDone':current?'dayPending':'beginStreak');
 const names=t('days').split(' ');
 $('lastSeven').replaceChildren();
 for(let i=6;i>=0;i--){
  const d=dateAt(today,-i),cell=document.createElement('div');
  const mark=document.createElement('b');
  mark.textContent=studied(d)?'✓':d.getDate();
  mark.classList.toggle('studied',studied(d));
  cell.append(names[d.getDay()],mark);
  $('lastSeven').append(cell);
 }
}
$('streakButton').onclick=()=>openSheet('streak');
$('viewStats').onclick=()=>{period='week';openSheet('report')};
const mondayIndex=d=>(d.getDay()+6)%7;
function periodStart(d){
 if(period==='week')return dateAt(d,-mondayIndex(d));
 return new Date(d.getFullYear(),period==='month'?d.getMonth():0,1,12);
}
function adjacent(start,direction){
 return period==='week'?dateAt(start,7*direction):dateAt(start,0,direction*(period==='month'?1:12));
}
function browse(direction){
 const today=dateAt(new Date());
 const start=adjacent(periodStart(selectedDate||today),direction);
 if(start>today)return;
 selectedDate=adjacent(start,1)>today?null:start;
 stats();
}
$('prevPeriod').onclick=()=>browse(-1);
$('nextPeriod').onclick=()=>browse(1);
$('toToday').onclick=()=>{selectedDate=null;stats()};
for(const tab of $('periods').children)tab.onclick=()=>{
 period=tab.dataset.period;
 stats();
};
function stats(){
 const history=studyHistory();
 const today=dateAt(new Date()),selected=selectedDate||today;
 const start=periodStart(selected),end=adjacent(start,1),last=dateAt(end,-1);
 const weekly=period==='week',yearly=period==='year';
 const fmt=(d,options)=>d.toLocaleDateString(s.lang,options);
 const shortDate=(d,year=false)=>fmt(d,{day:'numeric',month:'short',year:year?'numeric':undefined});
 const monthName=(d,short=false)=>short?fmt(d,{month:'short'}).replace(/\.$/,''):fmt(d,{month:'long',year:'numeric'});
 const plurals=new Intl.PluralRules(s.lang);
 const sessionsLabel=n=>{
  const forms={one:t('oneSession'),few:t('fewSessions')};
  return n+' '+(forms[plurals.select(n)]||t('manySessions'));
 };
 $('rangeTitle').textContent=weekly?
  shortDate(start,start.getFullYear()!==last.getFullYear())+' – '+shortDate(last,true):
  yearly?start.getFullYear():monthName(start);
 $('nextPeriod').disabled=end>today;
 $('toToday').hidden=key(today)===key(selected);
 for(const tab of $('periods').children)tab.setAttribute('aria-pressed',String(tab.dataset.period===period));

 let total=0,sessions=0;
 const bins=[];
 for(let d=start;d<end;d=dateAt(d,1)){
  const [minutes,count]=history[key(d)]||[0,0];
  total+=minutes;sessions+=count;
  if(!yearly||d.getDate()===1)bins.push({date:d,minutes:0,count:0});
  const bin=bins[bins.length-1];
  bin.minutes+=minutes;bin.count+=count;
 }
 $('periodTotal').textContent=duration(total);
 $('count').textContent=sessions;
 const peak=Math.max(1,...bins.map(bin=>bin.minutes));
 const chart=$('chart'),days=t('days').split(' ');
 chart.dataset.period=period;
 chart.replaceChildren();
 if(period==='month'){
  for(let i=0;i<7;i++){
   const label=document.createElement('span');
   label.textContent=days[(i+1)%7];
   chart.append(label);
  }
 }
 const detail=$('dateInfo');
 detail.hidden=yearly;
 $('monthHint').hidden=!yearly;
 function showDay(btn,bin){
  for(const b of chart.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===btn));
  detail.textContent=(key(bin.date)===key(today)?t('today'):shortDate(bin.date))+
   ' · '+duration(bin.minutes)+' · '+sessionsLabel(bin.count);
 }
 for(const bin of bins){
  const {date,minutes,count}=bin;
  const b=document.createElement('button');
  b.disabled=date>today;
  b.dataset.date=key(date);
  b.setAttribute('aria-label',(yearly?monthName(date):shortDate(date,true))+' · '+duration(minutes)+' · '+sessionsLabel(count));
  const portion=minutes/peak;
  if(weekly||yearly){
   const label=document.createElement('span'),value=document.createElement('b'),bar=document.createElement('i');
   label.textContent=yearly?monthName(date,true):days[date.getDay()];
   value.textContent=b.disabled?'–':yearly?duration(minutes):minutes;
   bar.style.setProperty('--share',portion);
   if(yearly)b.append(label,value,bar);
   else{
    const unit=document.createElement('span');
    unit.className='unit';
    unit.textContent=b.disabled?'':t('min');
    b.append(value,unit,bar,label);
   }
  }else{
   b.textContent=date.getDate();
   b.dataset.level=Math.ceil(portion*4);
   if(date.getDate()===1)b.style.gridColumnStart=mondayIndex(date)+1;
  }
  b.onclick=()=>{
   selectedDate=date;
   if(yearly){period='month';stats()}
   else{showDay(b,bin);$('toToday').hidden=key(date)===key(today)}
  };
  chart.append(b);
  if(!yearly&&key(date)===key(selected))showDay(b,bin);
 }
}
// Keep motions separate from timer state. A tap or a change of session takes priority.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const actions=['wash','stretch','nap'];
let nextAct=0,actEnd=0,actIndex=0;
function stopAct(){
 roaming.stop();
 profileMotion.stop();
 kittenMotion.stop();
 delete $('pet').dataset.act;
 actEnd=0;
}
function activity(now,rest){
 if(roaming.active){if(!rest)return;roaming.stop()}
 const pet=$('pet');
 if(recovery().left||!s.playful||reducedMotion.matches||shopping||s.interrupted||$('kitten').dataset.reaction){
  if(pet.dataset.act)stopAct();
  return;
 }
 if(rest){
  if(pet.dataset.act!=='relax'){
   pet.dataset.act='relax';
   kittenMotion.play('relax');
  }
  return;
 }
 if(pet.dataset.act==='relax'){
  stopAct();nextAct=now+12000;
  pet.dataset.act='wake';
  kittenMotion.play('wake');
  actEnd=now+2300;
 }
 if(actEnd&&now>=actEnd)stopAct();
 if(!nextAct)nextAct=now+9000;
 if(now<nextAct)return;
 const act=actions[actIndex++%actions.length];
 pet.dataset.act=act;
 if(act==='nap')speech.dismiss();
 kittenMotion.play(act);
 actEnd=now+({wash:5500,stretch:5100,nap:11400})[act];
 nextAct=actEnd+14000+Math.random()*18000;
}
const minute=60000;
function schedule(plan){
 const work=plan.breaks?plan.interval:plan.minutes;
 const count=Math.floor((plan.minutes-1)/work);
 return {work,count,total:plan.minutes+count*plan.pauseLength};
}
// Keep the original plan intact. Each extension belongs to one work block.
function studyMinutes(){
 return s.minutes+Object.values(s.extensions||{}).reduce((sum,n)=>sum+n,0);
}
function phaseAt(ms){
 const {work,count}=schedule(s);
 let elapsed=Math.max(0,(studyMinutes()+count*s.pauseLength)*minute-ms);
 for(let index=0;index<=count;index++){
  const length=Math.min(work,s.minutes-index*work)+(s.extensions?.[index]||0);
  if(index===count||elapsed<length*minute)
   return {index,count,rest:false,remaining:length*minute-elapsed,length};
  elapsed-=length*minute;
  if(elapsed<s.pauseLength*minute)
   return {index,count,rest:true,remaining:s.pauseLength*minute-elapsed,length:s.pauseLength};
  elapsed-=s.pauseLength*minute;
 }
}
$('extend').onclick=()=>{
 if(s.duo)return;
 const ms=left();
 if(s.mode!=='run'||ms<=0||s.interrupted)return;
 const {index,rest}=phaseAt(ms);
 const block=index+Number(rest);
 const previous=s;
 s={...s,end:s.end+5*minute,extensions:{...s.extensions,[block]:(s.extensions?.[block]||0)+5}};
 if(!save()){s=previous;return}
 tick();
};
function previewPlan(){
 const watch=$('focusMode').value==='watch';
 $('timerPlan').hidden=watch;
 $('watchInfo').hidden=!watch;
 if(watch)return;
 const draft=readPlan(),{count,total,work}=schedule(draft);
 $('breakOptions').hidden=!draft.breaks;
 $('planDuration').textContent=duration(total);
 $('planSummary').textContent=duration(draft.minutes)+' · '+(count?t('breaks')+' × '+count+' ('+duration(draft.pauseLength)+')':t('noBreak'));
 $('planNote').textContent=t(!count?'shorter':s.strict?'breakStrict':'breakNote');
 const bar=$('timeline');
 bar.replaceChildren();
 for(let i=0;i<=count;i++){
  const segment=document.createElement('i');
  segment.style.flex=Math.min(work,draft.minutes-i*work);
  bar.append(segment);
  if(i<count){
   const pause=document.createElement('b');
   pause.style.flex=draft.pauseLength;
   bar.append(pause);
  }
 }
}
function readPlan(){
 return {watch:$('focusMode').value==='watch',minutes:+$('studyTime').value,breaks:$('breaks').checked,interval:+$('interval').value,
  pauseLength:+$('pauseLength').value,playful:$('playful').checked};
}
$('planButton').onclick=()=>{
 if(s.mode==='run')return;
 for(const [id,max] of [['studyTime',99],['interval',90],['pauseLength',30]]){
  const select=$(id);
  select.replaceChildren();
  for(let i=1;i<=max;i++)select.add(new Option(i+' '+t('min'),i));
  select.value=id==='studyTime'?s.minutes:s[id];
 }
 $('focusMode').value=s.watch?'watch':'timer';
 $('breaks').checked=s.breaks;
 $('playful').checked=s.playful;
 previewPlan();openSheet('plan');
};
$('plan').onchange=previewPlan;
$('savePlan').onclick=()=>{
 if(s.mode==='run')return;
 const previous=s;
 s={...s,...readPlan()};
 if(!save()){s=previous;$('paymentError').hidden=false;return}
 closeSheet();update();
};
$('skipRest').onclick=()=>{
 const ms=left();
 if(s.mode!=='run'||ms<=0||s.interrupted)return;
 const phase=phaseAt(ms);
 if(!phase.rest)return;
 s.end-=phase.remaining;
 save();tick();
};
let phaseKey='';
function renderPhase(ms){
 const {index,rest,remaining,length}=phaseAt(ms);
 activity(Date.now(),rest);
 const id=(rest?'rest':'work')+index;
 if(id!==phaseKey){
  if(phaseKey&&s.sound&&length*minute-remaining<3000)effect(rest?'pause':'start');
  phaseKey=id;
  if(rest)speech.dismiss();
  document.body.classList.toggle('resting',rest);
  $('skipRest').hidden=!rest;
  showStatus();
 }
 showTime(Math.ceil(remaining/1000));
 setElapsed(Math.max(0,100-remaining/(length*600)));
 const end=new Date(s.end);
 const label=t('until')+' '+two(end.getHours())+':'+two(end.getMinutes())+' · '+studyMinutes()+' '+t('min');
 if($('finish').textContent!==label)$('finish').textContent=label;
}
function setElapsed(percent,arc=percent){
 $('fill').style.width=percent+'%';
 $('elapsedArc').style.strokeDashoffset=100-arc;
}
function showTime(sec){
 const mins=Math.floor(sec/60);
 const prefix=s.watch?String(Math.floor(mins/60)).padStart(2,'0')+':'+two(mins%60):String(mins).padStart(2,'0');
 const str=prefix+':'+two(sec%60);
 if($('digits').textContent!==str){
  $('digits').textContent=str;
  $('roomTime').textContent=str;
  $('houseTimer').setAttribute('aria-label',t('expandTimer')+' · '+str);
 }
}
let greetingTimer;
function greet(){
 if(recovery().left||s.mode!=='idle'||progress().wearing.skin!=='lyolik')return;
 clearTimeout(greetingTimer);
 $('status').textContent=t('proud');
 greetingTimer=setTimeout(showStatus,4500);
}
function showStatus(){
 clearTimeout(greetingTimer);
 $('status').textContent=t(s.mode==='win'&&progress().wearing.skin==='lyolik'?'proud':s.mode);
 if(!s.watch&&s.mode==='run'&&left()>0){
  const {index,count,rest}=phaseAt(left());
  if(count)$('status').textContent=t(rest?'rest':'run')+' · '+(index+1)+' / '+(rest?count:count+1);
 }
 if(s.watch&&s.mode==='idle')$('status').textContent=t('watch');
 else if(s.mode==='idle'&&schedule(s).count)$('status').textContent=t('idle')+' · '+s.interval+' + '+s.pauseLength;
 if(recovery().left&&s.mode!=='run')$('status').textContent=t(s.mode==='win'?'studySaved':'recoverStudy');
 if(s.mode==='win' && s.gained>0){
  $('status').insertAdjacentHTML('beforeend','<span class="prize">+'+s.gained+coinIcon+'</span>');
 }
}
function update(){
 syncClock();
 const run=s.mode==='run';
 renderRecovery();
 document.body.classList.toggle('watch',s.watch);
 $('planButton').hidden=run;
 $('planButton').classList.toggle('planned',s.watch||schedule(s).count>0);
 if(!run){
  stopAct();nextAct=0;
  document.body.classList.remove('resting');$('skipRest').hidden=true;phaseKey='';
 }
 $('ambience').value=s.ambience;showVolume();
 renderAccount();
 showStatus();showBalance();
 if(!shopping)dress(progress().wearing);
 $('go').querySelector('span').textContent=t(run?(s.watch?'finishWatch':'end'):s.mode==='idle'?'start':'restart');
 $('editTime').disabled=run||s.watch; $('extend').hidden=!run||s.watch||!!s.duo;
 presets.forEach(b=>{
  const chosen=parseInt(b.textContent)===s.minutes;
  b.classList.toggle('chosen',chosen);b.setAttribute('aria-pressed',String(chosen));
 });
 if(!run)showTime(s.watch?0:s.minutes*60);
 opts.forEach(k=>$(k).checked=s[k]);
 summary();
 clearInterval(timer);
 if(run){timer=setInterval(tick,250);tick()}
}
function startDuo(pair){
 if(s.mode==='run'||testing!==!!pair.demo)return;
 if(shopping)exitShop();
 const previous=s;
 const plan={watch:s.watch,minutes:s.minutes,breaks:s.breaks};
 s={...s,duo:{id:pair.id,plan},watch:!!pair.watch,breaks:false,minutes:pair.minutes,
    startedAt:pair.at,end:pair.watch?null:pair.at+pair.minutes*minute,extensions:{},awayUntil:0,mode:'run',interrupted:false};
 if(!save()){s=previous;throw Error('save')}
 document.body.classList.remove('fall');
 partner=pair;livePair.start(pair);
 if(pair.demo){visitor=pair;setRoomControls(false);speech.dismiss()}
 else enterRoom(pair);
 effect('start');update();
}
function stopDuo(){
 if(!s.duo)return;
 const {id,plan}=s.duo;
 livePair.close();delete s.duo;partner=null;
 Object.assign(s,plan);
 if(visitor?.id===id)visitor=null;
 if(!testing)friends.finish(id);
}
function start(){
 stopAct();
 closeSheet();setRoomControls(false);
 document.body.classList.remove('fall');
 effect('start');
 s.extensions={};s.awayUntil=0;s.startedAt=Date.now();s.end=s.watch?null:s.startedAt+schedule(s).total*minute;s.mode='run';s.interrupted=false;
 save();update();
}
function lose(){
 if(shopping)exitShop();
 const state=recovery();
 s.mode='dead';s.interrupted=false;stopDuo();
 if(state.left){
  closeSheet();save();update();return;
 }
 s.recovery={since:Math.max(Date.now(),state.since+1),minutes:0};
 const p=progress();
 if(p.resetAt>(s.resetAt||0)){s.deaths=0;s.resetAt=p.resetAt}
 s.deaths++;closeSheet();save();
 document.body.classList.add('fall');update();
}
function win(){
 if(shopping)exitShop();
 const before=balance();
 let minutes=studyMinutes();
 if(s.watch){
  s.end=Date.now();
  const old=s.watchMs;
  s.watchMs+=Math.max(0,s.end-s.startedAt);
  minutes=Math.floor(s.watchMs/minute)-Math.floor(old/minute);
 }
 const state=recovery();
 if(state.left){
  const local=s.recovery?.since===state.since?s.recovery.minutes:0;
  s.recovery={since:state.since,minutes:local+Math.min(state.left,minutes)};
 }
 const k=key(new Date(s.end));
 const row=s.history[k]||[0,0];
 if(minutes)s.history[k]=[row[0]+minutes,row[1]+1];
 s.mode=minutes?'win':'idle';s.gained=balance()-before;stopDuo();
 if(currentSheet==='stop'||currentSheet==='shields'||currentSheet==='reset')closeSheet();
 if(currentSheet==='report')stats();
 if(s.sound&&left()>-5000)ring();
 save();update();

}
function tick(){
 if(s.mode!=='run'||document.hidden&&!window.murDesktop)return;
 if(s.awayUntil){
  s.end+=Math.max(0,Date.now()-s.awayUntil);
  s.awayUntil=0;save();
 }
 if(s.interrupted){
  stopAct();
  if(recovery().left||!progress().shields){lose();return}
  if(shopping)exitShop();
  if(currentSheet!=='stop'||!$('stay').hidden)openSheet('stop');
  return;
 }
 if(s.watch){
  activity(Date.now(),false);
  const elapsed=Math.max(0,Date.now()-s.startedAt);
  showTime(Math.floor(elapsed/1000));
  const rem=Math.floor((watchTotal()+elapsed)/minute)%120;
  setElapsed(rem/1.2,(elapsed%(120*minute))/(1.2*minute));
  const label=t('watchReward')+' · '+rem+'/120 '+t('min');
  if($('finish').textContent!==label)$('finish').textContent=label;
  if(lastDay!==key(new Date()))summary();
  return;
 }
 const ms=left();
 if(ms<=0){win();return}
 renderPhase(ms);
 if(lastDay!==key(new Date()))summary();
}
function adjust(m){
 if(s.mode==='run')return;
 s.minutes=Math.min(99,Math.max(1,m));save();update();
}
let entry='',replaceEntry=true;
function displayEntry(){
 $('amount').textContent=entry||'–';
 $('acceptTime').disabled=!Number(entry);
}
$('editTime').onclick=()=>{
 if(s.mode==='run')return;
 entry=String(s.minutes);replaceEntry=true;
 displayEntry();openSheet('keypad');
};
function enterMinute(key){
 if(key==='Enter'){
  if(+entry){closeSheet();adjust(+entry);$('editTime').focus()}
  return;
 }
 if(key==='Backspace')entry=entry.slice(0,-1);
 else if(/^\d$/.test(key)){
  if(replaceEntry||entry==='0')entry='';
  if(entry.length<2)entry+=key;
 }else return;
 replaceEntry=false;displayEntry();
}
$('numPad').onclick=e=>{
 const b=e.target.closest('button');
 if(b)enterMinute(b.id==='erase'?'Backspace':b.id==='acceptTime'?'Enter':b.textContent);
};
document.addEventListener('keydown',e=>{
 if(currentSheet!=='keypad'||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Enter'&&e.target.closest('#numPad'))return;
 if(/^(\d|Backspace|Enter)$/.test(e.key)){e.preventDefault();enterMinute(e.key)}
});
presets.forEach(b=>b.onclick=()=>adjust(parseInt(b.textContent)));
$('go').onclick=()=>{
 if(s.mode!=='run')return start();
 tick();
 if(s.mode!=='run'||s.interrupted)return;
 if(s.watch)win();
 else openSheet('stop');
};
$('confirm').onclick=()=>{tick();if(s.mode==='run')lose()};
$('useShield').onclick=()=>{
 tick();
 if(s.mode!=='run'||recovery().left||!progress().shields)return;
 const previous=s;
 s={...s,shields:s.shields-1,mode:'idle',interrupted:false};
 if(!save()){s=previous;screen();$('paymentError').hidden=false;return}
 stopDuo();save();closeSheet();update();
};
const servicePrices={shields:12,reset:18};
function renderService(id){
 const servicePrice=servicePrices[id];
 const reset=id==='reset',button=$(reset?'resetPay':'shieldPay');
 $('stockCount').textContent=progress().shields;
 $('resetCount').textContent=progress().deaths;
 const short=servicePrice-balance();
 button.disabled=!!recovery().left||(reset&&progress().deaths===0)||short>0;
 button.innerHTML=recovery().left?t('healFirst'):t(reset?'resetAction':'buyOne')+' '+coinIcon+servicePrice;
 $('funds').textContent=t('walletLabel')+' · '+balance();
 if(short>0)$('funds').textContent+=' · '+t('need')+' '+short;
}
function pay(id){
 const servicePrice=servicePrices[id];
 if(recovery().left||currentSheet!==id||balance()<servicePrice)return;
 const reset=id==='reset';
 if(reset&&!progress().deaths)return;
 const previous=s;
 s={...s,spent:s.spent+servicePrice};
 if(reset){s.deaths=0;s.resetAt=Math.max(Date.now(),(progress().resetAt||0)+1)}
 else s.shields++;
 if(!save()){s=previous;$('paymentError').hidden=false;return}
 closeSheet();showBalance();
 if(!reset)effect('buy');
 if(shopping)choose(selection);
}
$('shieldButton').onclick=()=>openSheet('shields');
$('deathButton').onclick=()=>openSheet('reset');
$('shieldPay').onclick=()=>pay('shields');
$('resetPay').onclick=()=>pay('reset');
document.querySelectorAll('.cancel').forEach(el=>el.onclick=closeSheet);
const tabPages=['options','report','profile','friends','friendProfile'];
function syncNavigation(){
 const isTab=tabPages.includes(currentSheet);
 const page=isTab?currentSheet:$('planner').open?'planner':shopping?'shop':'home';
 document.body.dataset.page=['friends','friendProfile'].includes(page)?'profile':page;
 document.querySelector('main').inert=!!currentSheet||$('planner').open;
 $('navigation').inert=!!currentSheet&&!isTab;
 $('overlay').classList.toggle('tabPage',isTab);
 document.querySelector('.sheet').setAttribute('aria-modal',String(!isTab));
 for(const button of $('navigation').children){
  if(button.dataset.page===document.body.dataset.page)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 }
}
window.addEventListener('murtimeAgenda',e=>{
 if(['today','deadlines'].includes(e.detail))navigate('planner',e.detail);
});
function navigate(page,view){
 if($('navigation').inert||$('pEditor').open)return;
 if(currentSheet)closeSheet();
 planner.close();
 if(shopping&&page!=='shop')exitShop()
 if(page==='planner')planner.show(view);
 else if(page==='shop'){if(!shopping)openShop()}
 else if(tabPages.includes(page))openSheet(page);
 else syncNavigation();
}
for(const button of $('navigation').children)button.onclick=()=>navigate(button.dataset.page);
const palette=['#bce8d1','#bcdffd','#e1cffb','#ffc9d4','#ffdbac','#f6eb9f'];
const intro=$('intro');
let color=0,editingMember=false,asked=false;
const memberMode=()=>!!accountUid&&!testing&&s.cloudSource?.uid===accountUid;
function ownProfile(){
 return memberMode()?s.member:s.guestProfile;
}
function avatar(skin){
 return icon(Object.hasOwn(coats,skin)?skin:'ginger','skin');
}
function identity(target,data,fallback){
 target.replaceChildren();
 target.style.backgroundColor=palette[data?.color]||palette[0];
 const picture=document.createElement('div');
 picture.innerHTML=avatar(data?.skin);picture.classList.toggle('ghostCat',!!data?.remaining);
 target.append(picture);
 for(const [tag,text] of [['strong',data?.name||fallback],['b',data?.kind?t(data.kind):''],['span',data?.bio]]){
  if(!text)continue;
  const el=document.createElement(tag);el.textContent=text;target.append(el);
 }
}
function weekMask(history,last){
 if(!last)return 0;
 const end=new Date(last+'T12:00:00');
 let mask=0;
 for(let i=0;i<7;i++)if(history[key(dateAt(end,-i))]?.[1])mask|=1<<i;
 return mask;
}
function liveStreak(data){
 return data.last>=key(dateAt(new Date(),-1))?data.streak:0;
}
// Keep each person's rolling seven-day activity on the same local calendar.
function activeDays(last,week){
 if(!last||!Number.isInteger(week))return 0;
 const end=new Date(last+'T12:00:00');
 let count=0;
 for(let n=0;n<7;n++){
  const diff=Math.round((end-dateAt(new Date(),-n))/86400000);
  if(diff>=0&&diff<7&&(week&(1<<diff)))count++;
 }
 return count;
}
function comparison(data){
 const box=document.createElement('section');
 box.className='compareStudy';
 const add=(parent,tag,content)=>{
  const child=document.createElement(tag);child.textContent=content;parent.append(child);return child;
 };
 add(box,'h3',t('compareStudy'));
 const people=add(box,'div','');people.className='compareNames';
 for(const [name,skin] of [[t('compareYou'),progress().wearing.skin],[data.name,data.skin]]){
  const card=add(people,'div','');
  card.innerHTML=avatar(skin);add(card,'b',name);
 }
 const history=studyHistory();
 const studied=Array.from({length:7},(_,i)=>history[key(dateAt(new Date(),-i))]?.[1]>0).filter(Boolean).length;
 const metrics=[
  ['compareTotal',minutesEarned(),data.minutes,duration],
  ['inARow',Number($('streakValue').textContent),liveStreak(data),String],
  ['compareDays',studied,activeDays(data.last,data.week),String,7]
 ];
 for(const [label,a,b,fmt,limit] of metrics){
  if(!Number.isFinite(b)||label==='compareDays'&&data.week==null)continue;
  const row=add(box,'div','');row.className='compareMetric';
  add(row,'b',fmt(a));add(row,'span',t(label));add(row,'b',fmt(b));
  for(const n of [a,b]){
   const track=add(row,'div','');track.setAttribute('aria-hidden','true');
   add(track,'i','').style.width=(100*n/(limit||Math.max(1,a,b)))+'%';
  }
 }
 return box;
}
function profileStats(el,data){
 el.replaceChildren();
 if(!data)return;
 const box=document.createElement('div');
 box.className='catStats';
 for(const [label,value] of [[t('inARow'),'🔥 '+liveStreak(data)],[t('deaths'),'👻 '+(data.deaths??'—')]]){
  const tile=document.createElement('div'),num=document.createElement('strong');
  num.textContent=value;tile.append(num,label);box.append(tile);
 }
 el.append(el.id==='peerStats'?comparison(data):box);
 if(data.remaining){
  const warning=document.createElement('p');warning.className='catLost';
  warning.textContent=t('catLost')+' · '+t('revival')+' '+duration(data.remaining);
  el.append(warning);
 }
 if(data.week==null)return;
 const days=document.createElement('div'),end=new Date(data.last+'T12:00:00');
 const label=document.createElement('strong');
 label.className='weekTitle';label.textContent=t('weekCats');
 el.append(label);
 days.className='catDays';days.setAttribute('aria-label',t('weekCats'));
 for(let i=6;i>=0;i--){
  const date=dateAt(new Date(),-i),day=document.createElement('div'),mark=document.createElement('b');
  const diff=Math.round((end-date)/86400000);
  const done=diff>=0&&diff<7&&(data.week&(1<<diff));
  mark.textContent=done?'✓':date.getDate();
  if(i===0)day.setAttribute('aria-current','date');
  day.title=key(date);day.classList.toggle('studied',!!done);
  day.append(date.toLocaleDateString(s.lang,{weekday:'short'}),mark);days.append(day);
 }
 el.append(days);
}
function renderProfile(){
 const skin=progress().wearing.skin;
 const cat=itemName([...catalog.skin,giftSet.skin].find(item=>item[0]===skin)||catalog.skin[0]);
 const history=studyHistory(),last=Object.keys(history).filter(d=>history[d][1]>0).sort().pop()||'';
 const data={...ownProfile(),skin,last,week:weekMask(history,last),deaths:progress().deaths,remaining:recovery().left,streak:Number($('streakValue').textContent)};
 identity($('profileHero'),data,cat);profileStats($('myStats'),data);
}
function syncProfile(){
 if(!memberMode()||cloudStatus!=='synced')return;
 const profile=progress();
 // Omit empty optional slots so rooms with the original four slots remain compatible.
 const home=catHouse.shareLayout(profile.room);
 for(const k of Object.keys(home)){
  if(!home[k]&&!['corner','sill','wall','floor'].includes(k))delete home[k];
 }
 friends.shareHome({...profile.wearing,...home});
 if(!s.member)return;
 const {name,bio,kind,color}=s.member;
 const history=studyHistory();
 const last=Object.keys(history).filter(day=>history[day][1]>0).sort().pop()||'';
 friends.share({name,bio,kind,color,skin:progress().wearing.skin,
  streak:Number($('streakValue').textContent),minutes:minutesEarned(),last,week:weekMask(history,last),deaths:profile.deaths,remaining:recovery().left});
}
function chooseColor(i){
 color=i;
 $('profilePreview').style.backgroundColor=palette[i];
 Array.from($('colors').children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
}
function setupProfile(){
 editingMember=!!memberMode();
 const data=ownProfile()||s.guestProfile;
 $('welcome').hidden=true;$('profileForm').hidden=false;
 intro.setAttribute('aria-labelledby','setupTitle');
 $('sharingNote').textContent=t(editingMember?'profileNote':'guestNote');
 $('personName').value=data?.name||'';
 $('personBio').value=data?.bio||'';
 $('personKind').value=data?.kind||'another';
 $('profilePreview').innerHTML=avatar(progress().wearing.skin);
 $('colors').replaceChildren(...palette.map((value,i)=>{
  const b=document.createElement('button');
  b.type='button';b.style.backgroundColor=value;
  b.setAttribute('aria-label',t('profileColor')+' '+(i+1));
  b.onclick=()=>chooseColor(i);return b;
 }));
 chooseColor(data?.color||0);
 if(!intro.open)intro.showModal();
 intro.scrollTop=0;$('colors').children[color].focus({preventScroll:true});
}
function finishIntro(){
 s.introDone=true;
 if(editingMember)s.memberAsked=true;
 if(!save())return alert(t('saveError'));
 intro.close();renderProfile();syncProfile();
}
$('profileForm').onsubmit=e=>{
 e.preventDefault();
 const name=$('personName').value.trim();
 if(!name){$('personName').focus();return}
 if(editingMember!==!!memberMode())return setupProfile();
 s[editingMember?'member':'guestProfile']={name,bio:$('personBio').value.trim(),
  kind:$('personKind').value,color,updated:Date.now()};
 finishIntro();
};
$('deferProfile').onclick=finishIntro;
$('editProfile').onclick=setupProfile;
$('asGuest').onclick=()=>{if(!accountEmail)setupProfile()};
$('joinGoogle').onclick=()=>$('googleButton').click();
intro.oncancel=e=>{e.preventDefault();if($('welcome').hidden)finishIntro();else setupProfile()};
function onboarding(){
 if(testing||s.mode==='run'||$('pEditor').open||$('planner').open)return;
 if(memberMode()&&cloudStatus==='synced'){
  if(!s.member&&!s.memberAsked&&!asked){asked=true;setupProfile()}
  else if(intro.open&&!$('welcome').hidden)intro.close();
  return;
 }
 if(!s.introDone&&!s.cloudSource&&!accountEmail&&!intro.open&&!currentSheet&&!shopping){
  $('welcomeCat').innerHTML=avatar('ginger');
  $('profileForm').hidden=true;$('welcome').hidden=false;
  intro.showModal();$('introTitle').focus({preventScroll:true});
 }
}
$('friendsButton').onclick=$('openFriends').onclick=()=>navigate('friends');
$('addFriend').onclick=()=>{
 navigate('friends');
 if(!$('friendTools').hidden)$('friendCode').focus();
};
$('friendsBack').onclick=()=>openSheet('profile');
$('peerBack').onclick=()=>openSheet('friends');
$('friendLogin').onclick=()=>{openSheet('profile');if(!accountEmail)$('googleButton').click()};
function profileBack(){
 if(currentSheet==='friendProfile')openSheet('friends');
 else if(currentSheet==='friends')openSheet('profile');
 else closeSheet();
}
function closeSheet(){
 if(s.interrupted&&currentSheet==='stop')return;
 $('overlay').hidden=true;currentSheet='';
 syncNavigation();
}
function openSheet(id){
 speech.dismiss();
 if(id==='stop')planner.close();
 currentSheet=id;
 if(id==='options'){$('options').prepend($('account'));renderAccount();$('redeem').reset();promoMessage('')}
 if(id==='profile'){friends.render();$('profile').append($('account'));renderAccount();renderProfile()}
 if(id==='friends')friends.render();
 if(id==='report'){selectedDate=null;stats()}
 if(id==='streak')updateStreak();
 const forced=id==='stop'&&s.interrupted;
 $('paymentError').hidden=true;
 $('close').hidden=forced;
 $('heading').textContent=t(forced?'interrupted':id);
 $('funds').hidden=id!=='shields'&&id!=='reset';
 if(!$('funds').hidden)renderService(id);
 if(id==='stop'){
  $('stay').hidden=forced;
  const canShield=!recovery().left&&progress().shields>0;
  $('useShield').hidden=!canShield;
  $('remaining').textContent='× '+progress().shields;
  $('warning').textContent=t(recovery().left?'recoveryWarning':canShield?'shieldWarning':'warning');
  $('confirm').textContent=t(canShield?'noShield':'confirm');
 }
 [...tabPages,'stop','reset','shields','wipe','plan','keypad','admin','streak'].forEach(item=>$(item).hidden=item!==id);
 $('overlay').hidden=false;document.querySelector('.sheet').scrollTop=0;syncNavigation();$(forced?'useShield':'close').focus();
}
$('clearProgress').onclick=()=>{if(s.mode!=='run')openSheet('wipe')};
$('wipeConfirm').onclick=()=>{
 if(currentSheet!=='wipe'||s.mode==='run'||accountEmail)return;
 const previous=s;
 const {lang,theme,minutes,sound,ambience,awake,shareTask,strict,breaks,interval,pauseLength,playful}=s;
 s={...defaults(),introDone:true,guestProfile:s.guestProfile,lang,theme,minutes,sound,ambience,awake,shareTask,strict,breaks,interval,pauseLength,playful};
 if(!save()){s=previous;$('paymentError').hidden=false;return}
 cacheTasks(null);taskSync.disconnect();
 category='skin';selection=null;
 $('shelf').replaceChildren();
 document.body.classList.remove('fall');
 closeSheet();update();
 $('go').focus();
};
$('overlay').onclick=e=>{if(e.target===$('overlay'))closeSheet()};
$('close').onclick=$('stay').onclick=closeSheet;
window.back=()=>{if(intro.open)return false;if(currentSheet){profileBack();return true}if(planner.back())return true;if(shopping){exitShop();return true}if(inside){leaveRoom();return true}return false};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('pEditor').open)window.back();
});
function showVolume(){
 $('ambience').disabled=!s.sound;
 $('volumeValue').textContent=s.ambience+'%';
}
$('ambience').oninput=()=>{
 s.ambience=+$('ambience').value;
 showVolume();audioReady();syncAudio();
};
$('ambience').onchange=save;
opts.forEach(k=>$(k).onchange=()=>{
 s[k]=$(k).checked;
 if(k==='shareTask'){
  if(!save()){s[k]=$(k).checked=false;alert(t('saveError'))}
  friends.publish();return;
 }
 if(k==='sound'){if(!s.sound)stopReaction();showVolume();audioReady();syncAudio()}save();
});
function resume(){
 if(document.hidden)return;
 syncTime();tick();summary();screen();
 if(currentSheet==='report')stats();
}
function leave(){
 mix(audio,null,false,0);
 const ms=left();
 if(!window.murDesktop&&s.mode==='run'&&s.strict&&(s.watch||ms>0)&&!s.awayUntil&&!s.interrupted){
  const phase=s.watch?{}:phaseAt(ms);
  if(phase.rest)s.awayUntil=s.end-ms+phase.remaining;
  else s.interrupted=true;
  save();
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else resume()});
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',resume);
window.addEventListener('storage',e=>{
 if(testing||e.key!=='mur')return;
 s=Object.assign(defaults(),load());closeSheet();if(shopping)exitShop();translate();update();resume();
});
// Safari requires a user gesture to start or resume Web Audio.
document.addEventListener('click',()=>{audioReady();syncAudio()},true);
window.addEventListener('online',syncAudio);
// Only completed study minutes count toward the next earned coin.
const minutesEarned=()=>Object.values(studyHistory()).reduce((sum,row)=>sum+row[0],0);
// Each device carries partial stopwatch minutes. Never pay timer rates for them.
function watchTotal(){
 return s.watchMs+(testing?0:otherDevices.reduce((n,d)=>n+watchPart(d),0));
}
function watchPart(d){
 return Number.isSafeInteger(d?._watchMs)&&d._watchMs>0?d._watchMs:0;
}
function rewardTimes(){
 let watch=s.watchMs,credited=Math.floor(watch/minute);
 if(!testing)for(const d of otherDevices){
  const n=watchPart(d);
  watch+=n;credited+=Math.floor(n/minute);
 }
 return {timer:Math.max(0,minutesEarned()-credited),watch};
}
const balance=()=>{
 const p=progress(),times=rewardTimes();
 return Math.max(0,Math.floor(times.timer/30)+Math.floor(times.watch/(120*minute))+p.bonusCoins-p.spent-Object.values(p.purchases).reduce((sum,n)=>sum+n,0));
};
const coinIcon='<svg aria-hidden="true" class="money"><use href="#coin"/></svg>';
const owned=item=>testing||item[1]===0 || Object.prototype.hasOwnProperty.call(progress().purchases,item[0]);
const itemName=item=>item[2+languages.indexOf(s.lang)];
let greetOnExit=false,shopping=false,category='skin',selection=null,previewNight=null;
function showBalance(){
 const amount=balance();
 $('balance').textContent=amount;
 $('deaths').textContent=progress().deaths;
 $('deathButton').setAttribute('aria-label',t('deaths')+' · '+progress().deaths);
 $('stock').textContent=progress().shields;
 $('shieldButton').setAttribute('aria-label',t('shields')+' · '+progress().shields);
 $('wallet').setAttribute('aria-label',t('shop')+' · '+t('coin')+' '+amount);
 const times=rewardTimes(),rate=s.watch?120:30;
 $('earning').querySelector('span').textContent=t(s.watch?'watchReward':'reward');
 const rem=(s.watch?Math.floor(times.watch/minute):times.timer)%rate;
 $('earned').style.width=100*rem/rate+'%';
 $('portion').textContent=rem+'/'+rate;
}
function syncTime(){
 const d=new Date(), h=d.getHours();
 room.clock(d);
 const scheduled=s.theme==='auto'?(h<6||h>=18):s.theme==='dark';
 const night=previewNight===null?scheduled:previewNight;
 if(document.body.classList.contains('night')!==night||!document.body.dataset.lighting){
  document.body.classList.toggle('night',night);
  document.body.dataset.lighting=night?'night':'day';
  document.querySelector('meta[name="theme-color"]').content=night?'#142044':'#a6dcf0';
 }
 syncAudio();
 $('lighting').setAttribute('aria-label',t(night?'dayView':'nightView'));
 if(lastDay!==key(d)){summary();if(currentSheet==='report')stats()}
}
// Animate real SVG nodes on the stage. Shop thumbnails reference the static originals.
function setScene(place){
 const stage=$('newScene');
 if(stage.dataset.place===place)return;
 const meadow=place==='meadow';
 $('baseLayer').style.display=meadow?'':'none';
 $('flowers').style.display=meadow?'':'none';
 stage.dataset.place=place;
 document.body.classList.toggle('inCabin',place==='cabin');
 stage.replaceChildren();
 if(meadow)return;
 const scene=$(place).cloneNode(true);
 scene.removeAttribute('id');
 scene.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
 stage.append(scene);
 if(place==='city'){
  const lights=$('stringLights').cloneNode(true);
  lights.removeAttribute('id');
  stage.append(lights);
 }
}
let inside=true,compact=false,visitor=null,partner=null;
let editingRoom=false;
const drafts=new Map();
const room=catHouse.create({edit:editPiece,leave:()=>leaveRoom(),t,sound:playGuitar,change:syncAudio});
const roaming=createRoaming({
 eligible:force=>inside&&!visitor&&!shopping&&!s.interrupted&&!recovery().left&&
  (force||!testing&&s.playful&&!reducedMotion.matches)&&
  (s.mode==='idle'||s.mode==='run'&&!document.body.classList.contains('resting'))&&
  !$('kitten').dataset.reaction,
 home:()=>catHouse.layout(progress().room),
 quiet:()=>speech.dismiss()
});
function setRoomControls(expanded){
 document.body.classList.toggle('roomExpanded',expanded);
 $('houseTimer').setAttribute('aria-expanded',String(expanded));
}
$('houseTimer').onclick=()=>setRoomControls(!document.body.classList.contains('roomExpanded'));
$('decorate').onclick=()=>{if(!visitor)openShop(true)};
$('housePan').addEventListener('click',()=>{if(inside&&!shopping)setRoomControls(false)});
function editPiece(id,point){
 if(!shopping||!editingRoom||category!=='interior'||visitor)return;
 const item=catHouse.items.find(i=>i[0]===id);
 if(!item)return;
 if(point){
  if(owned(item)&&!recovery().left){
   const previous=s;
   s={...s,room:{...s.room,...catHouse.arrange(progress().room,id,point)}};
   if(!save()){s=previous;dress(progress().wearing);$('purchase').textContent=t('error');return}
   syncProfile();
  }else drafts.set(id,point);
 }
 if(!$('shelf').querySelector('[data-id="'+id+'"]'))$('roomFilter').value='';
 selectDecor(item,false);
}
function selectDecor(item,center=true){
 const id=item[0],base=catHouse.baseId[id]||'';
 selection=item;openColors=base;
 showSection('interior',true);
 if(center)room.focus(id);
 const node=$('shelf').querySelector('[data-id="'+id+'"]');
 const first=base?$('shelf').querySelector('[data-id="'+base+'"]'):node;
 if(first)first.scrollIntoView({block:base?'center':'nearest'});
 if(base){
  const last=catHouse.variants[base].at(-1);
  $('shelf').querySelector('[data-id="'+last+'"]')?.scrollIntoView({block:'nearest'});
 }
 node?.scrollIntoView({block:'nearest'});
}
function decorateRoom(){
 if(!visitor&&!shopping)openShop(true);
}
let zoomIndex=0;
function scaleScene(){
 const factor=compact&&!shopping?[1,1.15,1.3][zoomIndex]:1;
 $('sceneZoom').querySelector('span').textContent=factor+'×';
 $('sceneZoom').hidden=inside||shopping;
 if(inside)return;
 for(const el of [$('vista'),$('flowers')]){
  el.setAttribute('preserveAspectRatio',compact?'xMidYMid slice':'none');
  el.setAttribute('viewBox',[(420-420/factor)/2,(480-480/factor)/2,420/factor,480/factor].join(' '));
 }
}
$('sceneZoom').onclick=()=>{zoomIndex=(zoomIndex+1)%3;scaleScene();placePair()};
function toggleCompact(){
 if(shopping||visitor&&!visitor.id)return;
 compact=!compact;
 setRoomControls(false);
 speech.dismiss();
 dress(progress().wearing);
 const target=$(compact?'fullHome':'compactHome');
 target.focus({preventScroll:true});
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const side=matchMedia('(orientation:landscape)').matches;
 const timing={duration:255,easing:'cubic-bezier(.22,.8,.25,1)'};
 for(const el of [document.querySelector('.panel'),$('houseTimer'),$('houseBar'),$('navigation')]){
  if(el.getClientRects().length)el.animate([
   {opacity:0,translate:side?'26px 0':'0 22px',scale:'.96'},
   {opacity:1,translate:'0 0',scale:'1'}],timing);
 }
 $('housePan').parentElement.animate([{opacity:.76},{opacity:1}],timing);
}
$('compactHome').onclick=$('fullHome').onclick=toggleCompact;
$('quickDecor').onclick=decorateRoom;
function playGuitar(){
 if(!s.sound||recovery().left)return;
 audioReady();
 if(!audio)return;
 // Stagger the strings and decay their overtones faster than the fundamental.
 const notes=[[130.81,164.81,196,261.63,329.63],[110,164.81,220,261.63,329.63],[98,146.83,196,246.94,392]];
 notes[Math.floor(Math.random()*notes.length)].forEach((hz,i)=>{
  const start=audio.currentTime+.043*i;
  [1,2,3,5].forEach(n=>{
   const tone=audio.createOscillator(),gain=audio.createGain();
   tone.frequency.value=hz*n;
   gain.gain.setValueAtTime(0,start);
   gain.gain.linearRampToValueAtTime(.055/n,start+.005);
   gain.gain.exponentialRampToValueAtTime(.00001,start+2.2/Math.sqrt(n));
   tone.connect(gain).connect(audio.destination);
   tone.start(start);tone.stop(start+2.3);
  });
 });
}
// The second kitten uses its own SVG definitions and CSS scope. Both
// kittens share the same room coordinates even when the viewport pans.
const otherCat=document.createElement('div');
otherCat.id='otherCat';otherCat.inert=true;otherCat.setAttribute('aria-hidden','true');
const shadow=otherCat.attachShadow({mode:'open'});
const restingStage=$('catStage').cloneNode(true);
let peerTimeout;
function reactPair(reaction){
 if(!visitor?.id||shopping)return;
 if(visitor.dead)return;
 const node=shadow.getElementById('kitten');
 if(!node)return;
 clearTimeout(peerTimeout);
 node.dataset.reaction=reaction;
 peerTimeout=setTimeout(()=>delete node.dataset.reaction,reaction==='purr'?3000:960);
}
const livePair=createLivePair(t,{
 cat:mine=>mine?$('headPose'):shadow.getElementById('headPose'),
 react:reactPair
});
function placePair(){
 if(!visitor||shopping)return;
 const land=$('land'),pan=$('housePan'),cat=$('catStage');
 if(!inside){
  const scene=$('scene').getBoundingClientRect(),box=land.getBoundingClientRect();
  const w=Math.min(scene.width*.57,scene.height*.74),h=w*480/420;
  const dx=w*.37*(visitor.host?-1:1),top=scene.height*.88-h*.84;
  const left=(scene.width-w)/2;
  for(const [k,v] of Object.entries({x:left+dx+scene.left-box.left,y:top+scene.top-box.top,width:w,height:h}))cat.setAttribute(k,v);
  Object.assign(otherCat.style,{left:left-dx+'px',top:top+'px',width:w+'px',height:h+'px'});
  return;
 }
 const matrix=land.getScreenCTM();
 if(!matrix?.a)return;
 const scale=Math.min(1,pan.clientWidth/matrix.a/440);
 const host=visitor.host;
 const seat=large=>({x:500+(large?-86:106)*scale,y:large?440:460,w:(large?306:254)*scale});
 const a=seat(host),b=seat(!host);
 for(const [k,v] of Object.entries({x:a.x-a.w/2,y:a.y-a.w*400/420,width:a.w,height:a.w*480/420}))cat.setAttribute(k,v);
 const rect=pan.getBoundingClientRect();
 const x=matrix.e-rect.left+pan.scrollLeft+(b.x-b.w/2)*matrix.a;
 const y=matrix.f-rect.top+(b.y-b.w*400/420)*matrix.d;
 Object.assign(otherCat.style,{left:x+'px',top:y+'px',width:b.w*matrix.a+'px',height:b.w*480/420*matrix.d+'px'});
}
const pairObserver=new ResizeObserver(placePair);
pairObserver.observe($('housePan'));pairObserver.observe($('scene'));
function renderPartner(inRoom){
 if(roaming.active)return;
 if(!visitor||shopping){
  otherCat.remove();
  if(!inRoom)for(const [k,v] of Object.entries({x:0,y:0,width:'100%',height:'100%'}))$('catStage').setAttribute(k,v);
  if(inRoom&&!shopping)roaming.restore();
  else if(inRoom)for(const [k,v] of Object.entries({x:320,y:115,width:346,height:396}))$('catStage').setAttribute(k,v);
  return;
 }
 if(!shadow.firstChild){
  for(const name of ['style','shop']){
   const link=document.querySelector('link[href="'+name+'.css"]').cloneNode();
   shadow.append(link);
  }
  const frame=document.createElement('div'),land=$('land').cloneNode(false);
  land.removeAttribute('style');land.setAttribute('viewBox','0 0 420 480');
  land.append($('land').querySelector('defs').cloneNode(true),restingStage);
  land.querySelector('#rug').remove();
  land.querySelector('#kitten').removeAttribute('tabindex');
  land.querySelector('defs').append($('paw').cloneNode(true));
  frame.append(land);shadow.append(frame);
  const css=document.createElement('style');
  css.textContent='*{pointer-events:none!important}#kitten[data-reaction=meow]{animation:peerJump .8s}#kitten[data-reaction=sneeze] #head{animation:achoo .72s}@keyframes peerJump{45%{transform:translateY(-28px)}}#land{position:static!important;display:block;width:100%!important;height:100%!important;transform:none!important}div{width:100%;height:100%}#butterfly,#joy,div:not([data-mode=idle]) #book{display:none!important}[data-mode=dead]{filter:grayscale(1)}';
  shadow.append(css);
 }
 const outfit={};
 for(const [key,list] of Object.entries(catalog)){
  const id=visitor.home[key];
  outfit[key]=list.some(i=>i[0]===id)||giftSet[key]?.[0]===id&&id?id:list[0][0];
 }
 const frame=shadow.querySelector('div');
 frame.dataset.mode=visitor.dead?'dead':s.mode==='run'?'run':'idle';
 applyLook(shadow,shadow.getElementById('land'),frame,outfit);
 if(!otherCat.isConnected)$('housePan').append(otherCat);
 placePair();
}
function enterRoom(guest=null){
 planner.close();closeSheet();speech.dismiss();
 inside=true;visitor=guest;setRoomControls(false);
 $('houseLabel').textContent=guest?guest.name:t('enterHouse');
 revealPlace();
 dress(progress().wearing);
 $(guest&&!guest.id?'leaveHouse':compact?'fullHome':'enterHouse').focus({preventScroll:true});
}
function revealPlace(){
 if(!reducedMotion.matches)$('land').animate([{opacity:.55},{opacity:1}],{duration:240,easing:'ease-out'});
}
function leaveRoom(backToPeer=true){
 revealPlace();
 speech.dismiss();
 const visited=visitor;
 inside=!!visited&&!visited.id;
 visitor=visited?.id&&partner?partner:null;
 dress(progress().wearing);
 if(visited&&!visited.id&&backToPeer){openSheet('friendProfile');friends.render()}
 else $(compact?'fullHome':'enterHouse').focus({preventScroll:true});
}
$('enterHouse').onclick=()=>inside?leaveRoom():enterRoom(s.duo?partner:null);
$('leaveHouse').onclick=()=>leaveRoom();
function applyLook(root,land,container,{skin,hat,suit}){
 const byId=id=>root.getElementById(id);
 container.classList.toggle('dressed',suit!=='classic');
 land.dataset.skin=skin;
 fitClothes(land,suit,hat);
 for(const side of ['leftEye','rightEye'])byId(side).setAttribute('href','#'+eyeId(skin,side==='rightEye'));
 const colors=coats[skin];
 ['light','coat','shade','stripe','outline'].forEach((c,i)=>land.style.setProperty('--'+c,colors[i]));
 const [drop,width]=hatFit[hat]||[0,1];
 byId('wornHat').setAttribute('transform',`translate(210 ${drop}) scale(${width} 1) translate(-210 0)`);
 byId('wornHat').setAttribute('href',hat==='bare'?'':'#'+hat);
 byId('collar').style.display=suit==='classic'?'':'none';
}
function dress(outfit){
 if(roaming.active&&(!inside||shopping||visitor))roaming.stop();
 const preview=shopping&&category==='interior',inRoom=inside&&!shopping;
 document.body.classList.toggle('atHome',!shopping&&(compact||!!visitor&&!visitor.id));
 document.body.classList.toggle('outdoors',!inside&&!shopping);
 document.body.classList.toggle('fullRoom',inRoom&&!compact&&(!visitor||!!visitor.id));
 $('enterHouse').title=t(inRoom?'leaveHouse':'enterHouse');
 $('enterHouse').setAttribute('aria-label',$('enterHouse').title);
 $('houseLabel').textContent=visitor?.name||t('leaveHouse');
 document.body.classList.toggle('visiting',!!visitor&&!visitor.id);
 document.body.classList.toggle('together',!!visitor?.id);
 $('togetherBar').hidden=!visitor?.id||shopping;
 $('miniAdmin').hidden=!testing;
 if(visitor?.id)$('duoName').textContent=(s.watch?'⏱ ':'')+t('duoTitle')+' · '+visitor.name;
 if(visitor?.id)$('houseLabel').textContent=t('leaveHouse');
 if(inRoom&&visitor&&!visitor.host){
  const local=outfit;outfit={};
  for(const [key,list] of Object.entries(catalog)){
   const id=visitor.home[key];
   const valid=list.some(row=>row[0]===id)||(giftSet[key]&&giftSet[key][0]===id);
   outfit[key]=key==='place'?(valid?id:list[0][0]):local[key];
  }
 }
 let {skin,hat,suit,place}=outfit;
 if(inRoom||preview){
  if(place==='cabin')place='arctic';
  const profile=progress();
  let layout=inRoom&&visitor&&!visitor.host?visitor.home:catHouse.layout(profile.room);
  const id=preview?selection?.[0]:'';
  if(preview&&id&&!placed(profile,selection)){
   if(catHouse.fixed(id)){
    layout[selection[5]]=id;
    if(id==='deskKit')layout.writingDesk||='writingDesk';
   }
   else{
    const point=drafts.get(id)||catHouse.suggest(profile.room,id);
    layout=catHouse.layout({...profile.room,...catHouse.arrange(profile.room,id,point)});
   }
  }
  if(preview)$('spotCaption').textContent=t(editingRoom?'chooseSpot':'previewDecor');
  room.show(layout,preview?(editingRoom?'edit':'preview'):visitor?'guest':'owner',id,roaming.seatX);
 }else room.hide();

 applyLook(document,$('land'),document.body,{skin,hat,suit});
 renderPartner(inRoom||preview);
 setScene(place);scaleScene();syncAudio();
}
function icon(id,type=category){
 if(type==='skin'){
  const [,fur,,stripe,outline]=coats[id];
  const dark=['onyx','siam','cosmos'].includes(id);
  const muzzle=['onyx','tabby'].includes(id)?fur:id==='siam'?'#795345':'#fff5df';
  const markings={
   truffle:'<path d="M13 49Q34 61 46 32Q50 19 54 32Q66 61 87 49Q82 76 50 77Q18 76 13 49" fill="#fff5df" stroke="none"/><path d="M24 34L33 30M76 34L67 30" stroke="#efbe93" stroke-width="4"/>',
   lyolik:'<path d="M35 19L41 33L40 18M46 16L50 36L54 16M61 18L59 33L66 19M14 35L28 42L12 41M86 35L72 42L88 41M12 47L26 53L12 52M88 47L74 53L88 52" fill="#8c4526" stroke="none"/><path d="M14 55Q38 63 50 50Q62 63 86 55Q73 82 50 77Q23 76 14 55" fill="#fffaf1" stroke="none"/>',
   onyx:'<path d="M43 16Q34 21 40 32Q39 21 43 16M52 16Q44 18 49 34Q49 22 52 16M66 21Q57 19 56 33Z" fill="#fff0bd" stroke="none"/>',
   tiger:'<path d="M15 32L28 40L13 38M85 32L72 40L87 38M13 46L24 51L14 52M87 46L76 51L86 52" fill="#37232d" stroke="none"/>',
   calico:'<path d="M15 36Q24 20 44 18Q48 34 16 46M82 36Q73 18 57 18Q59 31 85 40" fill="#df7f31" stroke="none"/><path d="M82 36Q73 18 57 18Q59 31 85 40" fill="#44414b" stroke="none"/>',
   cosmos:'<path d="M41 20A10 10 0 1 0 59 20Q49 30 41 20" fill="#ffe373" stroke="none"/>',
   siam:'<ellipse cx="50" cy="48" rx="34" ry="23" fill="#805543" stroke="none"/>'
  };
  return `<svg class="art" aria-hidden="true" viewBox="0 0 100 85"><g stroke="${outline}" stroke-width="4">
  <path d="M13 36Q9 -5 18 6L35 17Q51 12 65 17L82 6Q91 -5 87 36C107 95 -7 95 13 36Z" fill="${fur}"/>
  <path d="M18 27L18 14L28 22M82 27L82 14L72 22" fill="#f89b8a" stroke="none"/>
  <path d="M36 19L39 27M50 17V28M64 19L61 27" stroke="${markings[id]&&id!=='tiger'?fur:stripe}" stroke-width="5"/>
  ${markings[id]||''}
  <ellipse cx="50" cy="60" rx="21" ry="12" fill="${muzzle}" stroke="none"/>
  <use href="#${eyeId(id)}" transform="translate(31 45) scale(.46)"/><use href="#${eyeId(id,true)}" transform="translate(69 45) scale(-.46 .46)"/>
  <path d="M47 52L50 55L53 52ZM42 58Q47 63 50 56Q53 63 58 58" fill="none" stroke="${dark?'#ffbaac':outline}" stroke-width="3"/>
  </g></svg>`;
 }
 const box={hat:'127 88 166 106',suit:'135 291 150 87',place:'0 62 420 310'}[type];
 return `<svg class="art" aria-hidden="true" viewBox="${box}" preserveAspectRatio="xMidYMid meet"><use href="#${id}"/>${id==='city'?'<use href="#stringLights"/>':''}</svg>`;
}
function priceMarkup([id,cost]){
 const old=regularPrice[id];
 return coinIcon+(old>cost?'<s>'+old+'</s> <b>'+cost+'</b>':cost);
}
function choose(item){
 selection=item;
 const caption=item?.[0]==='lyolik'?t('proud'):item?.[0]==='loveTee'?shirtPrint:'';
 $('giftCaption').textContent=caption;
 $('giftCaption').hidden=!caption;
 const decor=category==='interior';
 $('earning').hidden=!!caption||decor;
 $('decorTools').hidden=!decor;
 $('editDecor').setAttribute('aria-pressed',String(editingRoom));
 dress(decor?progress().wearing:{...progress().wearing,[category]:item?.[0]??progress().wearing[category]});
 if(!item){
  $('purchase').disabled=true;$('purchase').textContent=t('pickDecor');
  return;
 }
 const active=placed(progress(),item), cost=item[1], short=cost-balance();
 for(const b of $('shelf').querySelectorAll('button[data-id]'))b.setAttribute('aria-pressed',String(b.dataset.id===item[0]));
 const action=$('purchase');
 if(recovery().left){action.disabled=true;action.textContent=t('healFirst');return}
 action.disabled=active&&!decor||(!owned(item)&&short>0);
 if(item[0]==='deskKit'&&!active&&!progress().room.writingDesk?.id){
  action.disabled=true;action.textContent=t('requiresDesk');return;
 }
 const gear=category==='hat'||category==='suit';
 if(active)action.textContent=t(decor?'storeItem':gear?'equipped':'active');
 else if(decor&&owned(item)){
  action.textContent=t('placeItem')+' · '+itemName(item);
 }
 else if(owned(item))action.textContent=t(gear?'equip':'use')+' · '+itemName(item);
 else action.innerHTML=short>0?t('need')+' '+coinIcon+short:t('buy')+' '+priceMarkup(item);
}
function placed(profile,item){
 const id=item[0];
 return category!=='interior'?profile.wearing[category]===id:
  catHouse.fixed(id)?profile.room[item[5]]?.id===id:!!catHouse.position(profile.room,id);
}
$('roomFilter').onchange=()=>showSection('interior');
$('editDecor').onclick=()=>{
 editingRoom=!editingRoom;
 choose(selection);
};
$('collection').onclick=()=>{
 $('collection').setAttribute('aria-pressed',String($('collection').getAttribute('aria-pressed')!=='true'));
 showSection(category);
};
let openColors='';
function showSection(key,keepPosition=false){
 if(!keepPosition){
  openColors='';
  if(!reducedMotion.matches)$('shelf').animate([{opacity:.35,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:195,easing:'ease-out'});
 }
 const scroll=keepPosition?$('shelf').scrollTop:0;
 category=key;
 $('shelf').dataset.category=key;
 for(const btn of $('tabs').children)btn.setAttribute('aria-pressed',String(btn.dataset.key===key));
 $('shelf').replaceChildren();
 const profile=progress();
 const gift=(profile.giftUnlocked||(profile.pairUnlocked&&key!=='suit'))&&giftSet[key];
 const slot=$('roomFilter').value;
 const ownedOnly=$('collection').getAttribute('aria-pressed')==='true';
 let items=key==='interior'?catHouse.items.filter(i=>!slot||(slot==='furniture'?Object.hasOwn(catHouse.fittings,i[5])&&!['frame','door','mat','finish'].includes(i[5]):slot==='objects'?!catHouse.fixed(i[0])&&i[5]!=='wall':slot===i[5])).flatMap(item=>{
  const id=item[0],base=catHouse.baseId[id];
  if(!base)return [item];
  if(base!==id)return [];
  const group=catHouse.variants[base].map(k=>catHouse.items.find(i=>i[0]===k));
  if(base===openColors)return group;
  if(ownedOnly&&!group.some(owned))return [];
  return [group.find(i=>i===selection&&keepPosition)||group.find(i=>placed(profile,i))||group.find(owned)||item];
 }):catalog[key].filter(item=>![belgorod,belgorod2].includes(item)||profile.belgorodUnlocked||owned(belgorod)||owned(belgorod2));
 if(gift)items.unshift(gift);
 if(ownedOnly)items=items.filter(owned);
 if(!items.length){
  const empty=document.createElement('p');
  empty.textContent=t('noItems');$('shelf').append(empty);
 }
 for(const item of items){
  const [id,cost]=item, b=document.createElement('button'),active=placed(profile,item);
  b.dataset.id=id;
  b.classList.toggle('forSale',!owned(item));
  if(item===gift)b.className='giftItem';
  const price=active?'<span class="check">✓</span>':item===gift?t('gift'):owned(item)?t('owned'):priceMarkup(item);
  b.innerHTML=(key==='interior'?catHouse.thumb(item):icon(id))+'<span>'+itemName(item)+'</span><small>'+price+'</small>';
  b.setAttribute('aria-label',itemName(item)+' · '+(active?t('active'):item===gift?t('gift'):owned(item)?t('owned'):cost+' '+t('coin')));
  b.onclick=()=>key==='interior'?selectDecor(item):choose(item);
  const base=key==='interior'&&catHouse.baseId[id];
  if(base){
   const cell=document.createElement('div'),wheel=document.createElement('i');
   cell.className='paletteCell';
   wheel.className='rgb';wheel.setAttribute('aria-hidden','true');
   b.title=t('colorsHint');b.setAttribute('aria-expanded',String(openColors===base));
   b.append(wheel);cell.append(b);$('shelf').append(cell);
  }else $('shelf').appendChild(b);
 }
 const selected=keepPosition&&items.includes(selection)?selection:null;
 choose(selected||(key==='interior'?null:items.find(i=>placed(profile,i))||items[0]));
 const shelf=$('shelf'),active=shelf.querySelector('[aria-pressed=true]');
 shelf.scrollTop=keepPosition?scroll:gift||!active?0:Math.max(0,active.offsetTop+active.offsetHeight-shelf.clientHeight);

}
function openShop(edit=false){
 $('roomFilter').value='';
 drafts.clear();editingRoom=true;
 $('collection').setAttribute('aria-pressed','false');
 if(edit)category='interior';
 speech.dismiss();
 stopAct();
 shopping=true;
 document.body.classList.add('shopping');
 syncNavigation();
 $('wallet').disabled=true;
 $('store').hidden=false;
 $('tabs').replaceChildren();
 for(const key of [...Object.keys(catalog),'interior']){
  const b=document.createElement('button');
  b.dataset.key=key;b.textContent=t(key);b.onclick=()=>showSection(key);
  $('tabs').appendChild(b);
 }
 showSection(category);showBalance();syncTime();
 $('exitShop').focus({preventScroll:true});
}
function exitShop(){
 const spot=inside&&category==='interior'&&selection&&placed(progress(),selection)?selection[0]:'';
 shopping=false;previewNight=null;
 document.body.classList.remove('shopping');
 syncNavigation();
 $('store').hidden=true;
 $('wallet').disabled=false;
 dress(progress().wearing);syncTime();showStatus();
 if(spot&&compact)room.focus(spot);
 if(greetOnExit)greet();
 greetOnExit=false;
 $(inside?(compact?'leaveHouse':'enterHouse'):'wallet').focus({preventScroll:true});
}
$('wallet').onclick=()=>navigate('shop');
$('exitShop').onclick=exitShop;
$('lighting').onclick=()=>{previewNight=!document.body.classList.contains('night');syncTime()};
$('purchase').onclick=()=>{
 if(!shopping||!selection||recovery().left)return;
 const [id,cost]=selection;
 const decor=category==='interior',profile=progress();
 if(!decor&&profile.wearing[category]===id)return;
 const previous=s,buying=!owned(selection);
 if(buying){
  if(balance()<cost)return;
  s={...s,purchases:{...s.purchases,[id]:cost}};
 }
 if(category==='skin'&&id==='truffle')previousSkin=progress().wearing.skin;
 if(decor){
  const changes=catHouse.fixed(id)?catHouse.move(profile.room,selection[5],id):
   catHouse.arrange(profile.room,id,placed(profile,selection)?null:drafts.get(id)||catHouse.suggest(profile.room,id));
  if(selection[5]==='writingDesk'&&placed(profile,selection)&&profile.room.deskKit?.id)
   Object.assign(changes,catHouse.move(profile.room,'deskKit','deskKit'));
  drafts.delete(id);
  s={...s,room:{...s.room,...changes}};
 }else s={...s,wearing:{...profile.wearing,[category]:id},wearingAt:Date.now()};
 if(!save()){
  s=previous;
  $('purchase').textContent=t('error');return;
 }
 if(decor)syncProfile();
 if(buying)effect('buy');
 if(category==='skin')greetOnExit=id==='lyolik';
 showBalance();
 if(decor&&placed(profile,selection))selection=null;
 showSection(category,true);
};

const demos={
 roam:['Walk around the room','Прогулка по дому','Paseo por la casa'],
 sideStand:['Standing · side','Стоит боком','De pie · perfil'],
 sideWalk:['Walking · side','Идёт боком','Caminando · perfil'],
 duoWatch:['Together · stopwatch','Вместе · секундомер','Juntos · cronómetro'],
 duo:['Study together','Совместная учёба','Estudiar juntos'],
 shop:['Shop','Магазин','Tienda'],night:['Day / night','День / ночь','Día / noche'],
 speech:['Speech bubble','Реплика','Mensaje'],
 idle:['Idle','Ожидание','Espera'],run:['Focus','Фокус','Estudio'],
 wash:['Groom','Умывание','Aseo'],stretch:['Yawn','Зевок','Bostezo'],
 nap:['Nap','Дремота','Siesta'],rest:['Break','Перерыв','Descanso'],
 purr:['Purr','Мурчание','Ronroneo'],meow:['Meow','Мяуканье','Maullido'],sneeze:['Sneeze','Чихание','Estornudo'],
 win:['Success','Радость','Victoria'],dead:['Death','Гибель','Muerte'],
 buy:['Purchase sound','Звук покупки','Sonido de compra'],ring:['End sound','Звук конца','Sonido final']
};
const truffleSkin=catalog.skin.find(([id])=>id==='truffle');
let previousSkin='ginger';
$('tryTruffle').onclick=()=>{
 if(!testing)return;
 if(s.wearing.skin==='truffle')s.wearing.skin=previousSkin;
 else{previousSkin=s.wearing.skin;s.wearing.skin='truffle'}
 dress(progress().wearing);
 showTests();
};
function showTests(){
 if(!testing)return;
 const selected=s.wearing.skin==='truffle';
 $('tryTruffle').setAttribute('aria-pressed',String(selected));
 $('tryTruffle').textContent=(selected?'✓ ':'')+itemName(truffleSkin)+' · '+t(selected?'switchBack':'trySkin');
 $('demos').replaceChildren();
 for(const [id,names] of Object.entries(demos)){
  const b=document.createElement('button');
  b.textContent=names[languages.indexOf(s.lang)];
  b.dataset.demo=id;b.onclick=()=>demo(id);
  $('demos').append(b);
 }
 openSheet('admin');
}
function demo(id){
 if(!testing)return;
 audioReady();
 if(id==='buy')return effect('buy');
 if(id==='ring'){if(s.sound)ring();return}
 closeSheet();
 if(id==='speech')return speech.say();
 if(id==='shop')return openShop();
 if(id==='night'){
  s.theme=document.body.classList.contains('night')?'light':'dark';
  $('theme').value=s.theme;syncTime();return;
 }
 if(s.duo)stopDuo();
 stopAct();nextAct=0;phaseKey='';
 document.body.classList.remove('fall','resting');
 $('skipRest').hidden=true;
 s.watch=false;s.mode='idle';s.extensions={};s.awayUntil=0;s.interrupted=false;s.recovery=null;
 if(id==='duo'||id==='duoWatch')return startDuo({watch:id==='duoWatch',demo:true,id:'demo',name:['Milo','Мило','Milo'][languages.indexOf(s.lang)],
  host:true,at:Date.now(),minutes:25,home:{skin:s.wearing.skin==='snow'?'ginger':'snow',hat:'bare',suit:'classic'}});
 if(id==='dead')return lose();
 if(id==='win'){s.end=Date.now();return win()}
 if(id==='run')return start();
 if(actions.includes(id)||id==='rest'){
  // Restart eye and mouth keyframes even when testing two actions back to back.
  $('pet').getBoundingClientRect();
  s.playful=true;
  s.mode='run';
  if(id==='rest'){
   Object.assign(s,{minutes:10,breaks:true,interval:5,pauseLength:1,end:Date.now()+6*minute});
  }else{
   s.end=Date.now()+schedule(s).total*minute;
   actIndex=actions.indexOf(id);nextAct=Date.now();
  }
 }
 save();update();
 if(id==='roam'){if(!inside)enterRoom();roaming.begin(true)}
 if(id==='sideStand'||id==='sideWalk')profileMotion.show(id==='sideWalk');
 if(id==='meow'||id==='sneeze'||id==='purr')touchKitten(id);
}
$('adminButton').onclick=$('miniAdmin').onclick=showTests;
$('leaveAdmin').onclick=()=>location.reload();

// Keep a read-only snapshot for offline starts. Never send it as this device's edits.
let taskCache=null;
try{taskCache=JSON.parse(localStorage.getItem('mur.tasks.cache'))}catch{}
function cacheTasks(value){
 taskCache=value;
 try{
  if(value)localStorage.setItem('mur.tasks.cache',JSON.stringify(value));
  else localStorage.removeItem('mur.tasks.cache');
 }catch{} // The live records remain available if there is no storage space.
}
const taskSync=googleTasks.create({
 authorize:uid=>cloudAction.authorizeTasks(uid),
 enabled:()=>!testing,
 refresh:()=>planner.refresh(),
 render:renderGoogleTasks
});
$('gtConnect').onclick=()=>taskSync.connect();
$('gtSync').onclick=()=>taskSync.sync();
$('gtOff').onclick=()=>taskSync.disconnect();
$('gtReminder').onclick=()=>{
 planner.close();openSheet('options');
 $('gtPanel').scrollIntoView({block:'center'});
};
const friends=createFriends(t,{
 account:()=>({uid:testing?'':accountUid,status:cloudStatus}),
 retry:()=>{if(!testing&&accountUid&&cloudStatus!=='wrongProfile')cloudAction?.retry()},
 avatar,identity,duration,palette,
 visit:enterRoom,watch:()=>s.watch,closeDrawer:()=>planner.close(),
 available:()=>!testing&&s.mode!=='run'&&!$('intro')?.open&&!$('pEditor').open,
 start:startDuo,stats:profileStats,streak:liveStreak,
 checkVisit:(ids,profiles,links)=>{
  if(partner?.demo)return;
  if(partner&&!links.some(l=>l.duo?.id===partner.id)){
   if(visitor?.id===partner.id)visitor=null;
   livePair.close();partner=null;
   if(!shopping)dress(progress().wearing);
  }
  if(!visitor)return;
  if(!ids.includes(visitor.uid)){leaveRoom(false);return}
  const data=profiles.get(visitor.uid);
  if(data&&visitor.dead!==!!data.remaining){visitor.dead=!!data.remaining;renderPartner(inside&&!shopping)}
 },
 shareTask:()=>s.shareTask===true,
 focusing:()=>s.mode==='run'&&!s.interrupted,
 name:()=>ownProfile()?.name,
 view:()=>currentSheet,
 show:openSheet});
const planner=createPlanner({
 working:id=>{s.working=id;save()},
 onWorking:task=>friends.publish(testing?'':task?.title||''),
 onPageChange:syncNavigation,
 googleWrite:row=>taskSync.write(row),
 t,onComplete:()=>effect('task'),
 read:()=>({home:s.homeList,working:s.working,sources:[s.planner,taskSync.read(),
  !testing&&taskCache?.uid===s.cloudSource?.uid?taskCache?.rows:null]}),
 write(delta){
  const previous=s;
  const records={...s.planner,...delta};
  // Leave space for study history and rewards in the per-installation Firestore document.
  if(new Blob([JSON.stringify(records)]).size>640000)return false;
  s={...s,planner:records};
  if(save())return true;
  s=previous;return false;
 },
 selectHome(homeList){s.homeList=homeList;save()}
});
// Pick a fresh delay after each line. Speech is independent of the focus clock.
function createSpeech(){
 const bubble=$('speech'),text=bubble.querySelector('span');
 let mode='',next=0,hide=0,previous='';
 const idle=['invite','studyTogether','notebook','startSmall'];
 const focus=['keepGoing','greatWork','pace','progressLine','cheer','paws'];
 const choose=options=>options[Math.floor(Math.random()*options.length)];
 function position(){
  if(bubble.hidden)return;
  const scene=$('scene').getBoundingClientRect();
  const header=document.querySelector('header').getBoundingClientRect();
  const bar=$('houseBar').getBoundingClientRect();
  const space=Math.max(8,bar.bottom-scene.top+6,header.left>=scene.right-1?8:header.bottom-scene.top+7,
   $('working').getBoundingClientRect().bottom-scene.top+8);
  const head=$('head').getBoundingClientRect();
  const top=head.top-scene.top-13-bubble.offsetHeight;
  const x=head.left+head.width/2-scene.left,half=bubble.offsetWidth/2;
  const center=Math.max(half+8,Math.min(scene.width-half-8,x));
  bubble.style.left=center+'px';
  bubble.style.setProperty('--tip',Math.min(half-14,Math.max(14-half,x-center))+'px');
  bubble.style.top=Math.max(space,top)+'px';
 }
 function dismiss(){
  clearTimeout(hide);bubble.hidden=true;text.textContent='';
 }
 function schedule(first){
  clearTimeout(next);
  const [min,max]=mode==='idle'?(first?[10,26]:[80,180]):(first?[21,48]:[130,290]);
  next=setTimeout(say,(min+Math.random()*(max-min))*1000);
 }
 function say(){
  if(!mode)return;
  schedule(false);
  if(roaming.active||document.hidden||shopping||compact&&!inside||visitor||currentSheet||s.interrupted||document.querySelector('dialog[open]')||
     document.body.matches('.resting,.recovering')||['nap','relax','wake'].includes($('pet').dataset.act))return;
  const titles=mode==='idle'?planner.todayTitles():[];
  let line='';
  if(titles.length&&Math.random()<.65){
   const title=choose(titles).replace(/\s+/g,' ').trim();
   const chars=Array.from(title);
   const prefix=chars.slice(0,35).join('');
   const short=chars.length<=36?title:(prefix.replace(/\s+\S*$/,'')||prefix)+'…';
   line=t('todayLine').replace('{task}',()=>short);
  }
  if(!line||line===previous)line=choose((mode==='idle'?idle:focus).map(t).filter(x=>x!==previous));
  previous=line;
  dismiss();text.textContent=line;bubble.hidden=false;position();
  hide=setTimeout(dismiss,line.length>26?7500:5100);
 }
 function sync(){
  const current=document.body.dataset.mode;
  const active=current==='run'||current==='idle'?current:'';
  if(active===mode)return;
  mode=active;
  dismiss();clearTimeout(next);
  if(mode)schedule(true);
 }
 $('housePan').addEventListener('scroll',position,{passive:true});
 new ResizeObserver(position).observe($('scene'));
 window.addEventListener('resize',position);
 document.addEventListener('visibilitychange',dismiss);
 return {sync,say,dismiss};
}
const speech=createSpeech();
for(const tip of document.querySelectorAll('.mascot'))tip.innerHTML=avatar('ginger');
syncNavigation();
translate();
syncTime();
setInterval(syncTime,1000);
update();
resume();
connectAccount();
if(!firebaseConfig)onboarding();
else setTimeout(()=>{if(!accountEmail)onboarding()},2500);

if (window.MurtimeNative || window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) {
  document.getElementById('installHelp').hidden=true;
}
if (window.MurtimeNative) {
  offline=true;$('offlineState').textContent=t('offline');
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    offline=true;$('offlineState').textContent=t('offline');
  }).catch(()=>{});
}

})();
