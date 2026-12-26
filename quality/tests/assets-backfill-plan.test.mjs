import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {createOrReuseAsset} from '../../cloud/src/media/assets.js';
import {applyLegacyAssetBackfill,planLegacyAssetBackfill} from '../../cloud/src/media/asset-backfill.js';

test('legacy media backfill plan is read-only, computes hashes, reports duplicates and missing objects',async()=>{
  const env=createEnv();await env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,created_at) VALUES(?,?,?,?,?)').bind('u','backfill-test','h','s','t').run();await env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind('p','u','Backfill','{}','t','t').run();
  const one=new Uint8Array([1,2,3]),two=new Uint8Array([4,5]);
  await env.SITES.put('uploads/u/one.png',one,{httpMetadata:{contentType:'image/png'}});await env.SITES.put('uploads/u/one-copy.png',one,{httpMetadata:{contentType:'image/png'}});await env.SITES.put('uploads/u/two.webp',two,{httpMetadata:{contentType:'image/webp'}});
  for(const key of ['uploads/u/one.png','uploads/u/one-copy.png','uploads/u/two.webp','uploads/u/missing.png'])await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind('p',key,'t').run();
  await createOrReuseAsset(env,{id:'asset-existing',projectId:'p',contentHash:await (async()=>{const {imageDigest}=await import('../../cloud/src/media/assets.js');return imageDigest(two)})(),originalKey:'uploads/u/two.webp',bytes:2,mimeType:'image/webp',createdAt:'t'});
  const snapshotBefore=JSON.stringify(await env.DB.prepare('SELECT * FROM project_media ORDER BY object_key').all());
  const plan=await planLegacyAssetBackfill(env,'p',{createdAt:'t'});
  assert.equal(plan.dryRun,true);assert.equal(plan.writesPerformed,false);assert.equal(plan.legacyObjects,4);assert.equal(plan.registered,1);assert.equal(plan.toRegister,1);assert.equal(plan.duplicates.length,1);assert.equal(plan.duplicates[0].objectKey,'uploads/u/one.png');assert.deepEqual(plan.missing,['uploads/u/missing.png']);
  const created=plan.plan.find(item=>item.action==='register');assert.equal(created.objectKey,'uploads/u/one-copy.png');assert.equal(created.asset.bytes,3);assert.equal(created.asset.mimeType,'image/png');assert.match(created.asset.contentHash,/^[0-9a-f]{64}$/);
  assert.equal(JSON.stringify(await env.DB.prepare('SELECT * FROM project_media ORDER BY object_key').all()),snapshotBefore);
});

test('explicit backfill apply only inserts asset metadata and is idempotent',async()=>{
  const env=createEnv();await env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,created_at) VALUES(?,?,?,?,?)').bind('u','backfill-apply','h','s','t').run();await env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind('p','u','Backfill apply','{}','t','t').run();
  const bytes=new Uint8Array([7,7,7]);await env.SITES.put('uploads/u/a.png',bytes,{httpMetadata:{contentType:'image/png'}});await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind('p','uploads/u/a.png','t').run();
  const first=await applyLegacyAssetBackfill(env,'p',{createdAt:'t'}),second=await applyLegacyAssetBackfill(env,'p',{createdAt:'t2'});assert.equal(first.created.length,1);assert.equal(second.created.length,0);assert.equal(second.expectedCreated,0);assert.equal((await env.DB.prepare('SELECT * FROM assets').all()).results.length,1);assert.equal((await env.DB.prepare('SELECT * FROM project_media').all()).results.length,1);
  assert.equal(await env.SITES.get('uploads/u/a.png')!==null,true);
});
