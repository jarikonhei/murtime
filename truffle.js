// Shared kitten geometry. Coats and accessories are applied independently.
// Keep paws on the blanket while the spine, hips and head change position.
const kittenMotion=(()=>{
 const el=id=>document.getElementById(id);
 const transform=(id,value)=>el(id).setAttribute('transform',value);
 const move=(id,x,y,rot=0)=>transform(id,`translate(${x} ${y}) rotate(${rot})`);
 function head(x,y,angle){
  transform('headPose',`translate(${x} ${y}) rotate(${angle}) scale(.86) translate(-210 -250)`);
 }
 // Interpolate matching path controls from the front through a seated
 // three-quarter view. Keep the foot contact points fixed in stage space.
 function contour(id,side,down){
  const path=el(id),front=path.getAttribute('d');
  const coords=d=>d.match(/-?[0-9.]+/g).map(Number);
  const a=coords(front),b=coords(side),c=coords(down);
  let previousTurn,previousFold;
  return (turn,fold)=>{
   if(turn===previousTurn&&fold===previousFold)return;
   previousTurn=turn;previousFold=fold;
   let n=0;
   path.setAttribute('d',front.replace(/-?[0-9.]+/g,()=>{
    const i=n++;
    const seated=a[i]+(b[i]-a[i])*turn;
    return (seated+(c[i]-seated)*fold).toFixed(2);
   }));
  };
 }
 const joints=[
  contour('trBack',
   'M161 253C153 275 151 302 149 322C138 352 146 381 176 385C196 390 249 391 277 383C316 376 317 327 282 306C252 289 251 272 242 252Z',
   'M131 315C126 341 135 367 155 378C174 389 221 387 249 387C294 387 327 381 331 345C337 300 296 264 250 267C200 270 156 289 131 315Z'),
  contour('trBib',
   'M164 268Q147 298 151 321L157 317Q156 364 188 372L226 372Q251 356 248 317L254 320Q256 292 233 263Z',
   'M141 308Q133 343 151 358L154 356Q155 380 181 382L223 381Q252 373 260 344L264 348Q257 300 212 293Z'),
  contour('trFarThigh',
   'M158 373C145 353 150 342 170 346Q181 354 182 374',
   'M183 372C167 365 171 357 184 357Q199 359 200 375'),
  contour('trFarToes',
   'M152 379Q154 365 170 366Q186 368 185 383Q182 390 164 389Q152 389 152 379Z',
   'M172 379Q173 365 189 366Q197 368 198 383Q196 390 183 389Q172 389 172 379Z'),
  contour('trThigh',
   'M280 374C314 348 281 302 254 326Q241 337 242 373',
   'M269 378C323 384 331 314 282 311Q244 310 240 372'),
  contour('trLeftLeg',
   'M157 319C151 345 167 360 172 380L202 380Q204 357 197 339',
   'M145 345C146 364 152 379 172 380L202 380Q205 370 188 362'),
  contour('trRightLeg',
   'M245 320C251 339 249 356 248 380L218 380Q212 351 210 339',
   'M235 344C258 352 262 377 248 380L218 380Q202 379 192 358')
 ];
 // Sweep a tapered tail along a cubic spine. Rotate the cream tip with
 // the last joint so it keeps its width as it turns towards the paws.
 const poses=[
  [270,364,319,370,344,339,333,291],
  [292,361,329,376,324,320,361,313],
  [312,341,344,333,358,353,356,381],
  [321,331,351,359,336,391,288,392],
  [326,324,337,379,265,392,183,385]
 ];
 let previousCurl;
 function tail(amount){
  if(previousCurl===amount)return;
  previousCurl=amount;
  const k=amount*(poses.length-1),i=Math.min(poses.length-2,Math.floor(k));
  const [x,y,a,b,c,d,u,v]=poses[i].map((n,j)=>n+(poses[i+1][j]-n)*(k-i));
  const left=[],right=[];
  for(let j=0;j<=20;j++){
   const t=j/20,h=1-t;
   const px=x*h*h*h+3*a*t*h*h+3*c*t*t*h+u*t*t*t;
   const py=y*h*h*h+3*b*t*h*h+3*d*t*t*h+v*t*t*t;
   const dx=(a-x)*h*h+2*(c-a)*h*t+(u-c)*t*t;
   const dy=(b-y)*h*h+2*(d-b)*h*t+(v-d)*t*t;
   const r=(8+10*t+4*Math.sin(t*Math.PI))/Math.hypot(dx,dy);
   left.push([px-dy*r,py+dx*r]);
   right.unshift([px+dy*r,py-dx*r]);
  }
  const outline=`M${left.join(' L')} A18 18 0 0 0 ${right.join(' L')} A8 8 0 0 0 ${left[0]}Z`;
  el('trPlume').setAttribute('d',outline);
  el('tailEdge').setAttribute('d',outline);
  // Sample both edges at the same joint so the rings bend with the tail.
  el('tailBands').setAttribute('d',[3,8,13].map(j=>
   `M${left[j]}L${left[j+1]}L${left[j+2]}L${right[18-j]}L${right[19-j]}L${right[20-j]}Z`
  ).join(''));
  move('trTip',u,v,Math.atan2(v-d,u-c)*180/Math.PI);
 }
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const ramp=(t,start,end)=>ease((t-start)/(end-start));
 const pulse=(t,start,peak,end)=>ramp(t,start,peak)-ramp(t,peak,end);
 // Bend the foreleg about the elbow. The rounded toes turn with the wrist.
 function arm(x,y,angle,ex,ey){
  const a=angle*Math.PI/180;
  const dx=16*Math.cos(a),dy=16*Math.sin(a);
  const left=x-dx,top=y-dy,right=x+dx,bottom=y+dy;
  const b=Math.atan2(x-ex,ey-y);
  const nx=18*Math.cos(b),ny=18*Math.sin(b);
  el('trShoulder').setAttribute('d',`M219 322 Q216 334 ${ex-13} ${ey+5} Q${ex} ${ey+21} ${ex+14} ${ey+4} Q${ex+22} ${ey-10} 253 309`);
  el('trArm').setAttribute('d',`M${left} ${top} Q${left-dy} ${top+dx} ${ex-nx} ${ey-ny} A18 18 0 0 0 ${ex+nx} ${ey+ny} Q${right-dy} ${bottom+dx} ${right} ${bottom}`);
  move('trWrist',x,y,angle);
 }
 function wash(t){
  const lift=ramp(t,0,.8)-ramp(t,4.67,5.46);
  const arc=Math.sin(Math.PI*lift);
  const lick=[.76,1.46,3.42,4.04].reduce((v,s)=>v+pulse(t,s,s+.29,s+.6),0);
  const wipe=pulse(t,2.09,2.69,3.42);
  const cheek=pulse(t,2.13,2.89,3.45);
  head(210-4*lift+5*lick+7*wipe,230+5*lift+11*lick+5*cheek,9*lift+4*lick+8*cheek);
  el('wornSuit').style.setProperty('--sleeve-height',1-.41*lift-.15*wipe);
  arm(233-7*lift-25*arc-2*lick+39*cheek,377-77*lift-4*lick-60*wipe,
   -180+157*lift+37*wipe,237+3*lift+13*cheek,345-3*lift-34*wipe);
  el('tongue').style.transform='scaleY('+(1.93*lick)+')';
 }
 // Use the same track in reverse to stand up, even on an early skip.
 const settleTime=2.3;
 function sleep(progress,clock){
  const turn=ramp(progress,0,.81);
  const fold=ramp(progress,.5,1.74);
  const lower=ramp(progress,.68,2);
  const curl=ramp(progress,.73,settleTime);
  const breath=(1-Math.cos(clock*2.1))*lower;
  for(const joint of joints)joint(turn,fold);
  move('nearBands',20*turn+11*fold,-6*turn-8*fold);
  tail(curl);
  head(210-16*turn-29*lower,230+7*turn+85*lower-1.6*breath,-4*turn-8*lower+breath);
  // Only the ribcage expands. Feet and elbows stay on the blanket.
  transform('trRibcage',`translate(0 388) scale(1 ${1+.018*breath}) translate(0 -388)`);
  transform('trGear',`translate(${-9*turn+10*fold} ${-21+6*turn+61*fold}) rotate(${-5*turn-9*fold} 210 314) scale(1 ${1-.12*fold}) translate(210 320) scale(${1-.18*fold} ${1-.16*fold}) translate(-210 -320)`);
 }
 function stretch(t){
  const rise=ramp(t,.1,1.48)-ramp(t,3.51,5.05);
  head(210+4*rise,230-38*rise,-9*rise);
  transform('trBody',`translate(0 390) scale(1 ${1+.23*rise}) translate(0 -390)`);
  transform('trForelegs',`translate(0 383) scale(1 ${1-.12*rise}) translate(0 -383)`);
  transform('trGear',`translate(0 ${-21-34*rise}) translate(0 300) scale(1 ${1+.24*rise}) translate(0 -300)`);
  transform('trTail',`rotate(${-15*rise} 270 364)`);
 }
 let frame=0,active=false,restStart=0;
 function stop(){
  if(!active)return;
  cancelAnimationFrame(frame);
  sleep(0,0);
  transform('trBody','');
  transform('trForelegs','');
  transform('trTail','');
  el('wornSuit').style.removeProperty('--sleeve-height');
  el('tongue').style.removeProperty('transform');
  active=false;
 }
 function play(act){
  stop();
  active=true;
  const start=performance.now();
  if(act==='relax')restStart=start;
  const restingTime=(start-restStart)/1000;
  function draw(now){
   const t=Math.max(0,(now-start)/1000);
   if(act==='wash')wash(t);
   else if(act==='stretch')stretch(t);
   else if(act==='wake')sleep(Math.min(restingTime,settleTime)-t,restingTime+t);
   else sleep(act==='nap'?Math.min(t,11.4-t):t,t);
   frame=requestAnimationFrame(draw);
  }
  draw(start);
 }
 // Set up once so changing clothes or coats cannot reset an ongoing pose.
 sleep(0,0);
 return {play,stop};
})();

