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
let s=Object.assign({mode:'idle',minutes:25,sound:true,awake:false,strict:false,history:{}},load());
const opts=['sound','awake','strict'], captions={idle:'Время фокусировки',run:'В фокусе',win:'Рыжик гордится тобой!',dead:'Фокусировка прервана'};
const presets=Array.from($('choices').children);
let currentSheet='',lastDay='',timer=0;
function left(){return s.end-Date.now()}
const two=n=>('0'+n).slice(-2);
const key=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
const duration=n=>n<60?n+' мин':Math.floor(n/60)+' ч'+(n%60?' '+n%60+' мин':'');
function save(){
 try{localStorage.setItem('mur',JSON.stringify(s))}catch(e){}
 screen();
}
function summary(){
 lastDay=key(new Date());
 $('total').textContent=duration((s.history[lastDay]||[0])[0]);
}
function stats(){
 let sum=0,count=0,peak=1;
 const days=[], names=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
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
 $('count').textContent='Завершено занятий за неделю · '+count;
}
function showTime(sec){
 const str=two(Math.floor(sec/60))+':'+two(sec%60);
 if($('digits').textContent!==str)$('digits').textContent=str;
}
function update(){
 const run=s.mode==='run';
 document.body.dataset.mode=s.mode;
 $('status').textContent=captions[s.mode];
 $('go').querySelector('span').textContent=run?'Прервать':s.mode==='idle'?'Начать фокусировку':'Начать заново';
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
 audioReady();
 s.end=Date.now()+s.minutes*60000;s.mode='run';s.interrupted=false;
 save();update();
}
function lose(){
 closeSheet();s.mode='dead';s.interrupted=false;save();
 document.body.classList.add('fall');update();
}
function win(){
 const k=key(new Date(s.end));
 const row=s.history[k]||[0,0];
 s.history[k]=[row[0]+s.minutes,row[1]+1];s.mode='win';
 if(currentSheet==='stop')closeSheet();
 if(currentSheet==='report')stats();
 if(s.sound&&left()>-5000)ring();
 save();update();
}
function tick(){
 if(s.mode!=='run'||document.hidden)return;
 if(s.interrupted){lose();return}
 const ms=left();
 if(ms<=0){win();return}
 showTime(Math.ceil(ms/1000));
 $('fill').style.width=Math.max(0,100-ms/(s.minutes*600))+'%';
 const end=new Date(Date.now()+ms);
 const label='До '+two(end.getHours())+':'+two(end.getMinutes())+' · '+s.minutes+' мин';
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
function closeSheet(){
 $('overlay').hidden=true;currentSheet='';
 document.querySelector('main').removeAttribute('inert');
}
function openSheet(id){
 currentSheet=id;
 if(id==='report')stats();
 $('heading').textContent={options:'Настройки',report:'Статистика',stop:'Прервать занятие?'}[id];
 ['options','report','stop'].forEach(item=>$(item).hidden=item!==id);
 $('overlay').hidden=false;document.querySelector('main').setAttribute('inert','');$('close').focus();
}
$('stats').onclick=$('today').onclick=()=>openSheet('report');
$('settings').onclick=()=>openSheet('options');
$('overlay').onclick=e=>{if(e.target===$('overlay'))closeSheet()};
$('close').onclick=$('stay').onclick=closeSheet;
window.back=()=>{if(currentSheet){closeSheet();return true}return false};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
opts.forEach(k=>$(k).onchange=()=>{
 s[k]=$(k).checked;if(k==='sound')audioReady();save();
});
function resume(){
 if(document.hidden)return;
 tick();summary();screen();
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
 Object.assign(s,load());closeSheet();update();resume();
});
document.addEventListener('pointerdown',()=>{if(s.mode==='run')audioReady()});
if(s.interrupted)lose();else update();
resume();
})();

if (window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) {
  document.getElementById('installHelp').hidden=true;
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    document.getElementById('offlineState').textContent='Готово к работе без интернета';
  }).catch(()=>{});
}
