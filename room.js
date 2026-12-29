// The room is drawn in a single 1000 × 560 coordinate system, including shop previews.
const catHouse=(()=>{
 const fittings={
  writingDesk:[15,280,290,142],
  oakSeat:[30,289,164,154],
  lounge:[775,210,210,210],
  roundDesk:[708,335,150,90],
  bookLedge:[24,110,274,150],
  greenLedge:[780,83,205,177],
  standingLamp:[699,139,160,262],
  oakClock:[46,70,96,96],
  deskKit:[42,190,141,120],
  finish:[0,268,1000,292],mat:[260,365,470,130],frame:[332,96,228,207],door:[615,149,116,218]
 };
 const items=[
  ['fjordDesk',18,'Nordic desk','Сканди','Escritorio nórdico','writingDesk'],
  ['jadeDesk',22,'Jade bureau','Нефритовое бюро','Escritorio de jade','writingDesk'],
  ['shellSeat',19,'Seashell chair','Ракушка','Sillón concha','lounge'],
  ['bearSeat',21,'Bear chair','Мишка','Sillón de oso','lounge'],
  ['cloudSeat',18,'Cloud chair','Облачко','Sillón nube','lounge'],
  ['bistro',13,'Bistro table','Бистро','Mesa de café','roundDesk'],
  ['stump',14,'Forest stump','Лесной пенёк','Tocón del bosque','roundDesk'],
  ["writingDesk",16,"Writing desk","Письменный стол","Escritorio","writingDesk"],
  ["oakSeat",8,"Oak chair","Дубовый стул","Silla de roble","oakSeat"],
  ["lounge",15,"Reading chair","Кресло","Sillón","lounge"],
  ["roundDesk",9,"Tea table","Чайный столик","Mesa de té","roundDesk"],
  ["bookLedge",10,"Books and ivy","Полка с книгами","Estante con libros","bookLedge"],
  ["greenLedge",10,"Hanging garden","Подвесной сад","Jardín colgante","greenLedge"],
  ["standingLamp",12,"Floor lamp","Торшер","Lámpara de pie","standingLamp"],
  ["oakClock",8,"Oak clock","Часы из дуба","Reloj de roble","oakClock"],
  ["deskKit",7,"Study lamp","Настольная лампа","Lámpara de mesa","deskKit"],
  ["oceanMat",8,"Ocean rug","Ковёр · Океан","Alfombra marina","mat"],
  ["plumMat",8,"Plum rug","Ковёр · Слива","Alfombra ciruela","mat"],
  ["honeyMat",8,"Honey rug","Ковёр · Мёд","Alfombra miel","mat"],
  ["gardenFrame",12,"Garden panes","Садовое окно","Ventana de jardín","frame"],
  ["lunaFrame",14,"Moon window","Лунное окно","Ventana lunar","frame"],
  ["roseDoor",12,"Rosewood door","Розовая дверь","Puerta rosa","door"],
  ["starDoor",14,"Night door","Звёздная дверь","Puerta estelar","door"],

  ['velvet',12,'Velvet curtains','Бархатные шторы','Cortinas de terciopelo','curtain'],
  ['moonClock',14,'Moon clock','Лунные часы','Reloj lunar','wall','deskArt'],
  ['lantern',11,'Lantern','Фонарик','Farol','desk','teaTable','shelf'],
  ['hearth',20,'Fireplace','Камин','Chimenea','corner'],
  ['library',14,'Bookshelf','Книжный шкаф','Librería','corner'],
  ['guitar',16,'Guitar','Гитара','Guitarra','sill'],
  ['figTree',9,'Ficus','Фикус','Ficus','sill'],
  ['hills',8,'Sunset','Закат','Atardecer','wall','deskArt'],
  ['starsArt',11,'Starry night','Звёздная ночь','Noche estrellada','wall','deskArt'],
  ['yarnBall',5,'Yarn','Клубок','Ovillo','floor','seat','armchair'],
  ['mouseToy',6,'Toy mouse','Мышка','Ratón','floor','seat','armchair'],
  ['cocoa',7,'Hot cocoa','Какао','Chocolate','desk','teaTable','shelf'],
  ['journals',6,'Notebooks','Блокноты','Cuadernos','desk','shelf','teaTable','seat'],
  ['daisyPot',8,'Daisies','Ромашки','Margaritas','teaTable','desk','shelf'],
  ['candleJar',10,'Candle','Свеча','Vela','teaTable','shelf','desk'],
  ['bearToy',12,'Teddy bear','Мишка','Osito','armchair','seat','shelf'],
  ['starPillow',9,'Star pillow','Подушка','Cojín','seat','armchair'],
  ['amberLights',10,'Honey lights','Медовые','Miel','garland'],
  ['roseLights',12,'Berry lights','Ягодные','Frutos rojos','garland'],
  ['mintLights',12,'Mint lights','Мятные','Menta','garland'],
  ['rainbowLights',15,'Rainbow lights','Радужные','Arcoíris','garland'],
  ['sageOak',16,'Sage oak','Шалфей и дуб','Roble salvia','finish'],
  ['tideFloor',16,'Sea glass','Морская мозаика','Mosaico marino','finish'],
  ['roseFloor',17,'Rosewood','Розовая вишня','Cerezo rosa','finish'],
  ['moonFloor',19,'Starlight','Звёздный зал','Salón estelar','finish'],
  ['amberFloor',15,'Amber','Янтарь','Ámbar','finish'],
  ['alpineFloor',17,'Mountain pine','Горная сосна','Pino alpino','finish'],
  ['sailPaper',16,'Little sails','Парусники','Veleros','wallpaper'],
  ['citronPaper',15,'Lemon grove','Лимоны','Limonero','wallpaper'],
  ['sakuraPaper',17,'Cherry blossom','Цветение','Cerezos','wallpaper'],
  ['peakPaper',16,'Alpine dawn','Вершины','Cumbres','wallpaper'],
  ['pawPaper',13,'Paw prints','Лапки','Huellitas','wallpaper'],
  ['fernPaper',14,'Herbarium','Гербарий','Herbario','wallpaper'],
  ['berryPaper',15,'Wild berries','Земляника','Fresas','wallpaper'],
  ['moonPaper',18,'Midnight','Полночь','Medianoche','wallpaper']
 ];
 const spaces={...fittings,
  curtain:[305,90,286,225],corner:[598,236,166,146],sill:[285,249,91,155],wall:[606,100,144,116],floor:[623,392,112,65],
  deskArt:[158,91,127,102],desk:[167,225,90,76],seat:[67,315,91,75],
  shelf:[844,101,89,77],armchair:[833,268,100,85],teaTable:[739,289,86,76],
  garland:[442,52,116,56],wallpaper:[274,94,54,94]
 };
 const allowed=(slot,id)=>items.some(x=>x[0]===id&&x.slice(5).includes(slot));
 const findSlot=(layout,id)=>Object.keys(spaces).find(k=>layout[k]===id);
 // Position uses the horizontal centre and bottom edge in room coordinates.
 const fixed=id=>['curtain','garland','wallpaper',...Object.keys(fittings)].includes(items.find(i=>i[0]===id)?.[5]);
 const clamp=(n,min,max)=>Math.round(Math.max(min,Math.min(max,n)));
 const surfaces=[
  [818,942,343],[60,164,373],[730,833,360],[155,277,296],
  [847,943,177],[104,270,198],[348,530,301]
 ];
 const supports=['lounge','oakSeat','roundDesk','writingDesk','greenLedge','bookLedge',null];
 function settle(id,x,y,home){
  const item=portable.find(i=>i[0]===id);
  if(!item||!Number.isFinite(x)||!Number.isFinite(y))return null;
  const [,,w,h]=spaces[item[5]];
  x=clamp(x,w/2+8,992-w/2);
  if(item[5]==='wall'){
   // Neither the window nor the arched doorway is a wall.
   if(x>510&&x<740&&y<126)return [clamp(x,581+w/2,756-w/2),122];
   if(x<513)return [clamp(x,30+w/2,305-w/2),clamp(y,48+h,197)];
   return [clamp(x,739+w/2,978-w/2),clamp(y,45+h,176)];
  }
  if(!['corner','sill'].includes(item[5])){
   const support=surfaces.filter(([l,r,b],i)=>(!home||!supports[i]||allowed(supports[i],home[supports[i]]))&&x>=l&&x<=r&&y<=b+22).sort((a,b)=>a[2]-b[2])[0];
   if(support)return [clamp(x,support[0]+18,support[1]-18),support[2]];
  }
  return [x,clamp(y,430,535)];
 }
 // Use tagged entries in the existing bounded home payload. No new public fields.
 function shareLayout(records){
  const home=layout(records),entries=JSON.parse(home.decor||'[]');
  for(const key of Object.keys(fittings)){
   if(home[key])entries.push(['fixed',key,home[key]]);
   delete home[key];
  }
  // The legacy wallpaper field only accepts the three original prints.
  if(home.wallpaper&&!['fernPaper','berryPaper','moonPaper'].includes(home.wallpaper)){
   entries.push(['fixed','wallpaper',home.wallpaper]);
   delete home.wallpaper;
  }
  if(entries.length)home.decor=JSON.stringify(entries);
  return home;
 }
 function unpack(home){
  if(typeof home.decor!=='string'||home.decor.length>2400)return home;
  const result={...home};
  try{
   for(const row of JSON.parse(home.decor)){
    if(!Array.isArray(row))continue;
    const [tag,key,id]=row;
    if(tag==='fixed'&&typeof key==='string'&&(key==='wallpaper'||Object.hasOwn(fittings,key))&&allowed(key,id))result[key]=id;
   }
  }catch{}
  return result;
 }
 function readDecor(value){
  const result=new Map();
  if(typeof value!=='string'||value.length>2400)return result;
  try{
   const data=JSON.parse(value);
   if(!Array.isArray(data))return result;
   for(const row of data){
    if(!Array.isArray(row))continue;
    const [id,x,y]=row,pt=settle(id,x,y);
    if(pt)result.set(id,pt);
   }
  }catch{}
  return result;
 }
 function position(records,id){
  const free=records['@'+id];
  if(free?.id===id)return settle(id,free.x,free.y);
  const old=Object.keys(spaces).find(k=>records[k]?.id===id);
  if(!old)return null;
  const [x,y,w,h]=spaces[old];
  return settle(id,x+w/2,y+h);
 }
 function arrange(records,id,point){
  const key='@'+id,slot=Object.keys(spaces).find(k=>records[k]?.id===id);
  const at=Math.max(Date.now(),(records[key]?.at||0)+1,(records[slot]?.at||0)+1);
  const changes={};
  if(slot)changes[slot]={id:'',at};
  if(point){
   const [x,y]=settle(id,...point);
   changes[key]={id,x,y,at};
  }else changes[key]={id:'',at};
  return changes;
 }
 function suggest(records,id){
  const item=portable.find(i=>i[0]===id);
  const used=portable.map(i=>position(records,i[0])).filter(Boolean);
  const candidates=item.slice(5).map(k=>{
   const [x,y,w,h]=spaces[k];return [x+w/2,y+h];
  });
  candidates.push([190,185],[870,170],[674,470],[284,490],[885,501],[109,506],[762,514],[608,521],[380,525]);
  const home=layout(records);
  const points=candidates.map(pt=>settle(id,...pt,home));
  return points.find(([x,y])=>!used.some(([a,b])=>Math.abs(a-x)<78&&Math.abs(b-y)<65))||points[0];
 }
 // Each purchase is a single movable object. Resolve simultaneous moves identically on all devices.
 function merge(rows){
  const out={},byId=new Map();
  for(const slot of Object.keys(spaces)){
   for(const row of rows){
    const r=row?.[slot],prev=out[slot];
    if(!r||!Number.isSafeInteger(r.at)||r.at<0||(r.id!==''&&!allowed(slot,r.id)))continue;
    if(!prev||r.at>prev.at||r.at===prev.at&&r.id>prev.id)out[slot]=r;
   }
   const piece=out[slot];
   if(!piece?.id)continue;
   const other=byId.get(piece.id);
   if(other&&out[other].at>=piece.at){out[slot]={id:'',at:piece.at};continue}
   if(other)out[other]={id:'',at:out[other].at};
   byId.set(piece.id,slot);
  }
  for(const [id] of portable){
   const key='@'+id;
   for(const row of rows){
    const r=row?.[key],prev=out[key];
    if(!r||!Number.isSafeInteger(r.at)||r.at<0||!(r.id===''||r.id===id&&settle(id,r.x,r.y)))continue;
    if(!prev||r.at>prev.at||r.at===prev.at&&JSON.stringify(r)>JSON.stringify(prev))out[key]=r;
   }
   const old=byId.get(id);
   if(old&&out[key]){
    if(out[key].at>=out[old].at)out[old]={id:'',at:out[key].at};
    else delete out[key];
   }
  }
  return out;
 }
 function layout(records){
  const home=Object.fromEntries(Object.keys(spaces).map(k=>[k,records[k]?.id||'']));
  const free=[];
  for(const [id] of portable){
   const r=records['@'+id];
   if(r?.id===id)free.push([id,r.x,r.y]);
  }
  if(free.length)home.decor=JSON.stringify(free);
  return home;
 }
 function move(records,slot,id){
  if(!allowed(slot,id))throw new Error('Invalid placement');
  const old=findSlot(layout(records),id);
  const at=Math.max(Date.now(),(records[slot]?.at||0)+1,(records[old]?.at||0)+1);
  const changes={};
  if(old)changes[old]={id:'',at};
  if(old!==slot)changes[slot]={id,at};
  return changes;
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
   <circle cx="52" cy="20" r="11" fill="#ffb2bd" stroke="#9982b3" stroke-width="5"/><circle cx="31" cy="35" r="4" fill="#412c45"/><circle cx="13" cy="43" r="5" fill="#f78083"/>`,
  cocoa:`<ellipse cx="46" cy="66" rx="38" ry="7" fill="#884338" opacity=".46"/>
   <ellipse cx="46" cy="61" rx="36" ry="7" fill="#fbe7b6"/><path d="M61 29q33-8 9 17l-11 2" stroke="#cf6844" stroke-width="8"/>
   <path d="M16 24Q18 60 31 61H51Q63 60 65 24Z" fill="#db6241"/><ellipse cx="40.5" cy="24" rx="25" ry="7" fill="#673839" stroke="#fff1cd" stroke-width="4"/>
   <path d="M41 51Q23 40 35 37Q39 36 41 40Q47 33 51 39Q54 44 41 51" fill="#fff2ce"/>
   <path class="steam" d="M34 16q6-4 0-11m14 8q-5-6 0-10" stroke="#fff6dc" stroke-width="3"/>`,
  journals:`<ellipse cx="44" cy="67" rx="41" ry="6" fill="#773843" opacity=".35"/>
   ${repeat(3,i=>`<g transform="translate(${5+i*5} ${50-i*16})"><rect width="${70-i*5}" height="17" rx="5" fill="${bookColors[i+1]}"/><path d="M12 8H${66-i*5}" stroke="#ffecd1" stroke-width="10"/><path d="M30 7v13l5-3 5 3V7" fill="#cf664c"/></g>`)}`,
  daisyPot:`<path d="M42 60 22 23M43 60 48 12M48 60 67 27" stroke="#4f7750" stroke-width="4"/>
   ${[[21,20],[46,13],[69,24]].map(([x,y])=>`<g transform="translate(${x} ${y})">${repeat(7,i=>`<ellipse cy="-8" rx="4.8" ry="7" transform="rotate(${i*360/7})" fill="#fff4d1"/>`)}<circle r="6" fill="#ffac3e"/></g>`).join('')}
   <path d="M26 42h38L57 70Q40 78 32 69Z" fill="#398886"/><rect x="23" y="39" width="43" height="9" rx="4" fill="#72c1ac"/><path d="M34 57h22" stroke="#ffcf84" stroke-width="3"/>`,
  candleJar:`<ellipse cx="45" cy="65" rx="29" ry="7" fill="#9b554b"/>
   <circle cx="46" cy="30" r="62" fill="url(#hearthGlow)"/><rect x="25" y="30" width="40" height="38" rx="8" fill="#cd6747" stroke="#ffe19f" stroke-width="3"/>
   <ellipse cx="45" cy="31" rx="19" ry="5" fill="#fff9cb"/><path d="M45 31V21" stroke="#773a31" stroke-width="3"/>
   <path class="tongues" style="--speed:.75s" d="M45 26Q31 23 46 1Q59 23 45 26" fill="#fffdb4" stroke="#ffae3c" stroke-width="2"/>
   <path d="M42 42q-11 15 12 12q-17 14-18-3Z" fill="#ffdd8f"/>`,
  bearToy:`<g stroke="#804739" fill="#d88a50" stroke-width="3"><circle cx="29" cy="15" r="11"/><circle cx="63" cy="15" r="11"/>
   <ellipse cx="46" cy="52" rx="21" ry="22"/><path d="M30 46l-9 12m41-12 10 12" stroke="#c47848" stroke-width="14"/>
   <ellipse cx="46" cy="29" rx="27" ry="22"/><circle cx="25" cy="65" r="11"/><circle cx="67" cy="65" r="11"/></g>
   <ellipse cx="46" cy="37" rx="12" ry="9" fill="#ffe1ae"/><path d="M34 27h.1m23 0h.1M44 34h4" stroke="#4c302c" stroke-width="6"/>
   <path d="M32 50l28 7v-9L32 58Z" fill="#419776"/>`,
  starPillow:`<path d="M37 10q9-16 17 0l8 13 18 3q14 3 2 15L70 52l2 14q1 14-14 8L46 67 27 75q-12 3-9-10l3-15L8 38q-9-11 6-14l16-2Z" fill="#ffd45d" stroke="#cc7435" stroke-width="4"/>
   <path d="M32 38v4m27-4v4m-18 4q4 6 9 0" stroke="#803e33" stroke-width="4"/><path d="M25 47h5m31 0h5" stroke="#fc9464" stroke-width="5"/>`
 };
 art.moonClock=`<g transform="translate(71 49)">
  <circle r="46" fill="#804839"/><circle cy="-3" r="44" stroke="#f8c46f" stroke-width="4" fill="#293d64"/>
  ${repeat(12,i=>`<circle transform="rotate(${i*30} 0 -3)" cy="-39" r="2" fill="#ffdb92"/>`)}
  <path d="M-9-28a17 17 0 1 0 21 21A21 21 0 0 1-9-28" fill="#ffe998"/>
  <path d="M16-26l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff5da"/>
  <path class="clockH" d="M0-3v-16" stroke="#f39764" stroke-width="5"/><path class="clockM" d="M0-3v-27" stroke="white" stroke-width="3"/><circle cy="-3" r="4" fill="#fac779"/>
  <g class="pendulum"><path d="M0 41v15" stroke="#8b4943" stroke-width="5"/><circle cy="55" r="8" fill="#ffca66" stroke="#8b4943" stroke-width="3"/></g></g>`;
 art.lantern=`<ellipse cx="46" cy="71" rx="31" ry="5" fill="#652e3444"/><path d="M34 22Q29-14 57 12L58 23" stroke="#653946" stroke-width="4"/>
 <rect x="22" y="23" width="48" height="43" rx="9" fill="#ffeabc" stroke="#673845" stroke-width="3"/>
 <g class="glow"><circle cx="46" cy="43" r="41" fill="url(#hearthGlow)"/><path d="M46 29l4 10 11 2-9 7 3 10-9-6-10 6 3-10-8-7 11-2Z" fill="#fffde1" stroke="#ffb747" stroke-width="2"/></g>
 <path d="M17 25L35 11h22l18 14ZM17 70L24 61H68L75 70Z" fill="#db6241" stroke="#623746" stroke-width="3"/>`;
 const variants={},baseId={};
 function group(ids){
  variants[ids[0]]=ids;
  for(const id of ids)baseId[id]=ids[0];
 }
 group(['oceanMat','plumMat','honeyMat']);
 group(['amberLights','roseLights','mintLights','rainbowLights']);
 art.velvet=`<path d="M6 8H86" stroke="#723837" stroke-width="6"/>`+
  repeat(2,i=>`<g transform="translate(${i?92:0} 0) scale(${i?-1:1} 1)"><path d="M8 9H41Q39 31 22 46L30 71Q18 76 6 71L12 46Z" fill="#ae3751"/><path d="M22 11L16 43L17 69" stroke="#e66466" stroke-width="6"/><path d="M10 45L23 47" stroke="#ffc660" stroke-width="5"/></g>`);
 for(const id of ['starPillow','cocoa','yarnBall','bearToy','candleJar','lantern']){
  const original=items.find(i=>i[0]===id);
  const family=[id];
  for(const [suffix,paint,edge,highlight,en,ru,es] of [
   ['Mint','#51bca9','#246b69','#b2f3ce','Mint','Мята','Menta'],
   ['Lilac','#a391e4','#634c91','#f1cafd','Lilac','Сирень','Lila']]){
   const variant=id+suffix;
   art[variant]=art[id].replace(/#(ffd45d|ef6581|db6241|d88a50|cd6747)/g,paint)
    .replace(/#(cc7435|99355a|ae3855|cf6844|804739|c47848|623746)/g,edge)
    .replace(/#(ffa896|ffe1ae|fc9464)/g,highlight);
   items.push([variant,original[1],original[2]+' · '+en,original[3]+' · '+ru,original[4]+' · '+es,...original.slice(5)]);
   family.push(variant);
  }
  group(family);
 }
 const portable=items.filter(i=>!fixed(i[0]));
 const lights={
  amberLights:['#ffcf58','#fff4af'],roseLights:['#ff7197','#fee2dd','#ffac69'],
  mintLights:['#83ffdd','#8bdafa','#f0ffb8'],rainbowLights:['#ff8383','#ffe578','#82f3bf','#7dcdff','#e995ff']
 };
 function stringOfLights(colors,n,depth){
  const w=32*n;
  return `<path d="M0 0Q${w/2} ${2*depth} ${w} 0" stroke="#50302e" stroke-width="3"/>
  ${repeat(n,i=>{
   const x=i*32+16,y=4*depth*(x/w)*(1-x/w),c=colors[i%colors.length];
   return `<g transform="translate(${x} ${y})"><path d="M0 0v9" stroke="#523438" stroke-width="4"/>
    <g class="houseGlow" style="animation-delay:-${i*.59}s" fill="${c}"><circle cy="14" r="26" opacity=".1"/><circle cy="14" r="15" opacity=".23"/></g>
    <ellipse cy="13" rx="6" ry="7" fill="${c}"/><ellipse cx="-2" cy="11" rx="1.7" ry="3" fill="#fff"/></g>`
  })}`;
 }
 const papers={
  sailPaper:['#5093b4','#a5dce1',`<path d="M6 29h37l-8 9H13Z" fill="#bf5846"/><path d="M22 4V26H7Z" fill="#fff9df"/><path d="M25 10V26H40Z" fill="#ffe59e"/><path d="M4 40q5-4 10 0t10 0t10 0t10 0" fill="none" stroke="#dcffff" stroke-width="2"/>`],
  citronPaper:['#faf0c1','#ffd58d',`<path d="M23 13Q2 14 6 33Q4 42 13 40C32 45 39 22 29 16Z" fill="#eda420"/><path d="M10 28q2-9 10-10" stroke="#fff4aa" stroke-width="4"/><path d="M27 15Q31-1 44 6Q40 18 27 15Q15 16 15 3Q28 4 27 15" fill="#488a56"/>`],
  sakuraPaper:['#b17b99','#e7adc0',`<g transform="translate(24 22)">${repeat(5,i=>`<path transform="rotate(${i*72})" d="M0 2Q-16-12-4-19L0-15L4-19Q16-12 0 2" fill="#ffe3e5"/>`)}<circle r="5" fill="#f3a448"/></g>`],
  peakPaper:['#657b99','#9babba',`<circle cx="34" cy="12" r="8" fill="#ffbe86"/><path d="M1 36L18 6L28 21L34 16L46 36Z" fill="#35486b"/><path d="M9 22L18 6L28 21L20 18L16 23L14 18Z" fill="#fff9de"/>`],
  pawPaper:['#ac93ba','#e3bed8',`<g fill="#744e83" transform="rotate(-18 24 22)"><path d="M9 32Q24 6 39 32Q43 43 24 38Q5 43 9 32"/>${repeat(4,i=>`<ellipse cx="${8+i*10}" cy="${i===0||i===3?18:10}" rx="4" ry="6"/>`)}</g>`],

  fernPaper:['#69988a','#95b59a',`<path d="M24 39V11" stroke="#b4d0a9" stroke-width="2"/><path d="M24 17Q13 7 24 2Q35 9 24 17M24 26Q8 25 9 12Q22 14 24 26M24 35Q41 33 39 20Q28 22 24 35"/>`],
  berryPaper:['#e99b8a','#ffa88b',`<path d="M23 16Q4 14 6 24T22 42Q38 33 37 22T23 16" fill="#bd514a"/><path d="M22 17Q11 17 11 7L22 13 26 4 28 11 38 7Q35 19 22 17" fill="#577b52"/><path d="M15 24h1m6 6h1m5-8h1" stroke="#ffd795" stroke-width="3"/>`],
  moonPaper:['#374265','#71638c',`<path d="M26 5A17 17 0 1 0 41 29Q15 33 26 5" fill="#ffdc83"/><path d="M41 3l2 6 5 2-5 2-2 6-2-6-6-2 6-2Z" fill="#fff4be"/>`]
 };
 function artSize(item){
  const slot=item[5];
  return ['corner','sill','wall','floor'].includes(slot)?spaces[slot].slice(2):[92,78];
 }
 // The shop swatch and the room use the same moulding and parquet artwork.
 const finishes={
  sageOak:    ['#385c54','#75a690','#b2cdae','#ffe4af','#dca268','#ac6841','leaf','chevron'],
  tideFloor:  ['#265477','#65a8b3','#c8eddf','#ffefd1','#8db8bd','#528894','wave','tile'],
  roseFloor:  ['#7d475a','#cc7d8a','#f4c1be','#ffe9c4','#e2ac8c','#b57668','bloom','plank'],
  moonFloor:  ['#352f53','#545883','#8185ba','#ffdb88','#686083','#423954','star','diamond'],
  amberFloor: ['#8a4b32','#ca8241','#f1b953','#fff2bc','#df914a','#ae5936','sun','tile'],
  alpineFloor:['#374a61','#638398','#acc2c7','#ffdeb3','#b38970','#835345','peak','chevron']
 };
 function finishArt(id,mini=false){
  const [edge,panel,inset,trim,wood,dark,token,cut]=finishes[id];
  const badge={
   leaf:'M0 14Q-19 7-16-10Q-1-9 0 6Q1-13 17-14Q18 3 0 14Z',
   wave:'M-24 3Q-12-9 0 0T24-4Q13 13 0 6T-24 8Z',
   bloom:'M0-4C-14-27-24-3-7 0C-31 5-12 23 0 6C12 23 31 5 7 0C24-3 14-27 0-4Z',
   star:'M0-19Q3-3 16 0Q3 3 0 19Q-3 3-16 0Q-3-3 0-19Z',
   sun:'M0-17L5-9L14-10L10-2L17 4L8 6L7 16L0 10L-7 16L-8 6L-17 4L-10-2L-14-10L-5-9Z',
   peak:'M-22 11L-6-14L3-2L9-10L23 11L10 2L7 6L-5-4Z'
  }[token];
  const prefix=mini?'swatch'+id:'roomFinish';
  const motif=cut==='chevron'?
   `<path d="M0 0L40 20V40L0 20ZM40 0L80-20V0L40 20ZM40 40L80 20V40L40 60Z" fill="${trim}" opacity=".24"/>
    <path d="M0 0L40 20L80 0M0 20L40 40L80 20M40 0V40M0 0V40" stroke="${dark}" stroke-width="2"/>`:
   cut==='plank'?`<path d="M0 0H80V19H0Z" fill="${trim}" opacity=".24"/><path d="M0 0H80M0 20H80M14 0V20M62 20V40" stroke="${dark}" stroke-width="2"/><path d="M29 9q15 4 34 0M8 34q18-5 34-2" stroke="${dark}" opacity=".6"/>`:
   `<path d="M0 20L40 0L80 20L40 40Z" fill="${cut==='diamond'?dark:trim}" opacity=".6" stroke="${trim}" stroke-width="2"/>
    <path d="M0 14L11 20L0 26M80 14L69 20L80 26M30 0L40 6L50 0M30 40L40 34L50 40" fill="${cut==='diamond'?trim:dark}"/>`;
  return `<defs>
   <pattern id="${prefix}Panel" patternUnits="userSpaceOnUse" x="0" y="282" width="84" height="72">
    <rect width="84" height="72" fill="${panel}"/>
    <path d="M6 66V15Q42-5 78 15V66Z" stroke="${edge}" fill="${inset}" stroke-width="3"/>
    <path d="M10 61V18Q42 0 74 18V61" stroke="${trim}" stroke-width="2" opacity=".85"/>
    <path transform="translate(42 37)" d="${badge}" fill="${token==='star'?trim:edge}" opacity=".88"/>
   </pattern>
   <pattern id="${prefix}Floor" width="80" height="40" patternUnits="userSpaceOnUse" y="367">
    <rect width="80" height="40" fill="${wood}"/>${motif}
   </pattern>
  </defs>
  <rect x="-800" y="279" width="2600" height="88" fill="url(#${prefix}Panel)"/>
  <path d="M-800 276h2600M-800 359h2600" stroke="${edge}" stroke-width="17"/>
  <path d="M-800 271h2600M-800 354h2600" stroke="${trim}" stroke-width="5"/>
  <path d="M-800 278h2600M-800 361h2600" stroke="${panel}" stroke-width="6"/>
  <rect x="-800" y="367" width="2600" height="1250" fill="url(#${prefix}Floor)"/>
  <path d="M-800 367h2600" stroke="${edge}" stroke-width="5"/>
  ${mini?'':'<rect x="-800" y="367" width="2600" height="240" fill="url(#floorShade)"/>'}`;
 }
 function thumb(item){
  const id=item[0];
  let [w,h]=artSize(item),body=art[id];
  const fit=item[5];
  if(fit==='finish')return `<svg class="art" aria-hidden="true" viewBox="0 268 252 198" fill="none">${finishArt(id,true)}</svg>`;
  if(Object.hasOwn(fittings,fit)){
   const [x,y,fw,fh]=fittings[fit];
   const image=fit==='mat'?rug(id):fit==='door'?doorArt(id):fit==='frame'?
    '<rect x="40" y="48" width="228" height="207" fill="#92d9ed"/>'+frameArt(16,id).replace(/<g class="drapes">[\s\S]*?<\/g><rect x="11"/,'<rect x="11"'):furniture[id];
   const box=fit==='door'?'-14 -5 156 277':fit==='frame'?'0 40 310 240':[x,y,fw,fh].join(' ');
   return `<svg class="art" aria-hidden="true" viewBox="${box}" fill="none" stroke-linecap="round" stroke-linejoin="round">${image}</svg>`;
  }
  if(lights[id]){
   w=128;h=89;
   body=`<rect fill="#543844" width="128" height="89" rx="14"/><g transform="translate(0 15)">${stringOfLights(lights[id],4,34)}</g>`;
  }
  if(papers[id]){
   const [base,,motif]=papers[id];
   body=`<rect width="92" height="78" rx="10" fill="${base}"/><g transform="translate(3 0) scale(.87)" fill="#b7d5ac">${repeat(4,i=>`<g transform="translate(${i%2*48} ${i>1?45:0})">${motif}</g>`)}</g>`;
  }
  return `<svg class="art" aria-hidden="true" viewBox="-2 -2 ${w+4} ${h+4}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
 }
 const rugs={
  oceanMat:['#245771','#3997a1','#a5efcd','#fff6c1','#19455a'],
  plumMat:['#593c78','#9662a0','#ec9dab','#ffe1be','#562f65'],
  honeyMat:['#ac5b29','#ef9f32','#ffd878','#fff3c8','#8e442e']
 };
 function rug(id){
  const [trim,center,ring,lace,edge]=Object.hasOwn(rugs,id)?rugs[id]:['#aa3e36','#da7351','#ec9262','#ffeaa8','#943433'];
  return `  <ellipse cx="495" cy="438" rx="242" ry="66" fill="#733030" opacity=".4"/>
  <ellipse cx="495" cy="431" rx="235" ry="65" fill="${trim}" stroke="#ffdf9e" stroke-width="6"/>
  <ellipse cx="495" cy="431" rx="225" ry="59" stroke="${ring}" stroke-width="5"/>
  <ellipse cx="495" cy="431" rx="214" ry="54" stroke="${lace}" stroke-width="4" stroke-dasharray="4 10"/>
  <ellipse cx="495" cy="431" rx="198" ry="47" fill="${center}" stroke="${edge}" stroke-width="4"/>
  <ellipse cx="492" cy="431" rx="107" ry="15" fill="#6a292b" opacity=".47"/>`;
 }
 function cabin(paper,mat,finish){
  const [base,light,motif]=papers[paper]||['#e7a461','#ffdf9e',''];
  return `<defs>
  <linearGradient id="roomPaper" x2="0" y2="1"><stop stop-color="${base}"/><stop offset=".65" stop-color="${light}"/><stop offset="1" stop-color="${base}"/></linearGradient>
  <linearGradient id="floorShade" x2="0" y2="1"><stop stop-color="#29182e" stop-opacity=".52"/><stop offset=".42" stop-color="#281423" stop-opacity="0"/><stop offset="1" stop-color="#fff1d9" stop-opacity=".21"/></linearGradient>
  <linearGradient id="floorboards" x2=".1" y2="1"><stop stop-color="#864332"/><stop offset=".48" stop-color="#e09a5f"/><stop offset="1" stop-color="#f6c17f"/></linearGradient>
  <linearGradient id="roomEdge"><stop stop-color="#522633" stop-opacity=".48"/><stop offset=".16" stop-color="#903a27" stop-opacity="0"/><stop offset=".83" stop-color="#903a27" stop-opacity="0"/><stop offset="1" stop-color="#522633" stop-opacity=".48"/></linearGradient>
  <pattern id="ceilingBoards" width="146" height="52" patternUnits="userSpaceOnUse">
   <rect width="146" height="52" fill="#955034"/>
   <path d="M0 4H146" stroke="#d58048" stroke-width="4"/>
   <path d="M0 0H146M0 52H146" stroke="#653632" stroke-width="4"/>
   <path d="M15 27q24-8 43-2t71 3M5 38h35m57-26h34" stroke="#7f4330" stroke-width="3"/>
  </pattern>
  <pattern id="wallPrint" width="96" height="90" patternUnits="userSpaceOnUse" fill="#b4d0a9">
   ${motif?`<g>${motif}</g><g transform="translate(48 45)">${motif}</g><path d="M72 17v8m-4-4h8M26 62v8m-4-4h8" stroke="#fff6b9" stroke-width="2"/>`:
   `<path d="M0 0h96M0 45h96M20 0v45m50 0v45" stroke="#af5e37" opacity=".45" stroke-width="3"/>
    <path d="M0 4h96M0 49h96" stroke="#fff7d9" opacity=".5" stroke-width="2"/>
    <path d="M5 62q16 4 32 1m-6 6h13M54 19h26" stroke="#b76c38" stroke-width="2" opacity=".27"/>`}
  </pattern>
  </defs>
  <path d="M-1500-800h4000V370h-4000Z" fill="#683330"/>
  <path d="M-800-100h2600V370H-800Z" fill="url(#roomPaper)"/>
  <path d="M-800-100h2600V370H-800Z" fill="url(#wallPrint)" opacity=".77"/>
  <path d="M-800-800h2600V0H-800Z" fill="url(#ceilingBoards)"/>
  ${repeat(6,i=>`<path d="M${i*200} 0l${(i-2.5)*400} -800" stroke="#693333" stroke-width="18"/>`)}
  <path d="M-800 0h2600M-800 368h2600" stroke="#72372f" stroke-width="30"/>
  <path d="M-800 15h2600M-800 29h2600" stroke="#a35137" stroke-width="12"/>
  <path d="M-800 23h2600" stroke="#f7b776" stroke-width="5"/>
  <path d="M-800 35h2600" stroke="#6d3430" stroke-width="6"/>
  <path d="M-800 45h2600" stroke="#793332" opacity=".2" stroke-width="14"/>
  ${Object.hasOwn(finishes,finish)?finishArt(finish):`
  <rect x="-800" y="280" width="2600" height="90" fill="#974835"/>
  ${repeat(36,i=>`<g transform="translate(${(i-11)*75+12} 288)"><rect width="68" height="62" rx="4" fill="#773a34"/><rect x="4" y="5" width="63" height="56" rx="4" fill="#b66642"/><path d="M12 52H55" stroke="#de9052" stroke-width="3"/></g>`)}
  <path d="M-800 276h2600M-800 359h2600" stroke="#693731" stroke-width="16"/>
  <path d="M-800 271h2600M-800 354h2600" stroke="#f6b674" stroke-width="6"/>
  <path d="M-800 279h2600" stroke="#bc684a" stroke-width="6"/>
  <path d="M-800 367h2600v1250H-800Z" fill="#f6c17f"/>
  <path d="M-800 367h2600v265H-800Z" fill="url(#floorboards)"/>
  <path d="${repeat(39,i=>`M${(i-19)*70+500} 369l${(i-19)*230} 700`)}" stroke="#76382e" opacity=".46" stroke-width="3"/>
  ${repeat(9,i=>`<path d="M-800 ${394+i*31+i*i*5}h2600" stroke="#73332b" stroke-width="3" opacity=".43"/>
   <path d="M-800 ${398+i*31+i*i*5}h2600" stroke="#ffd190" stroke-width="2" opacity=".55"/>`)}
`}
  <path d="M7-90V365M993-90V365" stroke="#68322c" stroke-width="26"/>
  <path d="M11-90V365M989-90V365" stroke="#ce7750" stroke-width="6"/>
  <path class="sun" d="M330 303H563L840 560H440Z" fill="#fff3b0" opacity=".35"/>
  ${rug(mat)}
  <path d="M-800-100h760v1450h-760ZM1040-100h760v1450h-760Z" fill="#522633" opacity=".48"/>
  <rect x="-40" y="-100" width="1080" height="1450" fill="url(#roomEdge)"/>
  <rect class="afterDark" x="-900" y="-900" width="2800" height="2100" fill="#1d173d" opacity=".54"/>`;
 }
 function frameArt(extra,style){
  const top=64-extra;
  return `<rect x="40" y="${top}" width="228" height="${191+extra}" rx="6" stroke="#713737" stroke-width="15"/>
  <rect x="40" y="${top}" width="228" height="${191+extra}" rx="4" stroke="#edac68" stroke-width="5"/>
  ${style==='gardenFrame'?`<path d="M116 48v206m76-206v206M40 118h228M40 187h228" stroke="#316758" stroke-width="9"/>
  <rect x="38" y="46" width="232" height="210" rx="8" stroke="#bce2be" stroke-width="8"/>`:
  style==='lunaFrame'?`<path fill="#42335f" fill-rule="evenodd" d="M35 44h238v214H35ZM154 55a99 96 0 1 0 .01 0"/>
   <ellipse cx="154" cy="151" rx="100" ry="97" stroke="#ffe0a2" stroke-width="7"/>
   <path d="M47 64h21M57 54v21M241 238h20M251 228v21" stroke="#ffe0a2" stroke-width="5"/>`:
   `  <path d="M154 ${top}V255M40 ${top+55+extra*.35}H267" stroke="#925039" stroke-width="8"/>
  <path d="M152 ${top}V255M40 ${top+53+extra*.35}H267" stroke="#ffd491" stroke-width="2.5"/>`}
  <path d="M64 ${top+6}h42l-53 86V${top+21}Zm57 0h14l-70 118H51Z" fill="white" opacity=".14"/>
  <g class="drapes"><path d="M16 ${top-8}H294" stroke="#643033" stroke-width="9"/>
  ${repeat(2,i=>`<g transform="translate(${i?308:0} ${top-7}) scale(${i?-1:1} ${1+extra/198})">
   <path d="M13 2Q46-6 87 1Q88 46 47 126L67 194Q46 207 12 197L22 122Q-1 50 13 2" fill="#992f45"/>
   <path d="M24 1Q7 48 32 121L21 195H40L38 121Q41 60 65 0" fill="#c74b4f"/>
   <path d="M40 4Q27 56 34 84" stroke="#f47c5f" stroke-width="5"/>
   <path d="M18 122l30 3" stroke="#fbd184" stroke-width="10"/>
   <path d="M47 127l6 16" stroke="#db984b" stroke-width="4"/><circle cx="54" cy="144" r="5" fill="#f9c576"/>
  </g>`)}
  </g><rect x="11" y="253" width="283" height="17" rx="5" fill="#74382f"/>
  <rect x="7" y="249" width="291" height="10" rx="4" fill="#ffc079"/>

  <rect class="afterDark" x="0" y="${top-18}" width="304" height="${225+extra}" fill="#180d36" opacity=".18" rx="18"/>`;
 }
 function ivy(x,y,n){
  return `<g transform="translate(${x} ${y})">
    <path d="M0 0q-8 26 1 ${n*11}" stroke="#345244" stroke-width="3"/>
    ${repeat(n,i=>`<path transform="translate(-2 ${i*11}) scale(${i%2?.85:-.85} .86)" d="M0 0Q8-9 19 13Q2 16 0 0" fill="${['#458465','#2d644d','#79a755'][i%3]}"/>`)}
  </g>`
 }
 function ledge(x,y,w){
  return `<g transform="translate(${x} ${y})"><path d="M18 8v25L42 8M${w-17} 8v25l-24-25" fill="#874032"/>
   <rect width="${w}" height="14" fill="#83392c" rx="4"/><rect y="-2" width="${w}" height="8" fill="#f7b06e" rx="4"/></g>`
 }
 function softChair(style,base,shade,rim){
  const bear=style==='bear',shell=style==='shell';
  return `<g transform="translate(880 343)" stroke="${shade}" stroke-width="4">
   <ellipse cy="55" rx="97" ry="13" fill="#582843" stroke="none" opacity=".3"/>
   <path d="M-59 27l-6 28M59 27l6 28" stroke="#794037" stroke-width="15"/>
   ${bear?[-1,1].map(k=>`<circle cx="${k*61}" cy="-100" r="24" fill="${base}"/><circle cx="${k*61}" cy="-100" r="13" fill="${rim}" stroke="none"/>`).join(''):''}
   <path fill="${base}" d="M-78 15L-88-58${bear?'Q-88-121 0-121T88-58':shell?'Q-100-106-56-97Q-46-125-22-111Q0-144 22-111Q46-125 56-97Q100-106 88-58':'C-104-90-77-111-44-99C-30-137 30-137 44-99C77-111 104-90 88-58'}L78 15Z"/>
   ${bear?`<ellipse cy="-55" rx="30" ry="22" stroke="none" fill="${rim}"/><path d="M-9-67Q0-73 9-67Q0-47-9-67" fill="${shade}"/><path d="M0-61v9q10 10 15 0M0-52q-10 10-15 0" fill="none"/><path d="M-40-77v4m80-4v4" stroke-width="10"/>`:
    shell?`<path d="M-56-95L-24-2M-22-110L-9-2M22-110L9-2M56-95L24-2" opacity=".6"/>`:
    `<path d="M-51-80Q-57-57-42-32M51-80Q57-57 42-32" stroke="${rim}" stroke-width="10"/><g transform="translate(0 -61) scale(2)" fill="#ffdf81"><path d="M0-14L4-5L14-4L7 3L9 13L0 8L-9 13L-7 3L-14-4L-4-5Z"/></g>`}
   <rect x="-88" y="-7" width="176" height="46" rx="19" fill="${shade}"/>
   <rect x="-75" y="-12" width="150" height="35" rx="17" fill="${base}"/>
   <path d="M-57-4H57" stroke="${rim}"/>
   ${[-1,1].map(k=>`<g transform="translate(${k*78} 0)"><rect x="-18" y="-42" width="36" height="78" rx="17" fill="${base}"/><circle cy="-24" r="12" stroke="none" fill="${rim}"/></g>`).join('')}
  </g>`;
 }
 const furniture={
  shellSeat:softChair('shell','#ef8b99','#943e60','#ffd3bf'),
  bearSeat:softChair('bear','#cd8351','#663533','#ffdb9c'),
  cloudSeat:softChair('cloud','#a5d7ed','#526293','#f2fdff'),
  fjordDesk:`<path d="M72 313L43 397M251 313L279 397M72 313L98 389M251 313L225 389" stroke="#805043" stroke-width="14"/>
   <rect x="52" y="303" width="216" height="34" rx="5" fill="#d79a5a" stroke="#865645" stroke-width="4"/>
   ${repeat(2,i=>`<g transform="translate(${57+105*i} 309)"><rect width="100" height="24" rx="4" fill="#fff6d8"/><rect x="38" width="24" height="7" rx="3" fill="#845448"/></g>`)}
   <rect x="32" y="291" width="258" height="16" rx="8" fill="#fff2cf" stroke="#965937" stroke-width="4"/>`,
  jadeDesk:`<g fill="#265656" stroke="#1b3640" stroke-width="4">
   <path d="M49 304H272V393H243Q221 382 225 335H94Q98 382 76 393H49Z"/>
   <rect x="34" y="296" width="253" height="31" rx="5"/>
   <rect x="27" y="289" width="267" height="15" rx="6" fill="#48958b"/>
   <path d="M35 294H285M54 383H78M244 383H268" stroke="#ffd889"/>
   ${repeat(3,i=>`<rect x="${47+i*76}" y="308" width="72" height="16" rx="4" fill="#41847c"/><circle cx="${83+i*76}" cy="316" r="5" fill="#ffd889" stroke-width="2"/>`)}</g>`,
  bistro:`<ellipse cx="782" cy="411" rx="39" ry="9" fill="#57405d"/><path d="M782 369V407" stroke="#57405d" stroke-width="18"/><path d="M780 373V403M757 409H807" stroke="#ffc77a" stroke-width="6"/><ellipse cx="782" cy="363" rx="63" ry="15" fill="#cc8a4c"/><ellipse cx="782" cy="357" rx="63" ry="13" fill="#fff1d2" stroke="#8f674c" stroke-width="3"/>`,
  stump:`<path d="M730 362Q737 399 719 411Q787 427 844 411Q822 394 833 362Z" fill="#b3613b" stroke="#652f30" stroke-width="4"/><path d="M753 374l-5 27M781 389v21M809 377l6 26" stroke="#83402e" stroke-width="6"/>${repeat(3,i=>`<ellipse cx="782" cy="360" rx="${61-19*i}" ry="${15-i*5}" fill="#ffce78" stroke="#a7542b" stroke-width="3"/>`)}`,

  writingDesk:`  <ellipse cx="160" cy="399" rx="146" ry="21" fill="#612c32" opacity=".38"/>
  <path d="M58 307v85M265 309v83" stroke="#67332c" stroke-width="17"/>
  <path d="M55 308v78M262 309v78" stroke="#ba6440" stroke-width="7"/>
  <path d="M48 309H269V340H48Z" fill="#79372d"/>
  <rect x="177" y="306" width="96" height="80" rx="6" fill="#73352d"/>
  ${repeat(3,i=>`<g transform="translate(182 ${309+i*24})"><rect width="86" height="22" rx="3" fill="#cc7242"/><path d="M4 3h77" stroke="#eea55b" stroke-width="3"/><rect x="33" y="8" width="21" height="7" rx="3" fill="#763a2e"/><path d="M36 9h15" stroke="#ffce62" stroke-width="5"/></g>`)}
  <rect x="35" y="297" width="253" height="17" rx="4" fill="#773130"/><rect x="31" y="293" width="260" height="12" rx="5" fill="#e49051"/><path d="M37 294H285" stroke="#ffd48a" stroke-width="4"/>`,
  oakSeat:`  <ellipse cx="113" cy="427" rx="79" ry="15" fill="#612c32" opacity=".4"/>
  <path d="M71 377 60 426m90-46 12 46M77 380v31m61-29v29" stroke="#683331" stroke-width="11"/>
  <path d="M71 377 60 421m90-41 12 41" stroke="#c47741" stroke-width="6"/>
  <path d="M70 373 59 313Q58 304 68 303H149Q158 303 158 313L148 375" stroke="#713628" stroke-width="12"/>
  ${repeat(4,i=>`<path d="M${81+i*19} 317v56" stroke="#ae5c37" stroke-width="8"/>`)}
  <rect x="54" y="304" width="111" height="20" rx="8" fill="#ce7640"/><path d="M62 307h94" stroke="#f9af64" stroke-width="5"/>
  <rect x="50" y="375" width="123" height="17" rx="6" fill="#723629"/>
  <rect x="51" y="365" width="121" height="17" rx="8" fill="#4c8b77" stroke="#335749" stroke-width="3"/>
  <path d="M63 370h96" stroke="#93c4a0" stroke-width="4"/>`,
  lounge:`  <path d="M824 374l-7 28m118-28 8 28" stroke="#733c2a" stroke-width="15"/>
  <rect x="800" y="226" width="157" height="158" rx="43" fill="#255551" stroke="#57362e" stroke-width="4"/>
  <rect x="812" y="229" width="133" height="123" rx="41" fill="#478b79" stroke="#7bb39b" stroke-width="5"/>
  <path d="M835 257q13 22 9 56m77-58q-12 21-7 54" stroke="#35695f" stroke-width="5"/>
  ${repeat(3,i=>`<circle cx="${847+i*32}" cy="279" r="5" fill="#2e6957"/>`)}
  <rect x="810" y="344" width="146" height="27" rx="13" fill="#336d60"/>
  <rect x="811" y="333" width="143" height="28" rx="14" fill="#63a489" stroke="#30574e" stroke-width="3"/>
  <path d="M826 341H938" stroke="#9cc6a0" stroke-width="4"/>
  ${[793,930].map(x=>`<g transform="translate(${x} 301)"><rect width="37" height="78" rx="18" fill="#397662" stroke="#214f46" stroke-width="4"/>
   <rect y="-5" width="37" height="35" rx="15" fill="#69ac8d"/><path d="M6 8q8-13 20-6" stroke="#b1d6aa" stroke-width="4"/></g>`).join('')}
  <path d="M923 296q32-12 43 10l5 76-45 5Z" fill="#cc593c"/>
  ${repeat(5,i=>`<path d="M${929+i*9} 306l5 88" stroke="#ffb55e" stroke-width="4"/>`)}
  <path d="M927 323l38-4m-36 26 38-4m-37 27 39-4" stroke="#ffdc85" stroke-width="4"/>`,
  roundDesk:`  <ellipse cx="782" cy="413" rx="71" ry="13" fill="#623130" opacity=".39"/>
  <path d="M750 366l-10 43m71-43 12 43M783 369v28" stroke="#76382c" stroke-width="12"/>
  <path d="M751 366l-10 39m70-39 12 39" stroke="#d88946" stroke-width="5"/>
  <ellipse cx="782" cy="366" rx="59" ry="13" fill="#87382a"/>
  <ellipse cx="782" cy="360" rx="59" ry="12" fill="#ec9c56" stroke="#ffcb81" stroke-width="3"/>`,
  bookLedge:`  ${ledge(34,199,249)}
  <g transform="translate(73 198) scale(1.2)">${books(6)}</g>
  <g transform="translate(51 180) scale(.94)">${plant}</g>
  ${ivy(53,198,5)}`,
  greenLedge:`  ${ledge(795,177,181)}
  <g transform="translate(803 175) scale(1.2)">${books(4)}</g><g transform="translate(950 155)">${plant}</g>
  ${ivy(955,174,7)}${ivy(929,175,3)}`,
  standingLamp:`  <path d="M781 381V181" stroke="#673737" stroke-width="10"/><path d="M779 382V181" stroke="#f7ba67" stroke-width="4"/>
  <path d="M767 383h31" stroke="#763b35" stroke-width="14"/>
  <path d="M744 217 710 375H861L815 217Z" fill="#ffeb8e" opacity=".18"/>
  <circle cx="781" cy="219" r="96" fill="url(#hearthGlow)"/>
  <path d="M757 157H804L826 223Q783 240 736 223Z" fill="#ffbd62" stroke="#904932" stroke-width="3"/>
  <path d="M770 158H791L799 228H760Z" fill="#ffe39b"/>
  <path d="M737 222Q779 235 825 222" stroke="#ffeda8" stroke-width="6"/>
  <path d="M803 229v26" stroke="#83462b" stroke-width="2"/><circle cx="803" cy="255" r="4" fill="#f8b855"/>`,
  oakClock:`  <g transform="translate(94 118)">
   <circle cy="5" r="41" fill="#5e302c" opacity=".26"/><circle r="40" fill="#924431" stroke="#6b322f" stroke-width="3"/>
   <circle r="33" fill="#fff1c5" stroke="#f1b866" stroke-width="4"/>
   ${repeat(12,i=>`<path transform="rotate(${i*30})" d="M0-24v${i%3===0?5:2}" stroke="#834d39" stroke-width="3"/>`)}
   <path class="hourHand" d="M0 0V-14" stroke="#594337" stroke-width="5"/><path class="minuteHand" d="M0 0V-22" stroke="#594337" stroke-width="3"/><circle r="4" fill="#d66245"/>
  </g>`,
  deskKit:`  <g transform="translate(53 290)">
   <path d="M7 2H54" stroke="#234e46" stroke-width="9"/><path d="M26 0 16-51 62-74" stroke="#774632" stroke-width="9"/>
   <path d="M26 0 16-51 62-74" stroke="#ffc460" stroke-width="4"/><circle cx="16" cy="-51" r="7" fill="#387666"/>
   <path class="readingLight" d="M50-50 67-69 132 2H43Z" fill="#fff3a2" opacity=".48"/>
   <path d="M64-84 84-66 45-42Q35-65 64-84" fill="#2d6656"/><path d="M45-42l39-24" stroke="#94bd86" stroke-width="6"/>
   <path d="M52-44l30-18" stroke="#ffed9a" stroke-width="5"/>
   <path d="M58-69l6-5" stroke="#72a495" stroke-width="5"/>
   <ellipse class="readingLight" cx="72" cy="-47" rx="80" ry="68" fill="url(#hearthGlow)"/>
  </g>
  <path d="M149 287l-6-27m10 25 6-29m-6 32 13-23" stroke="#6c5145" stroke-width="5"/>
  <path d="M136 269h35l-4 28h-27Z" fill="#618878"/><path d="M138 273h31" stroke="#a5d6a1" stroke-width="4"/>`,
 };
 const doorway=`<g>
  <path d="M-5 263V72A68 68 0 0 1 131 72V263Z" fill="#723737" stroke="#632d32" stroke-width="9"/>
  <path d="M0 260V72A63 63 0 0 1 126 72V260" fill="#843d32" stroke="#ed9854" stroke-width="8"/>
  <path d="M8 257V72A55 55 0 0 1 118 72V257Z" fill="#39756b"/>
  ${repeat(5,i=>`<path d="M${18+22*i} 61V249" stroke="#295959" stroke-width="2"/><path d="M${21+22*i} 61V248" stroke="#528e77" stroke-width="2"/>`)}
  <path d="M23 70A40 40 0 0 1 103 70Z" fill="#ffe5a0" stroke="#844432" stroke-width="7"/>
  <path d="M63 32V70M32 46L63 70L93 46" stroke="#aa583a" stroke-width="4"/>
  <rect x="22" y="90" width="82" height="58" rx="8" fill="#275953" stroke="#77a17e" stroke-width="3"/>
  <path d="M46 118L63 102L80 118M51 116V134H75V116M63 133V124" stroke="#ffd889" stroke-width="5"/>
  <rect x="23" y="185" width="80" height="56" rx="5" fill="#32645c" stroke="#78a283" stroke-width="4"/>
  <circle cx="100" cy="167" r="13" fill="#74352e"/><circle cx="100" cy="165" r="10" fill="#ffb550"/><circle cx="97" cy="161" r="4" fill="#fff2b0"/>
  <path d="M-8 263H134" stroke="#612e31" stroke-width="10"/>
 </g>`;
 function doorArt(style){
  if(style==='roseDoor')return `<rect x="-3" y="13" width="132" height="250" rx="9" fill="#bb5261" stroke="#693438" stroke-width="11"/>
   <rect x="10" y="27" width="106" height="224" rx="6" stroke="#ffae91" stroke-width="5"/>
   <path d="M63 131C-39 53 39 25 63 65C88 25 165 53 63 131Z" fill="#ffe5aa" stroke="#803c45" stroke-width="8"/>
   <path d="M24 176v54h78v-54Z" fill="#a43d51" stroke="#e68173" stroke-width="5"/>
   <circle cx="97" cy="153" r="11" fill="#ffca65" stroke="#773637" stroke-width="4"/>`;
  if(style==='starDoor')return `<path d="M0 263V48L63 6l63 42v215Z" fill="#373762" stroke="#563440" stroke-width="10"/>
   <path d="M13 251V56L63 22l50 34v195Z" stroke="#b799e7" stroke-width="5"/>
   <path d="M63 47l12 35 33 2-27 21 9 36-27-20-28 20 9-36-26-21 33-2Z" fill="#ffe59a"/>
   <path d="M39 163v23m-11-12h22m22 32v16m-8-8h16" stroke="#fae8ae" stroke-width="5"/>
   <circle cx="96" cy="168" r="10" fill="#ffca64"/>`;
  return doorway;
 }
 function fixtures(home){
  const pieces=Object.keys(fittings).flatMap(slot=>{
   const id=home[slot];
   if(!allowed(slot,id)||!Object.hasOwn(furniture,id)||id==='deskKit'&&!home.writingDesk)return [];
   return [[id,furniture[id]]];
  });
  return `<g id="roomDoor" transform="translate(620 154) scale(.81)">${doorArt(home.door)}</g>
   <g transform="translate(292 48)">${frameArt(16,home.frame)}</g>`+
   pieces.map(([id,svg])=>`<g data-fitting="${id}">${svg}</g>`).join('');
 }
 function create({edit,t,sound,change,leave}){
  const $=id=>document.getElementById(id);
  const stage=$('land'),pan=$('housePan'),vista=$('vista'),cat=$('catStage'),back=$('houseBack'),front=$('houseFront'),slots=$('furniture');
  const attr=(el,props)=>Object.entries(props).forEach(([name,value])=>el.setAttribute(name,value));
  let shown=false,previous='',mode='',ownFire=true,guestFire=true,center=.5,zoom=1;
  const lit=()=>mode==='guest'?guestFire:mode==='preview'||mode==='edit'||ownFire;
  function clock(date){
   if(!shown)return;
   const m=date.getMinutes();
   for(const node of slots.querySelectorAll('.clockH,.clockM')){
    const angle=node.classList.contains('clockH')?date.getHours()*30+m/2:m*6;
    node.setAttribute('transform','rotate('+angle+' 0 -3)');
   }
   front.querySelector('.hourHand')?.setAttribute('transform','rotate('+(date.getHours()*30+m/2)+')');
   front.querySelector('.minuteHand')?.setAttribute('transform','rotate('+m*6+')');
  }
  function resize(){
   if(!shown)return;
   const width=pan.clientWidth,height=pan.clientHeight;
   if(!width||!height)return;
   const editor=mode==='edit'||mode==='preview';
   const wide=width>=700||width/height>=1.45||editor&&width>=630&&width/height>=1;

   const w=(wide?width:Math.max(width,height*1000/560));
   zoom=Math.min(w/1000,height/560);
   // Put the additional height of a tall editor below the floor instead of cropping the desk.
   const top=Math.max(-120,(560-height/zoom)/2);
   stage.style.width=w+'px';
   stage.setAttribute('viewBox',[(1000-w/zoom)/2,top,w/zoom,height/zoom].join(' '));
   pan.scrollLeft=center*w-width/2;
   pan.classList.toggle('pannable',w>width+2);
   pan.classList.toggle('hasCaption',editor&&height-(503-top)*zoom>105);
  }
  function focus(id){
   if(!shown)return;
   const node=Array.from(slots.children).find(g=>g.dataset.piece===id);
   if(node?.dataset.center)center=Number(node.dataset.center)/1000;
   else{
    const fit=fittings[items.find(i=>i[0]===id)?.[5]];
    center=fit?(fit[0]+fit[2]/2)/1000:.5;
   }
   pan.scrollLeft=center*stage.clientWidth-pan.clientWidth/2;
  }
  new ResizeObserver(resize).observe(pan);
  pan.addEventListener('scroll',()=>{
   if(shown&&pan.scrollWidth>pan.clientWidth)center=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth;
  });
  // Native kinetic scrolling on touchscreens, mouse dragging on narrow desktop windows.
  let drag=null,dragged=false;
  pan.addEventListener('pointerdown',e=>{
   dragged=false;
   if(shown&&e.pointerType==='mouse'&&pan.scrollWidth>pan.clientWidth)drag={x:e.clientX,left:pan.scrollLeft};
  });
  pan.addEventListener('pointermove',e=>{
   if(!drag||!e.buttons)return;
   if(Math.abs(e.clientX-drag.x)>5){
    pan.setPointerCapture(e.pointerId);dragged=true;
    pan.scrollLeft=drag.left+drag.x-e.clientX;
   }
  });
  pan.addEventListener('click',e=>{if(dragged&&e.detail){e.preventDefault();e.stopPropagation()}},true);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pan.addEventListener(type,()=>{drag=null});
  // Convert screen motion through the SVG transform, including scrolling and letterboxing.
  let held=null,raf=0;
  function local(x,y){return new DOMPoint(x,y).matrixTransform(stage.getScreenCTM().inverse())}
  function track(){
   if(!held)return;
   const {node,cx,cy,dx,dy,w,h}=held;
   const rect=pan.getBoundingClientRect();
   const step=cx<rect.left+30?-7:cx>rect.right-30?7:0;
   if(step)pan.scrollLeft+=step;
   const p=local(cx,cy);
   held.x=clamp(p.x+dx,w/2+8,992-w/2);
   held.y=clamp(p.y+dy,h+12,535);
   node.setAttribute('transform',`translate(${held.x-w/2} ${held.y-h})`);
   if(step)raf=requestAnimationFrame(track);
  }
  function finish(e){
   if(!held||held.pid!==e.pointerId)return;
   cancelAnimationFrame(raf);
   const {id,x,y,node,original,w,h}=held;
   held=null;
   node.classList.remove('moving');
   if(e.type!=='pointerup'||!dragged){
    node.setAttribute('transform',original);
    if(e.type==='pointerup')edit(id);
    return;
   }
   previous='';
   const pt=settle(id,x,y,activeHome);
   edit(id,pt);
   const after=slots.querySelector('[data-piece="'+id+'"]');
   if(after&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const art=after.querySelector('svg');
    art?.animate([{transform:`translate(${x-pt[0]}px,${y-pt[1]}px)`},{transform:'translate(0,0)'}],
     {duration:Math.min(460,160+Math.abs(y-pt[1])),easing:'cubic-bezier(.36,.03,.77,1.17)'});
   }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])pan.addEventListener(name,finish);
  function movable(node,id,x,y,w,h){
   node.classList.add('movable');
   node.innerHTML+='<rect fill="transparent" width="'+w+'" height="'+h+'"/>';
   node.onpointerdown=e=>{
    if(held||!e.isPrimary||e.button!==0)return;
    e.stopPropagation();
    const p=local(e.clientX,e.clientY);
    drag=null;dragged=false;
    held={node,id,pid:e.pointerId,w,h,x:x+w/2,y:y+h,original:node.getAttribute('transform'),
     dx:x+w/2-p.x,dy:y+h-p.y,cx:e.clientX,cy:e.clientY};
    slots.append(node);node.classList.add('moving');
    pan.setPointerCapture(e.pointerId);
   };
  }
  pan.addEventListener('pointermove',e=>{
   if(!held||held.pid!==e.pointerId)return;
   if(!dragged&&Math.hypot(e.clientX-held.cx,e.clientY-held.cy)<4)return;
   dragged=true;held.cx=e.clientX;held.cy=e.clientY;
   cancelAnimationFrame(raf);track();
  });
  function hide(){
   if(!shown)return;
   document.body.classList.remove('houseScene');
   held=null;cancelAnimationFrame(raf);
   drag=null;dragged=false;shown=false;previous='';guestFire=true;center=.5;
   stage.removeAttribute('viewBox');stage.style.removeProperty('width');
   pan.scrollLeft=0;pan.classList.remove('pannable');
   vista.setAttribute('preserveAspectRatio','none');
   for(const el of [vista,cat])attr(el,{x:0,y:0,width:'100%',height:'100%',viewBox:'0 0 420 480'});
   slots.classList.remove('editing');
   back.replaceChildren();front.replaceChildren();slots.replaceChildren();
  }
  let activeHome={};
  function show(layout,nextMode,target,seatX=500){
   layout=unpack(layout);
   activeHome=layout;
   const entering=!shown||mode!==nextMode;
   mode=nextMode;
   if(entering)center=mode==='owner'?seatX/1000:.5;
   if(!shown){
    document.body.classList.add('houseScene');
    shown=true;
    attr(vista,{x:332,y:96,width:228,height:207,viewBox:'0 25 420 365',preserveAspectRatio:'xMidYMid slice'});
    attr(cat,{x:320,y:115,width:346,height:396});
    resize();clock(new Date());
   }else if(entering)resize();
   const signature=mode+document.documentElement.lang+JSON.stringify(layout)+target;
   if(previous===signature)return;
   previous=signature;slots.replaceChildren();
   back.innerHTML=cabin(allowed('wallpaper',layout.wallpaper)?layout.wallpaper:'',layout.mat,layout.finish);
   front.innerHTML=fixtures(layout);
   $('roomDoor').onclick=()=>{if(mode==='owner'||mode==='guest')leave()};
   front.querySelector('.drapes').style.display=layout.curtain==='velvet'?'':'none';
   front.querySelector('#roomDoor').style.cursor=['owner','guest'].includes(mode)?'pointer':'default';
   slots.classList.toggle('editing',mode==='edit');
   const points=readDecor(layout.decor);
   for(const [slot,[x,y,w,h]] of Object.entries(spaces)){
    const id=layout[slot];
    if(!allowed(slot,id)||points.has(id)||fixed(id))continue;
    points.set(id,settle(id,x+w/2,y+h));
   }
   if(allowed('garland',layout.garland))points.set(layout.garland,[500,0]);
   for(const [id,pt] of points){
    if(!fixed(id))points.set(id,settle(id,...pt,layout));
   }
   for(const [id,[cx,foot]] of [...points].sort((a,b)=>a[1][1]-b[1][1])){
    const item=items.find(i=>i[0]===id);
    const slot=item[5],[,,w,h]=spaces[slot],x=cx-w/2,y=foot-h;
    const label=item[2+languages.indexOf(document.documentElement.lang)];
    const group=document.createElementNS(stage.namespaceURI,'g');
    attr(group,{transform:`translate(${x} ${y})`,'data-center':cx,'data-space':slot,'data-piece':id});
    slots.append(group);
    if(id&&slot==='garland'){
     group.removeAttribute('transform');
     group.innerHTML=repeat(4,i=>`<g transform="translate(${i*250} 34) scale(.977 1)">${stringOfLights(lights[id],8,36)}</g>`);
    }else{
     const [iw,ih]=artSize(item);
     const shadow=slot==='wall'?'':`<ellipse cx="${w/2}" cy="${h-3}" rx="${w*.4}" ry="6" fill="#462026" opacity=".26"/>`;
     group.innerHTML=shadow+`<svg width="${w}" height="${h}" viewBox="0 0 ${iw} ${ih}" preserveAspectRatio="xMidYMax meet" overflow="visible">${art[id]}</svg>`;
    }
    function button(action,title){
     const b=document.createElementNS(stage.namespaceURI,'g');
     attr(b,{role:'button',tabindex:0,'aria-label':title,class:'roomPlay'});
     b.innerHTML=`<rect width="${w}" height="${h}" fill="transparent"/>`;
     group.append(b);
     const hint=document.createElementNS(stage.namespaceURI,'title');
     hint.textContent=title;b.prepend(hint);
     b.onclick=action;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}};
    }
    if(mode==='edit'&&!fixed(id)){
     movable(group,id,x,y,w,h);
     group.classList.toggle('selectedPiece',id===target);
    }
    const kind=baseId[id]||id;
    if((mode==='owner'||mode==='guest')&&['guitar','hearth','yarnBall','bearToy','mouseToy','lantern','candleJar','starPillow','moonClock'].includes(kind)){
     if(id==='hearth')group.classList.toggle('unlit',!lit());
     button(()=>{
      if(id==='hearth'){
       if(mode==='guest')guestFire=!guestFire;
       else ownFire=!ownFire;
       group.classList.toggle('unlit',!lit());change();
      }else{
       group.classList.remove('playing');group.getBoundingClientRect();group.classList.add('playing');
       if(kind==='lantern'||kind==='candleJar')group.classList.toggle('dimmed');
       if(kind==='guitar'||kind==='moonClock')sound();
      }
     },label);
    }
   }
   clock(new Date());
   if(entering&&(mode==='owner'||mode==='guest'))focus('');
  }
  return {show,hide,focus,clock,burning:()=>shown&&lit()&&!!slots.querySelector('[data-piece=hearth]')};
 }
 // Avoid legacy items, freely placed objects and the fixed desk lamp.
 function restSpots(home){
  const points=readDecor(home.decor);
  const beds=[];
  for(const [slot,legacy,x,y,w] of [
   ['lounge','armchair',881,349,224],['writingDesk','desk',171,296,262],['roundDesk','teaTable',782,360,182]
  ]){
   if(!home[slot]||home[legacy]||slot==='writingDesk'&&home.deskKit)continue;
   if([...points].some(([id,pt])=>{
    const [cx,foot]=settle(id,...pt,home);
    const [, ,iw,ih]=spaces[items.find(i=>i[0]===id)[5]];
    return Math.abs(x-cx)<w*.30+iw/2&&foot>y-w*.29&&foot-ih<y+3;
   }))continue;
   beds.push({x,y,w});
  }
  return beds;
 }
 return {restSpots,shareLayout,unpack,fittings,fixed,position,arrange,suggest,settle,readDecor,items,variants,baseId,spaces,allowed,findSlot,merge,layout,move,thumb,create};
})();
// Floor and furniture anchors share the room's 1000 × 560 coordinate system.
function createRoaming({eligible,home,quiet}){
 const cat=document.getElementById('catStage'),pan=document.getElementById('housePan');
 const pet=document.getElementById('pet');
 const rug={x:493,y:439,w:346};
 const stops=[{x:170,y:485,w:313},{x:320,y:450,w:316},rug,
  {x:612,y:489,w:341},{x:712,y:443,w:301},{x:831,y:486,w:317}];
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 const mix=(a,b,f)=>a+(b-a)*f;
 const ease=v=>v*v*(3-2*v);
 let active=false,frame=0,follow=false,next,seat=rug,previous=null;
 const later=()=>{next=Date.now()+105000+Math.random()*155000};
 later();
 function place({x,y,w}){
  const k=w/420;
  for(const [name,value] of Object.entries({x:x-w/2,y:y-393*k,width:w,height:480*k}))cat.setAttribute(name,value);
  if(follow&&pan.scrollWidth>pan.clientWidth+1){
   const pixel=pan.scrollWidth*x/1000;
   pan.scrollLeft=pixel-pan.clientWidth/2;
  }
 }
 pan.addEventListener('pointerdown',()=>{follow=false});
 function stop(){
  if(!active)return;
  active=false;cancelAnimationFrame(frame);
  profileMotion.stop();kittenMotion.stop();delete pet.dataset.act;
  cat.classList.remove('roaming');place(seat);
  follow=false;later();
 }
 function begin(force=false){
  if(active||!eligible(force))return;
  const start=seat;
  const beds=catHouse.restSpots(home()).filter(b=>Math.abs(b.x-start.x)>165);
  const bed=beds.length&&(force||Math.random()<.42)?pick(beds):null;
  const sign=bed?Math.sign(bed.x-start.x):0;
  const approach=bed?{x:bed.x-sign*85,y:465,w:288}:null;
  const choices=stops.filter(p=>p!==previous&&Math.abs(p.x-(approach||start).x)>145&&
   (!bed||Math.abs(p.x-start.x)>95));
  const nearby=choices.filter(p=>Math.abs(p.x-(approach||start).x)<420);
  const goal=pick(nearby.length&&Math.random()<.82?nearby:choices);
  const legs=[];
  const walk=(from,to)=>{
   const length=Math.abs(to.x-from.x);
   // Short, soft starts and stops with a steady, unhurried stride between them.
   legs.push({kind:'walk',from,to,ms:1200+length*(22+Math.random()*5),dir:Math.sign(to.x-from.x)});
  };
  if(bed){
   walk(start,approach);
   legs.push({kind:'up',from:approach,to:bed,dir:sign,ms:740},
    {kind:'relax',ms:30000+Math.random()*35000},{kind:'wake',ms:2300},
    {kind:'down',from:bed,to:approach,dir:-sign,ms:680});
   walk(approach,goal);
  }else walk(start,goal);
  const route={distance:0,direction:0,turn:1};
  let phase,epoch=performance.now();
  function enter(leg){
   profileMotion.stop();kittenMotion.stop();delete pet.dataset.act;
   phase=leg;
   if(leg.dir){
    route.direction=leg.dir;route.distance=0;route.turn=leg.kind==='walk'?1:0;
    profileMotion.show(true,route);
   }else{
    pet.dataset.act=leg.kind;kittenMotion.play(leg.kind);place(bed);
   }
  }
  function draw(now){
   if(!eligible(force)){stop();return}
   while(legs.length&&now-epoch>=legs[0].ms)epoch+=legs.shift().ms;
   if(!legs.length){previous=start;seat=goal;stop();return}
   const leg=legs[0];
   if(phase!==leg)enter(leg);
   if(leg.dir){
    const {from,to,ms}=leg,u=(now-epoch)/ms;
    const jump=leg.kind!=='walk',ramp=Math.min(.28,950/ms);
    const progress=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2;
    const k=jump?ease(u):progress/(1-ramp);
    const p={x:mix(from.x,to.x,k),y:mix(from.y,to.y,k),w:mix(from.w,to.w,k)};
    if(jump)p.y-=68*4*u*(1-u);
    else{
     p.y+=Math.sin(Math.PI*k)*15;
     route.turn=1-ease(Math.min(1,u*ms/750,(1-u)*ms/750));
     // Integrate the ground distance at the current body scale.
     route.distance+=Math.abs(p.x-(leg.lastX??from.x))*420/p.w;
     leg.lastX=p.x;
     seat=p;
    }
    place(p);
   }
   frame=requestAnimationFrame(draw);
  }
  active=true;
  // Respect manual panning instead of snapping the camera to the cat.
  const offset=pan.scrollWidth*start.x/1000-pan.scrollLeft-pan.clientWidth/2;
  follow=pan.scrollWidth<=pan.clientWidth+1||Math.abs(offset)<4||
   (pan.scrollLeft<1&&offset<0)||(pan.scrollLeft+pan.clientWidth>=pan.scrollWidth-1&&offset>0);
  quiet();cat.classList.add('roaming');
  draw(epoch);
 }
 setInterval(()=>{
  if(!active&&Date.now()>next&&eligible(false)&&!pet.dataset.act&&!document.hidden)begin();
 },1200);
 return {begin,stop,restore:()=>place(seat),get seatX(){return seat.x},get active(){return active}};
}
