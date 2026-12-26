import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API} from '../../cloud/scripts/worker-fixture.mjs';

test('API responses carry a request id and thrown API errors include it in the payload',async()=>{
  const env=createEnv(),res=await worker.fetch(new Request(API+'/api/no-such-route',{headers:{'x-request-id':'client-req_12345'}}),env),unknown=await res.json();assert.equal(res.headers.get('x-request-id'),'client-req_12345');assert.equal(unknown.requestId,'client-req_12345');assert.equal(res.headers.get('x-onlyevent-error-code'),unknown.code);
  const bad=await worker.fetch(new Request(API+'/api/account/login',{method:'POST',headers:{'content-type':'application/json','x-request-id':'client-req_12346'},body:'{' }),env),data=await bad.json();assert.ok(bad.status>=400);assert.equal(bad.headers.get('x-request-id'),'client-req_12346');assert.equal(data.requestId,'client-req_12346');
});
