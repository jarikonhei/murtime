// The first item in each section is part of the free starter set.
const belgorod=['belgorod',10,'Belgorod 1','Белгород 1','Bélgorod 1'];
const belgorod2=['belgorod2',10,'Belgorod 2','Белгород 2','Bélgorod 2'];
const catalog={
 skin:[
  ['ginger',0,'Ginger','Рыжик','Canela'],
  ['snow',12,'Snowball','Снежок','Nieve'],
  ['mist',14,'Silver','Дымок','Plata'],
  ['mocha',18,'Mocha','Мокко','Moca'],
  ['lilac',21,'Lilac','Сирень','Lila'],
  ['rose',22,'Peach','Персик','Melocotón'],
  ['onyx',28,'Black','Чёрный','Negro'],
  ['tabby',23,'Grey tabby','Полосатик','Atigrado'],
  ['truffle',27,'Truffle','Трюфель','Trufa'],
  ['tiger',32,'Tiger','Тигр','Tigre'],
  ['calico',26,'Calico','Трёхцветка','Tricolor'],
  ['siam',35,'Siamese','Сиамский','Siamés'],
  ['cosmos',50,'Stardust','Звёздный','Estelar']
 ],
 hat:[
  ['bare',0,'No hat','Без шляпки','Sin gorro'],
  ['sprout',6,'Sprout','Росток','Brote'],
  ['beret',8,'Beret','Берет','Boina'],
  ['beanie',11,'Pom-pom','Помпон','Pompón'],
  ['mage',19,'Wizard','Чародей','Mago'],
  ['crown',20,'Crown','Корона','Corona'],
  ['explorer',15,'Explorer','Шляпа туриста','Explorador'],
  ['pirate',16,'Pirate','Пират','Pirata'],
  ['chef',12,'Chef','Повар','Chef'],
  ['straw',10,'Sun hat','Соломка','Pamela'],
  ['graduate',14,'Graduate','Выпускник','Birrete'],
  ['berryCap',14,'Strawberry','Клубничка','Fresa'],
  ['newsboy',13,'Newsboy cap','Восьмиклинка','Gorra clásica'],
  ['frogCap',15,'Frog bucket hat','Панама-квакушка','Gorro de rana'],
  ['stargazer',18,'Stargazer','Звездочёт','Astrónomo'],
  ['bloomHat',16,'Blossom wreath','Венок','Corona floral'],
  ['admiral',19,'Admiral','Адмирал','Almirante'],
  ['rabbit',17,'Bunny','Зайка','Conejito']
 ],
 suit:[
  ['classic',0,'Bell','Бубенчик','Cascabel'],
  ['bow',11,'Bow tie','Бабочка','Pajarita'],
  ['apron',12,'Apron','Фартук','Delantal'],
  ['sailor',15,'Sailor','Моряк','Marinero'],
  ['honey',17,'Bumblebee','Шмель','Abejita'],
  ['frog',18,'Froggy','Лягушонок','Ranita'],
  ['ranger',19,'Ranger','Следопыт','Explorador'],
  ['captain',22,'Captain','Капитан','Capitán'],
  ['royal',25,'Royal cape','Мантия','Capa real']
 ],
 place:[
  ['meadow',0,'Meadow','Поляна','Pradera'],
  belgorod,belgorod2,
  ['island',12,'Lagoon','Лагуна','Laguna'],
  ['alps',16,'Alps','Альпы','Alpes'],
  ['dunes',14,'Dunes','Дюны','Dunas'],
  ['city',18,'Rooftops','Крыши','Azoteas'],
  ['sakura',22,'Sakura','Сакура','Sakura'],
  ['beacon',20,'Lighthouse','Маяк','Faro'],
  ['grove',21,'Fairy woods','Чаща','Bosque'],
  ['cabin',10,'Christmas cabin','Рождественский домик','Cabaña navideña'],
  ['arctic',24,'Polar lake','Заполярье','Lago polar']
 ]
};
const regularPrice={cabin:22};
// Vertical offset and width relative to the center of the forehead.
const hatFit={
 berryCap:[9,1],newsboy:[10,1],frogCap:[9,1],stargazer:[9,1],bloomHat:[9,1],admiral:[9,1],
 sprout:[4,1],beret:[8,1],beanie:[9,.97],mage:[10,.92],crown:[9,1],
 explorer:[12,.9],pirate:[15,.93],chef:[11,.94],straw:[9,.91],graduate:[15,.95],rabbit:[13,.95]
};
const giftSet={
 skin:['lyolik',0,'Лёлик','Лёлик','Лёлик'],
 suit:['loveTee',0,'Love tee','Футболка','Camiseta'],
 place:['oryol',0,'Орёл','Орёл','Орёл']
};
const shirtPrint='Девушка лучшего парня';
// Highlight, coat, shade, stripes, outline
const coats={
 truffle:['#cc9679','#996552','#764339','#633838','#4b2b30'],
 lyolik:['#f1bc77','#d99450','#b25f36','#874121','#673b2b'],
 ginger:['#ffbd58','#ff9f3e','#f1802f','#da6924','#753d28'],
 snow:['#fffefb','#fffdf6','#dedfee','#dbcfc6','#715366'],
 mist:['#cad6e6','#9cafc9','#7087a1','#566885','#394258'],
 mocha:['#f0c394','#ce976c','#ae704d','#884d35','#5d392b'],
 lilac:['#e6d3ff','#c1a6ef','#ad83d2','#8965bc','#554074'],
 rose:['#ffdccb','#ffaaa8','#ed8a85','#d55f71','#803d51'],
  onyx:['#393d55','#1b1c2d','#101020','#c8bb98','#0c0b19'],
  tabby:['#bcbcbe','#a4a4a7','#818184','#515155','#37373b'],
  tiger:['#ffbf5a','#ff912a','#ed7219','#332329','#412829'],
  calico:['#fffcf3','#fff5e6','#f7dcc4','#dd7937','#553939'],
  siam:['#fff0cf','#f3d7ae','#c49573','#694738','#543730'],
  cosmos:['#6269ba','#484580','#362955','#292047','#241b40']
};
const svgArt=(id,content,stroke='#633f36')=>
 '<g id="'+id+'" stroke="'+stroke+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+content+'</g>';
