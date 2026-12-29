const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');

const source=readFileSync(require.resolve('../catalog.js'),'utf8');
const {catalog,giftSet,outfitArt,vest,vestCut,tailor}=runInNewContext(
 source+'\n;({catalog,giftSet,outfitArt,vest,vestCut,tailor})',
 {document:{getElementById:()=>({})}}
);
test('Every store and gift costume has one shared print for seated and moving cats',()=>{
 const ids=[...catalog.suit.slice(1),giftSet.suit].map(row=>row[0]);
 for(const id of ids){
  const front=outfitArt.find(art=>art.includes('id="'+id+'"'));
  const moving=vest(id);
  assert.ok(front.includes(moving),id);
  assert.ok(moving.includes('href="#stitch-'+id+'"'),id);
  assert.ok(front.includes('id="stitch-'+id+'"'),id);
  assert.doesNotMatch(front,/undefined|NaN/);
 }
});
test('The trim stays on the bottom edge through a turn',()=>{
 for(let i=0;i<=20;i++){
  const {cloth,band}=vestCut(i/20);
  assert.ok(cloth.endsWith(band.slice(band.indexOf('L'))));
  assert.doesNotMatch(cloth+band,/undefined|NaN/);
 }
});

test('Short sleeves follow the front stride and stay off the cape',()=>{
 for(const [id] of [...catalog.suit.slice(1),giftSet.suit]){
  const art=vest(id);
  assert.equal(art.includes('class="nearSleeve"'),id!=='royal');
  assert.equal(art.includes('class="farSleeve"'),id!=='royal');
  assert.ok(art.includes('href="#back-'+id+'"'));
  for(let i=0;i<=20;i++){
   const angle=i/20;
   const a=tailor(id,angle,1,-.28), b=tailor(id,angle,1,.28);
   assert.notEqual(a.near,b.near);
   assert.equal(a.print,b.print);
   assert.doesNotMatch(JSON.stringify([a,b,vestCut(angle,id)]),/undefined|NaN|Infinity/);
   assert.equal(tailor(id,angle,-1).print.includes('scale(-'),id==='loveTee');
  }
 }
});

test('Only previews bake sleeves into the vest, live sleeves are attached to each foreleg',()=>{
 for(const [id] of [...catalog.suit.slice(1),giftSet.suit]){
  assert.doesNotMatch(vest(id,false),/#sleeve-/);
  assert.ok(outfitArt.some(art=>art.includes('id="torso-'+id+'"')&&art.includes(vest(id,false))),id);
 }
 const scene=readFileSync(require.resolve('../index.html'),'utf8');
 const order=['trGear','trForelegs','trLeft','trLeftLeg','sleeveLeft','trRight','trRightLeg','sleeveRight'];
 let last=-1;
 for(const name of order){
  const at=scene.indexOf('id="'+name+'"');
  assert.ok(at>last,name);
  last=at;
 }
});
