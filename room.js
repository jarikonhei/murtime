// Each piece belongs to a fixed space. Positions use the same coordinates in
// the shop, the owner's room and visits. Only catalog IDs are shared.
const catHouse=(()=>{
 const items=[
  ['hearth',15,'Fireplace','Камин','Chimenea','corner'],
  ['library',10,'Bookshelf','Книжный шкаф','Librería','corner'],
  ['guitar',10,'Guitar','Гитара','Guitarra','sill'],
  ['figTree',6,'Ficus','Фикус','Ficus','sill'],
  ['hills',5,'Sunset','Закат','Atardecer','wall'],
  ['starsArt',7,'Starry night','Звёздная ночь','Noche estrellada','wall'],
  ['yarnBall',3,'Yarn','Клубок','Ovillo','floor'],
  ['mouseToy',4,'Toy mouse','Мышка','Ratón','floor']
 ];
 const spaces={corner:[300,208,166,146],sill:[12,229,91,155],wall:[306,73,144,116],floor:[334,360,112,65]};
 const allowed=(slot,id)=>items.some(x=>x[5]===slot&&x[0]===id);
 function merge(rows){
  const out={};
  for(const slot of Object.keys(spaces)){
   for(const row of rows){
    const r=row?.[slot],prev=out[slot];
    if(!r||!Number.isSafeInteger(r.at)||r.at<0||(r.id!==''&&!allowed(slot,r.id)))continue;
    if(!prev||r.at>prev.at||r.at===prev.at&&r.id>prev.id)out[slot]=r;
   }
  }
  return out;
 }
 function layout(records){
  return Object.fromEntries(Object.keys(spaces).map(k=>[k,records[k]?.id||'']));
 }
 const bookColors=['#bd5445','#ffe3a2','#407977','#84ac84','#944f5a','#faad60'];
 function books(n){
  return repeat(n,i=>{
   const h=20+i*7%11;
   return `<g transform="translate(${i*9} 0)"><rect y="-${h}" width="8" height="${h}" rx="1.6" fill="${bookColors[i%6]}"/><path d="M2 -5h4M2 ${4-h}h4" stroke="#ffde9a" stroke-width="1.4"/></g>`;
  });
 }
 const plant=`<g fill="#497a50"><path d="M0 0Q-34-7-21-22Q-5-23 0 0M-2 0Q-15-45 4-36Q14-28-2 0M0 0Q12-31 24-19Q28-7 0 0" />
 <path d="M0 0Q-29-32-12-29Q1-23 0 0M1 0Q-1-24 13-23Q21-16 1 0" fill="#85af57"/>
 <path d="M-14 -2h28l-4 19q-10 4-20 0Z" fill="#ec8660"/><rect x="-16" y="-5" width="32" height="7" rx="2" fill="#ffbe80"/></g>`;
 function frame(night){
  return `<path d="M24 25 72 2l48 23" stroke="#6b3b33" stroke-width="3"/>
  <circle cx="72" cy="4" r="4" fill="#ffce87"/>
  <rect x="3" y="21" width="138" height="94" rx="5" fill="#62342b"/>
  <rect x="5" y="18" width="134" height="91" rx="4" fill="#ffefc9" stroke="#e5a05d" stroke-width="6"/>
  <path d="M17 30h110v67H17Z" fill="${night?'#34335e':'#ffa379'}"/>
  ${night?repeat(17,i=>`<circle cx="${23+i*23%99}" cy="${36+i*17%33}" r="${i%3===0?1.7:.9}" fill="#fff4bb"/>`):'<path d="M17 57h110v32H17Z" fill="#ffcb87"/>'}
  <circle cx="${night?90:53}" cy="54" r="15" fill="#fff0ba"/>
  ${night?'<circle cx="96" cy="48" r="14" fill="#34335e"/>':''}
  <path d="M17 78 40 56 65 76 90 61 127 79V97H17Z" fill="${night?'#6968a1':'#d5695b'}"/>
  <path d="M17 81Q55 92 87 75T127 80V97H17Z" fill="${night?'#26435f':'#764365'}"/>
  <path d="M25 93l7-15 7 15h-5v4h-4v-4m65 0 10-25 10 25h-7v4h-6v-4" fill="#383046"/>`;
 }
 const art={
  hills:frame(false),starsArt:frame(true),
  hearth:`<ellipse cx="83" cy="139" rx="83" ry="7" fill="#4a2036" opacity=".35"/>
   <path d="M12 22H154V134H12Z" fill="#753d35"/>
   ${repeat(5,i=>repeat(5,j=>`<rect x="${14+j*28}" y="${23+i*22}" width="26" height="20" rx="3" fill="${['#b55741','#cf7252','#df8855'][(i+j*2)%3]}"/>`))}
   <path d="M35 130V87C35 32 131 32 131 87V130Z" fill="#3f2230" stroke="#ffbb77" stroke-width="8"/>
   <rect x="4" y="12" width="158" height="18" rx="5" fill="#763b32"/><rect y="6" width="166" height="13" rx="5" fill="#ffba74"/>
   <path d="M8 8H158" stroke="#ffe0a2" stroke-width="3"/>
   <rect x="4" y="127" width="158" height="16" rx="5" fill="#784236"/><rect y="123" width="166" height="11" rx="4" fill="#f3a25b"/>
   <g class="burn"><ellipse cx="83" cy="99" rx="107" ry="99" fill="url(#hearthGlow)"/><ellipse cx="77" cy="150" rx="92" ry="21" fill="url(#hearthGlow)"/>
   ${repeat(5,i=>`<g transform="translate(${53+15*i} 116) scale(${.58+Math.sin(i*.785)*.57})"><g class="tongues" style="--speed:${.49+i*.09}s">
   <path d="M0 2Q-23 1-13-35L-6-24Q-11-40 2-56Q3-44 12-32L13-22L18-30Q22 0 0 2" fill="#ff8126"/>
   <path d="M0 1Q-14-2-8-21L-3-16L4-36Q20 0 0 1" fill="#ffe151"/>
   <path d="M0 0Q-7-3 1-18Q12 0 0 0" fill="#fffac6"/></g></g>`)}
   </g>
   <path d="M51 114L108 121M61 121L116 109" stroke="#51282a" stroke-width="10"/>
   <path class="burn" d="M51 111l22 3m10 0 29-7" stroke="#fb7538" stroke-width="3"/>`,
  library:`<rect x="10" y="10" width="146" height="133" rx="6" fill="#6f3d35"/><rect x="20" y="17" width="126" height="114" fill="#502731"/>
   <path d="M18 12v120m130 0V12" stroke="#cb7749" stroke-width="9"/>
   ${repeat(3,i=>`<g transform="translate(23 ${50+i*39})">${books(i===1?13:8)}<rect x="-12" width="144" height="7" rx="2" fill="#efa762"/></g>`)}
   <g transform="translate(118 37) scale(.67)">${plant}</g><path d="M100 123h37m-29-8h27m-32-8h29" stroke="#74ab99" stroke-width="7"/>
   <rect x="5" y="4" width="156" height="14" rx="5" fill="#e99c5e"/>`,
  guitar:`<ellipse cx="43" cy="146" rx="42" ry="8" fill="#562b36" opacity=".27"/>
   <g class="strum"><g transform="rotate(12 44 112)">
   <path d="M44 148C1 150-1 119 18 104C28 96 12 81 25 72Q44 58 63 72C76 81 60 96 70 104C89 119 87 150 44 148Z" fill="#f4aa45" stroke="#783637" stroke-width="5"/>
   <path d="M18 118q-5 16 15 22" fill="none" stroke="#ffd880" stroke-width="5"/>
   <rect x="37" y="15" width="14" height="70" rx="3" fill="#6b3631"/>
   <path d="M38 25h12m-12 12h12m-12 12h12m-12 12h12" stroke="#dda86b" stroke-width="2"/>
   <circle cx="44" cy="98" r="13" stroke="#ffda75" stroke-width="4" fill="#562a31"/>
   <path d="M32 124h24" stroke="#73392e" stroke-width="8"/>
   <path d="M41 16v108m6 0V16" stroke="#ffe2a0" stroke-width="1.5"/>
   <path d="M31 9h26M31 16h26" stroke="#ffe2a0" stroke-width="5"/><rect x="34" y="2" width="20" height="20" rx="5" fill="#9c4936"/></g></g>`,
  figTree:`<ellipse cx="46" cy="147" rx="41" ry="7" fill="#522733" opacity=".24"/>
   <g transform="translate(46 102)"><path d="M-1 10Q-17-59 14-84M-5-23L-26-45M-2-34L25-53" stroke="#513b2e" stroke-width="5"/>
   ${[[-6,-66,-48],[0,-50,54],[-10,-29,-64],[-2,-16,64],[8,-74,26]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q-29-24 0-39Q28-14 0 0" fill="${i%2?'#6faa58':'#327962'}"/><path d="M0 0v-29" stroke="#a7cc64" stroke-width="2"/></g>`).join('')}
   <path d="M-30 4H30L23 40Q0 53-23 40Z" fill="#e88759"/><rect x="-34" width="68" height="12" rx="4" fill="#ffcc83"/><path d="M-24 22l12 9 12-9 12 9 12-9" stroke="#ffe4a7" stroke-width="4"/></g>`,
  yarnBall:`<ellipse cx="60" cy="57" rx="35" ry="6" fill="#431d33" opacity=".24"/>
   <path d="M54 50Q32 67 24 55T4 57" stroke="#ae3855" stroke-width="4"/>
   <g class="roll"><circle cx="60" cy="32" r="26" fill="#ef6581" stroke="#99355a" stroke-width="3"/>
   <path d="M36 26Q61 32 76 13M36 34Q63 37 81 21M38 41Q64 44 84 27M47 12L60 22M40 17L50 25M58 42l13 11M67 39l11 8M76 36l6 5" stroke="#ffa896" stroke-width="4"/></g>`,
  mouseToy:`<ellipse cx="57" cy="53" rx="38" ry="6" fill="#431d33" opacity=".24"/><path d="M72 45Q98 56 102 42T93 30" stroke="#eda497" stroke-width="4"/>
   <path d="M13 43Q46 1 70 25Q99 58 35 53Z" fill="#b2a7ce" stroke="#684769" stroke-width="3"/>
   <circle cx="52" cy="20" r="11" fill="#ffb2bd" stroke="#9982b3" stroke-width="5"/><circle cx="31" cy="35" r="4" fill="#412c45"/><circle cx="13" cy="43" r="5" fill="#f78083"/>`
 };
 function thumb(item){
  const [,,w,h]=spaces[item[5]];
  return `<svg class="art" aria-hidden="true" viewBox="-2 -2 ${w+4} ${h+4}" fill="none" stroke-linecap="round" stroke-linejoin="round">${art[item[0]]}</svg>`;
 }
 const wall=`<defs>
  <linearGradient id="oak" x2="0" y2="1"><stop stop-color="#773c39"/><stop offset=".47" stop-color="#b96443"/><stop offset="1" stop-color="#e5a267"/></linearGradient>
  <linearGradient id="floorboards" x2=".1" y2="1"><stop stop-color="#934735"/><stop offset=".25" stop-color="#d8844d"/><stop offset="1" stop-color="#ffd788"/></linearGradient>
  <pattern id="planks" width="320" height="82" patternUnits="userSpaceOnUse">
   <path d="M0 0h320M0 41h320M30 0v41m190 0v41" stroke="#45232f" stroke-width="4" opacity=".32"/>
   <path d="M0 3h320M0 44h320" stroke="#ffdf9f" stroke-width="2" opacity=".24"/>
   <path d="M60 18q26 4 52 0m-21 5h8m129 7h29m-118 32q30-4 58-2" stroke="#79362f" stroke-width="2" opacity=".24"/>
  </pattern>
 </defs>
 <rect x="-1600" y="-1400" width="3600" height="1730" fill="#8f4835"/>
 <rect x="-1600" y="-350" width="3600" height="680" fill="url(#oak)"/>
 <rect x="-1600" y="-1400" width="3600" height="1730" fill="url(#planks)"/>
 <rect x="-1600" y="325" width="3600" height="1500" fill="#e69f5d"/>
 <rect x="-1600" y="325" width="3600" height="480" fill="url(#floorboards)"/>
 <path d="${repeat(43,i=>`M${(i-21)*78+240} 325l${(i-21)*480} 1200`)}" stroke="#783d38" opacity=".55" stroke-width="3"/>
 ${repeat(14,i=>`<path d="M-1600 ${362+i*58+i*i*7}h3600" stroke="#753232" stroke-width="3" opacity=".43"/>`)}
 <path d="M-1600 317h3600" stroke="#693334" stroke-width="20"/><path d="M-1600 307h3600" stroke="#ffbf78" stroke-width="5"/>
 <path d="M-20-1500V302M500-1500V302" stroke="#743934" stroke-width="33"/>
 <path d="M-11-1500V302M509-1500V302" stroke="#e2925c" stroke-width="4"/>
 <path class="sun" d="M39 251H266L500 474H132Z" fill="#fff3b0" opacity=".27"/>
 <ellipse cx="211" cy="395" rx="181" ry="53" fill="#702737" opacity=".4"/>
 <ellipse cx="211" cy="390" rx="178" ry="52" fill="#b74344" stroke="#f6bd7b" stroke-width="6"/>
 <ellipse cx="211" cy="390" rx="168" ry="44" fill="none" stroke="#ffe2ac" stroke-width="5" stroke-dasharray="6 7"/>
 <ellipse cx="211" cy="390" rx="155" ry="36" fill="#e07856" stroke="#903640" stroke-width="4"/>
 <ellipse cx="202" cy="382" rx="89" ry="17" fill="#71303a" opacity=".43"/>
 <rect class="afterDark" x="-1600" y="-1400" width="3600" height="3000" fill="#1c123d" opacity=".52"/>`;
 function frameArt(extra){
  const top=64-extra;
  return `<rect x="40" y="${top}" width="228" height="${191+extra}" rx="6" stroke="#713737" stroke-width="15"/>
  <rect x="40" y="${top}" width="228" height="${191+extra}" rx="4" stroke="#edac68" stroke-width="5"/>
  <path d="M154 ${top}V255M40 ${top+55+extra*.35}H267" stroke="#925039" stroke-width="8"/>
  <path d="M152 ${top}V255M40 ${top+53+extra*.35}H267" stroke="#ffd491" stroke-width="2.5"/>
  <path d="M64 ${top+6}h42l-53 86V${top+21}Zm57 0h14l-70 118H51Z" fill="white" opacity=".14"/>
  <path d="M16 ${top-8}H294" stroke="#643033" stroke-width="9"/>
  ${repeat(2,i=>`<g transform="translate(${i?308:0} ${top-7}) scale(${i?-1:1} ${1+extra/198})">
   <path d="M13 2Q46-6 87 1Q88 46 47 126L67 194Q46 207 12 197L22 122Q-1 50 13 2" fill="#992f45"/>
   <path d="M24 1Q7 48 32 121L21 195H40L38 121Q41 60 65 0" fill="#c74b4f"/>
   <path d="M40 4Q27 56 34 84" stroke="#f47c5f" stroke-width="5"/>
   <path d="M18 122l30 3" stroke="#fbd184" stroke-width="10"/>
   <path d="M47 127l6 16" stroke="#db984b" stroke-width="4"/><circle cx="54" cy="144" r="5" fill="#f9c576"/>
  </g>`)}
  <rect x="11" y="253" width="283" height="17" rx="5" fill="#74382f"/>
  <rect x="7" y="249" width="291" height="10" rx="4" fill="#ffc079"/>
  <g transform="translate(81 249) scale(.87)">${books(5)}</g>
  <g transform="translate(244 232)">${plant}</g>
  <g transform="translate(0 ${-extra-Math.max(0,extra-55)*.38})">
   <path d="M-1500 3H0Q126 71 245 13Q376 79 480 4H1600" stroke="#522b34" stroke-width="3"/>
   ${repeat(18,i=>{
    const x=10+27*i,y=x<245?4+10*x/245+120*(x/245)*(1-x/245):14-9*(x-245)/235+137*(x-245)/235*(1-(x-245)/235);
    return `<g transform="translate(${x} ${y})"><path d="M0 0v9" stroke="#573634" stroke-width="4"/><circle class="houseGlow" cy="11" r="22" style="animation-delay:-${i*.53}s" fill="url(#hearthGlow)"/><circle cy="10" r="5" fill="${['#fff6b5','#ffae69','#ffe2a1'][i%3]}"/></g>`;
   })}
  </g>
  <rect class="afterDark" x="0" y="${top-18}" width="304" height="${225+extra}" fill="#180d36" opacity=".16" rx="18"/>`;
 }
 function create({edit,t,sound,change}){
  const $=id=>document.getElementById(id);
  const stage=$('land'),vista=$('vista'),cat=$('catStage'),back=$('houseBack'),front=$('houseFront'),slots=$('furniture');
  const attr=(el,props)=>Object.entries(props).forEach(([name,value])=>el.setAttribute(name,value));
  let shown=false,previous='',extra=-1,mode='',ownFire=true,guestFire=true;
  const lit=()=>mode==='guest'?guestFire:mode==='preview'||ownFire;
  function placeWallArt(){
   const painting=slots.querySelector('[data-space=wall]');
   if(painting)painting.setAttribute('transform',`translate(${spaces.wall[0]} ${spaces.wall[1]-extra*.55})`);
  }
  function resize(){
   if(!shown)return;
   const ratio=stage.clientWidth/Math.max(1,stage.clientHeight);
   if(!ratio)return;
   const w=Math.max(480,435*ratio),h=w/ratio;
   const grow=Math.min(170,Math.max(0,Math.round((h-435)*.50)));
   stage.setAttribute('viewBox',[(480-w)/2,(435-h-grow)/2,w,h].join(' '));
   if(grow!==extra){
    extra=grow;
    attr(vista,{x:40,y:64-grow,width:228,height:191+grow,viewBox:'0 25 420 365',preserveAspectRatio:'xMidYMid slice'});
    front.innerHTML=frameArt(grow);
    placeWallArt();
   }
  }
  new ResizeObserver(resize).observe(stage);
  function hide(){
   if(!shown)return;
   document.body.classList.remove('houseScene');
   shown=false;previous='';extra=-1;guestFire=true;
   stage.removeAttribute('viewBox');
   vista.setAttribute('preserveAspectRatio','none');
   for(const el of [vista,cat])attr(el,{x:0,y:0,width:'100%',height:'100%',viewBox:'0 0 420 480'});
   back.replaceChildren();front.replaceChildren();slots.replaceChildren();
  }
  function show(layout,nextMode){
   mode=nextMode;
   if(!shown){
    document.body.classList.add('houseScene');
    shown=true;back.innerHTML=wall;
    attr(cat,{x:41,y:98,width:305,height:349});
    resize();
   }
   const signature=mode+document.documentElement.lang+JSON.stringify(layout);
   if(previous===signature)return;
   previous=signature;slots.replaceChildren();
   for(const [slot,[x,y,w,h]] of Object.entries(spaces)){
    const id=allowed(slot,layout[slot])?layout[slot]:'';
    const interactive=['guitar','hearth','yarnBall'].includes(id);
    if(!id&&mode!=='owner')continue;
    const label=id?items.find(i=>i[0]===id)[2+languages.indexOf(document.documentElement.lang)]:t(slot);
    const group=document.createElementNS(stage.namespaceURI,'g');
    attr(group,{transform:`translate(${x} ${y})`,'data-space':slot,'data-piece':id});
    slots.append(group);
    if(id)group.innerHTML=art[id];
    function button(cx,cy,action,title,badge){
     const b=document.createElementNS(stage.namespaceURI,'g');
     attr(b,{transform:`translate(${cx} ${cy})`,role:'button',tabindex:0,'aria-label':title,class:badge?'roomBadge':'roomPlay'});
     const hint=document.createElementNS(stage.namespaceURI,'title');
     hint.textContent=title;
     b.innerHTML=badge?`<circle r="29" fill="transparent"/><circle r="20" fill="#fff8e8" stroke="#b96b43" stroke-width="2"/><path d="${id?'M-7 7l1-5L4-8l4 4L-2 6Z':'M-8 0H8M0 -8V8'}" fill="none" stroke="#386754" stroke-width="3.5"/>`:`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="transparent"/>`;
     b.prepend(hint);
     b.onclick=action;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}};
     group.append(b);
    }
    if(mode!=='preview'&&interactive){
     if(id==='hearth')group.classList.toggle('unlit',!lit());
     button(w/2,h/2,()=>{
      if(id==='hearth'){
       if(mode==='guest')guestFire=!guestFire;
       else ownFire=!ownFire;
       group.classList.toggle('unlit',!lit());change();
      }
      else{
       group.classList.remove('playing');group.getBoundingClientRect();group.classList.add('playing');
       if(id==='guitar')sound();
      }
     },label,false);
    }
    if(mode==='owner'){
     if(!id||!interactive)button(w/2,h/2,()=>edit(slot),t('interior')+' · '+label,!id);
     if(id&&interactive)button(slot==='sill'?20:w-14,14,()=>edit(slot),t('interior')+' · '+label,true);
    }
   }
   placeWallArt();
  }
  return {show,hide,burning:()=>shown&&lit()&&!!slots.querySelector('[data-piece=hearth]')};
 }
 return {items,spaces,allowed,merge,layout,thumb,create};
})();