const starPath='<path d="M0-12L4-4L13-3L6 3L8 12L0 7L-8 12L-6 3L-13-3L-4-4Z" fill="#ffda58" stroke="#9e592f" stroke-width="2"/>';
const capArt=[
svgArt('bare','<circle cx="210" cy="155" r="31" fill="none"/><path d="M188 133L232 177"/>','#889991'),
svgArt('sprout',`
 <path d="M210 179Q210 150 216 141" stroke-width="6"/>
 <path d="M211 161Q182 166 171 137Q205 130 211 161" fill="#8eda73"/>
 <path d="M214 147Q212 116 254 118Q248 151 214 147" fill="#52bb78"/>
 <path d="M218 143L237 130M205 156L187 145" stroke="#368657" stroke-width="3"/>`,'#365c3b'),
svgArt('beret',`
 <g transform="rotate(-12 210 165)"><path d="M211 142Q209 127 224 128" stroke-width="9"/>
 <path d="M166 177C139 153 175 138 208 136C251 133 291 168 248 177Z" fill="#e9514b"/>
 <rect x="164" y="168" width="89" height="16" rx="8" fill="#ae3b43"/>
 <path d="M172 157Q181 149 195 149" stroke="#ff9680" stroke-width="6"/>
 <g transform="translate(245 159) scale(.73)">${starPath}</g></g>`,'#753334'),
svgArt('beanie',`
 <path d="M159 173Q164 117 210 118Q256 118 261 173" fill="#3988b5"/>
 <circle cx="210" cy="115" r="15" fill="#fff6cf"/>
 <path d="M180 165L186 141M203 162L204 137M227 162L222 139M247 162L240 144" stroke="#8fdaee" stroke-width="5"/>
 <rect x="152" y="160" width="116" height="26" rx="12" fill="#9ce2e6"/>
 <path d="M168 171V178M183 170V177M240 170V177M253 171V178" stroke="#549eb8"/>
 <rect x="199" y="163" width="24" height="20" rx="5" fill="#ffd166"/>`,'#344765'),
svgArt('mage',`
 <path d="M164 167Q187 89 263 108Q233 116 251 167Z" fill="#7563b8"/>
 <path d="M168 152Q209 159 246 150L251 169H163Z" fill="#ffb04a"/>
 <path d="M144 177Q207 152 276 177Q289 196 223 184Q131 198 144 177Z" fill="#544586"/>
 <g transform="translate(210 137) scale(.8)">${starPath}</g>
 <circle cx="233" cy="119" r="3" fill="#ffe499" stroke="none"/>
 <rect x="200" y="153" width="21" height="17" rx="3" fill="#ffde62"/>`,'#453465'),
svgArt('crown',`
 <path d="M171 173L158 124L191 145L210 112L229 145L262 124L249 174Z" fill="#ffc943"/>
 <path d="M169 151L183 162H239L251 151L246 175H174Z" fill="#eba025" stroke="none"/>
 <circle cx="158" cy="124" r="6" fill="#ffdb52"/><circle cx="210" cy="112" r="7" fill="#ffdf64"/><circle cx="262" cy="124" r="6" fill="#ffdb52"/>
 <rect x="166" y="165" width="88" height="17" rx="7" fill="#ffdf66"/>
 <path d="M210 136L220 149L210 161L200 149Z" fill="#f35a68"/>
 <path d="M176 172H188M193 172H197" stroke="#fff5b5"/>`,'#854422')
];
// Short vests share their full embroidery across views. Coordinates are
// relative to the centre of the chest, with the waist at y = 33.
const fabrics={
 bow:['#354569','#e7e8f7','#232944'],apron:['#dc575a','#ffdab2','#792f39'],
 sailor:['#fff9e7','#4275b4','#263b60'],honey:['#ffce45','#75412b','#58342a'],
 frog:['#55b583','#b4e690','#245440'],royal:['#b72853','#ffcd57','#652036'],
 ranger:['#809c56','#eaca82','#453b28'],captain:['#253c63','#ffd064','#1a233d'],
 loveTee:['#fff6eb','#e45772','#812543']
};
const embroidery={
 bow:`<path d="M-32-26L0 22L32-26" fill="#fffaf0"/>
  <path d="M-44-22L-32 1L-37 5L-6 23L-25-24M44-22L32 1L37 5L6 23L25-24" fill="#647ba7"/>
  <path d="M-4-4Q-31-23-27 4T-3 6M4-4Q31-23 27 4T3 6" fill="#e43954"/>
  <path d="M-16 0L-8 3M16 0L8 3" stroke="#a32141" stroke-width="2.5"/>
  <rect x="-7" y="-6" width="14" height="15" rx="5" fill="#ff7465"/>
  <circle cy="15" r="2.5" fill="#293249" stroke="none"/>`,
 sailor:`<path d="M-51-17L-42 5L0 18L42 5L51-17Z" fill="#3968ad"/>
  <path d="M-42-10L-37 0L0 12L37 0L42-10" fill="none" stroke="#fff9ee" stroke-width="3"/>
  <path d="M-2 9L-17 20L-6 24L0 16L7 24L17 20L2 9" fill="#d53745"/>
  <circle cy="10" r="7" fill="#ff665b"/>`,
 honey:`<path d="M-50-12Q0 6 50-12M-49 6Q0 23 49 6" stroke-width="10" fill="none"/>
  <g transform="translate(19 3) rotate(15)" stroke="#d88a34" stroke-width="1.5">
  ${[0,72,144,216,288].map(a=>`<ellipse cy="-9" rx="6" ry="8" fill="#fffdef" transform="rotate(${a})"/>`).join('')}
  <circle r="7" fill="#ffac29"/></g>`,
 frog:`<path d="M-34 20Q0-17 34 20Q0 31-34 20" fill="#d3f396" stroke="none"/>
  <path d="M-49-16Q-51 9 0 11Q51 9 49-16Z" fill="#96df7e"/>
  <g fill="#ffffec"><circle cx="-28" cy="-6" r="11"/><circle cx="28" cy="-6" r="11"/></g>
  <g fill="#234539" stroke="none"><circle cx="-26" cy="-6" r="5"/><circle cx="26" cy="-6" r="5"/></g>
  <path d="M-9-2Q0 6 9-2" fill="none"/><path d="M-20 11L-22 20M20 11L22 20" stroke="#fff7cf" stroke-width="4"/>`,
 royal:`<path d="M-49 14L-28-8L-35 22L-8 3M49 14L28-8L35 22L8 3" fill="#851940" stroke="none"/>
  <path d="M-51-19C-63-5-51 6-40 3Q-34 14-22 8Q0 19 22 8Q34 14 40 3C51 6 63-5 51-19Z" fill="#fff3dc"/>
  <path d="M0-12L16 3L0 21L-16 3Z" fill="#ffd559"/>
  <path d="M0-5L9 3L0 13L-9 3Z" fill="#41c6cd" stroke-width="2"/><path d="M-3 3L0 0" stroke="#faffde" stroke-width="2"/>`,
 ranger:`<path d="M-41-17L-34 17M41-17L34 17" stroke-width="10"/>
  <path d="M-41-17L-34 17M41-17L34 17" stroke="#b57649" stroke-width="5"/>
  <path d="M-42-26Q-34-1 0 10Q34-1 42-26Z" fill="#ffac39"/>
  <path d="M-21-9L0 3L21-9" fill="#de6331" stroke-width="2"/>
  <circle cy="11" r="12" fill="#fff3b1"/>
  <path d="M5 3L3 14L-5 19L-3 8Z" fill="#d14538" stroke-width="1.8"/>`,
 captain:`<path d="M-51-8L-31-3L-25-17L-46-22ZM51-8L31-3L25-17L46-22Z" fill="#ffcf60"/>
  <path d="M-28-23L0 20L28-23Z" fill="#fff4dd"/>
  <path d="M-11-16L-5-4L-9 5L0 18L9 5L5-4L11-16Z" fill="#f25750" stroke-width="2.4"/>
  <g fill="#ffcf60" stroke-width="1.7">${[-24,24].map(x=>`<circle cx="${x}" cy="3" r="4.3"/><circle cx="${x}" cy="15" r="4.3"/>`).join('')}</g>`,
 apron:`<path d="M-36-24L-39 17Q0 31 39 17L36-24H23V-7Q0-2-23-7V-24Z" fill="#fff2d6"/>
  <path d="M-19 1Q0 5 19 1V14Q0 25-19 14Z" fill="#f4ad7f" stroke-width="2.2"/>
  <path d="M0 16C-21 4-6-2 0 6C6-2 21 4 0 16" fill="#d84550" stroke="none"/>`,
 loveTee:`<rect x="-33" y="-16" width="66" height="39" rx="8" fill="#fff6eb" stroke="none"/>
  <path d="M-40-26Q0-12 40-26" fill="none" stroke="#d43e5d" stroke-width="6"/>
  <text text-anchor="middle" fill="#872140" stroke="none" font-family="Nunito,sans-serif" font-size="13.8" font-weight="1000">${shirtPrint.split(' ').map((word,i)=>`<tspan x="0" y="${-6+i*13}">${word}</tspan>`).join(' ')}</text>`
};
// The near shoulder moves in front of the chest when the cat turns.
// The two sides of the binding share one lower curve in every pose.
function vestCut(front,id){
 const side=1-front,cape=id==='royal',formal=id==='bow'||id==='captain';
 const flare=cape?12:id==='frog'?5:0;
 const left=-51-flare-(cape?2:11)*side,right=51+flare+(6-flare)*side;
 const tip=cape?35:formal?28:23;
 const l=tip-(cape?7:4)*side,r=tip-14*side;
 const mid=cape?14:formal?23:34;
 const curve=(x,y)=>`C${x-6} ${y-22} ${-51-side*6} ${-33-side*23} ${-35-side*15} ${-36-side*28}
   Q0 ${-28-side*25} 36 ${-36-side*20}Q${right+5} -15 ${right} ${r-9}`;
 const waist=mid+side*4;
 const lower=`L${right} ${r}C${right-6} ${r+5} ${32+side*9} ${mid+6+side*8} ${side*17} ${waist}
  Q-30 ${mid+5-side*6} ${left} ${l}Z`;
 const start=`M${left} ${l-9}`;
 return {
  cloth:start+curve(left,l)+lower,
  band:start+`Q-30 ${mid-4-side*6} ${side*17} ${waist-9}
   C${32+side*9} ${mid-3+side*8} ${right-6} ${r-4} ${right} ${r-9}`+lower
 };
}
const sleeveMarks={
 bow:'<circle cx="-11" cy="24" r="3" fill="#222e49" stroke="none"/>',
 captain:'<path d="M-21 11Q0 19 21 11" stroke="#ffd064" stroke-width="3"/><path d="M0-12L3-6L10-5L5 0L6 6L0 3L-6 6L-5 0L-10-5L-3-6Z" fill="#ffe38d" stroke-width="1.6"/>',
 sailor:'<path d="M-21 13Q0 21 21 13" stroke="#3968ad" stroke-width="4"/><g stroke="#325a98" fill="none" stroke-width="3"><circle cy="-7" r="3"/><path d="M0-4V9M-6 0H6M-10 4Q0 15 10 4"/></g>',
 honey:'<path d="M-20 1Q0 10 20 1" stroke-width="9"/>',
 frog:'<path d="M-15 0Q-1-18 12-1Q1 14-15 0Z" fill="#c6f18c" stroke-width="2"/><path d="M-14 0L3-2" stroke-width="2"/>',
 ranger:'<path d="M-13-9H13V7L0 14L-13 7Z" fill="#ffdd84" stroke-width="2"/><path d="M-8 6L0-6L8 6Z" fill="#446749" stroke="none"/>',
 apron:'<path d="M-16-5Q0 2 16-5M-19 7Q0 14 19 7" stroke-width="4" stroke="#ffa4a0"/>',
 loveTee:'<path d="M0 10C-26-5-8-16 0-5C8-16 26-5 0 10" fill="#e45772" stroke="none"/>'
};
function cuff(id){
 const [cloth,trim,ink]=fabrics[id];
 // The top opens into the chest. Only the seam and the rolled edge are outlined.
 return `<g stroke="${ink}" stroke-width="3.2" stroke-linejoin="round">
  <path d="M-20 18Q-23-5-14-17Q-2-24 14-16Q21-7 20 18Z" fill="${cloth}" stroke="none"/>
  <path d="M-20 18Q-23-5-14-17Q-15 2-9 20Z" fill="#27162a" opacity=".19" stroke="none"/>
  <path d="M-20 18Q-23-5-14-17M20 18Q21 5 17-4" fill="none"/>
  <path d="M-20 15Q0 22 20 15L21 24Q1 31-21 24Z" fill="${trim}" stroke-width="2.6"/>
  <path d="M-14 20Q0 24 14 20" stroke="white" opacity=".46" stroke-width="1.8" fill="none"/>
  <g transform="translate(0 -1) scale(.9)" fill="none">${sleeveMarks[id]}</g>
 </g>`;
}
// Distinct details on the part of the back visible when curled up or walking.
const backDetails={
 bow:'<path d="M-12-19V18M-6-19V18" stroke="#8495b5" stroke-width="3"/><circle cy="3" cx="4" r="4" fill="#ffdb90"/>',
 captain:'<path d="M-9-24V27M-2-24V27" stroke="#ffd064" stroke-width="3"/>',
 sailor:'<path d="M-7-21L13-15V21L-9 13Z" fill="#3464a2"/><path d="M-2-16V8L11 14" stroke="#fff9ed" stroke-width="3"/>',
 honey:'<path d="M-8-27V24M8-26V25" stroke-width="8"/>',
 frog:'<path d="M12-20Q-19-19-11 0Q-1 16 13 16" fill="#99dc76"/>',
 royal:'<path d="M-12-25V24" stroke="#ffcd57" stroke-width="4"/><g transform="translate(2 1) scale(.8)">'+starPath+'</g>',
 ranger:'<path d="M-5-24V22" stroke-width="9"/><path d="M-5-24V22" stroke-width="5" stroke="#bd7345"/><rect x="-12" y="-3" width="14" height="9" rx="2" fill="#ffe49b"/>',
 apron:'<path d="M-6-22V24" stroke="#fff1d2" stroke-width="7"/><path d="M-6 0Q-22-19-19 2Q-17 11-6 4Q13 15 9-5Q7-13-6 0" fill="#fff1d2" stroke-width="2"/>',
 loveTee:sleeveMarks.loveTee
};
// Shared by shop icons, the seated cat and every frame of the walking rig.
function tailor(id,front,dir=1,reach=0){
 const side=1-front,tee=id==='loveTee',cape=id==='royal';
 const spread=tee?44:40,sw=tee ? .68 : .84;
 const nearX=-spread*front-(tee?16:10)*side+17*reach;
 const width=(cape?1:.86)*front+(cape ? .69 : tee ? .61 : .50)*side;
 const x=(cape?15:tee?24:28)*side;
 return {
  near:`translate(${nearX} ${3-6*side}) rotate(${12-37*reach}) scale(${sw+.24*side} ${1+.14*side})`,
  far:`translate(${spread-3*side} 3) rotate(-12) scale(${-sw*front} 1)`,
  // Keep the text readable even when the entire skeleton faces left.
  print:`translate(${x} ${side*2}) rotate(${-6*side}) scale(${tee?width*dir*.85:width} 1)`
 };
}
function vest(id,preview=true){
 const pose=tailor(id,1);
 const [cloth,trim,ink]=fabrics[id],cut=vestCut(1,id),cape=id==='royal';
 return `<g stroke="${ink}" stroke-width="3.7" fill="none">
  <path class="fabric" fill="${cloth}" d="${cut.cloth}"/>
  <path class="folds" fill="url(#clothLight)" d="${cut.cloth}" stroke="none"/>
  <path class="hem" fill="${trim}" d="${cut.band}" stroke-width="2.5"/>
  <g class="backSeam" opacity="0">
   <path d="M-49-58Q-65-29-57 18L-50 20Q-59-18-42-57Z" fill="${trim}" stroke-width="2.5"/>
   <use href="#back-${id}" transform="translate(-39 -24) rotate(6)"/>
  </g>
  ${cape?`<path d="M-59 24L-39-5L-41 19L-19 9M58 16L37-5L41 14L24 9" fill="#841936" stroke="none"/>`:
   !preview?'':`<use class="farSleeve" href="#sleeve-${id}" transform="${pose.far}"/>
    <use class="nearSleeve" href="#sleeve-${id}" transform="${pose.near}"/>`}
  <use class="chestPrint" href="#stitch-${id}" transform="${pose.print}"/>
 </g>`;
}
const outfitArt=[
 '<linearGradient id="clothLight"><stop stop-color="#241534" stop-opacity=".28"/><stop offset=".38" stop-color="#fff" stop-opacity=".04"/><stop offset=".7" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#35162a" stop-opacity=".19"/></linearGradient>',
 svgArt('classic','<path d="M151 312Q210 334 269 312L264 331Q210 355 156 331Z" fill="#38947d"/><circle cx="210" cy="343" r="19" fill="#ffca48"/><path d="M210 362V351M203 334L199 340"/>'),
 ...Object.keys(fabrics).map(id=>
  `<g id="stitch-${id}" stroke="${fabrics[id][2]}" stroke-width="3">${embroidery[id]}</g>
   <g id="back-${id}" fill="none" stroke="${fabrics[id][2]}" stroke-width="2.5">${backDetails[id]}</g>`+
  (id==='royal'?'':`<g id="sleeve-${id}" transform="${id==='loveTee'?'translate(-3 12) scale(.82 .61)':'scale(1)'}">${cuff(id)}</g>`)+
  svgArt('torso-'+id,`<g transform="translate(210 333)">${vest(id,false)}</g>`)+
  svgArt(id,`<g transform="translate(210 333)">${vest(id)}</g>`))
];
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const flyingLights=repeat(9,i=>`<g transform="translate(${i%2===0?22+i*10:410-i*13} ${262+i*17%101})" fill="#fff695">
 <g class="firefly" style="--flight:${7+i%5}s;--delay:-${i*1.87}s"><circle r="10" opacity=".12"/><circle r="6" opacity=".2"/><circle r="2.4" fill="#fffea6"/></g></g>`);
