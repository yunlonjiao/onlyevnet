import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,readdirSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {
  baselinePath,legacyMigrationsDir,officialMigrationsDir,verifyBaseline
} from '../../cloud/scripts/db-baseline.mjs';
import {
  v1MigrationCatalog,classifyV1Inventory,validateV1Config,bootstrapV1,runV1Release,expectedV1Schema
} from '../../cloud/scripts/v1-database.mjs';
import {snapshotFromDatabase} from '../../cloud/scripts/db-preflight.mjs';

const baselineName='0018_v1_baseline.sql';
const newId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const rowsJson=rows=>JSON.stringify([{results:rows,success:true}]);
const schemaPath=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../cloud/schema.sql');

function freshSnapshot({history=false}={}){
  const db=new DatabaseSync(':memory:');
  if(history)db.exec('CREATE TABLE d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE,applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)');
  return snapshotFromDatabase(db);
}
function officialDatabase(through=2,{history=true}={}){
  const db=new DatabaseSync(':memory:');
  if(history)db.exec('CREATE TABLE d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE,applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)');
  const files=v1MigrationCatalog().slice(0,through);
  for(const file of files){
    db.exec(readFileSync(path.join(officialMigrationsDir,file.name),'utf8'));
    if(history)db.prepare('INSERT INTO d1_migrations(name) VALUES(?)').run(file.name);
  }
  return db;
}
function officialSnapshot({through=2,marker=undefined}={}){
  const db=officialDatabase(through);
  if(marker!==undefined)db.prepare('UPDATE app_schema SET version=? WHERE id=1').run(marker);
  return snapshotFromDatabase(db);
}
function legacySnapshot(){
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE,applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)');
  const dir=legacyMigrationsDir;
  for(const name of readdirSync(dir).filter(name=>/^\d+.*\.sql$/.test(name)).sort()){
    db.exec(readFileSync(path.join(dir,name),'utf8').replace(/^\uFEFF/,''));
    db.prepare('INSERT INTO d1_migrations(name) VALUES(?)').run(name);
  }
  return snapshotFromDatabase(db);
}
function runnerFor(stateRef,{driftAfterApply=false,driftOnApply=false}={}){
  return step=>{
    if(step.query==='objects')return {status:0,stdout:rowsJson(stateRef.state.objects)};
    if(step.query==='columns')return {status:0,stdout:rowsJson(stateRef.state.columns)};
    if(step.query==='migrations')return {status:0,stdout:rowsJson(stateRef.state.migrations||[])};
    if(step.query==='schemaVersion')return {status:0,stdout:rowsJson(stateRef.state.schemaVersion==null?[]:[{version:stateRef.state.schemaVersion}])};
    if(step.name==='apply-migrations'){
      stateRef.applyCount++;
      if(driftOnApply){
        const db=new DatabaseSync(':memory:');db.exec(readFileSync(baselinePath,'utf8'));
        db.exec('CREATE INDEX unexpected_post_apply_index ON projects(updated_at)');
        stateRef.state=snapshotFromDatabase(db);
      }else stateRef.state=officialSnapshot();
      if(driftAfterApply)stateRef.drift=true;
      return {status:0,stdout:''};
    }
    if(step.name==='deploy'){stateRef.deployCount++;return {status:0,stdout:''};}
    throw new Error('unexpected runner step '+step.name+' '+(step.query||''));
  };
}
function tempConfig(){
  const dir=mkdtempSync(path.join(os.tmpdir(),'onlyevent-v1-config-'));
  const file=path.join(dir,'wrangler.v1.candidate.json');
  writeFileSync(file,JSON.stringify({
    name:'onlyevent-v1-candidate',main:'src/worker.js',compatibility_date:'2026-09-01',workers_dev:true,
    vars:{BASE_DOMAIN:'staging.onlyevent.cn'},assets:{directory:'./web',binding:'ASSETS',run_worker_first:true},
    d1_databases:[{binding:'DB',database_name:'onlyevent-v1-candidate-db',database_id:newId,migrations_dir:'db/migrations',remote:true}],
    r2_buckets:[{binding:'SITES',bucket_name:'onlyevent-v1-candidate-sites'}],triggers:{crons:[]}
  }),'utf8');
  return {dir,file};
}

