import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import {REQUIRED_SCHEMA_VERSION} from '../../cloud/src/core/schema.js';
import {releasePlan,runRelease,parseSchemaVersion,RELEASE_TARGETS,inspectDatabase} from '../../cloud/scripts/release.mjs';
import {classifyInventory,migrationCatalog,migrationsDir,snapshotFromDatabase} from '../../cloud/scripts/db-preflight.mjs';

const rowsJson=rows=>JSON.stringify([{results:rows,success:true}]);
const catalog=migrationCatalog();
function simulateRemote({full=null,recorded=full,tablesOnly=false,marker=undefined}={}){
  const db=new DatabaseSync(':memory:');
  if(!tablesOnly)db.exec('CREATE TABLE d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE,applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)');
  const names=Array.isArray(recorded)?recorded:catalog.slice(0,recorded).map(file=>file.name);
  if(!tablesOnly){
    for(const name of names){
      const file=catalog.find(item=>item.name===name);
      if(file)db.exec(readFileSync(path.join(migrationsDir,name),'utf8').replace(/^\uFEFF/,''));
      db.prepare('INSERT INTO d1_migrations(name) VALUES(?)').run(name);
    }
  }else{
    for(const file of catalog.slice(0,full))db.exec(readFileSync(path.join(migrationsDir,file.name),'utf8').replace(/^\uFEFF/,''));
  }
  if(marker!==undefined&&db.prepare("SELECT 1 AS x FROM sqlite_schema WHERE name='app_schema'").get())db.prepare('UPDATE app_schema SET version=? WHERE id=1').run(marker);
  return{db,snapshot:snapshotFromDatabase(db)};
}
function remoteRunner(snapshot,onStep=()=>{}){
  return step=>{
    onStep(step);
    if(step.query==='objects')return{status:0,stdout:rowsJson(snapshot.objects)};
    if(step.query==='columns')return{status:0,stdout:rowsJson(snapshot.columns)};
    if(step.query==='migrations')return{status:0,stdout:rowsJson(snapshot.migrations||[])};
    if(step.query==='schemaVersion')return{status:0,stdout:rowsJson(snapshot.schemaVersion==null?[]:[{version:snapshot.schemaVersion}])};
    if(step.name==='verify-schema')return{status:0,stdout:rowsJson([{version:REQUIRED_SCHEMA_VERSION}])};
    return{status:0,stdout:''};
  };
}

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
    assert.deepEqual(steps.map(step=>step.name),['inspect-db','apply-migrations','verify-schema','deploy']);
    assert.ok(steps[0].args.includes('--remote'));assert.ok(steps[0].args.includes(RELEASE_TARGETS[target].config));
    assert.equal(steps[3].args.at(-1),RELEASE_TARGETS[target].config);
    assert.ok(!steps.some(step=>step.args.includes('--local')));
  }
  assert.notEqual(releasePlan('production')[3].args.at(-1),releasePlan('staging')[3].args.at(-1));
  assert.throws(()=>releasePlan('local'));
  assert.equal(parseSchemaVersion('wrangler notice\n[{"results":[{"version":18}]}]'),18);
  assert.throws(()=>parseSchemaVersion('[{"results":[]}]'));

  const fresh=rows=>step=>{
    if(step.query==='objects'||step.query==='columns')return{status:0,stdout:rowsJson([])};
    if(step.name==='verify-schema')return{status:0,stdout:rowsJson([{version:REQUIRED_SCHEMA_VERSION}])};
    return{status:0,stdout:''};
  };
  const calls=[];
  assert.throws(()=>runRelease('production',{runner:step=>{calls.push(step.name);if(step.query==='objects'||step.query==='columns')return{status:0,stdout:rowsJson([])};return {status:step.name==='apply-migrations'?1:0,stdout:''}}}),/apply-migrations failed/);
  assert.deepEqual(calls,['inspect-db','inspect-columns','apply-migrations'],'deploy is never reached when migrations fail');

  const mismatched=[];
  assert.throws(()=>runRelease('staging',{runner:step=>{mismatched.push(step.name);if(step.query==='objects'||step.query==='columns')return{status:0,stdout:rowsJson([])};if(step.name==='verify-schema')return{status:0,stdout:rowsJson([{version:17}])};return{status:0,stdout:''}}}),/does not match Worker requirement/);
  assert.deepEqual(mismatched,['inspect-db','inspect-columns','apply-migrations','verify-schema'],'schema mismatch blocks Worker upload');

  const ok=runRelease('production',{runner:fresh()});
  assert.equal(ok.schemaVersion,REQUIRED_SCHEMA_VERSION);assert.equal(ok.preflight.status,'fresh');assert.deepEqual(ok.steps,['inspect-db','apply-migrations','verify-schema','deploy']);
});

