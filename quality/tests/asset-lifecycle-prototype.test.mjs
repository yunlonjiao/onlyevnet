import test from 'node:test';
import assert from 'node:assert/strict';
import {createAssetRegistryPrototype as create} from '../../experiments/media/asset-model-prototype.js';

const upload=(r,projectId,hash,key='orig-'+hash)=>r.registerOrReuseAsset({projectId,contentHash:hash,originalKey:key,bytes:100,mimeType:'image/png',width:1200,height:800}).asset;
const ref=(assetId,ownerId='p1',field='image')=>({ownerType:'product',ownerId,field,assetId});
test('same-project uploads reuse one readable original asset and references stay per product',()=>{
  const r=create(),a=upload(r,'p','hashA'),again=upload(r,'p','hashA');assert.equal(a.assetId,again.assetId);assert.equal(r.assets.size,1);
  r.addReference('draft','p','current',ref(a.assetId,'p1'));r.addReference('draft','p','current',ref(a.assetId,'p2'));assert.equal(r.allReferences().length,2);
  r.removeReference('draft','p','current','p:product:p1:image');assert.deepEqual([...r.retainedAssetIds()],[a.assetId]);assert.equal(r.resolveProductImage(a.assetId).src,'orig-hashA');
});
test('replacing/deleting draft image still keeps the original for published and older versions',()=>{
  const r=create(),a=upload(r,'p','old'),b=upload(r,'p','new');r.addReference('draft','p','current',ref(a.assetId));r.publish('p','v1',[ref(a.assetId)]);
  r.removeReference('draft','p','current','p:product:p1:image');r.addReference('draft','p','current',ref(b.assetId));assert.deepEqual([...r.retainedAssetIds()].sort(),[a.assetId,b.assetId].sort());
  r.publish('p','v2',[ref(b.assetId)]);assert.equal(r.resolveProductImage(a.assetId).src,'orig-old');assert.equal(r.published.get('p'),'v2');
  const restored=r.restoreVersion('p','v1');assert.deepEqual(restored,[a.assetId]);assert.equal(r.resolveProductImage(restored[0]).src,'orig-old');assert.deepEqual(r.deleteUnreferenced(),[]);
});
test('unpublish, trash and restore do not drop retained asset; purge is explicit and isolated per project',()=>{
  const r=create(),a=upload(r,'p','same');r.addReference('draft','p','current',ref(a.assetId));r.publish('p','v1',[ref(a.assetId)]);
  r.unpublish('p');assert.ok(r.retainedAssetIds().has(a.assetId));r.trashProject('p');assert.equal(r.projects.get('p').status,'trash');assert.ok(r.retainedAssetIds().has(a.assetId));
  r.restoreProject('p');assert.ok(r.retainedAssetIds().has(a.assetId));r.addVariant(a.assetId,{width:400,objectKey:'thumb',bytes:20});assert.equal(r.resolveProductImage(a.assetId).source,'variant');
  assert.deepEqual(r.deleteUnreferenced(),[]);r.purgeProject('p');assert.equal(r.assets.size,0);assert.equal(r.variants.size,0);
});
test('two projects never share an asset or object even with identical content',()=>{
  const r=create(),a=upload(r,'one','same','one/orig'),b=upload(r,'two','same','two/orig');assert.notEqual(a.assetId,b.assetId);assert.notEqual(a.original.objectKey,b.original.objectKey);
  assert.throws(()=>r.addReference('draft','two','current',ref(a.assetId)),/cross-project/);
  r.addReference('draft','one','current',ref(a.assetId));r.purgeProject('one');assert.equal(r.assets.size,1);assert.equal([...r.assets.keys()][0],b.assetId);
});
test('failed variant resolves to original; a reference added before cleanup prevents deletion',()=>{
  const r=create(),a=upload(r,'p','A'),b=upload(r,'p','B');const failed=r.addVariant(a.assetId,{width:400,objectKey:'bad-thumb',bytes:1,status:'failed'});assert.equal(failed.status,'failed');assert.equal(a.status,'partial');assert.deepEqual(r.resolveProductImage(a.assetId),{src:'orig-A',source:'original',fallbackOriginal:null});
  r.addReference('draft','p','current',ref(a.assetId));const candidateBefore=[...r.retainedAssetIds()];assert.ok(candidateBefore.includes(a.assetId));r.addReference('draft','p','current',ref(b.assetId,'p2'));assert.ok(r.retainedAssetIds().has(b.assetId));assert.deepEqual(r.deleteUnreferenced(),[]);assert.equal(r.assets.size,2);
});
