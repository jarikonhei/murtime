const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInThisContext}=require('node:vm');
const source=readFileSync(require.resolve('../room.js'),'utf8');
const house=runInThisContext("const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');\n"+source+'\ncatHouse;');

test('Each piece has a preview, translations and one valid position',()=>{
 const ids=new Set();
 for(const item of house.items){
  const [id,cost,en,ru,es,slot]=item;
  assert.ok(!ids.has(id)&&en&&ru&&es&&cost>0);
  ids.add(id);
  assert.match(house.thumb(item),/^<svg .*<\/svg>$/s);
  assert.deepEqual(Object.keys(house.spaces).filter(k=>house.allowed(k,id)),[slot]);
 }
});

test('Different devices can decorate separate spots and remove a piece',()=>{
 const a={sill:{id:'guitar',at:1},wall:{id:'starsArt',at:1}};
 const b={corner:{id:'hearth',at:2},wall:{id:'',at:3}};
 const expected={sill:'guitar',wall:'',corner:'hearth',floor:''};
 for(const rows of [[a,b],[b,a],[b,a,b,undefined]])assert.deepEqual(house.layout(house.merge(rows)),expected);
});

test('Invalid or misplaced items cannot displace a real purchase',()=>{
 const a={sill:{id:'guitar',at:1}};
 const b={sill:{id:'hearth',at:3},wall:{id:'unknown',at:1},floor:{id:'mouseToy',at:-1}};
 assert.deepEqual(house.merge([a,b]),a);
});
