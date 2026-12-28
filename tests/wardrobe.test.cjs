const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');

const source=readFileSync(require.resolve('../catalog.js'),'utf8');
const {catalog,giftSet,outfitArt,vest,vestCut}=runInNewContext(
 source+'\n;({catalog,giftSet,outfitArt,vest,vestCut})',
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
