/* Routes browser requests for the same-origin publisher API into the real
   cloud/src/worker.js with in-memory D1/R2. Browser tests use a real HttpOnly
   cookie in the Playwright context; no bearer token or localStorage credential
   is created. No test ever reaches production. */
import worker from '../../cloud/src/worker.js';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';

const origin='http://127.0.0.1:'+(process.env.PORT||4173);
export const PUBLISHER=origin;
const SESSION_COOKIE='__Host-onlyevent_session';

function cookieValue(res){
  const header=res.headers.get('set-cookie')||'';
  const match=header.match(new RegExp('^'+SESSION_COOKIE+'=([^;]+)'));
  if(!match)throw new Error('Worker session response did not set the HttpOnly cookie');
  return match[1];
}
async function seedStudioSession(page,data,username){
  const cookie=cookieValue(data.response);
  await page.context().addCookies([{
    name:SESSION_COOKIE,value:cookie,domain:'127.0.0.1',path:'/',secure:true,httpOnly:true,sameSite:'Strict',
    expires:Math.floor(Date.parse(data.expiresAt)/1000)
  }]);
  const session={mode:'cookie',username,userId:data.user.id,expiresAt:data.expiresAt,epoch:'test-'+data.user.id};
  await page.addInitScript(({origin,session})=>{
    if(location.origin!==origin)return;
    localStorage.setItem('onlyevent-cloud-session-v1',JSON.stringify(session));
  },{origin,session});
  if(page.url().startsWith(origin)){
    await page.evaluate(session=>localStorage.setItem('onlyevent-cloud-session-v1',JSON.stringify(session)),session).catch(()=>{});
  }
  return session;
}

export async function useCloudPublisher(page,shared){
  const env=shared?.env||createEnv(),requests=[];
  const handle=async route=>{
    const req=route.request(),headers={...req.headers(),origin};
    const body=['GET','HEAD'].includes(req.method())?undefined:req.postDataBuffer()||undefined;
    const res=await worker.fetch(new Request(req.url(),{method:req.method(),headers,body}),env);
    const text=await res.text();
    requests.push({method:req.method(),path:new URL(req.url()).pathname,status:res.status,headers,body:req.postData()});
    const responseHeaders=Object.fromEntries([...res.headers].filter(([name])=>name!=='set-cookie'));
    const setCookies=res.headers.getSetCookie?.()||[];
    // Browser-initiated register/login/logout use the real Set-Cookie header;
    // helper sign-ins also add the cookie directly to the Playwright context.
    if(setCookies.length===1)responseHeaders['set-cookie']=setCookies[0];
    await route.fulfill({status:res.status,headers:responseHeaders,body:text});
  };
  await page.route(PUBLISHER+'/api/**',handle);
  await page.route(PUBLISHER+'/media/**',handle);
  return {env,requests};
}

async function accountRequest(cloud,path,payload){
  const res=await worker.fetch(new Request(PUBLISHER+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}),cloud.env);
  const data=await res.json();
  if(!res.ok)throw new Error(data.error);
  return {...data,response:res};
}

/* Registers an organizer through the Worker and stores only the cookie + non-secret UI hint. */
export async function signInCloud(page,cloud,username='QA 主办方',password='qa-password-01'){
  const data=await accountRequest(cloud,'/api/account/register',{username,password});
  await seedStudioSession(page,data,username);
  return data;
}

/* Signs an existing organizer in on another device/context. */
export async function loginCloud(page,cloud,username,password='qa-password-01'){
  const data=await accountRequest(cloud,'/api/account/login',{username,password});
  await seedStudioSession(page,data,username);
  return data;
}

/* Visitor view of a published slug, served by the same Worker. */
export async function visitSite(cloud,slug){
  const res=await worker.fetch(new Request('https://'+slug+'.onlyevent.cn/'),cloud.env);
  return {status:res.status,html:await res.text()};
}
