import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import {cleanupInactiveSites} from '../../cloud/src/cleanup.js';
import {mediaKeysFromValue} from '../../cloud/src/media/keys.js';
import {draftMediaStatements} from '../../cloud/src/media/project-media.js';
import {indexPendingMedia} from '../../cloud/src/media/documents.js';

async function saveConfig(env,{token,project,config}){
  const current=await call(env,'/api/config',{token,project});
  assert.equal(current.status,200,JSON.stringify(current.data));
  const saved=await call(env,'/api/config',{method:'PUT',token,project,body:{
    config:{...current.data.config,...config},baseVersion:current.data.version
  }});
  assert.equal(saved.status,200,JSON.stringify(saved.data));
  return saved.data;
}
async function registerMedia(env,project,key){
  await env.SITES.put(key,'image');
  await env.DB.prepare('INSERT OR IGNORE INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)')
    .bind(project,key,'2026-01-01').run();
}

test('PERF-01: draft save and restore use indexed key sets for all media reference forms',async()=>{
  const env=createEnv(),{token}=await signUp(env,'indexed-media-owner'),project=await newProject(env,token,'Indexed media');
  const key='uploads/'+project+'/cover.png';
  await registerMedia(env,project,key);
  assert.deepEqual([...mediaKeysFromValue({url:'/media/'+key,bare:key,again:'url(/media/'+key+')'})],[key]);
  await saveConfig(env,{token,project,config:{logo:'/media/'+key,padding:'x'.repeat(100000)}});
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,key).first());

  // The previous SQL trigger removed this row on the draft save. The Worker path
  // must move it to the existing delayed release queue instead of deleting R2.
  await saveConfig(env,{token,project,config:{logo:''}});
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,key).first(),null);
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key=?').bind(key).first());
  await cleanupInactiveSites(env);
  const released=await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(key).first();
  assert.ok(released.unreferenced_at);
  assert.ok(env.SITES.objects.has(key),'release is delayed, not deleted during save');
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await saveConfig(env,{token,project,config:{logo:'/media/'+key}});
  const reused=await env.DB.prepare('SELECT unreferenced_at,deleting_at FROM media_release WHERE object_key=?').bind(key).first();
  assert.deepEqual({...reused},{unreferenced_at:null,deleting_at:null});
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key),'a restored draft reference must stop deletion');
});

test('PERF-01: a stale or same-millisecond losing save cannot mutate another winner’s media rows',async()=>{
  const env=createEnv(),{token}=await signUp(env,'race-media-owner'),project=await newProject(env,token,'Race media');
  const first='uploads/'+project+'/first.png',second='uploads/'+project+'/second.png';
  await registerMedia(env,project,first);await registerMedia(env,project,second);
  const before=await saveConfig(env,{token,project,config:{logo:'/media/'+first,mobile:'/media/'+second}});
  const stale=await call(env,'/api/config',{method:'PUT',token,project,body:{config:{logo:''},baseVersion:'2000-01-01T00:00:00.000Z'}});
  assert.equal(stale.status,409);
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM project_media WHERE project_id=?').bind(project).first()).n,2);
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key IN (?,?)').bind(first,second).first(),null);

  const winner=await saveConfig(env,{token,project,config:{mobile:''}});
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,first).first());
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,second).first(),null);
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key=?').bind(second).first());
  // Simulate a competing request that read the same old draft and happened to
  // choose the same ISO timestamp as the winner. Its target JSON differs, so the
  // optimistic guard must make every appended maintenance statement a no-op.
  const losing=draftMediaStatements(env,{
    projectId:project,
    previousConfigJson:JSON.stringify(before.config),
    nextConfigJson:JSON.stringify({...before.config,logo:'',mobile:'/media/'+second}),
    updatedAt:winner.version
  });
  await env.DB.batch(losing);
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,first).first(),'winner reference stays registered');
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key=?').bind(first).first(),null,'losing save cannot release the winner key');
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key=?').bind(second).first());
  assert.equal((await env.DB.prepare('SELECT updated_at FROM projects WHERE id=?').bind(project).first()).updated_at,winner.version,'the winner remains the saved revision');
});

