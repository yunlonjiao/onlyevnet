import test from 'node:test';
import assert from 'node:assert/strict';
import {imageDigest,planImageDedupe} from '../../experiments/media/dedupe-prototype.js';

test('same-project identical image bytes share one object while every reference is retained',async()=>{
  const a=new Uint8Array([1,2,3,4]),b=new Uint8Array([9,8,7]);
  const first=await imageDigest(a);assert.match(first,/^[0-9a-f]{64}$/);
  assert.equal(first,await imageDigest(a.slice()));
  const plan=await planImageDedupe([{id:'p1',bytes:a,ext:'jpg'},{id:'p2',bytes:a,ext:'jpg'},{id:'p3',bytes:b,ext:'png'}],{projectId:'project-a'});
  assert.equal(plan.naive.objects,3);assert.equal(plan.deduped.objects,2);assert.equal(plan.deduped.references,3);
  assert.equal(plan.saved.objects,1);assert.equal(plan.saved.bytes,a.length);
  assert.equal(plan.byId[0].objectKey,plan.byId[1].objectKey);
  assert.notEqual(plan.byId[0].objectKey,plan.byId[2].objectKey);
  assert.deepEqual(plan.assets.map(asset=>asset.references).sort(),[1,2]);
  assert.deepEqual(plan.byId.map(ref=>ref.id),['p1','p2','p3']);
});

test('dedupe keys are project scoped so separate projects do not silently share an object',async()=>{
  const bytes=new Uint8Array([4,4,4]);
  const a=await planImageDedupe([{id:'a',bytes,ext:'webp'}],{projectId:'one'});
  const b=await planImageDedupe([{id:'b',bytes,ext:'webp'}],{projectId:'two'});
  assert.notEqual(a.byId[0].objectKey,b.byId[0].objectKey);
});
