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
  // Keep the rolled cuff above the moving elbow during a face wash.
  transform('washingSleeve',`translate(${ex-1} ${ey-1}) rotate(${(236-ex)*.8}) scale(-.93 ${Math.max(.5,(ey-294)/46)}) translate(0 -24)`);
  move('trWrist',x,y,angle);
 }
 function wash(t){
  const lift=ramp(t,0,.8)-ramp(t,4.67,5.46);
  const arc=Math.sin(Math.PI*lift);
  const lick=[.76,1.46,3.42,4.04].reduce((v,s)=>v+pulse(t,s,s+.29,s+.6),0);
  const wipe=pulse(t,2.09,2.69,3.42);
  const cheek=pulse(t,2.13,2.89,3.45);
  head(210-4*lift+5*lick+7*wipe,230+5*lift+11*lick+5*cheek,9*lift+4*lick+8*cheek);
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
  // As the chest rolls down, the back of the vest emerges behind the head.
  transform('wornSuit',`translate(${-3*turn-30*lower**3} ${11*fold*(1-lower)})`);
  transform('foldedVest',`translate(${205+16*fold} 305) scale(${fold}) translate(-205 -305)`);
  transform('sleeveLeft',`translate(${177-5*turn-9*fold} ${321+21*fold}) rotate(${-5-14*fold}) scale(.94 ${1-.3*fold})`);
  transform('sleeveRight',`translate(${243-10*turn-3*fold} ${321+23*fold}) rotate(${5-12*fold}) scale(-.94 ${1-.3*fold})`);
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
  transform('trGear',`translate(0 ${-21-8*rise}) translate(0 300) scale(1 ${1+.13*rise}) translate(0 -300)`);
  for(const [id,x,sign] of [['sleeveLeft',177,1],['sleeveRight',243,-1]])
   transform(id,`translate(${x} ${321-14*rise}) rotate(${-5*sign}) scale(${.94*sign} ${1+.45*rise})`);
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

// Shared profile rig for the room, admin preview and desktop companion. It never replaces the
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
 function show(walk,route=null){
  stop();
  const cat=document.getElementById('catStage'),skin=document.getElementById('land').dataset.skin;
  const {suit,hat}=document.getElementById('land').dataset;
  const dressed=!!fabrics[suit];
  const [drop,width]=hatFit[hat]||[0,1];
  const dark=['onyx','tabby','cosmos'].includes(skin);
  const muzzle=dark?'var(--light)':'#fff4db';
  const marks=['siam','truffle','calico','cosmos'].includes(skin)?'none':'var(--bands)';
  const headShape='M0-66C47-66 83-35 83 11C83 48 47 66 0 66S-83 48-83 11C-83-35-47-66 0-66Z';
  const leg=(name,far)=>`<g id="side${name}" fill="${far?'var(--shade)':'var(--coat)'}">
   <path/>${name.startsWith('Front')&&dressed&&suit!=='royal'?`<use class="walkingCuff" href="#sleeve-${suit}"/>`:''}<g fill="var(--paws)">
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
   ${leg('Back',false)}
   <g id="sideTurn" stroke="none">
    <path d="M169 258Q210 238 251 258Q249 312 210 337Q171 312 169 258Z" fill="${muzzle}"/>
    <path d="M171 279Q210 303 249 279" stroke="#358475" stroke-width="12"/>
    <circle cx="210" cy="298" r="10" fill="#ffca48" stroke="var(--outline)" stroke-width="3"/>
   </g>
   ${dressed?`<g id="sideVest">${vest(suit,false)}</g>`:''}
   ${leg('Front',false)}
   <g id="sideHead">
    ${[0,1].map(i=>`<g id="sideEar${i}">
     <path d="M-74-21C-81-49-81-99-70-100Q-57-102-20-62L-34-22Z" fill="var(--coat)"/>
     <path d="M-65-40Q-71-64-67-85Q-57-80-37-57L-50-47L-56-54L-56-43Z" fill="#ff998c" stroke="#c86550" stroke-width="2.6"/>
    </g>`).join('')}
    <path d="${headShape}" fill="url(#fur)"/>
    <clipPath id="profileFaceClip"><path d="${headShape}"/></clipPath>
    <g clip-path="url(#profileFaceClip)" stroke="none">
     <path d="M-86-12Q-60-10-60-2Q-62 3-86-2M-87 6Q-58 6-61 13Q-64 18-88 16M86-12Q60-10 60-2Q62 3 86-2M87 6Q58 6 61 13Q64 18 88 16" fill="${marks}"/>
     ${skin==='calico'?'<path d="M-91 0L-80-75H-18Q-19 8-91 0" fill="#de7738"/><path d="M10-71Q38-7 78-14L86-70" fill="#463f4e"/>':''}
     <g id="sideFeatures">
      ${skin==='siam'?'<ellipse cy="9" rx="64" ry="48" fill="#835246"/>':''}
      ${skin==='cosmos'?'<path d="M-12-52A14 14 0 1 0 12-52Q0-38-12-52" fill="#ffe480"/>':''}
      <path d="M-31-68Q-24-40-17-40Q-11-40-20-70M-7-70Q-4-36 1-36Q7-36 7-70M20-69Q13-39 18-40Q25-41 31-70" fill="${marks}"/>
      <path d="M-166 14Q-55 38-28 15C-10-11 11-11 26 14Q39 29 109 22V72H-166Z" fill="${muzzle}"/>
     </g>
     <g>
      ${[false,true].map(right=>`<g id="sideEye${+right}">
       <ellipse cx="${right?11:-11}" cy="19" rx="13" ry="6.5" fill="#ff8170" opacity=".8"/>
       <path d="M${right?6:-16} 20l3-4m3 5 3-4" stroke="#ffce96" stroke-width="2.5"/>
       <use href="#${eyeId(skin,right)}" transform="scale(${right?-1:1} 1)"/>
      </g>`).join('')}
     </g>
    </g>
    <g id="sideSmile" stroke="${dark?'#ffc9ac':'#693528'}" stroke-width="3.6">
     <path d="M0 19Q-7 31-15 22M0 19Q7 31 14 22"/>
     <path d="M-6 14Q-9 10 0 10Q9 10 6 14L0 20Z" fill="#b7584a" stroke-width="2.5"/>
     <path d="M-3 13h3" stroke="#ffb5a3" stroke-width="1.8"/>
    </g>
    <path id="sideWhiskers" stroke-width="3"/>
    ${hat&&hat!=='bare'?`<use id="profileHat" href="#${hat}" transform="scale(${width*.85} .87) translate(-210 ${drop-250})"/>`:''}
   </g>`;
  cat.append(stage);cat.classList.add('profilePreview');
  const get=id=>stage.querySelector('#side'+id);
  const [tail,spine,head,features,smile,whiskers]=['Tail','Spine','Head','Features','Smile','Whiskers'].map(get);
  const ears=[get('Ear0'),get('Ear1')],eyes=[get('Eye0'),get('Eye1')];
  const facing=get('Turn'),bell=get('Bell'),farArm=get('FrontFar');
  const jacket=get('Vest'),panel=jacket?.firstElementChild;
  const part=selector=>panel?.querySelector(selector);
  const fabric=part('.fabric'),folds=part('.folds'),hem=part('.hem'),seam=part('.backSeam');
  const print=part('.chestPrint');
  let lastTurn,lastDir;
  function wear(turn,bob,dir){
   if(!jacket)return;
   const side=1-turn;
   jacket.setAttribute('transform',`translate(${253-43*turn} ${301+bob}) scale(${1-.14*turn} 1)`);
   if(turn===lastTurn&&dir===lastDir)return;
   const pose=tailor(suit,turn,dir);
   print.setAttribute('transform',pose.print);
   const cut=vestCut(turn,suit);
   fabric.setAttribute('d',cut.cloth);
   folds.setAttribute('d',cut.cloth);
   hem.setAttribute('d',cut.band);
   seam.setAttribute('opacity',side);
   seam.setAttribute('transform',`translate(${7*turn} 14) scale(1 ${1-.5*turn}) translate(0 -14)`);
   lastDir=dir;lastTurn=turn;
  }
  let frontal=false;
  function look(t,bob,turn,weight){
   // Foreshorten the far cheek and turn the gaze before the shoulders.
   const yaw=(1-turn)*(.84+.16*weight);
   const roll=2*Math.sin(t*2.15)-2+weight*3;
   head.setAttribute('transform',`translate(${210+82*(1-turn)} ${216+bob*.72}) rotate(${roll})`);
   const twitch=10*Math.max(0,Math.sin(t*1.94))**20;
   ears[0].setAttribute('transform',`translate(${12*yaw} 0) rotate(${-twitch-6*yaw} -53 -52)`);
   ears[1].setAttribute('transform',`translate(${4*yaw} ${7*yaw}) scale(${-1+.19*yaw} 1)`);
   features.setAttribute('transform',`translate(${39*yaw} 0) scale(${1-.19*yaw} 1)`);
   smile.setAttribute('transform',`translate(${43*yaw} 0) scale(${1-.19*yaw} 1)`);
   const blink=Math.max(.06,1-Math.max(0,Math.cos((t-2.8)*1.71))**160);
   for(let i=0;i<2;i++){
    const x=i?34+33*yaw:-34+39*yaw;
    eyes[i].setAttribute('transform',`translate(${x} 3) scale(${i?1-.40*yaw:1.04} 1)`);
    eyes[i].lastElementChild.setAttribute('transform',`scale(${i?-1:1} ${blink})`);
   }
   const l=-66+28*yaw,r=66+9*yaw;
   whiskers.setAttribute('d',`M${l} 13l-28 -5M${l+1} 22l-26 6M${r} 13l${28-9*yaw} -5M${r-1} 22l${26-9*yaw} 6`);
  }
  // Solve the elbow behind the shoulder-to-wrist line. The scapula glides
  // forward as the paw reaches, while the carpus folds on the return.
  function foreleg(path,sx,sy,wx,wy,sleeve){
   const dx=wx-sx,dy=wy-sy,d=Math.hypot(dx,dy);
   const upper=37,lower=46;
   const along=(upper*upper-lower*lower+d*d)/(2*d);
   // Blend the joint into the shoulder mass, keeping the outer
   // contour rounded even at maximum flexion.
   const bend=.76*Math.sqrt(Math.max(0,upper*upper-along*along));
   const ex=sx+(dx*along-dy*bend)/d,ey=sy+(dy*along+dx*bend)/d;
   const mx=.48*sx+.52*ex,my=.48*sy+.52*ey;
   if(sleeve){
    const tilt=Math.atan2(sx-ex,ey-sy)*180/Math.PI;
    sleeve.setAttribute('transform',`translate(${sx} ${sy}) rotate(${tilt}) scale(1.04 1.08) translate(0 5)`);
   }
   path.setAttribute('d',`M${sx-18} ${sy-6}
    C${sx-22} ${sy+6} ${ex-17} ${ey-12} ${ex-16} ${ey}
    C${ex-15} ${ey+14} ${wx-15} ${wy-14} ${wx-14} ${wy+3}
    L${wx+12} ${wy+3}
    Q${wx+12} ${wy-12} ${ex+17} ${ey+5}
    C${ex+15} ${ey-4} ${mx+24} ${my+4} ${sx+18} ${sy-3}`);
  }
  const stride=96,contacts=[.5,.75,0,.25];
  // Sleeve and paw share the same easing and the same contact phase.
  function strideOffset(u){
   const f=Math.max(0,(u-.60)/.40);
   return .30-u+f*f*(3-2*f);
  }
  const legs=['BackFar','FrontFar','Back','Front'].map((name,i)=>{
   const group=get(name),front=i%2,far=i<2;
   const sleeve=group.querySelector('.walkingCuff');
   const hip=front?(far?270:258):144;
   return (cycle,bob,weight,turn)=>{
    const dest=204+(far?1:-1)*(front?22:34);
    group.setAttribute('transform',`translate(${(dest-hip-(far?13:-9))*turn} ${((front?2:-10)+(far?10:0))*turn})`);
    // During stance the paw's horizontal velocity cancels body travel.
    const u=(cycle+contacts[i])%1;
    const swing=Math.max(0,(u-.60)/.40);
    const lift=weight*Math.sin(Math.PI*swing)**2;
    const reach=stride*strideOffset(u);
    const x=hip+(far?13:-9)*(1-weight)+reach*weight;
    const y=(far?383:393)-(front?22:19)*lift;
    const wristY=y-15;
    let angle=-12*lift;
    if(front){
     const sx=hip-3+weight*(.32*reach+6*lift)+(far?13:-9)*turn;
     const sy=294+bob+(far?-6:0)-weight*3*Math.sin(u*tau)-5*lift;
     foreleg(group.firstElementChild,sx,sy,x,wristY,sleeve);
     angle=lift*(55-80*swing);
    }else{
     const top=274+bob,knee=.5*(x+hip)+16-8*lift,hock=x-12;
     group.firstElementChild.setAttribute('d',
      `M${hip-26} ${top}Q${hip-40} ${top+29} ${hock-14} ${y-49}L${x-14} ${y-13}H${x+13}L${hock+14} ${y-47}Q${knee+39} ${top+36} ${hip+20} ${top+3}`);
    }
    group.lastElementChild.setAttribute('transform',`translate(${x} ${y}) rotate(${angle} 0 -15)`);
   };
  });
  const start=performance.now();
  function draw(now){
   const t=(now-start)/1000,lap=t/3.2,f=lap%1;
   const dir=route?route.direction:walk&&Math.floor(lap)%2?-1:1;
   // Ease body travel at each end. Use distance as the gait clock,
   // so slowing down never drags a planted paw across the carpet.
   const u=Math.max(0,Math.min(1,(f-.1)*1.25));
   const ramp=.09;
   const distance=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2;
   const cycle=route?route.distance/stride:144*distance/((1-ramp)*stride);
   const turn=route?route.turn:walk?Math.max(0,Math.cos(Math.PI*5*Math.min(.1,f,1-f))):0;
   const weight=walk?1-turn:0;
   const scale=route?1:walk ? .76 : .96;
   const cx=210+(walk&&!route?dir*(cycle*stride-72)*scale:0);
   stage.setAttribute('transform',`translate(${cx} 394) scale(${dir*scale} ${scale}) translate(-210 -393)`);
   const bob=1.6*Math.sin(t*2.7)+weight*3.2*Math.cos(cycle*2*tau);
   for(const step of legs)step(cycle,bob,weight,turn);
   spine.setAttribute('transform',`translate(210 ${bob}) scale(${1-.46*turn} 1) translate(-210 0)`);
   // The far shoulder emerges from behind the chest during the turn.
   if(frontal!==(turn>.61)){
    frontal=!frontal;
    stage.insertBefore(farArm,frontal?get('Front'):spine);
   }
   facing.style.display=frontal?'':'none';
   facing.setAttribute('transform',`translate(${86*(1-turn)} ${bob})`);
   bell.style.display=frontal?'none':'';
   tail.setAttribute('transform',`translate(${137+73*turn} ${280+bob}) rotate(${Math.sin(t*2.9)*8+32*turn}) scale(1 ${1-.48*turn}) translate(-137 -280)`);
   wear(turn,bob,dir);
   look(t,bob,turn,weight);
   frame=requestAnimationFrame(draw);
  }
  draw(start);
 }
 return {show,stop};
})();
