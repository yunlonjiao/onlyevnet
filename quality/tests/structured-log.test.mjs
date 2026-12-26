import test from 'node:test';
import assert from 'node:assert/strict';
import {structuredLog,normalizeLogPath} from '../../cloud/src/core/log.js';

test('structured log keeps safe routing fields and drops sensitive/unknown fields',()=>{
  const lines=[],sink={error:line=>lines.push(line),warn:line=>lines.push(line),log:line=>lines.push(line)};
  const record=structuredLog('error','projects','duplicate',{requestId:'req-123',code:'DUPLICATE_ASSET_COPY_FAILED',status:500,durationMs:183,path:'/api/projects/p/duplicate',method:'POST',password:'secret',authorization:'Bearer x',body:{answer:'private'},message:'secret token',stack:'secret stack'},sink);
  assert.deepEqual(record,{level:'error',module:'projects',operation:'duplicate',requestId:'req-123',code:'DUPLICATE_ASSET_COPY_FAILED',status:500,durationMs:183,path:'/api/projects/p/duplicate',method:'POST'});
  const parsed=JSON.parse(lines[0]);assert.equal(parsed.requestId,'req-123');assert.ok(!JSON.stringify(parsed).includes('secret'));assert.ok(!JSON.stringify(parsed).includes('Bearer'));
});

test('log route templates remove dynamic project/site/form identifiers while preserving action path',()=>{
  assert.equal(normalizeLogPath('/api/projects/prj_123/duplicate'),'/api/projects/:id/duplicate');assert.equal(normalizeLogPath('/api/projects/prj_123/signups/form_456/entries/entry-7?token=secret'),'/api/projects/:id/signups/:formId/entries/:entryId');assert.equal(normalizeLogPath('/api/sites/site-9/rollback/v2'),'/api/sites/:id/rollback/:versionId');assert.equal(normalizeLogPath('/api/signup/abcdef0123'),'/api/signup/:id');assert.equal(normalizeLogPath('/api/collect/abcdef0123/image'),'/api/collect/:id/image');assert.equal(normalizeLogPath('/api/ask/My-Slug?x=1'),'/api/ask/:slug');
});
