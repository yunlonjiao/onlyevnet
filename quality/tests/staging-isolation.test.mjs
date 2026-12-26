import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {auditStagingIsolation} from '../../cloud/scripts/staging-preflight.mjs';

test('staging template has isolated Worker/D1/R2/domain/cron and no production secrets',()=>{
  const r=auditStagingIsolation();
  assert.deepEqual(r.errors,[]);
  assert.equal(r.ok,true);
  assert.equal(r.provisioned,false,'placeholder must not be mistaken for a real provisioned environment');
  assert.equal(r.writesPerformed,false);
  assert.equal(r.deploymentPerformed,false);
  assert.ok(r.staging.crons.length===0);
});
test('staging preflight refuses placeholder when provisioned mode is required',()=>{
  const r=auditStagingIsolation({requireProvisioned:true});
  assert.equal(r.ok,false);
  assert.ok(r.errors.some(error=>error.includes('placeholder')));
});
test('staging acceptance matrix lists ST01-ST20 and no case is falsely marked automated',()=>{
  const matrix=JSON.parse(readFileSync(new URL('../../cloud/staging/acceptance-matrix.json',import.meta.url),'utf8'));
  assert.deepEqual(matrix.cases.map(c=>c.id),Array.from({length:20},(_,i)=>'ST'+String(i+1).padStart(2,'0')));
  assert.ok(matrix.cases.every(c=>c.mode&&c.title&&c.automated===false));
});
