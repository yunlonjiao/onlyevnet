import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';

test('signup request key retry returns existing entry instead of a second registration',async()=>{
  const env=createEnv(),{token}=await signUp(env,'signup-idempotency-test'),pid=await newProject(env,token,'Signup idempotency');
  const made=await call(env,'/api/projects/'+pid+'/signups',{method:'POST',token,body:{kind:'custom',config:{title:'Retry',fields:[{label:'name',required:true}]}}});assert.equal(made.status,201,JSON.stringify(made.data));
  const form=made.data.form,info=await call(env,'/api/signup/'+form.token),headers={'Idempotency-Key':'signup-retry-test-1'},body={revision:info.data.revision,values:{[info.data.fields[0].key]:'A'}};
  const first=await call(env,'/api/signup/'+form.token,{method:'POST',body,headers}),retry=await call(env,'/api/signup/'+form.token,{method:'POST',body,headers}),entries=(await env.DB.prepare('SELECT id,data_json FROM signup_entries WHERE form_id=?').bind(form.id).all()).results;
  assert.equal(first.status,201);assert.equal(retry.status,200);assert.equal(retry.data.duplicate,true);assert.equal(entries.length,1);assert.equal(JSON.parse(entries[0].data_json).requestId,'signup-retry-test-1');
  const closed=await call(env,'/api/projects/'+pid+'/signups/'+form.id,{method:'POST',token,body:{open:false,revision:0}});assert.equal(closed.status,200);
  const afterClose=await call(env,'/api/signup/'+form.token,{method:'POST',body,headers});assert.equal(afterClose.status,200);assert.equal(afterClose.data.duplicate,true);
  const mismatched=await call(env,'/api/signup/'+form.token,{method:'POST',body:{...body,values:{...body.values,[info.data.fields[0].key]:'DIFFERENT'}},headers});assert.equal(mismatched.status,409);assert.equal(mismatched.data.code,'IDEMPOTENCY_KEY_REUSED');
  const fresh=await call(env,'/api/signup/'+form.token,{method:'POST',body,headers:{'Idempotency-Key':'new-attempt-after-close'}});assert.equal(fresh.status,403);
});
test('collection request key retry returns duplicate acknowledgement instead of second entry',async()=>{
  const env=createEnv(),{token}=await signUp(env,'collect-idempotency-test'),pid=await newProject(env,token,'Collect idempotency');
  const enabled=await call(env,'/api/projects/'+pid+'/collect',{method:'POST',token,body:{action:'enable'}}),path='/api/collect/'+enabled.data.form.token,headers={'Idempotency-Key':'collect-retry-test-1'},body={name:'Circle',contact:'test'};
  const first=await call(env,path,{method:'POST',body,headers}),retry=await call(env,path,{method:'POST',body,headers}),entries=(await env.DB.prepare('SELECT id,data_json FROM collect_entries WHERE project_id=?').bind(pid).all()).results;
  assert.equal(first.status,201);assert.equal(retry.status,200);assert.equal(retry.data.duplicate,true);assert.equal(entries.length,1);assert.equal(JSON.parse(entries[0].data_json).requestId,'collect-retry-test-1');
});