test('DB-03 preflight: fresh and managed databases pass; exact historical schema without d1_migrations history is blocked',()=>{
  const empty=new DatabaseSync(':memory:');
  assert.equal(classifyInventory(snapshotFromDatabase(empty)).status,'fresh');
  empty.exec('CREATE TABLE d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE,applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)');
  assert.equal(classifyInventory(snapshotFromDatabase(empty)).status,'fresh','an empty Wrangler history table is still a fresh database');
  empty.close();

  const partial=simulateRemote({recorded:15});
  const partialResult=classifyInventory(partial.snapshot);
  assert.equal(partialResult.status,'managed');assert.equal(partialResult.applied,15);
  assert.deepEqual(partialResult.pending,['0016_draft_media_worker_reconcile.sql','0017_email_verification_targets.sql','0018_app_schema_version.sql']);
  partial.db.close();

  const ready=simulateRemote({recorded:catalog.length});
  ready.db.exec('CREATE TABLE _cf_KV(k TEXT PRIMARY KEY,v BLOB)');
  const readyResult=classifyInventory(snapshotFromDatabase(ready.db));
  assert.equal(readyResult.status,'managed');assert.deepEqual(readyResult.pending,[]);assert.equal(readyResult.currentSchemaVersion,18);
  ready.db.close();

  const legacy=simulateRemote({full:catalog.length,tablesOnly:true});
  const legacyResult=classifyInventory(legacy.snapshot);
  assert.equal(legacyResult.status,'unmanaged-legacy');assert.equal(legacyResult.candidateBaseline,'0018_app_schema_version.sql');assert.equal(legacyResult.manualActionRequired,true);assert.equal(legacyResult.pending,null);
  legacy.db.close();

  const olderLegacy=simulateRemote({full:15,tablesOnly:true});
  assert.equal(classifyInventory(olderLegacy.snapshot).status,'unmanaged-legacy');
  assert.equal(classifyInventory(olderLegacy.snapshot).candidateBaseline,'0015_submission_idempotency_indexes.sql');
  olderLegacy.db.close();
});

test('DB-03 preflight: unknown history, structural drift and marker mismatch are all blocked without auto-stamping',()=>{
  const badName=simulateRemote({recorded:catalog.length});
  badName.db.prepare("UPDATE d1_migrations SET name='9999_unknown.sql' WHERE id=1").run();
  assert.equal(classifyInventory(snapshotFromDatabase(badName.db)).status,'unknown-history');badName.db.close();

  const gap=simulateRemote({recorded:18});
  gap.db.prepare('DELETE FROM d1_migrations WHERE id=5').run();
  assert.equal(classifyInventory(snapshotFromDatabase(gap.db)).status,'unknown-history');gap.db.close();

  const drift=simulateRemote({recorded:catalog.length});
  drift.db.exec('ALTER TABLE projects ADD COLUMN unexpected_manual_column TEXT');
  const driftResult=classifyInventory(snapshotFromDatabase(drift.db));
  assert.equal(driftResult.status,'schema-drift');assert.equal(driftResult.pending,null);drift.db.close();

  const marker=simulateRemote({recorded:catalog.length,marker:17});
  assert.equal(classifyInventory(snapshotFromDatabase(marker.db)).status,'marker-mismatch');marker.db.close();
});

test('DB-03 preflight: release gate runs only read-only inspection for an unmanaged legacy database and never calls apply or deploy',()=>{
  const legacy=simulateRemote({full:catalog.length,tablesOnly:true});
  const called=[];
  let output;
  try{
    output=inspectDatabase('production',{runner:remoteRunner(legacy.snapshot)});
    assert.equal(output.classification.status,'unmanaged-legacy');assert.equal(output.classification.candidateBaseline,'0018_app_schema_version.sql');
    assert.deepEqual(output.classification.pending,null);
  }finally{legacy.db.close()}
  assert.throws(()=>runRelease('production',{runner:remoteRunner(legacy.snapshot,step=>called.push(step.name))}),/unmanaged-legacy.*manual adoption|unmanaged-legacy.*never stamped/s);
  assert.deepEqual(called,['inspect-db','inspect-columns','inspect-schema-version'],'no migrations.apply or deploy ran before the preflight stopped');

  const managed=simulateRemote({recorded:15}),managedCalls=[];
  try{
    const result=runRelease('staging',{runner:remoteRunner(managed.snapshot,step=>managedCalls.push(step.name))});
    assert.equal(result.preflight.status,'managed');assert.deepEqual(result.preflight.pending,['0016_draft_media_worker_reconcile.sql','0017_email_verification_targets.sql','0018_app_schema_version.sql']);
    assert.deepEqual(managedCalls,['inspect-db','inspect-columns','inspect-migrations','apply-migrations','verify-schema','deploy']);
  }finally{managed.db.close()}
});
