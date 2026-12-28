import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject,API} from '../../cloud/scripts/worker-fixture.mjs';
import worker from '../../cloud/src/worker.js';
import {auditMediaV1} from '../../cloud/scripts/media-v1-audit.mjs';

test('V1 media audit is read-only and reports legacy/new protection differences by object key',async()=>{
  const env=createEnv(),{token}=await signUp(env,'media-audit-owner'),project=await newProject(env,token,'Audit');
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,77])],'a.gif',{type:'image/gif'}));
  const up=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{cookie:token,'x-onlyevent-project':project}}),env),media=await up.json();
  assert.equal(up.status,201);const key=media.url.slice('/media/'.length);
  const initial=(await call(env,'/api/config',{token,project})).data;
  assert.equal((await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:initial.version,config:{...initial.config,cover:media.url}}})).status,200);
  let report=await auditMediaV1(env);
  assert.deepEqual(report.counts,{objects:1,references:1,legacyProtected:1,newReferenced:1,releaseQueue:0});
  assert.equal(report.kindCounts.original,1);assert.equal(report.scopeCounts.draft,1);
  for(const gap of Object.values(report.gaps))assert.deepEqual(gap,[]);

  const now='2026-12-28T00:00:00.000Z';
  await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(project,'uploads/u/legacy-only.png',now).run();
  await env.DB.prepare("INSERT INTO media_objects(object_key,kind,storage_state,bytes,mime,created_at,updated_at) VALUES('uploads/u/new-only.png','original','present',1,'image/png',?,?)").bind(now,now).run();
  await env.DB.prepare("INSERT INTO media_object_references(project_id,scope,scope_id,owner_kind,owner_path,occurrence,object_key,created_at) VALUES(?, 'draft','current','field','newOnly',0,'uploads/u/new-only.png',?)").bind(project,now).run();
  const before=await env.DB.prepare('SELECT (SELECT COUNT(*) FROM media_objects) AS objects,(SELECT COUNT(*) FROM media_object_references) AS refs,(SELECT COUNT(*) FROM project_media) AS legacy').first();
  report=await auditMediaV1(env);
  assert.deepEqual(report.gaps.legacyProtectedButUnregistered,['uploads/u/legacy-only.png']);
  assert.deepEqual(report.gaps.legacyProtectedButNotNewReferenced,['uploads/u/legacy-only.png']);
  assert.deepEqual(report.gaps.newReferencedButNotLegacyProtected,['uploads/u/new-only.png']);
  assert.deepEqual(report.gaps.registeredButNewUnreferenced,[]);
  const after=await env.DB.prepare('SELECT (SELECT COUNT(*) FROM media_objects) AS objects,(SELECT COUNT(*) FROM media_object_references) AS refs,(SELECT COUNT(*) FROM project_media) AS legacy').first();
  assert.deepEqual(after,before,'audit must not write or delete any row');
});
