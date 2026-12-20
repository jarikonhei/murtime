(function(){
"use strict";
const $=id=>document.getElementById(id);
const load=()=>{try{return JSON.parse(localStorage.getItem('mur')||'{}')}catch(e){return {}}};
let audio=null, wake=null, waiting=false;
$('screenRow').hidden=!navigator.wakeLock;
function audioReady(){
 if(!s.sound)return;
 try {
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!audio)audio=new AC();
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch(e){}
}
// Short effects are synthesized locally, including offline.
function effect(kind){
 if(!s.sound)return;
 audioReady();
 if(!audio)return;
 const now=audio.currentTime+.012;
 function voice(source,delay,length,volume,attack){
  const t=now+delay,g=audio.createGain();
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(volume,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+length);
  source.connect(g);g.connect(audio.destination);
  source.start(t);source.stop(t+length+.01);
 }
 if(kind==='meow'){
  // A rising nasal vowel that rounds off as the pitch falls.
  [1,.52,.28,.19,.09,.05].forEach((level,i)=>{
   const osc=audio.createOscillator(),n=i+1;
   osc.frequency.setValueAtTime(370*n,now);
   for(const [dt,hz] of [[.09,550],[.21,590],[.34,510],[.52,310]])
    osc.frequency.exponentialRampToValueAtTime(hz*n,now+dt);
   const gain=audio.createGain();
   gain.gain.setValueAtTime(0,now);
   gain.gain.linearRampToValueAtTime(.14*level,now+.09);
   gain.gain.linearRampToValueAtTime(.11*level/(1+i),now+.34);
   gain.gain.linearRampToValueAtTime(0,now+.53);
   osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.54);
  });
 }else if(kind==='sneeze'){
  const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*.45),audio.sampleRate);
  const data=buf.getChannelData(0);
  let last=0;
  for(let i=0;i<data.length;i++){
   const sample=Math.random()*2-1;
   data[i]=sample-last*.8;last=sample;
  }
  for(const [start,len,vol,attack] of [[0,.18,.026,.14],[.21,.43,.13,.012],[.27,.34,.055,.012]]){
   const noise=audio.createBufferSource();noise.buffer=buf;
   noise.playbackRate.value=.54;voice(noise,start,len,vol,attack);
  }
  const chirp=audio.createOscillator();
  chirp.frequency.setValueAtTime(780,now+.21);
  chirp.frequency.exponentialRampToValueAtTime(260,now+.38);
  voice(chirp,.21,.32,.12,.035);
 }else{
  const notes=kind==='start'?[392,523.25,659.25]:[987.77,1318.51];
  notes.forEach((hz,i)=>{
   const osc=audio.createOscillator();osc.frequency.value=hz;
   voice(osc,i*.105,.65,.135,.012);
  });
 }
}
let nextReaction='meow';
function touchNose(){
 if(s.mode==='dead'||$('pet').dataset.reaction)return;
 const reaction=nextReaction;
 nextReaction=reaction==='meow'?'sneeze':'meow';
 $('pet').dataset.reaction=reaction;
 setTimeout(()=>delete $('pet').dataset.reaction,740);
 effect(reaction);
}
$('nose').onclick=touchNose;
$('nose').onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)touchNose()}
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
 if(!navigator.wakeLock)return;
 if(document.hidden||s.mode!=='run'||!s.awake){
  if(wake){const old=wake;wake=null;await old.release().catch(()=>{});}
  return;
 }
 if(waiting||wake&&!wake.released)return;
 waiting=true;
 try{wake=await navigator.wakeLock.request('screen');if(s.mode!=='run'||!s.awake||document.hidden){await wake.release();wake=null}}
 catch(e){}finally{waiting=false}
}
const defaults=()=>({
 mode:'idle', minutes:25, sound:true, awake:false, strict:false, history:{},
 deaths:0,shields:1,spent:0,bonusCoins:0,theme:'auto',giftUnlocked:false,pairUnlocked:false,
 lang:'en', purchases:{}, wearing:{skin:'ginger',hat:'bare',suit:'classic',place:'meadow'}
});
let s=Object.assign(defaults(),load());
// A completed session is saved in history. Its celebration belongs to this view only.
if(s.mode==='win'){s.mode='idle';s.gained=0}
const opts=['sound','awake','strict'];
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
 if(!code||!window.crypto?.subtle)return false;
 const bytes=new TextEncoder().encode(code.normalize('NFC'));
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 if(hex==='d5c176cd4970f1d93a1e1e0f6bd3d12d7f946b82ff66c717667b84b88074290a')return 'pairUnlocked';
 return hex==='7363ef06f908a829b957552b352fc4cdb6605289e628cb16b6b03b7baa666b21'?'giftUnlocked':null;
}
$('redeem').onsubmit=async e=>{
 e.preventDefault();
 const code=$('promo').value.trim();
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
 promoMessage(coins?t('bonusCoins')+' · '+balance():t('bonusShield')+' · '+s.shields);
};
$('wearGift').onclick=()=>{
 if(!giftPreview||!(s[giftPreview]||s.giftUnlocked))return;
 const previous=s.wearing;
 s.wearing={...previous};
 for(const [key,item] of Object.entries(giftSet)){
  if(key==='suit'&&giftPreview==='pairUnlocked')continue;
  s.wearing[key]=item[0];
 }
 if(!save()){s.wearing=previous;promoMessage(t('saveError'),true);return}
 closeSheet();update();greet();
};
const presets=Array.from($('choices').children);
let currentSheet='',lastDay='',timer=0;
function left(){return s.end-Date.now()}
const two=n=>('0'+n).slice(-2);
const key=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
const duration=n=>n<60?n+' '+t('min'):Math.floor(n/60)+' '+t('hour')+(n%60?' '+n%60+' '+t('min'):'');
function save(){
 let ok=true;
 try{localStorage.setItem('mur',JSON.stringify(s.mode==='win'?{...s,mode:'idle',gained:0}:s))}catch(e){ok=false}
 screen();return ok;
}
function summary(){
 lastDay=key(new Date());
 $('total').textContent=duration((s.history[lastDay]||[0])[0]);
}
function stats(){
 let sum=0,count=0,peak=1;
 const days=[], names=t('days').split(' ');
 for(let i=6;i>=0;i--){
  const d=new Date();d.setDate(d.getDate()-i);
  const row=s.history[key(d)]||[0,0];
  sum+=row[0];count+=row[1];peak=Math.max(peak,row[0]);days.push([names[d.getDay()],row[0]]);
 }
 $('day').textContent=duration(days[6][1]);$('week').textContent=duration(sum);
 $('chart').textContent='';
 days.forEach(([day,n])=>{
  const bar=document.createElement('div'),line=document.createElement('i');
  line.style.height=(5+Math.round(100*n/peak))+'px';
  bar.append(String(n),line,day);$('chart').appendChild(bar);
 });
 $('count').textContent=t('sessions')+' · '+count;
}
function showTime(sec){
 const str=two(Math.floor(sec/60))+':'+two(sec%60);
 if($('digits').textContent!==str)$('digits').textContent=str;
}
let greetingTimer;
function greet(){
 if(s.mode!=='idle'||s.wearing.skin!=='lyolik')return;
 clearTimeout(greetingTimer);
 $('status').textContent=t('proud');
 greetingTimer=setTimeout(showStatus,4500);
}
function showStatus(){
 clearTimeout(greetingTimer);
 $('status').textContent=t(s.mode==='win'&&s.wearing.skin==='lyolik'?'proud':s.mode);
 if(s.mode==='win' && s.gained>0){
  $('status').insertAdjacentHTML('beforeend','<span class="prize">+'+s.gained+coinIcon+'</span>');
 }
}
function update(){
 const run=s.mode==='run';
 document.body.dataset.mode=s.mode;
 $('nose').setAttribute('tabindex',s.mode==='dead'?'-1':'0');
 $('clearProgress').disabled=run;
 $('finishFirst').hidden=!run;
 showStatus();showBalance();
 if(!shopping)dress(s.wearing);
 $('go').querySelector('span').textContent=t(run?'end':s.mode==='idle'?'start':'restart');
 $('minus').disabled=s.minutes<=1||run;$('plus').disabled=s.minutes>=99||run;
 presets.forEach(b=>{
  const chosen=parseInt(b.textContent)===s.minutes;
  b.classList.toggle('chosen',chosen);b.setAttribute('aria-pressed',String(chosen));
 });
 if(!run)showTime(s.minutes*60);
 opts.forEach(k=>$(k).checked=s[k]);
 summary();
 clearInterval(timer);
 if(run){timer=setInterval(tick,250);tick()}
}
function start(){
 closeSheet();
 document.body.classList.remove('fall');
 effect('start');
 s.end=Date.now()+s.minutes*60000;s.mode='run';s.interrupted=false;
 save();update();
}
function lose(){
 if(shopping)exitShop();
 s.mode='dead';s.interrupted=false;s.deaths++;closeSheet();save();
 document.body.classList.add('fall');update();
}
function win(){
 if(shopping)exitShop();
 const before=balance();
 const k=key(new Date(s.end));
 const row=s.history[k]||[0,0];
 s.history[k]=[row[0]+s.minutes,row[1]+1];s.mode='win';s.gained=balance()-before;
 if(currentSheet==='stop'||currentSheet==='shields'||currentSheet==='reset')closeSheet();
 if(currentSheet==='report')stats();
 if(s.sound&&left()>-5000)ring();
 save();update();
}
function tick(){
 if(s.mode!=='run'||document.hidden)return;
 if(s.interrupted){
  if(!s.shields){lose();return}
  if(shopping)exitShop();
  if(currentSheet!=='stop'||!$('stay').hidden)openSheet('stop');
  return;
 }
 const ms=left();
 if(ms<=0){win();return}
 showTime(Math.ceil(ms/1000));
 $('fill').style.width=Math.max(0,100-ms/(s.minutes*600))+'%';
 const end=new Date(Date.now()+ms);
 const label=t('until')+' '+two(end.getHours())+':'+two(end.getMinutes())+' · '+s.minutes+' '+t('min');
 if($('finish').textContent!==label)$('finish').textContent=label;
 if(lastDay!==key(new Date()))summary();
}
function adjust(m){
 if(s.mode==='run')return;
 s.minutes=Math.min(99,Math.max(1,m));save();update();
}
function step(id,amount){
 let handle,repeat=false;
 const b=$(id);
 function clear(){clearTimeout(handle)}
 b.addEventListener('pointerdown',e=>{
  clear();repeat=false;b.setPointerCapture(e.pointerId);
  handle=setTimeout(function next(){
   repeat=true;adjust(s.minutes+amount);
   if(!b.disabled)handle=setTimeout(next,95);
  },420);
 });
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,clear));
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=()=>{if(!repeat)adjust(s.minutes+amount);repeat=false};
}
step('minus',-1);step('plus',1);
presets.forEach(b=>b.onclick=()=>adjust(parseInt(b.textContent)));
$('go').onclick=()=>{if(s.mode==='run'){tick();if(s.mode==='run')openSheet('stop')}else start()};
$('confirm').onclick=()=>{tick();if(s.mode==='run')lose()};
$('useShield').onclick=()=>{
 tick();
 if(s.mode!=='run'||!s.shields)return;
 const previous=s;
 s={...s,shields:s.shields-1,mode:'idle',interrupted:false};
 if(!save()){s=previous;screen();$('paymentError').hidden=false;return}
 closeSheet();update();
};
const servicePrice=20;
function renderService(id){
 const reset=id==='reset',button=$(reset?'resetPay':'shieldPay');
 $('stockCount').textContent=s.shields;
 $('resetCount').textContent=s.deaths;
 const short=servicePrice-balance();
 button.disabled=(reset&&s.deaths===0)||short>0;
 button.innerHTML=t(reset?'resetAction':'buyOne')+' '+coinIcon+servicePrice;
 $('funds').textContent=t('walletLabel')+' · '+balance();
 if(short>0)$('funds').textContent+=' · '+t('need')+' '+short;
}
function pay(id){
 if(currentSheet!==id||balance()<servicePrice)return;
 const reset=id==='reset';
 if(reset&&!s.deaths)return;
 const previous=s;
 s={...s,spent:s.spent+servicePrice};
 if(reset)s.deaths=0;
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
function closeSheet(){
 if(s.interrupted&&currentSheet==='stop')return;
 $('overlay').hidden=true;currentSheet='';
 document.querySelector('main').removeAttribute('inert');
}
function openSheet(id){
 currentSheet=id;
 if(id==='options'){$('redeem').reset();promoMessage('')}
 if(id==='report')stats();
 const forced=id==='stop'&&s.interrupted;
 $('paymentError').hidden=true;
 $('close').hidden=forced;
 $('heading').textContent=t(forced?'interrupted':id);
 $('funds').hidden=id!=='shields'&&id!=='reset';
 if(!$('funds').hidden)renderService(id);
 if(id==='stop'){
  $('stay').hidden=forced;
  $('useShield').hidden=s.shields<1;
  $('remaining').textContent='× '+s.shields;
  $('warning').textContent=t(s.shields?'shieldWarning':'warning');
  $('confirm').textContent=t(s.shields?'noShield':'confirm');
 }
 ['options','report','stop','reset','shields','wipe'].forEach(item=>$(item).hidden=item!==id);
 $('overlay').hidden=false;document.querySelector('.sheet').scrollTop=0;document.querySelector('main').setAttribute('inert','');$(forced?'useShield':'close').focus();
}
$('stats').onclick=$('today').onclick=()=>openSheet('report');
$('clearProgress').onclick=()=>{if(s.mode!=='run')openSheet('wipe')};
$('wipeConfirm').onclick=()=>{
 if(currentSheet!=='wipe'||s.mode==='run')return;
 const previous=s;
 const {lang,theme,minutes,sound,awake,strict}=s;
 s={...defaults(),lang,theme,minutes,sound,awake,strict};
 if(!save()){s=previous;$('paymentError').hidden=false;return}
 category='skin';selection=null;
 $('shelf').replaceChildren();
 document.body.classList.remove('fall');
 closeSheet();update();
 $('go').focus();
};
$('settings').onclick=()=>openSheet('options');
$('overlay').onclick=e=>{if(e.target===$('overlay'))closeSheet()};
$('close').onclick=$('stay').onclick=closeSheet;
window.back=()=>{if(currentSheet){closeSheet();return true}if(shopping){exitShop();return true}return false};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
opts.forEach(k=>$(k).onchange=()=>{
 s[k]=$(k).checked;if(k==='sound')audioReady();save();
});
function resume(){
 if(document.hidden)return;
 syncTime();tick();summary();screen();
 if(currentSheet==='report')stats();
}
function leave(){
 if(s.mode==='run'&&s.strict&&left()>0){s.interrupted=true;save()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else resume()});
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',resume);
window.addEventListener('storage',e=>{
 if(e.key!=='mur')return;
 s=Object.assign(defaults(),load());closeSheet();if(shopping)exitShop();translate();update();resume();
});
document.addEventListener('pointerdown',()=>{if(s.mode==='run')audioReady()});
// Only completed study minutes count toward the next earned coin.
const minutesEarned=()=>Object.values(s.history).reduce((sum,row)=>sum+row[0],0);
const balance=()=>Math.floor(minutesEarned()/30)+s.bonusCoins-s.spent-Object.values(s.purchases).reduce((sum,n)=>sum+n,0);
const coinIcon='<svg aria-hidden="true" class="money"><use href="#coin"/></svg>';
const owned=item=>item[1]===0 || Object.prototype.hasOwnProperty.call(s.purchases,item[0]);
const itemName=item=>item[2+languages.indexOf(s.lang)];
let greetOnExit=false,shopping=false,category='skin',selection=null,previewNight=null;
function showBalance(){
 const amount=balance();
 $('balance').textContent=amount;
 $('deaths').textContent=s.deaths;
 $('stock').textContent=s.shields;
 $('shieldButton').setAttribute('aria-label',t('shields')+' · '+s.shields);
 $('wallet').setAttribute('aria-label',t('shop')+' · '+t('coin')+' '+amount);
 const rem=minutesEarned()%30;
 $('earned').style.width=100*rem/30+'%';
 $('portion').textContent=rem+'/30';
}
function syncTime(){
 const d=new Date(), h=d.getHours();
 const scheduled=s.theme==='auto'?(h<6||h>=18):s.theme==='dark';
 const night=previewNight===null?scheduled:previewNight;
 if(document.body.classList.contains('night')!==night||!document.body.dataset.lighting){
  document.body.classList.toggle('night',night);
  document.body.dataset.lighting=night?'night':'day';
  document.querySelector('meta[name="theme-color"]').content=night?'#142044':'#a6dcf0';
 }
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
function dress({skin,hat,suit,place}){
 document.body.classList.toggle('dressed',suit!=='classic');
 $('land').dataset.skin=skin;
 for(const side of ['leftEye','rightEye'])$(side).setAttribute('href','#'+eyeId(skin));
 const colors=coats[skin];
 ['light','coat','shade','stripe','outline'].forEach((c,i)=>$('land').style.setProperty('--'+c,colors[i]));
 $('wornHat').setAttribute('href',hat==='bare'?'':'#'+hat);
 $('wornSuit').setAttribute('href',suit==='classic'?'':'#'+suit);
 $('collar').style.display=suit==='classic'?'':'none';
 setScene(place);
}
function icon(id){
 if(category==='skin'){
  const [,fur,,stripe,outline]=coats[id];
  const dark=['onyx','siam','cosmos'].includes(id);
  const muzzle=['onyx','tabby'].includes(id)?fur:id==='siam'?'#795345':'#fff5df';
  const markings={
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
  <use href="#${eyeId(id)}" transform="translate(31 45) scale(.46)"/><use href="#${eyeId(id)}" transform="translate(69 45) scale(-.46 .46)"/>
  <path d="M47 52L50 55L53 52ZM42 58Q47 63 50 56Q53 63 58 58" fill="none" stroke="${dark?'#ffbaac':outline}" stroke-width="3"/>
  </g></svg>`;
 }
 const box={hat:'127 88 166 106',suit:'110 284 200 102',place:'0 62 420 310'}[category];
 return `<svg class="art" aria-hidden="true" viewBox="${box}" preserveAspectRatio="xMidYMid meet"><use href="#${id}"/>${id==='city'?'<use href="#stringLights"/>':''}</svg>`;
}
function choose(item){
 selection=item;
 const caption=item[0]==='lyolik'?t('proud'):item[0]==='loveTee'?shirtPrint:'';
 $('giftCaption').textContent=caption;
 $('giftCaption').hidden=!caption;
 $('earning').hidden=!!caption;
 dress({...s.wearing,[category]:item[0]});
 const active=item[0]===s.wearing[category], cost=item[1], short=cost-balance();
 for(const b of $('shelf').children)b.setAttribute('aria-pressed',String(b.dataset.id===item[0]));
 const action=$('purchase');
 action.disabled=active||(!owned(item)&&short>0);
 const gear=category==='hat'||category==='suit';
 if(active)action.textContent=t(gear?'equipped':'active');
 else if(owned(item))action.textContent=t(gear?'equip':'use')+' · '+itemName(item);
 else action.innerHTML=(short>0?t('need'):t('buy'))+' '+coinIcon+(short>0?short:cost);
}
function showSection(key,keepPosition=false){
 const scroll=keepPosition?$('shelf').scrollTop:0;
 category=key;
 $('shelf').dataset.category=key;
 for(const btn of $('tabs').children)btn.setAttribute('aria-pressed',String(btn.dataset.key===key));
 $('shelf').replaceChildren();
 const gift=(s.giftUnlocked||(s.pairUnlocked&&key!=='suit'))&&giftSet[key];
 const items=gift?[gift,...catalog[key]]:catalog[key];
 for(const item of items){
  const [id,cost]=item, b=document.createElement('button'),active=id===s.wearing[key];
  b.dataset.id=id;
  if(item===gift)b.className='giftItem';
  const price=active?'<span class="check">✓</span>':item===gift?t('gift'):owned(item)?t('owned'):coinIcon+cost;
  b.innerHTML=icon(id)+'<span>'+itemName(item)+'</span><small>'+price+'</small>';
  b.setAttribute('aria-label',itemName(item)+' · '+(active?t('active'):item===gift?t('gift'):owned(item)?t('owned'):cost+' '+t('coin')));
  b.onclick=()=>choose(item);
  $('shelf').appendChild(b);
 }
 choose(items.find(i=>i[0]===s.wearing[key]));
 const shelf=$('shelf'),active=shelf.querySelector('[aria-pressed=true]');
 shelf.scrollTop=keepPosition?scroll:gift?0:Math.max(0,active.offsetTop+active.offsetHeight-shelf.clientHeight);

}
function openShop(){
 shopping=true;
 document.body.classList.add('shopping');
 $('wallet').disabled=true;
 $('store').hidden=false;
 $('tabs').replaceChildren();
 for(const key of Object.keys(catalog)){
  const b=document.createElement('button');
  b.dataset.key=key;b.textContent=t(key);b.onclick=()=>showSection(key);
  $('tabs').appendChild(b);
 }
 showSection(category);showBalance();syncTime();
 $('exitShop').focus({preventScroll:true});
}
function exitShop(){
 shopping=false;previewNight=null;
 document.body.classList.remove('shopping');
 $('store').hidden=true;
 $('wallet').disabled=false;
 dress(s.wearing);syncTime();showStatus();
 if(greetOnExit)greet();
 greetOnExit=false;
 $('wallet').focus({preventScroll:true});
}
$('wallet').onclick=openShop;
$('exitShop').onclick=exitShop;
$('lighting').onclick=()=>{previewNight=!document.body.classList.contains('night');syncTime()};
$('purchase').onclick=()=>{
 if(!shopping||!selection)return;
 const [id,cost]=selection;
 if(s.wearing[category]===id)return;
 const previous=s.wearing[category],buying=!owned(selection);
 if(buying){
  if(balance()<cost)return;
  s.purchases[id]=cost;
 }
 s.wearing[category]=id;
 if(!save()){
  s.wearing[category]=previous;
  if(buying)delete s.purchases[id];
  $('purchase').textContent=t('error');return;
 }
 if(buying)effect('buy');
 if(category==='skin')greetOnExit=id==='lyolik';
 showBalance();showSection(category,true);
};

translate();
syncTime();
setInterval(syncTime,1000);
update();
resume();

if (window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) {
  document.getElementById('installHelp').hidden=true;
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    offline=true;$('offlineState').textContent=t('offline');
  }).catch(()=>{});
}

})();
