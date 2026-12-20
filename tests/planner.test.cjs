const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInThisContext}=require('node:vm');
const model=runInThisContext(readFileSync(require.resolve('../planner-model.js'),'utf8')+'\nplannerModel;');
const task={kind:'task',id:'abc',list:'inbox',title:'Homework',notes:'Read',due:'2024-01-31',
 time:'18:30',repeat:'monthly',monthDay:31,subtasks:[{title:'Chapter 2',completed:'2024-01-30T12:00:00Z'}]};

test('recurrence uses local calendar days, retains original day and never creates the same occurrence twice',()=>{
 const [done,feb]=model.complete(task,new Map());
 assert.equal(feb.due,'2024-02-29');
 assert.equal(feb.subtasks[0].completed,null);
 assert.ok(done.subtasks[0].completed);
 assert.equal(model.complete(feb,new Map())[1].due,'2024-03-31');
 assert.equal(model.complete(task,new Map([[feb.id,feb]])).length,1);
 assert.equal(model.complete(done,new Map())[0].completed,null);
 assert.equal(model.shift('2026-03-08',1),'2026-03-09');
 assert.equal(model.shift('2026-12-31',1),'2027-01-01');
});

test('independent device edits merge and older records cannot resurrect deleted tasks',()=>{
 const first=model.changes(new Map(),[task]);
 const second=model.changes(new Map(),[{...task,id:'other'}]);
 const deleted=model.changes(model.merge([first]),[{...task,deleted:true}]);
 for(const sources of [[first,second,deleted],[deleted,second,first]]){
  const result=model.merge(sources);
  assert.equal(result.get('abc').deleted,true);
  assert.equal(result.get('abc').notes,undefined);
  assert.equal(result.get('other').title,task.title);
 }
});

test('Google Tasks adapter keeps date-only due dates, local time, parent and remote identity separate',()=>{
 const fields=model.toGoogle(task);
 assert.equal(fields.due,'2024-01-31T00:00:00.000Z');
 assert.equal(fields.time,undefined);
 const mapped=model.fromGoogle({...fields,id:'remote',parent:'parent',etag:'v2'},task,'list');
 assert.equal(mapped.id,task.id);
 assert.equal(mapped.google.id,'remote');
 assert.equal(mapped.google.parent,'parent');
 assert.equal(mapped.due,task.due);
 assert.equal(mapped.time,task.time);
 assert.deepEqual(model.toGoogle({kind:'list',title:'Study'}),{title:'Study'});
});