test('PERF-01: duplicated projects and live publications keep shared media safe until the last reference is released',async()=>{
  const env=createEnv(),{token}=await signUp(env,'shared-media-owner'),source=await newProject(env,token,'Shared source');
  const key='uploads/'+source+'/shared.png';
  await registerMedia(env,source,key);
  await saveConfig(env,{token,project:source,config:{logo:'/media/'+key}});
  const copied=await call(env,'/api/projects/'+source+'/duplicate',{method:'POST',token});
  assert.equal(copied.status,201,JSON.stringify(copied.data));
  const copy=copied.data.project.id;
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(copy,key).first(),'duplicate registers the shared object');
  const created=await call(env,'/api/sites',{method:'POST',token,project:source,body:{slug:'shared-media-site',html:'<h1>published</h1>'}});
  assert.equal(created.status,201,JSON.stringify(created.data));
  await saveConfig(env,{token,project:source,config:{logo:''}});
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(source,key).first(),'live site keeps its draft registration');
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key=?').bind(key).first(),null);

  await env.DB.prepare('DELETE FROM project_sites WHERE project_id=?').bind(source).run();
  const site='/api/sites/'+created.data.site.id;
  assert.equal((await call(env,site,{method:'DELETE',token,project:source})).status,200);
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key),'the copy still owns the shared object');
  await saveConfig(env,{token,project:copy,config:{logo:''}});
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key),'the seven day release grace still applies');
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01' WHERE object_key=?").bind(key).run();
  await cleanupInactiveSites(env);
  assert.equal(env.SITES.objects.has(key),false,'released after the last project reference is dropped');
});

test('PERF-01: query plans index release candidates and project registrations, without instr()',async()=>{
  const env=createEnv(),captured=[],prepare=env.DB.prepare;
  env.DB.prepare=sql=>{
    const statement=prepare(sql),bind=statement.bind;
    statement.bind=(...args)=>{
      if(/media_release|project_media/.test(sql))captured.push({sql,args});
      return bind(...args);
    };
    return statement;
  };
  const project='prj_plan',oldKey='uploads/u/old.png',newKey='uploads/u/new.png';
  await env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,created_at) VALUES(?,?,?,?,?)').bind('owner','Owner','h','s','t').run();
  await env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind(project,'owner','Plan','{}','t','t').run();
  const statements=draftMediaStatements(env,{projectId:project,previousConfigJson:JSON.stringify({old:'/media/'+oldKey}),nextConfigJson:JSON.stringify({next:'/media/'+newKey}),updatedAt:'t2'});
  assert.equal(statements.length,3);
  await env.DB.batch(statements);
  const raw=new DatabaseSync(':memory:');
  try{
    raw.exec(readFileSync(new URL('../../cloud/schema.sql',import.meta.url),'utf8'));
    const plans=captured.map(({sql,args})=>({
      sql,
      detail:raw.prepare('EXPLAIN QUERY PLAN '+sql).all(...args).map(row=>row.detail).join('\n')
    }));
    assert.equal(plans.length,3);
    for(const {sql,detail} of plans){
      assert.doesNotMatch(sql,/\binstr\s*\(/i);
      assert.doesNotMatch(detail,/^SCAN (media_release|project_media)\b/m);
    }
    const release=plans.find(item=>item.sql.startsWith('UPDATE media_release'));
    assert.match(release.detail,/SEARCH media_release USING INDEX/);
    const insert=plans.find(item=>item.sql.startsWith('INSERT OR IGNORE INTO media_release'));
    const remove=plans.find(item=>item.sql.startsWith('DELETE FROM project_media'));
    assert.match(insert.detail,/SEARCH m USING COVERING INDEX .*project_media/);
    assert.match(remove.detail,/SEARCH project_media USING COVERING INDEX .*project_media/);
  }finally{raw.close()}
});

test('PERF-01: indexed document references include immutable variants as well as original uploads',async()=>{
  const env=createEnv(),{token}=await signUp(env,'variant-index-owner'),project=await newProject(env,token,'Variant index');
  const original='uploads/'+project+'/original.png',variant='variants/'+project+'/asset-1/h123/w480.webp';
  await saveConfig(env,{token,project,config:{logo:'/media/'+original,card:'https://example.cn/media/'+variant}});
  await indexPendingMedia(env);
  const rows=(await env.DB.prepare('SELECT object_key FROM document_media ORDER BY object_key').all()).results.map(row=>row.object_key);
  assert.deepEqual(rows,[original,variant]);
  await saveConfig(env,{token,project,config:{logo:'/media/'+original,card:''}});
  await indexPendingMedia(env);
  assert.deepEqual((await env.DB.prepare('SELECT object_key FROM document_media ORDER BY object_key').all()).results.map(row=>row.object_key),[original]);
});
