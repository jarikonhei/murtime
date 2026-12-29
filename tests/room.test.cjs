const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInThisContext}=require('node:vm');
const source=readFileSync(require.resolve('../room.js'),'utf8');
const house=runInThisContext("const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');\n"+source+'\ncatHouse;');

test('Each piece has a preview, translations and only compatible positions',()=>{
 const ids=new Set();
 for(const item of house.items){
  const [id,cost,en,ru,es,...slots]=item;
  assert.ok(!ids.has(id)&&en&&ru&&es&&cost>0);
  ids.add(id);
  assert.match(house.thumb(item),/^<svg .*<\/svg>$/s);
  assert.ok(slots.length);
  assert.deepEqual(Object.keys(house.spaces).filter(k=>house.allowed(k,id)).sort(),slots.sort());
 }
});

test('Different devices can decorate separate spots and remove a piece',()=>{
 const a={sill:{id:'guitar',at:1},wall:{id:'starsArt',at:1}};
 const b={corner:{id:'hearth',at:2},wall:{id:'',at:3}};
 const expected={...house.layout({}),sill:'guitar',wall:'',corner:'hearth',floor:''};
 for(const rows of [[a,b],[b,a],[b,a,b,undefined]])assert.deepEqual(house.layout(house.merge(rows)),expected);
});

test('Invalid or misplaced items cannot displace a real purchase',()=>{
 const a={sill:{id:'guitar',at:1}};
 const b={sill:{id:'hearth',at:3},wall:{id:'unknown',at:1},floor:{id:'mouseToy',at:-1}};
 assert.deepEqual(house.merge([a,b]),a);
});

test('Moving, replacing and storing objects preserves older device edits without duplicates',()=>{
 const original={seat:{id:'bearToy',at:2},armchair:{id:'starPillow',at:3},corner:{id:'hearth',at:5}};
 const changes=house.move(original,'armchair','bearToy');
 const moved=house.merge([changes,original]);
 assert.equal(moved.seat.id,'');
 assert.equal(moved.armchair.id,'bearToy');
 assert.equal(moved.corner.id,'hearth');
 assert.deepEqual(house.merge([original,changes]),moved);
 const removed=house.merge([moved,house.move(moved,'armchair','bearToy'),original]);
 assert.equal(house.findSlot(house.layout(removed),'bearToy'),undefined);
 assert.throws(()=>house.move(original,'wall','hearth'));
});
test('Concurrent moves resolve to one position even if timestamps match',()=>{
 const a={desk:{id:'cocoa',at:4}},b={teaTable:{id:'cocoa',at:4}};
 const result=house.merge([a,b]);
 assert.deepEqual(house.merge([b,a]),result);
 assert.equal(Object.values(house.layout(result)).filter(id=>id==='cocoa').length,1);
 assert.equal(house.merge([a,{teaTable:{id:'cocoa',at:5}}]).desk.id,'');
});

test('Color families keep distinct purchases, art and valid placement',()=>{
 for(const [base,ids] of Object.entries(house.variants)){
  const original=house.items.find(row=>row[0]===base);
  const pictures=new Set();
  for(const id of ids){
   const item=house.items.find(row=>row[0]===id);
   assert.equal(house.baseId[id],base);
   assert.deepEqual(item.slice(5),original.slice(5));
   pictures.add(house.thumb(item));
   assert.equal(house.layout(house.move({},original[5],id))[original[5]],id);
  }
  assert.equal(pictures.size,ids.length);
 }
});

test('Free placement accepts different colors on the same surface and survives a reload',()=>{
 const first=house.arrange({},'lantern',[860,255]);
 const second=house.arrange(first,'lanternMint',[915,303]);
 const merged=house.merge([second,first]);
 const layout=house.layout(JSON.parse(JSON.stringify(merged)));
 const points=house.readDecor(layout.decor);
 assert.deepEqual(points.get('lanternMint'),[915,343]);
 assert.deepEqual(points.get('lantern'),[860,343]);
 assert.deepEqual(house.settle('bearToy',110,350),[110,373]);
 assert.deepEqual(house.settle('yarnBall',350,410),[350,430]);
 assert.equal(house.settle('hearth',882,210)[1],430);
 assert.ok(house.settle('moonClock',500,500)[1]<200);
 assert.equal(house.readDecor('[["fake",3,4],["hills","oops",4],null]').size,0);
 assert.equal(house.readDecor('not json').size,0);
});
test('Legacy furniture can be dragged, then put away without an old device restoring it',()=>{
 const legacy={desk:{id:'cocoa',at:10}};
 const moved=house.arrange(legacy,'cocoa',[293,470]);
 const merged=house.merge([legacy,moved]);
 assert.deepEqual(house.position(merged,'cocoa'),[293,470]);
 assert.equal(house.layout(merged).desk,'');
 const removed=house.arrange(merged,'cocoa',null);
 assert.equal(house.position(house.merge([removed,moved,legacy]),'cocoa'),null);
});
test('Curtains are optional and wallpaper designs remain standalone items',()=>{
 assert.equal(house.layout({}).curtain,'');
 assert.equal(house.layout(house.move({},'curtain','velvet')).curtain,'velvet');
 for(const [id,,,,,kind] of house.items){
  if(kind==='wallpaper')assert.equal(house.baseId[id],undefined);
  if(house.fixed(id))continue;
  const point=house.suggest({},id);
  assert.deepEqual(house.settle(id,...point),point);
 }
});