// The profile rig belongs to the admin preview only. It never replaces the
// normal pose or mutates the selected outfit, timer or shared profile.
const profileMotion=(()=>{
 let frame=0,stage;
 const tau=2*Math.PI;
 function stop(){
  cancelAnimationFrame(frame);
  stage?.remove();
  stage=null;
  document.getElementById('catStage').classList.remove('profilePreview');
 }
 function show(walk){
  stop();
  const cat=document.getElementById('catStage'),skin=document.getElementById('land').dataset.skin;
  const dark=['onyx','tabby','cosmos'].includes(skin);
  const muzzle=dark?'var(--light)':'#fff4db';
  const marks=['siam','truffle','calico','cosmos'].includes(skin)?'none':'var(--bands)';
  const leg=(name,far)=>`<g id="side${name}" fill="${far?'var(--shade)':'var(--coat)'}">
   <path/><g fill="var(--paws)">
    <path d="M-15-16C-17-2-9 0 2 0H19C34 0 26-21 10-20Q-5-26-15-16Z"/>
    <path d="M10-1q-2-4 0-8m8 8q-2-3 0-6" fill="none" stroke-width="2.4" opacity=".58"/>
   </g></g>`;
  stage=document.createElementNS(cat.namespaceURI,'g');
  stage.id='sideKitten';
  stage.setAttribute('stroke','var(--outline)');stage.setAttribute('stroke-width','4.5');
  stage.innerHTML=`
   <ellipse cx="204" cy="391" rx="136" ry="14" fill="#613023" opacity=".18" stroke="none"/>
   <g id="sideTail" stroke-width="36">
    <path d="M137 280C36 286 96 114 42 152" />
    <path d="M137 280C36 286 96 114 42 152" stroke="var(--coat)" stroke-width="27"/>
    <path d="M137 280C36 286 96 114 42 152" stroke="${marks}" stroke-linecap="butt" stroke-dasharray="0 35 13 24 13 24 13 120" stroke-width="27"/>
    <path d="M42 152Q55 143 63 157" stroke="var(--tip)" stroke-width="24"/>
   </g>
   ${leg('BackFar',true)}${leg('FrontFar',true)}
   <g id="sideSpine">
    <path d="M109 293C111 236 155 233 196 240Q239 247 264 214L302 253C321 307 280 350 236 338Q198 324 150 333Q107 335 109 293Z" fill="url(#fur)"/>
    <path d="M159 323Q199 302 233 303Q260 300 266 257L302 274Q310 321 262 334Q203 323 159 323" fill="${muzzle}" stroke="none"/>
    <path d="M152 241q8 20 24 27l-7-28m13 1q7 22 22 30l-5-28m13 1q4 15 14 20l3-22" fill="${marks}" stroke="none"/>
    ${skin==='calico'?'<ellipse cx="163" cy="270" rx="34" ry="30" fill="#d87a37" stroke="none"/>':''}
    <g id="sideBell"><path d="M239 250Q256 287 302 282L303 294Q251 302 233 262Z" fill="#398975" stroke-width="3.5"/>
    <circle cx="296" cy="299" r="10" fill="#ffc440" stroke-width="3"/><path d="M293 296l1-2" stroke="#fff9cd" stroke-width="3"/></g>
   </g>
   ${leg('Back',false)}${leg('Front',false)}
   <g id="sideHead">
    <path d="M303 179Q343 125 349 137Q355 148 343 206" fill="var(--shade)"/>
    <path d="M228 220Q222 165 280 162C329 151 358 179 363 219L380 230C387 249 365 271 330 275Q254 290 232 246L218 248L227 232L215 229Z" fill="url(#fur)"/>
    <path d="M340 219Q352 209 363 222L378 231Q381 257 345 269Q309 280 275 268Q308 267 340 219" fill="${muzzle}" stroke="none"/>
    <path d="M312 164Q316 182 328 189L324 168M330 171Q334 185 346 190L340 177M235 212Q258 208 270 221L235 222M240 229Q255 225 270 236L244 239" stroke="none" fill="${marks}"/>
    <g id="sideEar"><path d="M251 201Q228 140 241 129Q251 121 300 174" fill="var(--coat)"/>
     <path d="M261 187L250 144Q265 150 284 175L274 173L276 182Z" stroke="none" fill="#ff9683"/></g>
    <g transform="translate(331 218)"><use id="sideEye" href="#${eyeId(skin)}" transform="scale(-.95 .98)" stroke="none"/><path id="sideLid" d="M-13 3Q0-8 13 3"/></g>
    <path d="M363 225Q371 222 381 228Q383 235 372 238Z" fill="#b85d52" stroke-width="3"/>
    <path d="M372 237Q365 251 354 242" stroke-width="3.5"/>
    <ellipse cx="301" cy="243" rx="13" ry="6" fill="#ff8170" stroke="none" opacity=".78"/>
    <path d="M336 245L298 252M337 251L308 265" stroke-width="2.4"/>
   </g>
   <g id="sideTurn" stroke="none">
    <path d="M167 258Q210 238 253 258L248 326Q210 353 172 326Z" fill="${muzzle}"/>
    <path d="M171 279Q210 303 249 279" stroke="#358475" stroke-width="12"/>
    <circle cx="210" cy="298" r="10" fill="#ffca48" stroke="var(--outline)" stroke-width="3"/>
    <use href="#head" transform="translate(210 218) scale(.8) translate(-210 -250)"/>
   </g>`;
  cat.append(stage);cat.classList.add('profilePreview');
  const get=id=>stage.querySelector('#side'+id);
  const [tail,spine,head,ear,eye,lid]=['Tail','Spine','Head','Ear','Eye','Lid'].map(get);
  const facing=get('Turn'),bell=get('Bell');
  const legs=['BackFar','FrontFar','Back','Front'].map((name,i)=>{
   const group=get(name),front=i%2,far=i<2;
   const hip=front?263:144;
   return (cycle,bob,weight,turn)=>{
    // Pivot on the carpet. Both pairs fan out toward the front view.
    const dest=210+(far?1:-1)*(front?25:32);
    group.setAttribute('transform',`translate(${(dest-hip-(far?13:-9))*turn} ${(front?3:-10)*turn})`);
    // Four staggered contacts. On the ground dx/dcycle cancels forward
    // motion exactly. During swing the paw passes beneath the shoulder.
    const u=(cycle+[.5,.75,0,.25][i])%1;
    const swing=Math.max(0,(u-.6)/.4);
    const lift=weight*Math.sin(Math.PI*swing)**2;
    const stride=72*(.3-u+swing*swing*(3-2*swing));
    const x=hip+(far?13:-9)*(1-weight)+stride*weight;
    const y=(far?383:393)-24*lift;
    const top=(front?297:274)+bob;
    const knee=.5*(x+hip)+(front?-9:16)-8*lift;
    const hock=x+(front?-4:-12);
    group.firstElementChild.setAttribute('d',front?
     `M${hip-19} ${top}Q${knee-21} 330 ${x-14} ${y-13}H${x+13}Q${knee+17} 330 ${hip+19} ${top}`:
     `M${hip-26} ${top}Q${hip-40} ${top+29} ${hock-14} ${y-49}L${x-14} ${y-13}H${x+13}L${hock+14} ${y-47}Q${knee+39} ${top+36} ${hip+20} ${top+3}`);
    group.lastElementChild.setAttribute('transform',`translate(${x} ${y}) rotate(${-14*lift})`);
   };
  });
  const start=performance.now();
  function draw(now){
   const t=(now-start)/1000,lap=t/3.2,f=lap%1;
   const dir=walk&&Math.floor(lap)%2?-1:1;
   const v=Math.max(0,Math.min(1,(f-.1)*1.25)),cycle=2*v;
   const turn=walk?Math.max(0,Math.cos(Math.PI*5*Math.min(.1,f,1-f))):0;
   const weight=walk?Math.min(1,cycle*5,(2-cycle)*5):0;
   const scale=walk ? .76 : .96;
   const cx=210+(walk?dir*(cycle-1)*72*scale:0);
   stage.setAttribute('transform',`translate(${cx} 394) scale(${dir*scale} ${scale}) translate(-210 -393)`);
   const bob=1.6*Math.sin(t*2.7)+weight*3.2*Math.cos(cycle*2*tau);
   for(const step of legs)step(cycle,bob,weight,turn);
   spine.setAttribute('transform',`translate(210 ${bob}) scale(${1-.46*turn} 1) translate(-210 0)`);
   facing.style.display=turn>.61?'':'none';
   facing.setAttribute('transform',`translate(${86*(1-turn)} ${bob})`);
   bell.style.display=head.style.display=turn>.61?'none':'';
   tail.setAttribute('transform',`translate(${137+73*turn} ${280+bob}) rotate(${Math.sin(t*2.9)*8+32*turn}) scale(1 ${1-.48*turn}) translate(-137 -280)`);
   head.setAttribute('transform',`translate(${-86*turn} ${bob*.72}) rotate(${2.6*Math.sin(t*2.1)-5*(1-weight)} 297 246)`);
   ear.setAttribute('transform',`rotate(${-13*Math.max(0,Math.sin(t*2))**16} 270 184)`);
   const blink=t%3.2>2.7&&t%3.2<2.86;
   eye.style.display=blink?'none':'';lid.style.display=blink?'':'none';
   frame=requestAnimationFrame(draw);
  }
  draw(start);
 }
 return {show,stop};
})();
