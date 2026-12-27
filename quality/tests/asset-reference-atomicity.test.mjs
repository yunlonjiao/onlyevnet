import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API,call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import {planStateAssetReferences} from '../../cloud/src/media/asset-references.js';
import {savedDraftGuard} from '../../cloud/src/media/project-media.js';

async function upload(env,token,project){
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,1,2,3,4])],'asset.gif',{type:'image/gif'}));
  const response=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env);
  assert.equal(response.status,201);return response.json();
}

test('PERF-01/ASSET_REGISTRY: draft config and asset references commit or roll back together',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';
  const {token}=await signUp(env,'asset-atomic-draft'),project=await newProject(env,token,'Atomic draft'),asset=await upload(env,token,project);
  const before=await call(env,'/api/config',{token,project});
  await env.DB.prepare("CREATE TRIGGER fail_asset_draft BEFORE INSERT ON asset_references WHEN NEW.scope='draft' BEGIN SELECT RAISE(ABORT,'draft asset ref failure'); END").run();
  const config={eventName:'Atomic draft saved',booths:[{id:'b1',products:[{id:'p1',image:asset.url}]}]};
  const failed=await call(env,'/api/config',{method:'PUT',token,project,body:{config,baseVersion:before.data.version}});
  assert.equal(failed.status,500);
  const stored=await env.DB.prepare('SELECT config_json,updated_at FROM projects WHERE id=?').bind(project).first();
  assert.equal(stored.updated_at,before.data.version);assert.equal(JSON.parse(stored.config_json).eventName,before.data.config.eventName);
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM asset_references').first()).n,0,'a failed reference write cannot leave a half-saved config');
  await env.DB.prepare('DROP TRIGGER fail_asset_draft').run();
  const saved=await call(env,'/api/config',{method:'PUT',token,project,body:{config,baseVersion:before.data.version}});
  assert.equal(saved.status,200,JSON.stringify(saved.data));
  const rows=(await env.DB.prepare('SELECT asset_id,scope,scope_id,owner_id FROM asset_references').all()).results;
  assert.equal(rows.length,1);assert.equal(rows[0].asset_id,asset.assetId);assert.equal(rows[0].scope,'draft');assert.equal(rows[0].owner_id,'booths.0.products.0.image');
});

test('PERF-01/ASSET_REGISTRY: stale draft asset plans are guarded no-ops and cannot reorder references after a newer save',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';
  const {token}=await signUp(env,'asset-plan-guard'),project=await newProject(env,token,'Asset plan guard'),asset=await upload(env,token,project);
  const base=await call(env,'/api/config',{token,project});
  const first=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:base.data.version,config:{eventName:'One',image:asset.url}}});
  assert.equal(first.status,200);
  const staleConfig={eventName:'Losing stale write',image:''};
  const stalePlan=await planStateAssetReferences(env,{projectId:project,scope:'draft',scopeId:'current',state:staleConfig,createdAt:'2000-01-01T00:00:00.000Z',guard:savedDraftGuard({projectId:project,updatedAt:'2000-01-01T00:00:00.000Z',nextConfigJson:JSON.stringify(staleConfig),previousConfigJson:JSON.stringify({eventName:'One',image:asset.url})})});
  assert.ok(stalePlan.statements.length>=1);
  await env.DB.batch(stalePlan.statements);
  const refs=(await env.DB.prepare('SELECT asset_id,owner_id,created_at FROM asset_references').all()).results;
  assert.equal(refs.length,1);assert.equal(refs[0].asset_id,asset.assetId);assert.notEqual(refs[0].created_at,'2000-01-01T00:00:00.000Z');
  const latest=await env.DB.prepare('SELECT config_json FROM projects WHERE id=?').bind(project).first();
  assert.equal(JSON.parse(latest.config_json).eventName,'One');
});

test('PERF-01/ASSET_REGISTRY: a failed published-reference insert rolls back the new site and page upload atomically',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';
  const {token}=await signUp(env,'asset-atomic-publish'),project=await newProject(env,token,'Atomic publish'),asset=await upload(env,token,project);
  const current=await call(env,'/api/config',{token,project});
  const saved=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:current.data.version,config:{eventName:'Atomic publish',image:asset.url}}});
  assert.equal(saved.status,200);
  const beforeKeys=[...env.SITES.objects.keys()].sort();
  await env.DB.prepare("CREATE TRIGGER fail_asset_publish BEFORE INSERT ON asset_references WHEN NEW.scope='published' BEGIN SELECT RAISE(ABORT,'publish asset ref failure'); END").run();
  const failed=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'asset-atomic-site',html:'<h1>atomic</h1><img src="'+asset.url+'">'}});
  assert.equal(failed.status,500);
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM sites').first()).n,0);
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM site_versions').first()).n,0);
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM asset_references WHERE scope IN ('published','version')").first()).n,0);
  assert.deepEqual([...env.SITES.objects.keys()].sort(),beforeKeys,'the uploaded page must be released when its transaction rolls back');
  await env.DB.prepare('DROP TRIGGER fail_asset_publish').run();
  const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'asset-atomic-site',html:'<h1>atomic</h1><img src="'+asset.url+'">'}});
  assert.equal(created.status,201,JSON.stringify(created.data));
  const refs=(await env.DB.prepare("SELECT asset_id,scope_id,owner_id FROM asset_references WHERE scope='published'").all()).results;
  assert.equal(refs.length,1);assert.equal(refs[0].asset_id,asset.assetId);assert.equal(refs[0].scope_id,created.data.site.id);
});