test('V1 baseline is frozen from the final schema and exactly equivalent to the archived v0 replay',()=>{
  const result=verifyBaseline();
  assert.deepEqual(result,{ok:true,context:'offline node:sqlite only; no remote connection',marker:18,tables:38,indexes:37,triggers:11,views:2,legacyMigrations:18});
  const db=new DatabaseSync(':memory:');db.exec(readFileSync(baselinePath,'utf8'));
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM projects').get().n,0);
  assert.ok(db.prepare('SELECT 1 AS x FROM sqlite_schema WHERE name=?').get('app_schema'));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM app_schema').get().n,1);
  assert.throws(()=>db.exec(readFileSync(baselinePath,'utf8')),/already exists/);
  const broken=readFileSync(baselinePath,'utf8').replace("VALUES('draft',NEW.id,NEW.id)","VALUES('draft',NEW.id,COALESCE(NEW.id,'wrong'))");
  assert.throws(()=>verifyBaseline({sql:broken}),/do not match semantic replay/);
  assert.deepEqual(v1MigrationCatalog().map(file=>file.name),['0018_v1_baseline.sql','0019_media_model_foundation.sql']);
});

test('V1 classifier accepts only official baseline lineage and rejects old/fresh/drift histories',()=>{
  assert.equal(classifyV1Inventory(freshSnapshot()).status,'fresh');
  assert.equal(classifyV1Inventory(freshSnapshot({history:true})).status,'fresh');
  assert.equal(classifyV1Inventory(snapshotFromDatabase(new DatabaseSync(':memory:'))).status,'fresh');
  const official=officialSnapshot();
  const managed=classifyV1Inventory(official);
  assert.equal(managed.status,'managed-v1');assert.deepEqual(managed.pending,[]);assert.equal(managed.applied,2);
  const baselineOnly=classifyV1Inventory(officialSnapshot({through:1}));
  assert.equal(baselineOnly.status,'managed-v1');assert.deepEqual(baselineOnly.pending,['0019_media_model_foundation.sql']);
  assert.equal(classifyV1Inventory({...official,migrations:[]}).status,'unmanaged-legacy','empty history with business tables is not fresh or managed');
  const legacy=classifyV1Inventory(legacySnapshot());
  assert.equal(legacy.status,'legacy-v0','old 18 migrations stay old even though marker is 18');
  assert.equal(legacy.allowed,false);
  const unknown=classifyV1Inventory({...official,migrations:[{name:'0019_invented.sql'}]});
  assert.equal(unknown.status,'unknown-history');
  const oldName=classifyV1Inventory({...official,migrations:[{name:'0018_app_schema_version.sql'}]});
  assert.equal(oldName.status,'unknown-history','a rewritten/mixed history is never accepted as legacy or official');
  const driftDb=new DatabaseSync(':memory:');driftDb.exec(readFileSync(baselinePath,'utf8'));
  driftDb.exec('CREATE INDEX unexpected_index ON projects(updated_at)');
  assert.equal(classifyV1Inventory(snapshotFromDatabase(driftDb)).status,'unmanaged-legacy');
  // With official history plus a changed trigger body it is specifically drift.
  const drift=officialDatabase(2);
  drift.exec('DROP TRIGGER clear_missing_page; CREATE TRIGGER clear_missing_page AFTER INSERT ON indexed_pages BEGIN DELETE FROM missing_pages WHERE 0; END;');
  assert.equal(classifyV1Inventory(snapshotFromDatabase(drift)).status,'schema-drift');
  assert.equal(classifyV1Inventory({...official,schemaVersion:17}).status,'marker-mismatch');
  const unmanaged=new DatabaseSync(':memory:');unmanaged.exec(readFileSync(schemaPath,'utf8'));
  assert.equal(classifyV1Inventory(snapshotFromDatabase(unmanaged)).status,'unmanaged-legacy');
  assert.equal(expectedV1Schema(1).schemaVersion,18);
  assert.equal(expectedV1Schema(2).schemaVersion,19);
});

