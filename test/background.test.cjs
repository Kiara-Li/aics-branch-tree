const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');

function worker(activeId=7){
  const values=new Map();let listener;
  const chrome={
    runtime:{onInstalled:{addListener(){}},onMessage:{addListener(fn){listener=fn;}}},
    tabs:{query:async()=>[{id:activeId}]},
    action:{onClicked:{addListener(){}}},
    storage:{local:{setAccessLevel:async()=>{},get:async key=>structuredClone({[key]:values.get(key)}),set:async entries=>{for(const [key,value] of Object.entries(entries))values.set(key,structuredClone(value));},remove:async key=>values.delete(key)}}
  };
  vm.runInNewContext(fs.readFileSync('src/background.js','utf8'),{chrome,URL,Promise});
  return {
    request(message){return new Promise(resolve=>listener(message,{url:'https://chatgpt.com/c/test',tab:{id:7}},resolve));},
    rejects(message,sender){return listener(message,sender,()=>{throw Error('Unexpected access');});}
  };
}

test('storage serializes writes and rejects stale revisions from another tab',async()=>{
  const w=worker(),key='https://chatgpt.com/c/test',session={url:key,revision:0,nodes:[]};
  const first=await w.request({type:'save',key,session,expectedRevision:0});assert.equal(first.revision,1);
  const stale=await w.request({type:'save',key,session:{...session,nodes:['stale']},expectedRevision:0});assert.equal(stale.conflict,true);
  const loaded=await w.request({type:'load',key});assert.equal(loaded.session.nodes.length,0);
});

test('a stale tab cannot resurrect a record after another tab deletes it',async()=>{
  const w=worker(),key='https://chatgpt.com/c/test',session={url:key,revision:0,nodes:['private excerpt']};
  await w.request({type:'save',key,session,expectedRevision:0});await w.request({type:'delete',key});
  const stale=await w.request({type:'save',key,session,expectedRevision:1});assert.equal(stale.conflict,true);assert.equal(stale.session,null);
  const loaded=await w.request({type:'load',key});assert.equal(loaded.session,null);
});

test('storage rejects unrelated hosts and keys belonging to another service',()=>{
  const w=worker();assert.equal(w.rejects({type:'load',key:'https://chatgpt.com/c/test'},{url:'https://unrelated.invalid'}),undefined);
  assert.equal(w.rejects({type:'load',key:'https://claude.ai/chat/test'},{url:'https://chatgpt.com/c/test'}),undefined);
});


test('recording gate checks only active tab identity without reading any tab URL or contents',async()=>{
  assert.equal((await worker(7).request({type:'active'})).active,true);
  assert.equal((await worker(8).request({type:'active'})).active,false);
});