test('An unfurnished room has no invisible furniture supporting loose items',()=>{
 const empty=house.layout({});
 for(const key of Object.keys(house.fittings))assert.equal(empty[key],'');
 for(const [fixture,x,y,bottom] of [
  ['writingDesk',205,262,296],['oakSeat',110,350,373],['lounge',860,260,343],
  ['roundDesk',782,300,360],['bookLedge',192,140,198],['greenLedge',900,130,177]
 ]){
  assert.equal(house.fixed(fixture),true);
  const added=house.move({},fixture,fixture);
  assert.equal(house.settle('cocoa',x,y,empty)[1],430);
  assert.equal(house.settle('cocoa',x,y,house.layout(added))[1],bottom);
  const removed=house.merge([added,house.move(added,fixture,fixture)]);
  assert.equal(house.settle('cocoa',x,y,house.layout(removed))[1],430);
 }
});

test('Guest rooms share furnishings alongside free placement within the existing decor limit',()=>{
 let records={};
 for(const [id,,,,,slot] of house.items){
  if(house.fixed(id))Object.assign(records,house.move(records,slot,id));
  else Object.assign(records,house.arrange(records,id,[190,450]));
 }
 const saved=house.layout(records);
 const shared=house.shareLayout(records);
 assert.ok(shared.decor.length<=2400);
 const guest=house.unpack(shared);
 for(const key of Object.keys(house.fittings)){
  assert.ok(!(key in shared));
  assert.ok(saved[key]);
  assert.equal(guest[key],saved[key]);
 }
 assert.deepEqual(house.readDecor(shared.decor),house.readDecor(saved.decor));
 assert.equal(house.unpack({decor:'[["fixed","door","writingDesk"]]'}).door,undefined);
});

test('Alternate furniture supports loose items and swaps without losing the desk lamp',()=>{
 for(const [slot,x,y,top] of [['writingDesk',210,242,296],['roundDesk',770,321,360],['lounge',860,260,343]]){
  let room={deskKit:{id:'deskKit',at:1}};
  for(const [id] of house.items.filter(row=>row[5]===slot)){
   room=house.merge([room,house.move(room,slot,id)]);
   const guest=house.unpack(house.shareLayout(room));
   assert.equal(guest[slot],id);
   assert.equal(guest.deskKit,'deskKit');
   assert.equal(house.settle('cocoa',x,y,guest)[1],top);
  }
 }
});

test('All prints reach visitors using the existing wallpaper and decor fields',()=>{
 for(const [id] of house.items.filter(row=>row[5]==='wallpaper')){
  const home=house.shareLayout(house.move({},'wallpaper',id));
  assert.ok(['fernPaper','berryPaper','moonPaper',undefined].includes(home.wallpaper));
  assert.equal(house.unpack(home).wallpaper,id);
 }
});

test('A cat only naps on installed furniture with an unoccupied surface',()=>{
 const room={writingDesk:'fjordDesk',lounge:'shellSeat',roundDesk:'bistro'};
 assert.equal(house.restSpots({}).length,0);
 assert.equal(house.restSpots(room).length,3);
 assert.equal(house.restSpots({...room,deskKit:'deskKit'}).length,2);
 assert.equal(house.restSpots({...room,deskKit:'deskKit',decor:'[["bearToy",880,343],["cocoa",780,360]]'}).length,0);
});

test('Floor and wall panels swap together and travel to guests independently of wallpaper',()=>{
 const styles=house.items.filter(row=>row[5]==='finish');
 assert.equal(styles.length,6);
 let state=house.move({},'wallpaper','fernPaper');
 for(const [id] of styles){
  state=house.merge([state,house.move(state,'finish',id)]);
  const shared=house.shareLayout(state);
  assert.equal(shared.finish,undefined);
  assert.equal(house.unpack(shared).finish,id);
  assert.equal(house.unpack(shared).wallpaper,'fernPaper');
 }
 assert.equal(house.unpack({decor:'[["fixed","finish","guitar"]]'}).finish,undefined);
});

test('An unhurried trip ends in a new seat and the next trip starts there',()=>{
 let raf,tick,now=0;
 const pet={dataset:{}},cat={setAttribute(){},classList:{add(){},remove(){}}};
 const motion={stop(){},show(){},play(){}};
 const scope={catHouse:house,document:{getElementById:id=>({catStage:cat,pet,housePan:{addEventListener(){}}})[id]},
  profileMotion:motion,kittenMotion:motion,performance:{now:()=>now},Date:{now:()=>now},
  requestAnimationFrame:f=>{raf=f},cancelAnimationFrame(){},setInterval:f=>{tick=f}};
 const create=require('node:vm').runInNewContext(source.slice(source.indexOf('function createRoaming'))+';createRoaming',scope);
 const tour=create({eligible:()=>true,home:()=>({}),quiet(){}});
 const start=tour.seatX;
 now=104000;tick();assert.equal(tour.active,false);
 now=261000;tick();assert.equal(tour.active,true);
 now+=3000;raf(now);assert.ok(tour.active);
 now+=30000;raf(now);assert.equal(tour.active,false);
 const second=tour.seatX;
 assert.ok(Math.abs(second-start)>145);
 tour.begin();assert.equal(tour.seatX,second);
 now+=30000;raf(now);
 assert.notEqual(tour.seatX,start);
 assert.notEqual(tour.seatX,second);
});
