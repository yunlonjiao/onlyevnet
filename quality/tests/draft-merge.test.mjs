import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeDraft} from '../../studio/editor/draft-merge.js';

const base={title:'初稿',items:[{id:1,name:'A'},{id:2,name:'B'}]};
test('independent edits merge by field and persistent item ID',()=>{
  const local=structuredClone(base),remote=structuredClone(base);
  local.title='本机';
  local.items[0].name='甲';
  remote.items[1].name='乙';
  remote.items.push({id:3});
  assert.deepEqual(mergeDraft(base,local,remote),{
    config:{title:'本机',items:[{id:1,name:'甲'},{id:2,name:'乙'},{id:3}]},conflicts:[]
  });
});
test('delete vs edit, conflicting fields and ordering require a choice',()=>{
  const local={title:'L',items:base.items.slice(1)};
  const remote={title:'R',items:[{id:1,name:'C'},base.items[1]]};
  assert.deepEqual(mergeDraft(base,local,remote).conflicts,['title','items[1]']);
  assert.deepEqual(mergeDraft(base,local,remote,()=>'remote').config,remote);
  const sorted={...base,items:base.items.slice().reverse()};
  assert.deepEqual(mergeDraft(base,sorted,remote).conflicts,['items · 排序']);
  assert.equal(mergeDraft(base,local,{...remote,templateId:'b'}).conflicts.length,1);
});

test('concurrent additions with incompatible order require an explicit choice',()=>{
  const draft=ids=>({items:[...ids].map(id=>({id}))});
  const args=[draft('A'),draft('ABC'),draft('ACB')];
  assert.deepEqual(mergeDraft(...args).conflicts,['items · 排序']);
  assert.deepEqual(mergeDraft(...args,()=> 'remote').config,args[2]);
  assert.deepEqual(mergeDraft(...args,()=> 'local').config,args[1]);
});
