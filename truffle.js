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
  move('trGear',0,-21-34*rise);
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
