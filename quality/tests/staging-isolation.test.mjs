import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {auditStagingIsolation} from '../../cloud/scripts/staging-preflight.mjs';

test('staging template has isolated Worker/D1/R2/domain/cron and no production secrets',()=>{
  const r=auditStagingIsolation();
  assert.deepEqual(r.errors,[]);
  assert.equal(r.ok,true);
  assert.equal(r.provisioned,true,'authorized staging resources are now provisioned with a real non-production ID');
  assert.equal(r.writesPerformed,false);
  assert.equal(r.deploymentPerformed,false);
  assert.ok(r.staging.crons.length===0);
});
test('staging preflight refuses placeholder when provisioned mode is required',()=>{
  const dir=mkdtempSync(join(tmpdir(),'onlyevent-staging-test-')),staging=join(dir,'wrangler.staging.jsonc');
  try{
    writeFileSync(staging,readFileSync(new URL('../../cloud/wrangler.staging.jsonc',import.meta.url),'utf8').replace('131863c3-8ab6-4661-9bab-0c8901a8944a','00000000-0000-4000-8000-000000000000'),'utf8');
    const r=auditStagingIsolation({staging,requireProvisioned:true});
    assert.equal(r.ok,false);assert.ok(r.errors.some(error=>error.includes('placeholder')));
  }finally{rmSync(dir,{recursive:true,force:true})}
});
test('staging acceptance matrix lists ST01-ST20 and no case is falsely marked automated',()=>{
  const matrix=JSON.parse(readFileSync(new URL('../../cloud/staging/acceptance-matrix.json',import.meta.url),'utf8'));
  assert.deepEqual(matrix.cases.map(c=>c.id),Array.from({length:20},(_,i)=>'ST'+String(i+1).padStart(2,'0')));
  assert.ok(matrix.cases.every(c=>c.mode&&c.title&&c.automated===false));
});