test('V1 candidate config rejects old IDs, placeholder IDs, legacy config names and wrong migration directory',()=>{
  const base={
    name:'onlyevent-v1-candidate',d1_databases:[{binding:'DB',database_name:'onlyevent-v1-candidate-db',database_id:newId,migrations_dir:'db/migrations'}],
    r2_buckets:[{binding:'SITES',bucket_name:'onlyevent-v1-candidate-sites'}]
  };
  assert.equal(validateV1Config(base).databaseId,newId);
  assert.throws(()=>validateV1Config({...base,d1_databases:[{...base.d1_databases[0],database_id:'e0369f12-529b-43a0-bbc0-47ecf52d0acf'}]}),/refuses old v0/);
  assert.throws(()=>validateV1Config({...base,d1_databases:[{...base.d1_databases[0],database_name:'onlyevent-staging-db'}]}),/refuses old v0/);
  assert.throws(()=>validateV1Config({...base,d1_databases:[{...base.d1_databases[0],database_id:'REPLACE_WITH_NEW_ISOLATED_V1_D1_ID'}]}),/real newly-created D1/);
  assert.throws(()=>validateV1Config(base,{configName:'wrangler.jsonc'}),/new candidate config/);
  assert.throws(()=>validateV1Config({...base,name:'onlyevent-staging'}),/new candidate Worker/);
  assert.throws(()=>validateV1Config({...base,d1_databases:[{...base.d1_databases[0],migrations_dir:'migrations'}]}),/migrations_dir=db\/migrations/);
  assert.throws(()=>validateV1Config({...base,r2_buckets:[]}),/SITES/);
  const legacyId='e0369f12-529b-43a0-bbc0-47ecf52d0acf';
  // IDs injected for tests are also rejected, showing this is not only a name check.
  assert.throws(()=>validateV1Config({...base,d1_databases:[{...base.d1_databases[0],database_id:legacyId}]},{legacyIds:[legacyId]}),/refuses old v0/);
});

test('V1 bootstrap is explicit fresh-only and runV1Release is managed-only with post-apply full verification',()=>{
  const temp=tempConfig();
  // Fresh release attempt must not have run an apply or deploy.
  const freshRef={state:freshSnapshot({history:true}),applyCount:0,deployCount:0};
  assert.throws(()=>runV1Release(temp.file,{runner:runnerFor(freshRef)}),/release blocked: fresh/);
  assert.equal(freshRef.applyCount,0);assert.equal(freshRef.deployCount,0);

  const bootstrapRef={state:freshSnapshot({history:true}),applyCount:0,deployCount:0};
  const booted=bootstrapV1(temp.file,{runner:runnerFor(bootstrapRef)});
  assert.equal(booted.ok,true);assert.equal(booted.after.status,'managed-v1');assert.equal(bootstrapRef.applyCount,1);assert.equal(bootstrapRef.deployCount,0);
  assert.throws(()=>bootstrapV1(temp.file,{runner:runnerFor(bootstrapRef)}),/bootstrap blocked: managed-v1/,'bootstrap is not repeatable');
  const releaseRef={state:officialSnapshot(),applyCount:0,deployCount:0};
  const released=runV1Release(temp.file,{runner:runnerFor(releaseRef)});
  assert.equal(released.ok,true);assert.equal(releaseRef.applyCount,1);assert.equal(releaseRef.deployCount,1);
  assert.deepEqual(released.steps,['inspect-db','apply-migrations','verify-schema','deploy']);
  const driftRef={state:officialSnapshot(),applyCount:0,deployCount:0};
  assert.throws(()=>runV1Release(temp.file,{runner:runnerFor(driftRef,{driftOnApply:true})}),/post-apply full schema verification failed/);
  assert.equal(driftRef.deployCount,0,'drift after migration blocks Worker deploy');
  const legacyRef={state:legacySnapshot(),applyCount:0,deployCount:0};
  assert.throws(()=>bootstrapV1(temp.file,{runner:runnerFor(legacyRef)}),/bootstrap blocked: legacy-v0/);
  assert.equal(legacyRef.applyCount,0,'old v0 database is never bootstrapped or stamped');
});
