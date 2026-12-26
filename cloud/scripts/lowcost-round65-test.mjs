import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from './fake-env.mjs';
import worker from '../src/worker.js';
import {trackViewPrototype} from '../../experiments/backend/stats-lowcost-prototype.js';
import {signUp,newProject,call} from './worker-fixture.mjs';

const slug='lowcost-parity',UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1';
async function setup(name){
  const env=createEnv(),{token}=await signUp(env,name),project=await newProject(env,token,name);
  const site=await call(env,'/api/sites',{method:'POST',token,project,body:{slug,html:'<!doctype html><html><body>cost</body></html>',title:'Cost',templateId:'01-ip-only'}});
  assert.equal(site.status,201);return {env,siteId:site.data.site.id};
}
function request(body,ua=UA){return new Request('https://'+slug+'.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json','user-agent':ua},body:JSON.stringify(body)})}
async function rows(env,siteId){
  const a=await env.DB.prepare('SELECT day,views FROM site_stats WHERE site_id=? ORDER BY day').bind(siteId).all();
  const d=await env.DB.prepare('SELECT day,device,views FROM site_device_stats WHERE site_id=? ORDER BY day,device').bind(siteId).all();
  const c=await env.DB.prepare('SELECT day,channel,views FROM site_channel_stats WHERE site_id=? ORDER BY day,channel').bind(siteId).all();
  return {site:a.results,device:d.results,channel:c.results};
}
test('tracker view prototype preserves site/device/channel counts without a lookup SELECT',async()=>{
  const a=await setup('round65-original'),b=await setup('round65-prototype');
  for(let i=0;i<3;i++){
    await (await worker.fetch(request({slug,target:'view'}),a.env,{waitUntil:()=>{}})).text();
    await (await trackViewPrototype(request({slug,target:'view'}),b.env)).text();
  }
  await (await worker.fetch(request({slug,target:'view',channel:'wechat'}),a.env,{waitUntil:()=>{}})).text();
  await (await trackViewPrototype(request({slug,target:'view',channel:'wechat'}),b.env)).text();
  assert.deepEqual(await rows(b.env,b.siteId),await rows(a.env,a.siteId));
  assert.equal((await rows(b.env,b.siteId)).site[0].views,4);
  assert.equal((await rows(b.env,b.siteId)).channel[0].views,1);
});
test('tracker view prototype keeps unknown-site 404 and ignores bot contributions',async()=>{
  const {env,siteId}=await setup('round65-edge');
  assert.equal((await trackViewPrototype(request({slug:'missing-lowcost',target:'view'}),env)).status,404);
  assert.equal((await trackViewPrototype(request({slug,target:'view'},'Mozilla/5.0 HeadlessChrome'),env)).status,200);
  const after=await rows(env,siteId);
  assert.equal(after.site.length,0,JSON.stringify(after));
});
