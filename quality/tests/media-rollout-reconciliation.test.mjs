import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import {snapshotFromRows,planMediaReconciliation,applyMediaReconciliationPlan,reconciliationSql} from '../../cloud/scripts/media-reconciliation.mjs';

async function snapshotEnv(env,capturedAt='t'){
  const projects=(await env.DB.prepare('SELECT id,config_json,updated_at FROM projects ORDER BY id').all()).results;
  const projectMedia=(await env.DB.prepare('SELECT project_id,object_key FROM project_media ORDER BY project_id,object_key').all()).results;
  const projectSites=(await env.DB.prepare('SELECT project_id FROM project_sites ORDER BY project_id').all()).results;
  return snapshotFromRows({projects,projectMedia,projectSites,capturedAt});
}

test('PERF-01 rollout compensation: only snapshot-referenced registrations removed during the 0016 window are candidates',async()=>{
  const env=createEnv(),{token}=await signUp(env,'rollout-reconcile-owner'),project=await newProject(env,token,'Rollout reconcile');
  const referenced='uploads/'+project+'/rollout-referenced.png',unsaved='uploads/'+project+'/never-saved.png',other='uploads/'+project+'/other.png';
  for(const key of [referenced,unsaved]){await env.SITES.put(key,'image');await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(project,key,'2026-01-01').run();}
  await env.DB.prepare('UPDATE projects SET config_json=? WHERE id=?').bind(JSON.stringify({eventName:'Rollout',image:'/media/'+referenced}),project).run();
  const bound=await newProject(env,token,'Bound project');const boundKey='uploads/'+bound+'/bound.png';
  await env.SITES.put(boundKey,'image');await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(bound,boundKey,'2026-01-01').run();
  assert.equal((await call(env,'/api/sites',{method:'POST',token,project:bound,body:{slug:'bound-rollout',html:'<h1>bound</h1>'}})).status,201);
  const readded=await newProject(env,token,'Readded project');const reKey='uploads/'+readded+'/readded.png';
  await env.SITES.put(reKey,'image');await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(readded,reKey,'2026-01-01').run();
  await env.DB.prepare('UPDATE projects SET config_json=? WHERE id=?').bind(JSON.stringify({image:'/media/'+reKey}),readded).run();
  const before=await snapshotEnv(env,'before-0016');

  // Old Worker saves after 0016 dropped the trigger: no Worker reconciliation runs,
  // so the registration remains while config no longer mentions the key.
  await env.DB.prepare('UPDATE projects SET config_json=? WHERE id=?').bind(JSON.stringify({eventName:'Rollout'}),project).run();
  await env.DB.prepare('UPDATE projects SET config_json=? WHERE id=?').bind(JSON.stringify({image:'/media/'+reKey}),readded).run();
  const after=await snapshotEnv(env,'after-new-worker');
  const plan=planMediaReconciliation(before,after);
  assert.deepEqual(plan.candidates,[{projectId:project,objectKey:referenced}]);
  assert.ok(!plan.candidates.some(item=>item.objectKey===unsaved),'uploads never referenced before migration are not touched');
  assert.ok(!plan.candidates.some(item=>item.objectKey===boundKey),'a site-bound project keeps its legacy retention until site removal');
  assert.ok(!plan.candidates.some(item=>item.objectKey===reKey),'a key re-added to the current draft is never released');

  const result=await applyMediaReconciliationPlan(env,plan);
  assert.equal(result.applied.length,1);assert.deepEqual(result.skipped,[]);
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,referenced).first(),null);
  const release=await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(referenced).first();assert.ok(release);
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,unsaved).first(),'unsaved upload remains registered');
  assert.ok(env.SITES.objects.has(referenced)&&env.SITES.objects.has(unsaved),'compensation never physically deletes R2 objects');
});

test('PERF-01 rollout compensation: generated remote SQL is quote-safe and guarded against changed config or a bound site',()=>{
  const db=new DatabaseSync(':memory:');
  try{
    db.exec("CREATE TABLE projects(id TEXT PRIMARY KEY, config_json TEXT); CREATE TABLE project_media(project_id TEXT, object_key TEXT, PRIMARY KEY(project_id,object_key)); CREATE TABLE project_sites(project_id TEXT PRIMARY KEY); CREATE TABLE media_release(object_key TEXT PRIMARY KEY, unreferenced_at TEXT, deleting_at TEXT);");
    const config="{\"eventName\":\"O'Reilly\",\"image\":\"/media/uploads/u/a.png\"}";
    db.prepare('INSERT INTO projects VALUES(?,?)').run('p',config);
    db.prepare('INSERT INTO project_media VALUES(?,?)').run('p','uploads/u/a.png');
    const plan={candidates:[{projectId:'p',objectKey:'uploads/u/a.png'}]};
    const sql=reconciliationSql(plan,[{id:'p',config_json:config}]);
    assert.ok(sql.includes("O''Reilly"));
    db.exec(sql);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM project_media').get().n,0);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM media_release').get().n,1);

    // Stale guard: changed config means both statements are no-ops.
    db.prepare('INSERT INTO project_media VALUES(?,?)').run('p','uploads/u/a.png');
    db.prepare('UPDATE projects SET config_json=? WHERE id=?').run('{"eventName":"changed"}','p');
    db.exec(sql);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM project_media').get().n,1);
    // A project bound to a site is never touched even when its config matches.
    db.prepare('UPDATE projects SET config_json=? WHERE id=?').run(config,'p');
    db.prepare('INSERT INTO project_sites VALUES(?)').run('p');
    db.exec(sql);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM project_media').get().n,1);
  }finally{db.close()}
});