document.getElementById('meadowFlies').innerHTML=flyingLights;
const snowfall=repeat(36,i=>`<g class="flake" style="--fall:${8+i%7}s;--delay:-${(i*3.73)%14}s" transform="translate(0 ${(i*103)%372})">
 <circle cx="${i*59%420}" r="${3+i%3}" fill="#d4faff" opacity=".25"/><circle cx="${i*59%420}" r="${1.25+i%3*.68}" fill="#f6ffff"/>
 </g>`);
const skyArt=`
 <linearGradient id="midnight" x2="0" y2="1"><stop stop-color="#142044"/><stop offset=".6" stop-color="#384a82"/><stop offset="1" stop-color="#ac80aa"/></linearGradient>
 <linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#ffbe91"/><stop offset="1" stop-color="#ffedbe"/></linearGradient>
 <linearGradient id="pink" x2="0" y2="1"><stop stop-color="#ebc9e9"/><stop offset="1" stop-color="#ffebcf"/></linearGradient>
 <linearGradient id="nightShade" x2="0" y2="1"><stop stop-color="#18264b" stop-opacity=".24"/><stop offset=".42" stop-color="#162051" stop-opacity=".55"/><stop offset="1" stop-color="#0d1c50" stop-opacity=".67"/></linearGradient>
 <g id="moonSky" class="afterDark">
 <rect width="420" height="330" fill="url(#midnight)"/>
 ${repeat(55,i=>`<circle cx="${(i*97+19)%414}" cy="${(i*83+29)%239}" r="${.8+i%3*.45}" fill="#fff6d7" opacity="${.45+(i%4)*.15}"/>`)}
 <g transform="translate(100 128)"><circle r="49" fill="#ffeeb3" opacity=".09"/><circle r="37" fill="#ffeeb3" opacity=".12"/><path d="M6-29A30 30 0 1 0 30 9A26 26 0 0 1 6-29Z" fill="#fff1b3"/></g>
 <path d="M344 92q1 9 8 10q-7 1-8 10q-1-9-8-10q7-1 8-10M146 84q1 7 6 8q-5 1-6 8q-1-7-6-8q5-1 6-8M58 186q1 8 7 9q-6 1-7 9q-1-8-7-9q6-1 7-9" fill="#fff8cd"/>
 </g>

 <g id="pine"><path fill="#347674" d="M0-103L-21-59H-12L-31-29H-18L-39 0H39L18-29H31L12-59H21Z"/><path fill="#f1fcff" d="M0-103L-19-63L-6-71L0-62L8-71L19-63ZM-14-56L-29-32L-9-42L2-34L12-42L30-32L14-56L2-46Z"/></g>
 <g id="palm"><path stroke="#945439" stroke-width="15" d="M0 4Q24-103-5-169"/><path stroke="#c88040" stroke-width="7" d="M1-3Q20-106-7-169"/>
 <path fill="#278067" d="M-6-164Q-51-217-92-156Q-45-172-6-164Q-43-156-32-94Q-11-121-6-164Q53-140 57-111Q61-175-6-164Q60-217 87-166Q30-176-6-164"/>
 <path fill="#55a75f" d="M-6-164Q-64-172-56-116Q-40-149-6-164Q7-224 59-215Q18-194-6-164Q-28-243-66-219Q-25-204-6-164"/>
 <g fill="#aa6232"><circle cx="-14" cy="-160" r="9"/><circle cx="1" cy="-154" r="10"/></g></g>
 <g id="cactus" fill="none" stroke="#46866f" stroke-width="15"><path d="M0 0V-87M0-35Q-28-26-26-59M0-56Q23-46 20-73"/><circle cx="-3" cy="-97" r="9" fill="#f06069" stroke="none"/></g>
 <g id="blossoms">
 ${repeat(22,i=>`<circle cx="${(i*19%105)-52}" cy="${(i*17%51)-23}" r="${10+i%10}" fill="${['#ef94ad','#ffb8ca','#ffd6d5'][i%3]}"/>`)}
 </g>`;
