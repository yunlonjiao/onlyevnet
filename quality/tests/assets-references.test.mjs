import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {createOrReuseAsset} from '../../cloud/src/media/assets.js';
import {collectMediaFieldPaths,linkStateAssetReferences} from '../../cloud/src/media/asset-references.js';

test('collect field-level media references including imageThumb and nested arrays',()=>{
  const state={logo:'https://onlyevent.cn/media/uploads/u/logo.png',booths:[{logo:'/media/uploads/u/logo.png',products:[{image:'/media/uploads/u/a.webp?v=1',imageThumb:'/media/uploads/u/a-400.webp'}]}],note:'not-media'};
  assert.deepEqual(collectMediaFieldPaths(state).map(item=>item.path+':'+item.key),['logo:uploads/u/logo.png','booths.0.logo:uploads/u/logo.png','booths.0.products.0.image:uploads/u/a.webp','booths.0.products.0.imageThumb:uploads/u/a-400.webp']);
});

test('linkStateAssetReferences records known assets and reports missing registration without deleting stale refs',async()=>{
  const env=createEnv();await env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,created_at) VALUES(?,?,?,?,?)').bind('u','ref-test','h','s','t').run();await env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind('p','u','Ref project','{}','t','t').run();
  await createOrReuseAsset(env,{id:'asset-a',projectId:'p',contentHash:'ha',originalKey:'uploads/u/a.png',bytes:3,mimeType:'image/png',createdAt:'t'});
  const result=await linkStateAssetReferences(env,{projectId:'p',scope:'draft',scopeId:'current',state:{booths:[{products:[{image:'/media/uploads/u/a.png'},{image:'/media/uploads/u/missing.png'}]}]},createdAt:'t'});
  assert.equal(result.total,2);assert.equal(result.linked.length,1);assert.equal(result.linked[0].ownerId,'booths.0.products.0.image');assert.deepEqual(result.unresolved,[{path:'booths.0.products.1.image',key:'uploads/u/missing.png'}]);
  const rows=await env.DB.prepare('SELECT * FROM asset_references').all();assert.equal(rows.results.length,1);assert.equal(rows.results[0].asset_id,'asset-a');
});
