import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const API='https://convention-publisher.onlyevents.workers.dev';
const PAGES='https://onlyevent-preview.pages.dev';
async function call(env,path,{method='GET',body,token,project,origin=PAGES,host,headers:extraHeaders={}}={}){
  const headers={origin,...extraHeaders};
  if(body!==undefined)headers['content-type']='application/json';
  if(token)headers.cookie=token;
  if(project)headers['x-onlyevent-project']=project;
  const res=await worker.fetch(new Request((host?'https://'+host:API)+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
  const text=await res.text();let data;try{data=JSON.parse(text)}catch{data=text}
  return {status:res.status,headers:res.headers,data};
}
async function signUp(env,username='星尘ONLY执行委员会',password='secret-123'){
  const r=await call(env,'/api/account/register',{method:'POST',body:{username,password}});
  assert.equal(r.status,201,JSON.stringify(r.data));
  const cookiePair=String(r.headers.get('set-cookie')||'').split(';')[0];
  assert.match(cookiePair,/^__Host-onlyevent_session=/,'test signup must receive a Cookie session');
  return {...r.data,token:cookiePair};
}
async function newProject(env,token,name='STARDUST ONLY'){
  const r=await call(env,'/api/projects',{method:'POST',token,body:{name,template:'blank'}});
  assert.equal(r.status,201);
  return r.data.project.id;
}

export {API,PAGES,call,signUp,newProject};
