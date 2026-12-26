import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {createOrReuseAsset} from '../../cloud/src/media/assets.js';
import {putAssetReference} from '../../cloud/src/media/assets.js';
import {trimHistory} from '../../cloud/src/sites/history.js';

test('trimHistory removes version-scoped asset refs for evicted versions behind flag',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';
  await env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,created_at) VALUES(?,?,?,?,?)').bind('u','trim-test','h','s','t').run();
  await env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind('p','u','Trim','{}','t','t').run();
  await env.DB.prepare('INSERT INTO sites(id,user_id,slug,title,object_key,size_bytes,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)').bind('s','u','trim-site','Trim','sites/s/live.html',1,'active','t','t').run();
  await createOrReuseAsset(env,{id:'asset-a',projectId:'p',contentHash:'ha',originalKey:'uploads/u/a.png',bytes:1,mimeType:'image/png',createdAt:'t'});
  for(let i=0;i<7;i++)await env.DB.prepare('INSERT INTO site_versions(id,site_id,object_key,size_bytes,created_at) VALUES(?,?,?,?,?)').bind('v'+i,'s','sites/s/v'+i+'.html',1,'2026-01-0'+(i+1)+'T00:00:00Z').run();
  for(const id of ['v0','v1','v6'])await putAssetReference(env,{projectId:'p',scope:'version',scopeId:id,ownerType:'field',ownerId:'html.media',field:'media',assetId:'asset-a',createdAt:'t'});
  await trimHistory(env,'s');
  const versions=(await env.DB.prepare('SELECT id FROM site_versions ORDER BY id').all()).results.map(row=>row.id),refs=(await env.DB.prepare("SELECT scope_id FROM asset_references WHERE scope='version' ORDER BY scope_id").all()).results.map(row=>row.scope_id);
  assert.deepEqual(versions,['v2','v3','v4','v5','v6']);assert.deepEqual(refs,['v6']);
  assert.equal((await env.DB.prepare('SELECT * FROM assets').all()).results.length,1);
});