function landscape(id,ground,lights='',sky='sky'){
 return `<g id="${id}">
 <rect width="420" height="335" fill="url(#${sky})"/>
 <circle class="sun" cx="100" cy="128" r="35" fill="#fff4af"/>
 <use href="#moonSky"/>
 <g class="cloudLine"><use href="#cloud" x="295" y="130"/><use href="#cloud" x="-32" y="169"/></g>
 <g class="terrain">${ground}</g>
 <g class="afterDark"><rect width="420" height="480" fill="url(#nightShade)"/>${lights}</g>
 ${id==='arctic'||id==='alps'?snowfall:''}
 </g>`;
}
function cityWindows(i){
 const top=201+i*31%87;
 // Keep each row above the rooftop ledge.
 const rows=Math.min(3,1+Math.floor((296-10-top)/20));
 return repeat(rows,j=>`<path class="windowLight" style="--delay:-${(i*4.1+j*1.2)%9}s" d="M${i*49+1} ${top+20*j}h8v10h-8Z m19 0h8v10h-8Z" fill="#ffd87b" opacity="${.3+((i+j)%3)*.33}"/>`);
}
const scenery=[
 landscape('island',`
 <path d="M255 257Q316 151 422 207V280" fill="#67b99c"/>
 <rect y="232" width="420" height="196" fill="#49bed2"/>
 <path class="swell" d="M-30 272Q98 244 233 270T450 269V355H-30Z" fill="#7fe1d9"/>
 <g class="tide"><path d="M-12 287Q88 332 226 303T432 299V480H-12Z" fill="#ffdf98"/>
 <path d="M-12 287Q88 332 226 303T432 299" fill="none" stroke="#fffce2" stroke-width="7"/></g>
 <g stroke="#e2ffff" stroke-width="3.5" fill="none">
 ${repeat(4,i=>`<path class="foam" style="--delay:-${i*1.1}s" d="M${12+i%2*41} ${240+i*15}q15 6 32 0t35 0m220 0q15 6 32 0t35 0"/>`)}
 </g>
 <g class="boat"><path d="M311 218H364L353 228H320Z" fill="#ad5135"/><path d="M336 214V169L309 214Z" fill="#fff9d8"/><path d="M340 182V214H362Z" fill="#ec7757"/></g>
 <use href="#palm" transform="translate(25 326) scale(.93)"/><use href="#palm" transform="translate(402 348) scale(-.72 .72)"/>
 ${repeat(18,i=>`<ellipse cx="${i*97%420}" cy="${326+i*23%111}" rx="5" ry="2" fill="#eca961"/>`)}`,
 '<path d="M81 243H113M69 251H133M86 258H119M61 271H133M83 282H127" stroke="#a7e1ff" stroke-width="3"/>'),
 landscape('alps',`
 <path d="M0 254L121 158L202 222L301 117L420 233V390H0" fill="#7393b6"/>
 <path d="M50 215L121 158L167 194L135 187L119 204L103 186ZM236 186L301 117L374 188L331 168L311 197L290 156L269 176" fill="#fffdf5"/>
 <path d="M0 238Q110 304 222 250T420 242V480H0Z" fill="#d8f0fc"/>
 <path d="M0 316Q150 245 330 300L420 276V480H0" fill="#fffdfa"/>
 ${[11,65,356,414].map((x,i)=>`<use href="#pine" transform="translate(${x} ${307+i*6}) scale(${[1.62,.86,1.05,1.67][i]})"/>`).join('')}
 <path d="M-4 394Q27 315 145 351L336 350Q392 333 422 373V480H0" fill="#c5e7f5"/>
 <path d="M0 373Q74 339 136 363T420 359V480H0" fill="#f2feff"/>`,
 ''),
 landscape('dunes',`
 <path d="M0 234L35 195L52 194L68 171L78 171L94 201L131 227L343 220L366 162L388 161L420 217V394H0" fill="#d78962"/>
 <path d="M0 253Q72 192 209 249T420 211V471H0" fill="#eaa265"/>
 <path d="M0 268Q68 300 222 256T420 234V480H0" fill="#ffcb73"/>
 <path d="M0 297Q152 213 384 307L420 343V480H0" fill="#ef9b53"/>
 <path d="M0 302Q142 263 211 308T420 277V480H0" fill="#ffd991"/>
 <use href="#cactus" transform="translate(56 314) scale(.86)"/><use href="#cactus" transform="translate(357 296) scale(.53)"/><use href="#cactus" transform="translate(396 322) scale(1.27)"/>
 <path stroke="#df9647" stroke-width="4" d="M25 336L51 335M63 337L76 336M339 319L362 318M301 329L351 326"/>`,
 flyingLights,'sunset'),
 landscape('city',`
 <path d="M0 220L33 220V183H65V209H125V176H179V211H228V189H266V221H342V178H368V201H420V385H0" fill="#bd93ab"/>
 ${repeat(9,i=>`<rect x="${i*49-8}" y="${189+i*31%87}" width="47" height="180" fill="${['#70678f','#6383aa','#8e7598'][i%3]}"/>`)}
 <path d="M0 311H420V480H0Z" fill="#d88766"/>
 <path d="M0 321H420M0 361H420M0 409H420M0 458H420" stroke="#9f5b56" stroke-width="5"/>
 <path d="M0 296H420V316H0Z" fill="#f0b385"/>
 <path d="M0 88Q210 164 420 86" stroke="#463c56" stroke-width="4"/>`,
 repeat(9,cityWindows),'pink') +
 '<g id="stringLights">'+repeat(12,i=>`<g transform="translate(${12+i*36} ${92+Math.sin(i*Math.PI/11)*34})"><path d="M0 -2V9" stroke="#494156" stroke-width="4"/><circle cy="13" r="6" fill="#fff4ae"/><circle class="afterDark fairyLight" style="--delay:-${i*1.38}s" cy="13" r="16" fill="#ffcd71" opacity=".22"/></g>`)+'</g>',
 landscape('sakura',`
 <path d="M0 253L132 154L248 242Q337 167 420 219V398H0" fill="#959ac9"/>
 <path d="M62 207L132 154L201 209L141 185L121 193L114 184Z" fill="#fff1f2"/>
 <rect y="244" width="420" height="110" fill="#96cfe3"/>
 <path d="M0 278Q118 320 420 275V480H0Z" fill="#acc778"/>
 <path d="M327 265V185M373 265V185M316 201H382" stroke="#bb4847" stroke-width="9"/>
 <path d="M305 179Q353 193 394 179" stroke="#613e56" stroke-width="11"/>
 <g class="cherryTrees"><path d="M-2 321Q65 227 21 149M36 229L82 168M410 312Q393 128 335 114" stroke="#6d4551" stroke-width="18"/>
 ${[[8,113],[64,152],[7,187],[391,89],[351,122],[415,153],[315,102],[34,80]].map(([x,y])=>`<use href="#blossoms" x="${x}" y="${y}"/>`).join('')}
 </g>
 ${repeat(17,i=>`<g transform="translate(${i*97%420} ${119+i*17%85})"><path class="petal" style="--delay:-${i*1.07}s" d="M-6 0Q-4-5 6-2Q2 6-6 0" fill="#ffd3e5"/></g>`)}
 ${repeat(17,i=>`<ellipse rx="5" ry="3" transform="translate(${i*97%420} ${300+i*37%110}) rotate(${i*19})" fill="#ffd3e5"/>`)}`,
 flyingLights+'<path d="M50 180V211M388 175V205" stroke="#584657" stroke-width="3"/><g fill="#ffa972" stroke="#ffe5ab" stroke-width="3"><rect x="37" y="211" width="26" height="35" rx="11"/><rect x="375" y="205" width="26" height="35" rx="11"/></g>','pink')
];

// Matching sets can also be mixed with the original wardrobe.
capArt.push(
svgArt('explorer',`
 <path d="M158 165Q158 120 176 116Q210 125 244 116Q262 120 262 165" fill="#c49955"/>
 <path d="M175 124Q204 149 245 124Q213 162 175 124" fill="#926239" stroke="none"/>
 <path d="M160 149Q210 157 260 149L265 168H155Z" fill="#71432b"/>
 <path d="M264 149Q263 121 283 111Q288 138 257 154" fill="#6aae91"/>
 <path d="M133 152Q160 172 210 162Q260 172 287 152Q285 191 225 182Q210 178 195 182Q135 191 133 152" fill="#e7b768"/>
 <rect x="199" y="151" width="22" height="15" fill="#ffc660" rx="3" stroke-width="3"/><path d="M206 158H215" stroke-width="4"/>`,'#663e23'),
svgArt('pirate',`
 <path d="M149 168L142 144Q161 151 172 126Q210 80 248 126Q259 151 278 144L271 168" fill="#36384d"/>
 <path d="M152 181Q210 167 268 181L273 162Q210 147 147 162Z" fill="#e55350"/>
 <path d="M146 147L152 161M274 147L268 161M153 176Q210 162 267 176" stroke="#ffce64" stroke-width="5"/>
 <use href="#paw" color="#ffefcd" x="192" y="114" width="36" height="36"/>`,'#382c39'),
svgArt('chef',`
 <path d="M167 159C118 147 147 94 180 115C186 87 235 87 241 115C280 94 300 147 253 159L250 174H170Z" fill="#fffdf1"/>
 <path d="M187 145L181 131M210 145V125M233 145L239 131" stroke="#c8c6c9"/>
 <path d="M165 152Q210 146 255 152L252 181Q210 176 168 181Z" fill="#fff9e6"/>
 <path d="M170 171Q210 165 250 171" stroke="#de564c" stroke-width="6"/>`,'#684948')
);
const ripples=repeat(17,i=>`<path d="M${(i*179)%413} ${245+i*17%76}h${10+i%4*7}" stroke="#cdffff" stroke-width="3" opacity=".65"/>`);
const shroom=`<g id="mushroom">
 <path d="M-14 0L-9-54H9L14 0" fill="#ffe9c6" stroke="#b17854" stroke-width="3"/>
 <path d="M-44-41C-32-106 32-106 44-41Q0-25-44-41" fill="#db5c52" stroke="#994937" stroke-width="3"/>
 <g fill="#fff1d7"><circle cx="-18" cy="-61" r="8"/><circle cx="17" cy="-54" r="7"/><circle cy="-74" r="6"/></g></g>`;
const coast=`<path d="M0 347Q61 274 138 322Q198 354 284 312Q343 287 420 333V480H0Z" fill="#91bb87"/>
 <use href="#bush" x="-37" y="339" color="#39816a"/><use href="#bush" x="364" y="339" color="#68a376"/>
 ${repeat(12,i=>`<use href="#daisy" transform="translate(${(i*97)%420} ${331+i*13%74}) scale(.68)"/>`)}`;
