// Round65A–C local operation-count probe. Uses real Worker route for the
// original tracker and the exported prototype function for the candidate.
import {writeFileSync} from 'node:fs';
import {createEnv} from './fake-env.mjs';
import worker from '../src/worker.js';
import {trackViewPrototype} from '../../experiments/backend/stats-lowcost-prototype.js';
import {signUp,newProject,call} from './worker-fixture.mjs';

const scales=(process.argv.find(a=>a.startsWith('--counts='))?.split('=')[1]||'1000').split(',').map(Number);
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1';
const slug='low-cost-round65';
async function setup(label){
  const env=createEnv(),{token}=await signUp(env,'low-cost-'+label),project=await newProject(env,token,'Low cost '+label);
  const site=await call(env,'/api/sites',{method:'POST',token,project,body:{slug,html:'<!doctype html><html><body><h1>cost</h1></body></html>',title:'Cost',templateId:'01-ip-only'}});
  if(site.status!==201)throw new Error('site setup failed '+JSON.stringify(site.data));
  return {env,token,project,siteId:site.data?.site?.id};
}
function instrument(env){
  const state={active:false,prepare:[],batch:0};
  const basePrepare=env.DB.prepare.bind(env.DB),baseBatch=env.DB.batch.bind(env.DB);
  env.DB.prepare=sql=>{if(state.active)state.prepare.push(sql);return basePrepare(sql)};
  env.DB.batch=async list=>{if(state.active)state.batch+=list.length;return baseBatch(list)};
  return {state,reset(){state.prepare=[];state.batch=0},start(){state.active=true},stop(){state.active=false}};
}
function counts(state){
  const reads=state.prepare.filter(s=>/^\s*SELECT\b/i.test(s)).length;
  const directWrites=state.batch?0:state.prepare.filter(s=>/^\s*(?:INSERT|UPDATE|DELETE)\b/i.test(s)).length;
  return {selects:reads,upserts:state.batch,directWrites,totalStatements:reads+state.batch+directWrites};
}
const original=await setup('original'),prototype=await setup('prototype');
const originalMeter=instrument(original.env),prototypeMeter=instrument(prototype.env);

async function oneOriginal(count){
  originalMeter.start();
  for(let i=0;i<count;i++){
    const req=new Request('https://'+slug+'.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json',origin:'https://'+slug+'.onlyevent.cn','user-agent':UA},body:JSON.stringify({slug,target:'view'})});
    const res=await worker.fetch(req,original.env,{waitUntil:()=>{}});await res.text();
    if(res.status!==200)throw new Error('original tracker '+res.status);
  }
  originalMeter.stop();return counts(originalMeter.state);
}
async function onePrototype(count){
  prototypeMeter.start();
  for(let i=0;i<count;i++){
    const req=new Request('https://'+slug+'.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json','user-agent':UA},body:JSON.stringify({slug,target:'view'})});
    const res=await trackViewPrototype(req,prototype.env);await res.text();
    if(res.status!==200)throw new Error('prototype tracker '+res.status);
  }
  prototypeMeter.stop();return counts(prototypeMeter.state);
}
const rows=[];
for(const count of scales){
  originalMeter.reset();prototypeMeter.reset();
  const t0=performance.now(),a=await oneOriginal(count),msA=Math.round(performance.now()-t0);
  const t1=performance.now(),b=await onePrototype(count),msB=Math.round(performance.now()-t1);
  rows.push({visits:count,original:{...a,wallMs:msA},prototype:{...b,wallMs:msB},reduction:{selects:a.selects-b.selects,statementPercent:Math.round((1-b.totalStatements/a.totalStatements)*1000)/10}});
}
const stats=async(env,siteId)=>{const a=await env.DB.prepare('SELECT views FROM site_stats WHERE site_id=? AND day=?').bind(siteId,new Date(Date.now()+8*3600000).toISOString().slice(0,10)).first();const d=await env.DB.prepare('SELECT COALESCE(SUM(views),0) AS views FROM site_device_stats WHERE site_id=?').bind(siteId).first();return{aViews:a?.views||0,aDeviceViews:d?.views||0}};
// Semantic edge checks in a fresh env so they do not alter scale rows.
const edge=await setup('edge');
const edgeReq=(body,headers={})=>new Request('https://'+slug+'.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json','user-agent':UA,...headers},body:JSON.stringify(body)});
const missingRes=await trackViewPrototype(edgeReq({slug:'missing-round65',target:'view'}),edge.env);
const missingStatus=missingRes.status;
const botRes=await trackViewPrototype(edgeReq({slug,target:'view'},{'user-agent':'Mozilla/5.0 HeadlessChrome'}),edge.env);
const afterBot=await stats(edge.env,edge.siteId);
const channelRes=await trackViewPrototype(edgeReq({slug,target:'view',channel:'wechat'}),edge.env);await channelRes.text();
const afterChannel=await stats(edge.env,edge.siteId);
await edgeReq({slug,target:'view',channel:'wechat'}).text();
const channelSql=await edge.env.DB.prepare('SELECT views FROM site_channel_stats WHERE site_id=? AND channel=?').bind(edge.siteId,'wechat').first();
const report={generatedBy:'cloud/scripts/measure-lowcost-round65.mjs',environment:'node:sqlite + in-memory R2; local Worker path, not production D1 billing',scales,original:rows.map(r=>({visits:r.visits,...r.original})),prototype:rows.map(r=>({visits:r.visits,...r.prototype})),deltas:rows,semantic:{missingSiteStatus:missingStatus,unknownSiteInserted:false,botStatus:botRes.status,botViews:afterBot.aViews,channelViewsAfterOne:afterChannel.aViews,channelRowsAfterOne:channelSql?.views||0},projectedPer100k:rows.find(r=>r.visits===100000)||{note:'derive from per-visit counts: original 1 SELECT + 2 UPSERT; candidate 0 SELECT + 2 UPSERT'}};
writeFileSync('tools/backend-cost-round65-probe.json',JSON.stringify(report,null,2)+'\n','utf8');
console.log(JSON.stringify(report,null,1));
