import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import {REQUIRED_SCHEMA_VERSION} from '../../cloud/src/core/schema.js';
import {releasePlan,runRelease,parseSchemaVersion,RELEASE_TARGETS} from '../../cloud/scripts/release.mjs';

test('DB-03: health reports the application schema version and older/newer rollback contract',async()=>{
  const env=createEnv();
  for(const path of ['/health','/api/health']){
    const r=await call(env,path);
    assert.equal(r.status,200,path);
    assert.equal(r.data.ok,true);assert.equal(r.data.schema.status,'ready');assert.equal(r.data.schema.required,REQUIRED_SCHEMA_VERSION);assert.equal(r.data.schema.current,REQUIRED_SCHEMA_VERSION);
  }
  const owner=await signUp(env,'forward-rollback-owner');
  await env.DB.prepare('UPDATE app_schema SET version=? WHERE id=1').bind(REQUIRED_SCHEMA_VERSION+1).run();
  const forward=await call(env,'/health');
  assert.equal(forward.status,200);assert.equal(forward.data.schema.status,'newer');assert.equal(forward.data.schema.current,REQUIRED_SCHEMA_VERSION+1);
  const created=await call(env,'/api/projects',{method:'POST',token:owner.token,body:{name:'Rollback remains compatible'}});
  assert.equal(created.status,201,JSON.stringify(created.data));
});

test('DB-03: a Worker deployed before its migration fails closed before writes and media reads',async()=>{
  const env=createEnv(),owner=await signUp(env,'behind-schema-owner');
  const before=(await env.DB.prepare('SELECT COUNT(*) AS n FROM projects').first()).n;
  await env.DB.prepare('UPDATE app_schema SET version=? WHERE id=1').bind(REQUIRED_SCHEMA_VERSION-1).run();
  const write=await call(env,'/api/projects',{method:'POST',token:owner.token,body:{name:'must not be written'}});
  assert.equal(write.status,503);assert.equal(write.data.code,'SCHEMA_MISMATCH');assert.equal(write.data.schema.status,'behind');assert.equal(write.data.schema.current,REQUIRED_SCHEMA_VERSION-1);
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM projects').first()).n,before,'gate runs before the handler');
  for(const path of ['/health','/api/health']){
    const r=await call(env,path);assert.equal(r.status,503);assert.equal(r.data.ok,false);assert.equal(r.data.schema.status,'behind');
  }
  env.MEDIA_DRAFT_ACCESS='1';
  const media=await call(env,'/media/uploads/u/a.png');
  assert.equal(media.status,503);
  const track=await call(env,'/api/track',{method:'POST',body:{slug:'x',target:'booth',key:'x'}});
  assert.equal(track.status,503);assert.equal(track.data.code,'SCHEMA_MISMATCH');
});

test('DB-03: missing or unreadable schema metadata returns a fixed 503 without leaking database errors',async()=>{
  const env=createEnv();
  await env.DB.prepare('DELETE FROM app_schema').run();
  const missing=await call(env,'/health');
  assert.equal(missing.status,503);assert.equal(missing.data.schema.status,'missing');assert.equal(missing.data.schema.current,null);
  const prepare=env.DB.prepare;
  env.DB.prepare=sql=>{if(/app_schema/.test(sql))throw new Error('SCHEMA_CANARY_SECRET in '+sql);return prepare(sql)};
  try{
    const broken=await call(env,'/api/health');
    assert.equal(broken.status,503);assert.equal(broken.data.ok,false);assert.equal(broken.data.schema.status,'unavailable');assert.equal(broken.data.schema.current,null);
    assert.doesNotMatch(JSON.stringify(broken.data),/SCHEMA_CANARY_SECRET|SELECT|app_schema/i);
    const api=await call(env,'/api/projects',{method:'POST',body:{name:'no raw error'}});
    assert.equal(api.status,503);assert.equal(api.data.code,'SCHEMA_MISMATCH');assert.doesNotMatch(JSON.stringify(api.data),/SCHEMA_CANARY_SECRET|SELECT|app_schema/i);
  }finally{env.DB.prepare=prepare}
});

test('DB-03: release plan is fixed to isolated targets, applies migrations first, and blocks deploy on apply or schema failure',()=>{
  assert.deepEqual(Object.keys(RELEASE_TARGETS).sort(),['production','staging']);
  for(const target of ['production','staging']){
    const steps=releasePlan(target);
    assert.deepEqual(steps.map(step=>step.name),['apply-migrations','verify-schema','deploy']);
    assert.ok(steps[0].args.includes('--remote'));assert.ok(steps[0].args.includes(RELEASE_TARGETS[target].config));
    assert.equal(steps[2].args.at(-1),RELEASE_TARGETS[target].config);
    assert.ok(!steps.some(step=>step.args.includes('--local')));
  }
  assert.notEqual(releasePlan('production')[2].args.at(-1),releasePlan('staging')[2].args.at(-1));
  assert.throws(()=>releasePlan('local'));
  assert.equal(parseSchemaVersion('wrangler notice\n[{"results":[{"version":18}]}]'),18);
  assert.throws(()=>parseSchemaVersion('[{"results":[]}]'));

  const calls=[];
  assert.throws(()=>runRelease('production',{runner:step=>{calls.push(step.name);return {status:step.name==='apply-migrations'?1:0,stdout:step.capture?'[]':''}}}),/apply-migrations failed/);
  assert.deepEqual(calls,['apply-migrations'],'deploy is never reached when migrations fail');

  const mismatched=[];
  assert.throws(()=>runRelease('staging',{runner:step=>{mismatched.push(step.name);return {status:0,stdout:step.capture?'[{"results":[{"version":17}]}]':''}}}),/does not match Worker requirement/);
  assert.deepEqual(mismatched,['apply-migrations','verify-schema'],'schema mismatch blocks Worker upload');

  const ok=runRelease('production',{runner:step=>({status:0,stdout:step.capture?'[{"results":[{"version":18}]}]':''})});
  assert.equal(ok.schemaVersion,18);assert.deepEqual(ok.steps,['apply-migrations','verify-schema','deploy']);
});