scenery.push(
 landscape('beacon',`
 <rect y="230" width="420" height="197" fill="#56b9c7"/>${ripples}
 <path d="M264 262L294 226L345 219L420 208V277L374 265Z" fill="#6f8686"/>
 <path d="M312 226L323 156H351L362 226Z" fill="#fff0d9" stroke="#825456" stroke-width="3"/>
 <path d="M319 177H355L358 195H316Z" fill="#dd5548"/>
 <rect x="323" y="135" width="28" height="23" rx="2" fill="#ffda72" stroke="#49415b" stroke-width="4"/>
 <path d="M315 135L337 116L359 135ZM313 158H361M337 116V102" fill="#e64f44" stroke="#474354" stroke-width="4"/>
 <path d="M0 257L55 233L129 247L172 276L0 293" fill="#78a5a6"/>
 <path d="M56 184Q67 181 71 193Q74 181 86 181M84 205Q96 201 100 212Q103 201 113 199" fill="none" stroke="#537385" stroke-width="3"/>
 ${coast}`,
 '<linearGradient id="beaconGold"><stop stop-color="#ffefac" stop-opacity=".05"/><stop offset=".66" stop-color="#ffeb9b" stop-opacity=".5"/><stop offset="1" stop-color="#fff7b4"/></linearGradient><path class="beam" d="M336 140L-70 95V214L336 152Z" fill="url(#beaconGold)"/><circle class="lamp" cx="336" cy="146" r="29" fill="#ffce6b" opacity=".26"/><rect x="325" y="139" width="23" height="17" fill="#fff9b2"/>'),
 landscape('grove',`
 ${repeat(8,i=>`<use href="#pine" transform="translate(${i*65-14} 292) scale(1.5 ${1+i%3*.4})"/>`)}
 <path d="M0 254Q210 217 420 273V480H0Z" fill="#9cc976"/>
 <path d="M-25 331Q31 268 9 94L47 54L61 177Q114 137 132 73Q128 149 61 196Q53 290 93 310Z" fill="#795348"/>
 <path d="M399 23Q350 224 393 260L353 321L440 326V27Z" fill="#80524a"/>
 ${repeat(9,i=>`<circle cx="${i*53}" cy="${[77,26,-7,2,5,-12,21,32,92][i]}" r="74" fill="${i%2?'#559963':'#69ab64'}"/>`)}
 ${coast}${shroom}
 <use href="#mushroom" transform="translate(60 337) scale(1.23)"/><use href="#mushroom" transform="translate(98 346) scale(.62)"/>
 <use href="#mushroom" transform="translate(366 313) scale(.92)"/><use href="#mushroom" transform="translate(395 333) scale(.47)"/>`,
 flyingLights+'<g transform="translate(415 -96) scale(-1 1)">'+flyingLights+'</g><g fill="#ffea8a" opacity=".19"><circle cx="57" cy="256" r="42"/><circle cx="363" cy="247" r="30"/></g>'),
 landscape('arctic',`
 <path d="M0 216Q79 235 98 217L148 173L184 206L206 193L294 230L385 168L420 195V251H0" fill="#98bbda"/>
 <rect y="233" width="420" height="207" fill="#69b5d4"/>${ripples}
 <path d="M0 285Q82 304 117 314Q182 335 271 310L420 276V480H0" fill="#e0f3fe"/>
 <path d="M302 280Q311 206 389 224Q421 235 430 280Z" fill="#e7faff" stroke="#a0c7dc" stroke-width="4"/>
 <path d="M312 256H418M329 238H395M352 238V256M383 238V256M370 256V279M395 256V279" stroke="#91bed8" stroke-width="3"/>
 <path d="M304 281Q299 241 337 249Q351 253 354 281" fill="#ecfaff" stroke="#99c1d9" stroke-width="4"/>
 <path d="M311 280Q319 244 339 280Z" fill="#628eaf"/>
 <use href="#pine" transform="translate(27 346) scale(1.44)"/><use href="#pine" transform="translate(80 328) scale(.81)"/>
 <path d="M0 333Q40 309 124 343T420 322V480H0" fill="#f2fcff"/>`,
 `<linearGradient id="veil" x2="0" y2="1"><stop stop-color="#8bf6f3" stop-opacity="0"/><stop offset=".62" stop-color="#72f2bd" stop-opacity=".75"/><stop offset="1" stop-color="#c1a1ff" stop-opacity=".27"/></linearGradient>
 <linearGradient id="auroraLilac" x2="0" y2="1"><stop stop-color="#7277fc" stop-opacity="0"/><stop offset=".8" stop-color="#8ecdfb" stop-opacity=".55"/><stop offset="1" stop-color="#cf97fa" stop-opacity=".1"/></linearGradient>
 <path class="auroraBack" d="M-95 14Q35 122 160 44T515 62V147Q239 66 132 128T-95 158Z" fill="url(#auroraLilac)"/>
 <g class="auroraFront">
 <path d="M-95 117Q60 35 184 91T515 18V96Q276 185 180 145T-95 177Z" fill="url(#veil)"/>
 <path d="M-90 160Q25 97 171 139T510 91Q306 182 171 144T-90 160Z" fill="#a2ffda" opacity=".5"/>
 </g>
 <path d="M311 280Q319 244 339 280Z" fill="#ffe895"/><circle cx="325" cy="269" r="20" fill="#ffca62" opacity=".16"/>`)
);
// Oryol, looking across the river toward the spit and the anniversary stele.
function riverside(){
 const bank=[[0,165,24],[24,137,31],[55,172,28],[83,166,27],[110,175,21],[131,182,20],[151,189,20]];
 let windows='';
 const skyline=bank.map(([x,y,w],i)=>{
  const roof=i===1?'#ba785d':'#609887';
  const pane=Math.round(w/5);
  let panes='';
  for(let row=0;row<6&&y+row*12<206;row++){
   for(let col=0;col<3;col++){
    const left=x+3+col*(pane+1), top=y+6+row*12;
    const rect=`x="${left}" y="${top}" width="${pane-1}" height="7" rx=".8"`;
    panes+='<rect '+rect+' fill="#79a0b4"/>';
    if((row+col*3+i)%4!==0)windows+='<rect '+rect+' fill="#ffdf91"/>';
   }
  }
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${225-y}" fill="${i===1?'#f5c290':'#fff6da'}"/>
  <path d="M${x+w-5} ${y}v${225-y}h5V${y}" fill="#405170" opacity=".16"/>
  <path d="M${x-1} ${y}l${w*.5} -9l${w*.5+2} 9Z" fill="${roof}"/>
  ${panes}</g>`;
 }).join('');
 const park=repeat(18,i=>{
  const x=230+i*12, y=217-(i*7%12), r=9+i*4%9;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${['#669858','#468479','#7eb363','#4d8970'][i%4]}"/>`;
 });
 const lanterns=[16,55,91,125,156,281,343,373,403].map(x=>[x,x<200?223-x*.065:220-Math.abs(314-x)*.16]);
 const reflection=repeat(24,i=>`<path d="M${i*107%398} ${260+i*17%69}h${10+i%4*6}" stroke="#bff9ff" stroke-width="2.6" opacity=".6"/>`);
 return landscape('oryol',`
 <linearGradient id="riverBlue" x2="0" y2="1"><stop stop-color="#77c3df"/><stop offset="1" stop-color="#387da3"/></linearGradient>
 <linearGradient id="riverGlass" x2="0" y2="1"><stop stop-color="#ffe8bb" stop-opacity=".6"/><stop offset="1" stop-color="#fffadc" stop-opacity="0"/></linearGradient>
 <path d="M0 209Q117 181 194 212T332 199T420 197V270H0Z" fill="#9eb9ad"/>
 <rect y="226" width="420" height="193" fill="url(#riverBlue)"/>
 ${skyline}
 <path d="M0 214Q54 226 108 218T187 224L187 230L0 248Z" fill="#80a65e"/>
 <path d="M-3 237L194 224V231L-3 255Z" fill="#e1d1af"/>
 <path d="M0 255L193 231" stroke="#787470" stroke-width="3"/>
 ${bank.map(([x,y,w])=>`<path d="M${x} ${255-x*.12}h${w-3}v${(230-y)*.83}h-${w-3}Z" fill="url(#riverGlass)"/>`).join('')}
 ${park}
 <path d="M229 220Q256 206 305 215Q387 221 421 212V239L319 252L238 243Z" fill="#93b760"/>
 <path d="M235 228L314 241L422 222V240L314 259L235 243Z" fill="#b1a795"/>
 <path d="M235 228L314 241L422 222" stroke="#eee1be" stroke-width="5"/>
 <path d="M314 243V258M341 239V254M367 233V248M392 229V244M264 234V247" stroke="#887e73" stroke-width="2"/>
 <path d="M314 215L319 107L327 104L335 215Z" fill="#f6e6be" stroke="#8e8270" stroke-width="2.4"/>
 <path d="M327 104L335 215H325Z" fill="#ad957a"/>
 <path d="M311 216H339L344 222H305Z" fill="#d8bd92"/>
 <rect x="320" y="257" width="9" height="86" fill="url(#riverGlass)"/>
 ${lanterns.map(([x,y])=>`<g transform="translate(${x} ${y})" stroke="#4c5351"><path d="M0 12V0" stroke-width="2.5"/><circle r="3.2" fill="#fffae2" stroke-width="1.3"/></g>`).join('')}
 <g class="riverRipples">${reflection}</g>
 <g class="skiff"><path d="M46 284H99L88 296H55Z" fill="#bf5140" stroke="#813a38" stroke-width="2.3"/>
 <path d="M57 284L63 271H81L89 284" fill="#fffcdb"/><path d="M65 276H79" stroke="#5f879e" stroke-width="5"/>
 <path d="M37 298H94M55 303H77" stroke="#e7ffff" stroke-width="3"/></g>
 <path d="M0 306Q173 432 420 305V480H0Z" fill="#c4a690"/>
 <path d="M0 306Q173 432 420 305" stroke="#f4dfc4" stroke-width="12"/>
 <path d="M0 320Q173 446 420 319" stroke="#876f67" stroke-width="5"/>
 <path d="M0 383L96 353M420 381L335 353" stroke="#9e8479" stroke-width="3"/>
 <use href="#bush" x="-52" y="350" color="#519479"/><use href="#bush" x="390" y="354" color="#42846a"/>`,
 `<g opacity=".87">${windows}</g>
 <path d="M316 209L321 109L324 108L323 209Z" fill="#ffdfa2" opacity=".8"/>
 ${lanterns.map(([x,y],i)=>`<g transform="translate(${x} ${y})">
 <circle r="8" fill="#ffdf8b" opacity=".2"/><circle r="2.7" fill="#fff3b8"/>
 <path class="riverGleam" style="--delay:-${i*.71}s" d="M-3 36h7m-11 7h14m-12 7h10m-8 9h6" stroke="#ffe5a4" stroke-width="3"/></g>`).join('')}
 <circle cx="72" cy="276" r="4" fill="#fff2a6"/>`);
}
scenery.push(riverside());
// Two views of Belgorod share the same shop unlock.
function cityPanes(x,y,cols,rows,dx,dy,w=4,h=5){
 return repeat(cols*rows,i=>{
  const a=x+i%cols*dx,b=y+Math.floor(i/cols)*dy;
  const pane=`M${a} ${b}h${w}v${h}h-${w}Z`;
  return `<path d="${pane}" fill="var(--bgPane,#52728e)"/>
   ${(x+i*7+Math.floor(i/cols)*3)%17<7?`<g class="afterDark"><path class="windowLight" style="--delay:-${(i*3.7+x)%9}s" d="${pane}" fill="#ffd687"/></g>`:''}`;
 });
}
function belgorodSkyline(){
 // Two flared lattice legs, alternating truss bays and a slim antenna.
 const levels=[[64,.6],[79,1.6],[91,2.4],[103,3.4],[114,5.5],[126,8],[138,11.5],[152,16]];
 const truss=levels.slice(1).map(([y,r],i)=>{
  const [top,w]=levels[i];
  return `M-${w} ${top}L${r} ${y}H-${r}L${w} ${top}M-${w} ${top}L-${r} ${y}M${w} ${top}L${r} ${y}`;
 }).join('');
 const tower=`<g transform="translate(107 -34) scale(1.3 1.75)" fill="none"><g class="bgMast">
  <path d="${truss}" stroke="#55647b" stroke-width="1.55"/>
  <path d="M0 58V152M-7 103H7M-10 126H10M-14 138H14" stroke="#53657b" stroke-width="1.8"/>
  <path d="M0 59V67M-4 91H4M-8 114H8" stroke="#cf554a" stroke-width="2.3"/>
 </g></g>`;
 const illumination=`<g class="afterDark" transform="translate(107 -34) scale(1.3 1.75)"><g class="bgMast" fill="none">
   <path d="M0 59L-16 152H16Z" fill="#9229ff" stroke="#b63dff" stroke-width="11" opacity=".19"/>
   <path d="${truss}" stroke="#a84ea8" stroke-width="3.1" opacity=".76"/>
   <path d="${truss}" stroke="url(#bgNeon)" stroke-width="1.5"/>
   <path d="M0 58V92M-7 103H7M-10 126H10M-14 138H14" stroke="#ffa7ff" stroke-width="1.6"/>
   <circle cy="59" r="9" fill="url(#bgSignal)"/><circle cy="59" r="2" fill="#ff7090"/>
  </g></g>`;
 const blocks=[[0,197,5,8],[47,213,4,7],[84,230,5,6],[131,202,5,9],[178,177,6,11],[234,150,7,13],[300,169,4,12],[339,183,6,10],[394,158,5,12]];
 return `<g id="belgorod">
 <rect width="420" height="480" fill="url(#bgSky)"/>
 <circle class="sun" cx="294" cy="113" r="30" fill="#fff7be"/>
 <g class="cloudLine"><use href="#cloud" x="175" y="119"/><use href="#cloud" x="-36" y="132"/></g>
 <rect class="afterDark" width="420" height="480" fill="url(#cityHaze)"/>
 <g class="afterDark">${repeat(38,i=>`<circle cx="${i*127%420}" cy="${i*57%191}" r=".85" fill="#ffedd0" opacity=".48"/>`)}</g>
 <path d="M149 222L153 117L157 222M151 147H155M148 197H158" fill="none" stroke="#62607b"/>
 ${tower}${illumination}
 ${blocks.map(([x,y,n,r],i)=>`<g transform="translate(${x} ${y})">
 <path d="M0 120V1H${n*8}V120" fill="var(--cityFront,${['#e6bf9a','#eae3d7','#d99876'][i%3]})"/>
 <path d="M${n*8} 1l12 6v113h-12Z" fill="var(--citySide,#957d80)"/>
 <path d="M0 1h${n*8}M5 1v-4h12v4" stroke="var(--citySide,#996e63)" stroke-width="2"/>
 ${cityPanes(3,7,n,r,8,9)}
 ${repeat(r,j=>`<path d="M${n*8-11} ${13+j*9}h11" stroke="var(--balcony,#fff4df)" stroke-width="2"/>`)}
 </g>`).join('')}
 <path d="M0 283Q100 261 245 288T420 266V480H0Z" fill="var(--cityGrass,#789c4d)"/>
 ${repeat(32,i=>`<ellipse cx="${i*14}" cy="${276-13*Math.sin(i*.48)}" rx="17" ry="${15+i*7%23}" fill="var(--tree,${i%2?'#356653':'#548341'})"/>`)}
 <path d="M0 310Q85 284 210 302T420 289" fill="none" stroke="var(--road,#e4bc8c)" stroke-width="14"/>
 ${repeat(16,i=>`<g transform="translate(${9+i*27} ${295-10*Math.sin(i*.44)})">
 <path d="M0 0v-25" stroke="#374456" stroke-width="2"/>
 <circle cy="-25" r="2.6" fill="#fff4d6"/>
 <g class="afterDark"><circle cy="-25" r="16" fill="url(#bgLamp)"/><path d="M-7 -25H7M0 -32V-18" stroke="#ffe7ae"/></g></g>`)}
 </g>`;
}

