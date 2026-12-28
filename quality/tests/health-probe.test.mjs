import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
import {probeHealth} from '../../cloud/scripts/health-probe.mjs';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {REQUIRED_SCHEMA_VERSION} from '../../cloud/src/core/schema.js';

test('health probe performs only GET /health, reports latency/version and detects mismatch',async()=>{
  let methods=[],paths=[];const server=http.createServer((req,res)=>{methods.push(req.method);paths.push(req.url);res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({ok:true,version:'v-test',baseDomain:'staging.onlyevent.cn',time:'2026-12-26T00:00:00Z'}))});
  server.listen(0,'127.0.0.1');await once(server,'listening');try{
    const base='http://127.0.0.1:'+server.address().port,ok=await probeHealth(base,{expectedVersion:'v-test',expectedBaseDomain:'staging.onlyevent.cn'});
    assert.equal(ok.ok,true);assert.equal(ok.status,200);assert.equal(ok.version,'v-test');assert.equal(ok.baseDomain,'staging.onlyevent.cn');assert.deepEqual(methods,['GET']);assert.deepEqual(paths,['/health']);
    const mismatch=await probeHealth(base,{expectedVersion:'v-other'});assert.equal(mismatch.ok,false);assert.ok(mismatch.errors.some(e=>e.includes('version mismatch')));
  }finally{server.close();server.closeAllConnections()}
});
test('health probe reports HTTP errors without retrying or mutating',async()=>{
  const result=await probeHealth('https://example.invalid',{fetchImpl:async()=>new Response('down',{status:503})});assert.equal(result.ok,false);assert.equal(result.status,503);assert.ok(result.errors.includes('HTTP 503'));
});
test('health probe validates the optional application schema contract',async()=>{
  const env=createEnv();
  await env.DB.prepare('UPDATE app_schema SET version=? WHERE id=1').bind(REQUIRED_SCHEMA_VERSION-1).run();
  const behind=await probeHealth('https://example.invalid',{expectedSchemaVersion:REQUIRED_SCHEMA_VERSION,fetchImpl:async()=>worker.fetch(new Request('https://example.invalid/health'),env)});
  assert.equal(behind.ok,false);assert.equal(behind.status,503);assert.equal(behind.schema.status,'behind');assert.ok(behind.errors.some(error=>error.includes('schema mismatch')));
  await env.DB.prepare('UPDATE app_schema SET version=? WHERE id=1').bind(REQUIRED_SCHEMA_VERSION).run();
  const ready=await probeHealth('https://example.invalid',{expectedSchemaVersion:REQUIRED_SCHEMA_VERSION,fetchImpl:async()=>worker.fetch(new Request('https://example.invalid/health'),env)});
  assert.equal(ready.ok,true);assert.equal(ready.schema.status,'ready');assert.equal(ready.schema.current,REQUIRED_SCHEMA_VERSION);
});
