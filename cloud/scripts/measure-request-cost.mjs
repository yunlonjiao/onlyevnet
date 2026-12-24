// 54C: instrument the local D1/R2 doubles to count work on the uncached Worker
// path. This is a local API-path measurement, not a Cloudflare cache/load test.
import {writeFileSync} from 'node:fs';
import {createEnv} from './fake-env.mjs';
import worker from '../src/worker.js';
import {signUp,newProject,call} from './worker-fixture.mjs';

const env=createEnv(), {token}=await signUp(env,'cost-probe-owner'), project=await newProject(env,token,'Cost probe');
const site=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'cost-probe-demo',html:'<!doctype html><html><body><h1>cost probe</h1><img src="/media/uploads/probe.png"></body></html>',title:'Cost probe',templateId:'01-ip-only'}});
if(site.status!==201)throw new Error('site setup failed '+JSON.stringify(site.data));
await env.SITES.put('uploads/probe.png','image');
await call(env,'/api/track',{method:'POST',host:'cost-probe-demo.onlyevent.cn',origin:'https://cost-probe-demo.onlyevent.cn',body:{slug:'cost-probe-demo',target:'view'}});

let active=null,current=[];
const basePrepare=env.DB.prepare.bind(env.DB);
env.DB.prepare=sql=>{
  const statement=basePrepare(sql);
  statement.__sql=sql;
  if(active)active.prepare.push(sql);
  return statement;
};
const baseBatch=env.DB.batch.bind(env.DB);
env.DB.batch=async statements=>{
  if(active)for(const statement of statements)active.batch.push(statement.__sql||'BATCH');
  return baseBatch(statements);
};
const baseGet=env.SITES.get.bind(env.SITES);
env.SITES.get=async key=>{
  if(active)active.r2Get.push(key);
  return baseGet(key);
};
function start(label){active={label,prepare:[],batch:[],r2Get:[]};current.push(active);return active}
function summarize(run){
  const readsSql=run.prepare.filter(sql=>/^\s*SELECT\b/i.test(sql));
  const directWrites=run.batch.length?[]:run.prepare.filter(sql=>/^\s*(?:INSERT|UPDATE|DELETE)\b/i.test(sql));
  const writes=directWrites.length+run.batch.length;
  const byKind={SELECT:readsSql.length};
  for(const sql of directWrites){const kind=sql.trim().match(/^(INSERT|UPDATE|DELETE)/i)[1].toUpperCase();byKind[kind]=(byKind[kind]||0)+1}
  if(run.batch.length)byKind.BATCH=run.batch.length;
  return {label:run.label,d1Reads:readsSql.length,d1Writes:writes,byKind,r2Gets:run.r2Get.length,sql:[...readsSql,...directWrites,...run.batch].map(sql=>sql.trim().replace(/\s+/g,' ').slice(0,180))};
}

const pageRun=start('published site page request, uncached Worker path');
const waits=[];
const res=await worker.fetch(new Request('https://cost-probe-demo.onlyevent.cn/',{headers:{'user-agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1'}}),env,{waitUntil:promise=>waits.push(promise)});
await res.text();await Promise.all(waits);

const tracker=start('anonymous tracker POST /api/track');
const tr=await worker.fetch(new Request('https://cost-probe-demo.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json',origin:'https://cost-probe-demo.onlyevent.cn','user-agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1'},body:JSON.stringify({slug:'cost-probe-demo',target:'view'})}),env,{waitUntil:()=>{}});
await tr.text();

active=null;
env.DB.prepare=basePrepare;env.DB.batch=baseBatch;env.SITES.get=baseGet;
const report={generatedBy:'cloud/scripts/measure-request-cost.mjs',environment:'node:sqlite + in-memory R2 double; local uncached Worker path; not production',pageStatus:res.status,pageCacheControl:res.headers.get('cache-control'),trackerStatus:tr.status,runs:current.map(summarize)};
writeFileSync('tools/visitor-request-cost-probe.json',JSON.stringify(report,null,2)+'\n','utf8');
console.log(JSON.stringify(report,null,1));
