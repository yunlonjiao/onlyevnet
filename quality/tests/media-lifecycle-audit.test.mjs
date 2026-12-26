import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {createOrReuseAsset,putAssetVariant,putAssetReference} from '../../cloud/src/media/assets.js';
import {auditProjectAssetConsistency} from '../../cloud/src/media/lifecycle-audit.js';

test('read-only asset consistency audit reports legacy/variant/index differences without writes',async()=>{
  const env=createEnv();await env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,created_at) VALUES(?,?,?,?,?)').bind('u','audit','h','s','t').run();await env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind('p','u','Audit','{}','t','t').run();
  await createOrReuseAsset(env,{id:'asset-a',projectId:'p',contentHash:'ha',originalKey:'uploads/u/a.png',bytes:1,mimeType:'image/png',createdAt:'t'});await putAssetVariant(env,'p','asset-a',{width:480,format:'webp',variantVersion:'h1',objectKey:'variants/p/asset-a/h1/w480.webp',bytes:1,status:'ready',updatedAt:'t'});await putAssetReference(env,{projectId:'p',scope:'draft',scopeId:'current',ownerType:'field',ownerId:'image',field:'media',assetId:'asset-a',createdAt:'t'});
  await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind('p','uploads/u/a.png','t').run();
  const before={release:(await env.DB.prepare('SELECT COUNT(*) AS n FROM media_release').first()).n,refs:(await env.DB.prepare('SELECT COUNT(*) AS n FROM asset_references').first()).n,assets:(await env.DB.prepare('SELECT COUNT(*) AS n FROM assets').first()).n};
  const report=await auditProjectAssetConsistency(env,'p');assert.equal(report.readOnly,true);assert.equal(report.automaticAction,false);assert.equal(report.consistent,false);assert.deepEqual(report.findings.variantKeysMissingLegacyIndex,['variants/p/asset-a/h1/w480.webp']);assert.deepEqual(report.findings.assetsWithoutReferences,[]);
  const after={release:(await env.DB.prepare('SELECT COUNT(*) AS n FROM media_release').first()).n,refs:(await env.DB.prepare('SELECT COUNT(*) AS n FROM asset_references').first()).n,assets:(await env.DB.prepare('SELECT COUNT(*) AS n FROM assets').first()).n};assert.deepEqual(after,before);
});
