// A separate set of joints and outlines for the experimental admin skin.
// Keep paws on the blanket while the spine, hips and head change position.
const truffle=(()=>{
 const el=id=>document.getElementById(id);
 const transform=(id,value)=>el(id).setAttribute('transform',value);
 const move=(id,x,y,rot=0)=>transform(id,`translate(${x} ${y}) rotate(${rot})`);
 function head(x,y,angle){
  transform('headPose',`translate(${x} ${y}) rotate(${angle}) scale(.86) translate(-210 -250)`);
 }
 // Corresponding cubic and quadratic control points in seated and curled poses.
 function contour(id,curled){
  const path=el(id),seated=path.getAttribute('d');
  const numbers=/[-\d.]+/g;
  const from=seated.match(numbers).map(Number),to=curled.match(numbers).map(Number);
  let previous;
  return amount=>{
   if(previous===amount)return;
   previous=amount;
   let n=0;
   path.setAttribute('d',seated.replace(numbers,()=>{
    const i=n++;
    const k=1-amount;
    const value=k*from[i]+amount*to[i];
    return value.toFixed(2);
   }));
  };
 }
 const back=contour('trBack','M141 316C132 344 133 369 159 381C191 391 252 391 290 386C329 382 343 352 329 314C317 284 279 263 239 269C197 273 163 287 141 316Z');
 const bib=contour('trBib','M151 308Q139 343 151 358L154 356Q155 380 181 382L223 381Q252 373 260 344L264 348Q257 300 212 293Z');
 const thigh=contour('trThigh','M314 368C277 386 234 377 243 339Q250 308 285 309');
 // Sweep a tapered tail along a cubic spine. Rotate the cream tip with
 // the last joint so it keeps its width as it turns towards the paws.
 const poses=[
  [278,368,319,370,344,339,333,291],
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
  el('trPlume').setAttribute('d',`M${left.join(' L')} A18 18 0 0 0 ${right.join(' L')} A8 8 0 0 0 ${left[0]}Z`);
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
  el('trShoulder').setAttribute('d',`M214 322 Q209 334 ${ex-13} ${ey+5} Q${ex} ${ey+21} ${ex+14} ${ey+4} Q${ex+22} ${ey-10} 243 309`);
  el('trArm').setAttribute('d',`M${left} ${top} Q${left-dy} ${top+dx} ${ex-nx} ${ey-ny} A18 18 0 0 0 ${ex+nx} ${ey+ny} Q${right-dy} ${bottom+dx} ${right} ${bottom}`);
  move('trWrist',x,y,angle);
 }
 function wash(t){
  const lift=ramp(t,0,.8)-ramp(t,4.67,5.46);
  const arc=Math.sin(Math.PI*lift);
  const lick=[.76,1.46,3.42,4.04].reduce((v,s)=>v+pulse(t,s,s+.29,s+.6),0);
  const wipe=pulse(t,2.09,2.69,3.42);
  const cheek=pulse(t,2.13,2.89,3.45);
  head(199+7*lift+5*lick+7*wipe,230+5*lift+11*lick+5*cheek,9*lift+4*lick+8*cheek);
  arm(216+10*lift-25*arc-2*lick+39*cheek,377-77*lift-4*lick-60*wipe,
   -180+157*lift+37*wipe,227+13*lift+13*cheek,345-3*lift-34*wipe);
  el('tongue').style.transform='scaleY('+(1.93*lick)+')';
 }
 function sleep(t,hold){
  const fold=ramp(t,0,1.43)-(hold?0:ramp(t,9.95,11.38));
  const lower=ramp(t,.29,1.98)-(hold?0:ramp(t,9.45,11.04));
  const curl=ramp(t,.66,2.32)-(hold?0:ramp(t,9.1,10.76));
  const breath=(1-Math.cos(t*2.1))*lower;
  back(fold);bib(fold);thigh(fold);
  tail(curl);
  head(199-44*lower-9*Math.sin(lower*Math.PI),230+92*lower-1.6*breath,-12*lower+breath);
  move('trHind',-17*fold,-12*fold);
  move('trLeft',-43*fold,-1*fold);
  move('trRight',-48*fold,-1*fold);
  transform('trBody',`translate(0 390) scale(1 ${1+.021*breath}) translate(0 -390)`);
  transform('trGear',`translate(${-10+11*fold} ${-21+67*fold}) rotate(${-14*fold} 210 314) scale(1 ${1-.12*fold})`);
 }
 function stretch(t){
  const rise=ramp(t,.1,1.48)-ramp(t,3.51,5.05);
  head(199+7*rise,230-38*rise,-9*rise);
  transform('trBody',`translate(0 390) scale(1 ${1+.23*rise}) translate(0 -390)`);
  transform('trForelegs',`translate(0 383) scale(1 ${1-.12*rise}) translate(0 -383)`);
  move('trGear',-10,-21-34*rise);
  transform('trTail',`rotate(${-15*rise} 280 363)`);
 }
 let frame=0,active=false;
 function stop(){
  if(!active)return;
  cancelAnimationFrame(frame);
  sleep(0,false);
  transform('trForelegs','');
  transform('trTail','');
  el('tongue').style.removeProperty('transform');
  active=false;
 }
 function play(act){
  stop();
  active=true;
  const start=performance.now();
  function draw(now){
   const t=Math.max(0,(now-start)/1000);
   if(act==='wash')wash(t);
   else if(act==='stretch')stretch(t);
   else sleep(act==='wake'?t+9.1:t,act==='relax');
   frame=requestAnimationFrame(draw);
  }
  draw(start);
 }
 function equip(enabled){
  stop();
  if(enabled){
   tail(0);
   head(199,230,0);
   move('trGear',-10,-21);
  }else{
   el('headPose').removeAttribute('transform');
   el('trGear').removeAttribute('transform');
  }
 }
 return {play,stop,equip};
})();