function campus(){
 const cupola=`<path d="M0 -31v12m-4 -8h8m-7 4 6 2" fill="none" stroke="#92612c" stroke-width="1.35"/>
 <path d="M-5 0C-15 -9 -2 -11 0 -21C2 -11 15 -9 5 0Z" fill="url(#domeGold)" stroke="#83532e" stroke-width=".9"/>`;
 const arch=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0V-15Q0 -26 5 -15V0Z" fill="#504357" stroke="#fff6d2" stroke-width="2"/>
 <path d="M0 -18v17M-4 -12H4" stroke="#be946a" stroke-width=".9"/></g>`;
 const church=`<g stroke="#67769a" stroke-width="1.1">
 <path d="M-54 0V-39L-38 -56V-77H-19V-50H41V0Z" fill="var(--chapel,#ffe1bd)"/>
 <path d="M-40 -77Q-29 -99 -17 -77Z" fill="#3454ad"/>
 <g transform="translate(-29 -85) scale(.5)">${cupola}</g>
 ${arch(-29,-58,.76)}
 <path d="M-20 -44V-93H22V-44" fill="url(#litStone)"/>
 <path d="M-22 -93Q-21 -111 0 -116Q21 -111 24 -93Z" fill="url(#blueDome)"/>
 <path d="M-21 -93Q-16 -95 -14 -102Q-12 -96 -8 -93Q0 -99 0 -106Q3 -97 10 -93Q17 -98 17 -102Q19 -96 23 -93Z" fill="var(--chapel,#fff1d3)"/>
 <path d="M-8 -112V-130H8V-112Z" fill="url(#litStone)"/>
 <path d="M-10 -130L-5 -137H5L10 -130Z" fill="#24478f"/>
 <g transform="translate(0 -137)">${cupola}</g>
 ${arch(0,-114,.59)}
 <path d="M-19 -56H22V-47H-19ZM-20 -90H22" stroke="#e8ecfc" stroke-width="3" fill="#264495"/>
 ${[-13,1,15].map(x=>arch(x,-61,.95)).join('')}
 <path d="M-7 0V-43Q20 -62 49 -38V0Z" fill="var(--chapel,#e4b799)"/>
 <path d="M20 -38Q34 -63 51 -38Z" fill="url(#blueDome)"/>
 <path d="M-6 -41V0M19 -39V0M46 -37V0" stroke="#fff1d2" stroke-width="3"/>
 ${arch(34,-12,.85)}${arch(6,-10,1.1)}
 <path d="M-40 0V-35Q-20 -65 1 -35V0Z" fill="url(#litStone)" stroke="#fff5d5" stroke-width="3"/>
 <path d="M-41 -35Q-20 -67 2 -35" fill="none" stroke="#3650a8" stroke-width="3"/>
 <g transform="translate(-20 -50) scale(.44)">${cupola}</g>
 ${arch(-20,-13,1.32)}${arch(-32,-10,.59)}${arch(-8,-10,.59)}
 </g>`;
 const university=`
 <path d="M106 231V142Q150 95 195 120T274 122V231Z" fill="var(--campus,#f8ecdd)"/>
 <path d="M109 151Q151 104 195 129T270 130V154H109ZM111 161H202V211H111Z" fill="url(#bgGlass)"/>
 ${repeat(21,i=>`<path d="M${111+i*7} 131v23" stroke="#dce3e9" opacity=".64"/>`)}
 <g stroke="#ceebf3" stroke-width=".8" opacity=".62">
 ${repeat(12,i=>`<path d="M${114+i*7.7} 161v50"/>`)}
 ${repeat(6,i=>`<path d="M111 ${164+i*9}h91"/>`)}
 </g>
 <g class="afterDark" fill="#ffeab4">
 ${repeat(8,i=>`<rect x="${115+i*9}" y="${164+i%3*9}" width="2" height="14" rx="1"/>`)}
 </g>
 ${cityPanes(209,163,7,5,9,10)}
 <path d="M106 143Q150 96 195 121T274 123" fill="none" stroke="var(--trim,#fff9ea)" stroke-width="4"/>
 <path d="M266 237V148L365 140V130L420 126V240Z" fill="var(--campus,#f5dfc7)"/>
 ${cityPanes(274,153,14,6,11,13,7,7)}
 <path d="M368 150H406V216H368Z" fill="url(#bgGlass)"/>
 <path d="M365 198h44M375 150v66M385 150v66M395 150v66M368 162h38M368 176h38M368 188h38" stroke="#dfedf7" stroke-width="1"/>
 <path d="M365 199h44" stroke="var(--trim,#fff8df)" stroke-width="3"/>
 <path d="M69 231V134L90 128L110 136V231Z" fill="var(--campus,#b7c6ce)"/>
 ${cityPanes(73,141,4,10,9,9)}`;
 return `<g id="belgorod2">
 <rect width="420" height="480" fill="url(#quaySky)"/>
 <circle cx="50" cy="196" r="62" fill="url(#bgLamp)"/><circle cx="50" cy="196" r="14" fill="#fffacc"/>
 <g opacity=".45"><use href="#cloud" x="27" y="90"/><use href="#cloud" x="232" y="56"/></g>
 <rect class="afterDark" width="420" height="480" fill="url(#blueHour)"/>
 ${university}
 <path d="M0 219L420 231V480H0Z" fill="url(#quayWater)"/>
 <path d="M0 219L420 228V480H0Z" fill="#102459" opacity=".79" class="afterDark"/>
 <g opacity=".39" transform="translate(327 275) scale(.91 -.56)">${church}</g>
 <path d="M0 215Q129 204 238 220L420 233V284L245 258L0 223Z" fill="var(--campus,#c79077)"/>
 <path d="M249 235Q270 254 420 246V275Q295 282 249 257Z" fill="var(--citySide,#9a8589)" stroke="#495374" stroke-width="2"/>
 <g class="afterDark"><circle cx="327" cy="168" r="55" fill="url(#bgLamp)"/><circle cx="308" cy="216" r="40" fill="url(#bgLamp)"/></g>
 <g transform="translate(327 238) scale(.91)">${church}</g>
 <path class="afterDark" d="M309 189h37M310 155h34M292 207Q309 184 326 207" fill="none" stroke="#fff9ad" stroke-width="2"/>
 <path d="M250 233Q320 252 420 242" stroke="#303747" stroke-width="6" stroke-dasharray="1.6 2" fill="none"/>
 <g fill="none" stroke="var(--trim,#fff4de)">
 <path d="M-10 230L183 216" stroke-width="5"/>
 <path d="M53 225V167H62V224M-4 223L54 171L134 218M23 224L54 182L112 220" stroke-width="1.7"/>
 </g>
 ${[11,86,119,265,387,411].map((x,i)=>`<g transform="translate(${x} ${x<200?220:242})">
 <path d="M0 0V-30" stroke="#334362" stroke-width="1.5"/>
 <circle cy="-30" r="3" fill="#fff6cb"/>
 <g class="afterDark"><circle cy="-30" r="21" fill="url(#bgLamp)"/>
 <path d="M-10 -30H10M0 -41V-19" stroke="#fff2bf"/>
 <path d="M-4 38H4M-2 43H2M-3 49H5" stroke="#fff3a4" stroke-width="2.5"/></g></g>`).join('')}
 <g class="swell" stroke="var(--trim,#fff2ce)" opacity=".49">
 ${repeat(55,i=>`<path d="M${i*73%420} ${235+i*43%111+(i*73%420)*.12}h${i%7+4}" stroke-width="1.6"/>`)}</g>
 <path d="M0 266Q145 283 420 379V480H0Z" fill="var(--cityGrass,#87a655)"/>
 <path d="M0 295L149 480H90L0 318Z" fill="var(--road,#e5b695)"/>
 </g>`;
}
scenery.push(`
 <linearGradient id="quaySky" x2="0" y2="1"><stop stop-color="#84b6e0"/><stop offset=".29" stop-color="#ffe4bb"/><stop offset=".46" stop-color="#ff8553"/></linearGradient>
 <linearGradient id="blueHour" x2="0" y2="1"><stop stop-color="#142462"/><stop offset=".46" stop-color="#547ed0"/></linearGradient>
 <linearGradient id="quayWater" x2=".68" y2="1"><stop stop-color="#eea074"/><stop offset=".16" stop-color="#ffedb3"/><stop offset=".43" stop-color="#71a0c1"/><stop offset="1" stop-color="#304875"/></linearGradient>
 <linearGradient id="domeGold"><stop stop-color="#9d571e"/><stop offset=".38" stop-color="#fff3a0"/><stop offset=".63" stop-color="#e4a127"/><stop offset="1" stop-color="#87501f"/></linearGradient>
 <linearGradient id="blueDome"><stop stop-color="#193181"/><stop offset=".37" stop-color="#477bff"/><stop offset="1" stop-color="#172573"/></linearGradient>
 <linearGradient id="litStone"><stop stop-color="var(--chapel,#ffcfab)"/><stop offset=".58" stop-color="#fff9c8"/><stop offset="1" stop-color="var(--chapel,#e9ad92)"/></linearGradient>
 <linearGradient id="bgSky" x2="0" y2="1"><stop stop-color="#80c6f5"/><stop offset=".4" stop-color="#ffe0be"/><stop offset=".75" stop-color="#ffbc86"/></linearGradient>
 <linearGradient id="bgGlass" x2=".17" y2="1"><stop stop-color="#98d5ec"/><stop offset="1" stop-color="#3e6389"/></linearGradient>
 <linearGradient id="cityHaze" x2="0" y2="1"><stop offset="0" stop-color="#101125"/><stop offset="0.4" stop-color="#322642"/><stop offset="0.62" stop-color="#a65446"/></linearGradient>
 <linearGradient id="bgNeon" x2="0" y2="1"><stop offset="0" stop-color="#ff3878"/><stop offset="0.35" stop-color="#ff6498"/><stop offset="0.36" stop-color="#fff9ff"/><stop offset="0.51" stop-color="#ffffff"/><stop offset="0.52" stop-color="#ff306e"/><stop offset="0.7" stop-color="#ff387b"/><stop offset="0.71" stop-color="#ffefff"/><stop offset="0.85" stop-color="#ffffff"/><stop offset="0.86" stop-color="#fe3474"/><stop offset="1" stop-color="#ff4d69"/></linearGradient>
 <radialGradient id="bgSignal"><stop stop-color="#ff4982"/><stop offset="1" stop-color="#ff4879" stop-opacity="0"/></radialGradient>
 <radialGradient id="bgLamp"><stop stop-color="#ffca60" stop-opacity=".8"/><stop offset="1" stop-color="#ffca60" stop-opacity="0"/></radialGradient>`,belgorodSkyline(),campus());

// The clip and gradients are shared by the store thumbnail and the animated stage.
const cabinDefs=`
<linearGradient id="pineWall" x2="0" y2="1"><stop stop-color="#6d3733"/><stop offset="1" stop-color="#cc7444"/></linearGradient>
<linearGradient id="winterSky" x2="0" y2="1"><stop stop-color="#7eb8da"/><stop offset="1" stop-color="#fff0d9"/></linearGradient>
<linearGradient id="coalBed" x2="0" y2="1"><stop stop-color="#311723"/><stop offset=".58" stop-color="#932a20"/><stop offset="1" stop-color="#ff9d28"/></linearGradient>
<radialGradient id="hearthGlow"><stop stop-color="#ffc84e" stop-opacity=".81"/><stop offset="1" stop-color="#ff901a" stop-opacity="0"/></radialGradient>
<clipPath id="windowPane"><rect x="13" y="90" width="136" height="155" rx="5"/></clipPath>
<g id="bauble"><circle r="7" fill="#c93239"/><circle cx="-2" cy="-2" r="2.5" fill="#ffb8a4"/><path d="M-2-7H2" stroke="#ffd47d" stroke-width="3"/></g>
<g id="pineTuft"><path d="M-17 3Q-2-17 17-2L11 1 18 5 4 4 7 10-4 7-11 12-9 4Z" fill="#195143"/><path d="M-11-3Q-4-13 13-5L3-4 6 0-3-2-10 3Z" fill="#36815a"/></g>
<g id="sock"><path d="M-7 0H9V21Q9 32-3 32H-13Q-25 28-16 20L-7 17" fill="#d73b36" stroke="#91262b" stroke-width="2"/><path d="M-18 21Q-11 23-12 32Q-22 31-18 21M9 18Q0 20 2 31Q11 29 9 18" fill="#ffeac9"/><rect x="-10" y="-3" width="22" height="10" rx="4" fill="#fff2d9"/></g>
<g id="sparkStar" fill="#ffe688"><path d="M0-14 4-5 14-4 7 3 9 13 0 8-9 13-7 3-14-4-4-5Z"/></g>`;
function christmasCabin(){
 return `<g id="cabin">
 <rect width="420" height="480" fill="url(#pineWall)"/>
 ${repeat(10,i=>`<path d="M0 ${i*34}h420" stroke="#552831" stroke-width="4" opacity=".45"/><path d="M0 ${i*34+4}h420" stroke="#ffb45e" stroke-width="2" opacity=".27"/>`)}
 <path d="M0 312H420V480H0Z" fill="#b66540"/>
 ${repeat(9,i=>`<path d="M${i*57-18} 312l${(i-4)*39} 168" stroke="#804136" stroke-width="3"/>`)}
 <path d="M0 354H420M0 422H420" stroke="#874432" stroke-width="3"/>
 <rect x="5" y="82" width="152" height="172" rx="7" fill="#502f32" stroke="#efa65a" stroke-width="5"/>
 <g clip-path="url(#windowPane)">
  <rect x="13" y="90" width="136" height="155" fill="url(#winterSky)"/>
  <g class="afterDark"><rect x="13" y="90" width="136" height="155" fill="url(#midnight)"/><circle cx="102" cy="124" r="17" fill="#fff1ba"/></g>
  <path d="M8 193 34 143 60 176 85 159 132 188 155 158V256H8" fill="#86a5c0"/>
  <path d="M8 228Q57 190 99 213T157 205V255H8" fill="#ddeeff"/>
  ${repeat(4,i=>`<use href="#pine" transform="translate(${21+i*42} ${236-i%2*18}) scale(${.86-i%3*.16})"/>`)}
  <g transform="translate(0 86)">${repeat(50,i=>`<g transform="translate(${i*71%183} 0)"><circle class="squall" style="--delay:-${i*1.73}s;--fall:${3+i%4}s" cy="${i*31%156}" r="${1+i%3*.55}" fill="#fff"/></g>`)}</g>
 </g>
 <path d="M81 88V246M12 160H150" stroke="#704035" stroke-width="8"/>
 <path d="M3 250H160" stroke="#f2af62" stroke-width="11"/>
 <path d="M0 76Q49 91 19 189L31 246H0M164 76Q112 94 144 188L121 248H164" fill="#ac2f35"/>
 <path d="M4 186l18 3m115 0 24-4" stroke="#ffcd69" stroke-width="7"/>
 <path d="M239 0H402V152H239Z" fill="#a05344"/>
 ${repeat(6,i=>`<path d="M239 ${i*26}h163m-42 0v26m-69-26v26" stroke="#713932" stroke-width="3"/>`)}
 <g transform="translate(328 95)">
 ${repeat(18,i=>`<use href="#pineTuft" transform="rotate(${i*20}) translate(0 -31)"/>`)}
 ${repeat(6,i=>`<use href="#bauble" transform="rotate(${i*60}) translate(0 -29) scale(.7)"/>`)}
 <path d="M0 27Q-28 7-21 34L-5 32-14 52-3 48 1 34 11 49 17 51 7 31Q31 39 23 18Z" fill="#ed4640"/><circle cy="27" r="6" fill="#ffd96c"/></g>
 <path d="M262 161H420V313H262Z" fill="#633439"/>
 ${repeat(6,i=>repeat(4,j=>`<rect x="${265+j*42-i%2*13}" y="${165+i*24}" width="39" height="21" rx="4" fill="${['#bc6141','#a44934','#da7950'][(i+j)%3]}"/>`))}
 <path d="M289 302V236C289 178 400 178 400 236V302Z" fill="url(#coalBed)" stroke="#ffbc77" stroke-width="8"/>
 <rect x="244" y="146" width="179" height="20" rx="5" fill="#552e30"/><rect x="238" y="143" width="187" height="12" rx="5" fill="#f0aa63"/>
 ${repeat(10,i=>`<use href="#pineTuft" transform="translate(${248+i*19} ${148+Math.sin(i*.37)*9})"/>`)}
 <use href="#sock" transform="translate(284 164) rotate(10)"/><use href="#sock" transform="translate(391 161) rotate(-9)"/>
 <rect x="247" y="300" width="184" height="24" rx="6" fill="#6a3532"/><rect x="245" y="295" width="184" height="14" rx="5" fill="#eb965a"/>
 <g transform="translate(84 316)">
 <use href="#pine" transform="scale(1.26 1.55)"/><path d="M-18-113Q0-97 22-111M-27-82Q0-64 32-82M-38-43Q0-19 40-42" stroke="#ffcf66" stroke-width="4"/>
 ${repeat(11,i=>`<use href="#bauble" transform="translate(${Math.sin(i*2.4)*(13+i*2)} ${-126+i*11}) scale(.8)"/>`)}
 <use href="#sparkStar" y="-157"/></g>
 ${repeat(3,i=>`<g transform="translate(${10+i*35} ${302+i%2*13})"><rect width="38" height="33" rx="4" fill="${['#ca3b32','#1f7464','#ef9636'][i]}"/><path d="M19 0V33M0 7H38" stroke="#ffdf8a" stroke-width="6"/><path d="M19 0q-19-18-14-4L19 1q22-21 13-4Z" stroke="#ffd77a" stroke-width="3"/></g>`)}
 <g class="afterDark"><rect width="420" height="480" fill="#100d32" opacity=".39"/></g>
 <path d="M0 43Q104 107 210 49Q315 108 420 44" stroke="#362624" stroke-width="3"/>
 ${repeat(20,i=>`<g class="fairyLight" style="--delay:-${i*.8}s" transform="translate(${i*21+10} ${51+Math.sin((i%10+.5)*.314)*28})"><circle r="16" fill="url(#hearthGlow)"/><circle r="4.6" fill="${['#ffe68d','#ff8963','#fff4bf'][i%3]}"/></g>`)}
 <ellipse class="fireGlow" cx="345" cy="276" rx="155" ry="143" fill="url(#hearthGlow)"/>
 <ellipse class="fireGlow" cx="334" cy="340" rx="116" ry="26" fill="url(#hearthGlow)"/>
 ${repeat(5,i=>`<g transform="translate(${311+i*17} 287) scale(${.55+Math.sin(i*.785)*.55})">
 <g class="flame" style="--period:${.51+i*.083}s;--delay:-${i*.33}s">
 <path d="M0 3C-33-1-13-34-18-47Q-8-45-9-34C4-53-8-63 3-81C2-54 25-48 13-21Q24-26 20-36C32-12 16 5 0 3" fill="#ff8126"/>
 <path d="M0 3C-19 0-15-22-7-34Q-6-23-3-28Q4-34 4-52C8-34 22 1 0 3" fill="#ffde56"/>
 <path d="M0 3Q-12-4 1-26Q15-3 0 3" fill="#fff5ae"/></g></g>`)}
 <path d="M309 282l75 9m-68 0 59-13" stroke="#52212a" stroke-width="12"/><path d="M315 279l26 4m-12 3 43-9" stroke="#f88637" stroke-width="3"/>
 </g>`;
}
scenery.push(cabinDefs,christmasCabin());

// Draw the same eyes on the stage and the miniature. Snow has two different irises.
function eyeId(skin,right=false){
 if(skin==='onyx')return 'greenEye';
 if(skin==='lyolik')return 'tabbyEye';
 return 'iris-'+(skin==='snow'&&right?'sunny':skin);
}
const eyes={
 truffle:['doll','#13436b','#34a7c8','#a3fff6'],
 ginger:['round','#613728','#bc6631','#ffce6b'],
 snow:['doll','#205896','#58b9ea','#e0fbff'],
 sunny:['doll','#975619','#e29831','#ffe6a1'],
 mist:['almond','#245d50','#63b88d','#e0f4ae'],
 mocha:['bean','#392434','#673846','#e99868'],
 lilac:['lash','#482a65','#9766cc','#ffd4ee'],
 rose:['lash','#315554','#419795','#c1f9d7'],
 tabby:['sleepy','#995228','#e3a131','#fff0ab'],
 tiger:['wild','#8b3a0a','#ec8520','#ffdc62'],
 calico:['bean','#344634','#699667','#e2ed9d'],
 siam:['almond','#1d407f','#398cde','#a1f6ff'],
 cosmos:['star','#362863','#7056ce','#8ce9fa']
};
function drawEye([name,[shape,top,mid,base]]){
 const id='iris-'+name;
 const iris='url(#'+id+'-color)';
 const rim='#2a2028';
 const almond=shape==='almond'||shape==='wild';
 const star=shape==='star';
 const pupil=almond?6:shape==='doll'?12:10;
 const outlines={
  almond:'M-21 -6Q-13-20 3-14Q18-10 19 7Q8 20-10 12Q-20 7-21-6Z',
  wild:'M-20-14Q1-10 19-2Q20 15 4 16Q-17 16-20-14Z',
  sleepy:'M-18-3Q0-8 18-3Q18 15 0 15Q-18 15-18-3Z',
  lash:'M-17-5C-14-25 13-24 16-4Q21 16 0 17Q-21 16-17-5Z'
 };
 let art;
 if(shape==='bean'){
  art=`<ellipse rx="11.8" ry="16" fill="${top}" stroke="${rim}" stroke-width="3"/>
  <path d="M-9 4Q0 11 9 4Q1 23-9 4" fill="${base}" opacity=".75"/>
  <circle cx="-3" cy="-7" r="4.4" fill="white"/><circle cx="4" cy="2" r="2" fill="white"/>`;
 }else{
  const edge=outlines[shape]?`<path d="${outlines[shape]}"/>`:`<ellipse rx="${shape==='round'?15.6:18.7}" ry="${shape==='round'?16.6:19.5}"/>`;
  const low=shape==='sleepy'||shape==='wild';
  art=`<clipPath id="${id}-edge">${edge}</clipPath>
   <g fill="${iris}" stroke="${rim}" stroke-width="3.6">${edge}</g>
   <g clip-path="url(#${id}-edge)">
    <ellipse rx="${pupil}" ry="${almond?14:13}" cy="-2" fill="#201922"/>
    <path d="M-14 6Q-4 18 10 10Q-3 22-14 6" fill="${base}"/>
    ${star?'<path d="M-4-14L-1-8L6-6L-1-3L-4 4L-6-3L-13-6L-6-8Z" fill="#fff6be"/>':`<circle cx="-5" cy="${low?1:-7}" r="${low?3:4.5}" fill="#fff"/>`}
    <circle cx="6" cy="5" r="2.1" fill="#fff"/>
   </g>`;
  if(shape==='lash')art+='<path d="M-16-5Q-23-6-24-12M-13-12L-17-19" stroke="#382341" stroke-width="3.5"/>';
  if(shape==='wild')art+='<path d="M-27-21Q-15-14 18-4L19 1Q-13-6-27-21" fill="#322028"/>';
  if(shape==='sleepy')art+='<path d="M-14-12Q-4-18 4-14" stroke="#58453a" stroke-width="3"/>';
 }
 return `<linearGradient id="${id}-color" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".58" stop-color="${mid}"/><stop offset="1" stop-color="${base}"/></linearGradient><g id="${id}">${art}</g>`;
}
const eyeArt=Object.entries(eyes).map(drawEye).join('');
capArt.push(
 svgArt('straw',`
 <ellipse cx="210" cy="174" rx="78" ry="15" fill="#ffd77b"/>
 <path d="M166 172Q167 124 210 125Q253 124 254 172Q210 181 166 172" fill="#ffe4a1"/>
 <path d="M177 149Q210 156 243 149M187 136Q210 142 233 136" stroke="#da9845" fill="none" stroke-width="3"/>
 <path d="M167 157Q210 166 253 157L254 172Q210 181 166 172Z" fill="#ee7069"/>
 <use href="#daisy" transform="translate(247 162) scale(1.45)" stroke="none"/>`,'#86502b'),
 svgArt('graduate',`
 <path d="M169 143H251V178Q210 164 169 178Z" fill="#343a61"/>
 <path d="M134 136L210 110L286 136L210 164Z" fill="#49527e"/>
 <path d="M210 136L267 146V171" fill="none" stroke="#ffca50"/>
 <circle cx="210" cy="136" r="5" fill="#ffcf57"/>
 <path d="M267 164Q257 172 260 187H274Q277 172 267 164" fill="#ffca50" stroke-width="3"/>`,'#22203d'),
 svgArt('berryCap',`
 <path d="M153 180Q154 122 210 123T267 180Q210 167 153 180Z" fill="#ec4d60"/>
 <path d="M210 126Q195 114 170 129L195 132L184 145L209 136L227 146L224 133L247 129Q230 116 215 124L218 109H208Z" fill="#83b94a" stroke="#416731"/>
 <path d="M173 151l2 4m20-5 1 4m17 5v4m20-14-1 4m17 4-2 4" stroke="#fff1aa"/>
 <path d="M155 175Q210 164 265 175" stroke="#a42a45" fill="none"/>`,'#872637'),
 svgArt('newsboy',`<g transform="rotate(-7 210 171)">
 <path d="M166 168Q130 158 166 135Q213 109 251 139Q272 154 253 173Z" fill="#ad613f"/>
 <path d="M206 127Q179 144 181 165M206 127Q233 134 234 164" fill="none" stroke="#70352b" stroke-width="3"/>
 <ellipse cx="206" cy="127" rx="8" ry="5" fill="#f3a761"/>
 <path d="M164 167Q210 156 255 166L251 178Q205 170 168 181Z" fill="#703927"/>
 <path d="M161 167Q209 156 254 166Q212 191 144 180Q136 175 161 167" fill="#d08a50"/>
 <path d="M151 176Q190 181 226 170" stroke="#ffe0a6" stroke-dasharray="4 5" stroke-width="2" fill="none"/></g>`,'#57332c'),
 svgArt('frogCap',`
 <path d="M160 170L174 132Q210 117 246 132L260 170Z" fill="#91ce74"/>
 ${[183,237].map(x=>`<circle cx="${x}" cy="130" r="15" fill="#c6ef94"/><circle cx="${x}" cy="131" r="7" stroke="none" fill="#224437"/><circle cx="${x-2}" cy="128" r="2.5" stroke="none" fill="#fff"/>`).join('')}
 <path d="M201 146q9 9 18 0" fill="none"/>
 <path d="M161 160Q210 150 259 160L278 185Q210 171 142 185Z" fill="#64b690"/>
 <path d="M156 178Q210 166 264 178" stroke="#d3feb0" stroke-dasharray="4 5" stroke-width="2" fill="none"/>`,'#305946'),
 svgArt('stargazer',`
 <path d="M161 173C167 98 246 83 274 137Q245 124 249 174Z" fill="#5f579c"/>
 <path d="M194 127a18 18 0 1 0 29 18q-30 6-29-18" fill="#ffd575" stroke="none"/>
 <path d="M169 160Q210 151 251 160Q265 166 259 182Q210 171 161 182Q156 171 169 160Z" fill="#958be3"/>
 <path d="M273 134v18" stroke="#ffda74"/><g transform="translate(273 156)">${starPath}</g>
 <path d="M232 129v8m-4-4h8m-50 13v6m-3-3h6" stroke="#fff2b0" stroke-width="3"/>`,'#3b3062'),
 svgArt('bloomHat',`<path d="M146 186Q209 130 274 186" fill="none" stroke="#568447" stroke-width="14"/>
 ${repeat(5,i=>`<g transform="translate(${154+i*28} ${151+6*(i-2)**2}) rotate(${i*23})" stroke-width="2">
 ${repeat(5,j=>`<ellipse cy="-10" rx="7.5" ry="10" transform="rotate(${j*72})" fill="${i%2?'#fff5cd':'#ff9b9e'}"/>`)}
 <circle r="7.5" fill="#ffb332"/></g>`)}`,'#8e4838'),
 svgArt('admiral',`
 <path d="M169 170Q131 139 172 131L210 117L253 130Q286 144 250 170Z" fill="#fff7df"/>
 <path d="M161 160Q210 150 259 160L255 174H165Z" fill="#436690"/>
 <path d="M163 173Q210 164 257 173Q210 198 163 173Z" fill="#263951"/>
 <circle cx="210" cy="150" r="18" fill="#ffc15e"/>
 <path d="M210 141V161M202 148H218M199 154Q210 168 221 154" fill="none" stroke-width="3"/>`,'#253450'),
 svgArt('rabbit',`
 <path d="M174 160C139 98 179 63 199 150M246 160C281 98 241 63 221 150" fill="#fff6ec"/>
 <path d="M183 149Q168 90 191 149M237 149Q252 90 229 149" stroke="#f49aaa" stroke-width="7"/>
 <path d="M151 180Q161 139 210 142Q259 139 269 180Q210 168 151 180Z" fill="#fff7ef"/>
 <path d="M194 157V161M226 157V161" stroke-width="6"/>
 <path d="M206 161L210 165L214 161Z" fill="#f498aa" stroke="#cd627a" stroke-width="2"/>`,'#75404d')
);
document.getElementById('accessories').innerHTML=eyeArt+skyArt+capArt.join('')+outfitArt.join('')+scenery.join('');

function fitClothes(land,suit,hat){
 land.dataset.suit=suit;
 land.dataset.hat=hat;
 land.querySelector('#backPrint')?.setAttribute('href',fabrics[suit]?'#back-'+suit:'');
 const fabric=fabrics[suit];
 const sleeves=fabric&&suit!=='royal';
 land.querySelector('#wornSuit').setAttribute('href',fabric?'#torso-'+suit:'');
 for(const arm of land.querySelectorAll('.armCloth'))arm.setAttribute('href',sleeves?'#sleeve-'+suit:'');
 for(const [i,name] of ['--vest','--vest-trim','--vest-ink'].entries()){
  if(fabric)land.style.setProperty(name,fabric[i]);else land.style.removeProperty(name);
 }
}
