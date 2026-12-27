import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import worker from '../../cloud/src/worker.js';

function memoryCache(){
  const entries=new Map();
  return {
    entries,
    async match(request){
      const hit=entries.get(new Request(request).url);
      if(!hit)return undefined;
      return new Response(hit.body,{status:hit.status,headers:new Headers(hit.headers)});
    },
    async put(request,response){
      entries.set(new Request(request).url,{status:response.status,headers:[...response.headers],body:new Uint8Array(await response.arrayBuffer())});
    },
    async delete(request){return entries.delete(new Request(request).url)}
  };
}
function installCache(cache){
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'caches');
  Object.defineProperty(globalThis,'caches',{configurable:true,writable:true,value:{default:cache}});
  return ()=>{if(descriptor)Object.defineProperty(globalThis,'caches',descriptor);else delete globalThis.caches};
}
function visit(env,host,path='/',method='GET',extra={}){
  return worker.fetch(new Request('https://'+host+path,{method,headers:{...(method==='GET'||method==='HEAD'?{}:{origin:API_ORIGIN}),...extra}}),env);
}
const API_ORIGIN='https://convention-publisher.onlyevents.workers.dev';

test('PERF-02: one canonical edge entry serves path/query/HEAD hits and publish/rename/delete purge it',async()=>{
  const env=createEnv(),{token}=await signUp(env,'edge-cache-owner'),project=await newProject(env,token,'Edge cache');
  const cache=memoryCache(),restore=installCache(cache);
  try{
    const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'edge-cache-site',html:'<h1>cache v1</h1>'}});
    assert.equal(created.status,201,JSON.stringify(created.data));const site='/api/sites/'+created.data.site.id;
    const host='edge-cache-site.onlyevent.cn';
    let getCount=0;const get=env.SITES.get;env.SITES.get=async key=>{getCount++;return get(key)};
    let prepareCount=0;const prepare=env.DB.prepare;env.DB.prepare=sql=>{prepareCount++;return prepare(sql)};
    try{
      const miss=await visit(env,host,'/?from=weibo');
      assert.equal(miss.status,200);assert.equal(miss.headers.get('x-onlyevent-cache'),'MISS');assert.match(await miss.text(),/cache v1/);
      assert.match(miss.headers.get('cache-control'),/s-maxage=15/);assert.equal(miss.headers.get('cache-control').includes('stale-while-revalidate'),false);
      assert.deepEqual([...cache.entries.keys()],['https://'+host+'/'],'path and query share one canonical root key');
      assert.equal(getCount,1);assert.ok(prepareCount>0);
      const seen=await env.DB.prepare('SELECT last_viewed_at FROM sites WHERE id=?').bind(created.data.site.id).first();
      getCount=0;prepareCount=0;
      const hit=await visit(env,host,'/another/path?perf02=1');
      const hitBody=await hit.text();
      assert.equal(hit.status,200);assert.equal(hit.headers.get('x-onlyevent-cache'),'HIT');assert.match(hitBody,/cache v1/);
      assert.equal(getCount,0,'cache hit must not read the page from R2');assert.equal(prepareCount,0,'cache hit must not query D1');
      assert.equal((await env.DB.prepare('SELECT last_viewed_at FROM sites WHERE id=?').bind(created.data.site.id).first()).last_viewed_at,seen.last_viewed_at);
      const head=await visit(env,host,'/other?head=1','HEAD');
      assert.equal(head.status,200);assert.equal(head.headers.get('x-onlyevent-cache'),'HIT');assert.equal(head.headers.get('x-onlyevent-site'),'edge-cache-site');assert.equal(await head.text(),'');
      assert.equal(cache.entries.size,1);
      const key=await cache.entries.keys().next().value;const hitBodyBytes=await new Response(cache.entries.get(key).body).text();assert.match(hitBodyBytes,/cache v1/);
      getCount=0;prepareCount=0;
    }finally{env.SITES.get=get;env.DB.prepare=prepare}
    const updated=await call(env,site,{method:'PUT',token,project,body:{html:'<h1>cache v2</h1>',stages:[]}});
    assert.equal(updated.status,200);assert.equal(cache.entries.size,0,'publish invalidates the canonical entry');
    const fresh=await visit(env,host);assert.equal(fresh.headers.get('x-onlyevent-cache'),'MISS');assert.match(await fresh.text(),/cache v2/);
    assert.equal((await visit(env,host)).headers.get('x-onlyevent-cache'),'HIT');
    const renamed=await call(env,site,{method:'PUT',token,project,body:{slug:'edge-cache-renamed',stages:[]}});
    assert.equal(renamed.status,200,JSON.stringify(renamed.data));assert.equal(cache.entries.size,0,'rename purges both old and new keys');
    const old=await visit(env,host);assert.equal(old.status,301);assert.equal(old.headers.get('location'),'https://edge-cache-renamed.onlyevent.cn');
    const newHost='edge-cache-renamed.onlyevent.cn';
    assert.match(await (await visit(env,newHost)).text(),/cache v2/);assert.equal((await visit(env,newHost)).headers.get('x-onlyevent-cache'),'HIT');
    assert.equal((await call(env,site,{method:'DELETE',token,project})).status,200);assert.equal(cache.entries.size,0,'delete purges the published entry');
    assert.equal((await visit(env,newHost)).status,404);
  }finally{restore()}
});

test('PERF-02: cache failures and schema mismatch never break or poison the visitor response',async()=>{
  const env=createEnv(),{token}=await signUp(env,'edge-cache-failure'),project=await newProject(env,token,'Edge cache failure');
  assert.equal((await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'edge-cache-fail',html:'<h1>still available</h1>'}})).status,201);
  const warnings=[],originalWarn=console.warn;
  const restore=installCache({async match(){throw new Error('match down')},async put(){throw new Error('put down')},async delete(){return false}});
  console.warn=(...args)=>warnings.push(args.map(String).join(' '));
  try{
    const r=await visit(env,'edge-cache-fail.onlyevent.cn');
    assert.equal(r.status,200);assert.equal(r.headers.get('x-onlyevent-cache'),'MISS');assert.match(await r.text(),/still available/);
    assert.ok(warnings.some(line=>line.includes('[cache] match failed')&&line.includes('match down')));
    assert.ok(warnings.some(line=>line.includes('[cache] put failed')&&line.includes('put down')));
  }finally{console.warn=originalWarn;restore()}
  await env.DB.prepare('UPDATE app_schema SET version=17 WHERE id=1').run();
  const schemaMiss=await visit(env,'edge-cache-fail.onlyevent.cn');assert.equal(schemaMiss.status,503);assert.equal(schemaMiss.headers.get('cache-control'),'no-store');assert.equal((await schemaMiss.json()).code,'SCHEMA_MISMATCH');
});
