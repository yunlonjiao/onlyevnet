import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {createOrReuseAsset,putAssetReference,getAsset} from '../../cloud/src/media/assets.js';

test('deleting a project cascades asset metadata/references without RESTRICT deadlock',async()=>{
  const env=createEnv();await env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,created_at) VALUES(?,?,?,?,?)').bind('u','cascade','h','s','t').run();await env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind('p','u','Cascade','{}','t','t').run();
  await createOrReuseAsset(env,{id:'asset-a',projectId:'p',contentHash:'ha',originalKey:'uploads/u/a.png',bytes:1,mimeType:'image/png',createdAt:'t'});await putAssetReference(env,{projectId:'p',scope:'draft',scopeId:'current',ownerType:'field',ownerId:'x',field:'media',assetId:'asset-a',createdAt:'t'});
  await assert.rejects(()=>env.DB.prepare('DELETE FROM assets WHERE id=?').bind('asset-a').run(),/FOREIGN KEY/);assert.ok(await getAsset(env,'p','asset-a'));
  await env.DB.prepare('DELETE FROM projects WHERE id=?').bind('p').run();assert.equal(await getAsset(env,'p','asset-a'),null);assert.equal((await env.DB.prepare('SELECT * FROM asset_references').all()).results.length,0);
});
