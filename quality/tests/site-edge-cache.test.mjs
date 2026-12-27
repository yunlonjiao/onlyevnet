import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import worker from '../../cloud/src/worker.js';

function memoryCache({deleteError=null}={}){
  const entries=new Map();
  let holdNext=false,releaseHeld=null,waiters=[];
  const cache={
    entries,
    holdNextPut(){holdNext=true},
    waitPutStarted(){return new Promise(resolve=>waiters.push(resolve))},
    releaseHeldPut(){if(releaseHeld){const release=releaseHeld;releaseHeld=null;release()}},
    async match(request){
      const hit=entries.get(new Request(request).url);
      if(!hit)return undefined;
      return new Response(hit.body,{status:hit.status,headers:new Headers(hit.headers)});
    },
    async put(request,response){
      const key=new Request(request).url;
      const record={status:response.status,headers:[...response.headers],body:new Uint8Array(await response.arrayBuffer())};
      if(holdNext){
        holdNext=false;
        const gate=new Promise(resolve=>{releaseHeld=resolve});
        for(const wake of waiters.splice(0))wake();
        await gate;
      }
      entries.set(key,record);
    },
    async delete(request){if(deleteError)throw new Error(deleteError);return entries.delete(new Request(request).url)}
  };
  return cache;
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
      assert.equal(cache.entries.size,1,'path and query share one canonical root entry');
      const firstKey=new URL([...cache.entries.keys()][0]);
      assert.equal(firstKey.origin,'https://'+host);assert.equal(firstKey.pathname,'/');assert.ok(firstKey.searchParams.get('__oe_site_version'));
      assert.equal(getCount,1);assert.ok(prepareCount>0);
      const seen=await env.DB.prepare('SELECT last_viewed_at FROM sites WHERE id=?').bind(created.data.site.id).first();
      getCount=0;prepareCount=0;
      const hit=await visit(env,host,'/another/path?perf02=1');
      const hitBody=await hit.text();
      assert.equal(hit.status,200);assert.equal(hit.headers.get('x-onlyevent-cache'),'HIT');assert.match(hitBody,/cache v1/);
      assert.equal(getCount,0,'cache hit must not read the page from R2');assert.ok(prepareCount>0&&prepareCount<=3,'cache hit reads only the small D1 schema/version pointer');
      assert.equal((await env.DB.prepare('SELECT last_viewed_at FROM sites WHERE id=?').bind(created.data.site.id).first()).last_viewed_at,seen.last_viewed_at);
      const head=await visit(env,host,'/other?head=1','HEAD');
      assert.equal(head.status,200);assert.equal(head.headers.get('x-onlyevent-cache'),'HIT');assert.equal(head.headers.get('x-onlyevent-site'),'edge-cache-site');assert.equal(await head.text(),'');
      assert.equal(cache.entries.size,1);
      const key=await cache.entries.keys().next().value;const hitBodyBytes=await new Response(cache.entries.get(key).body).text();assert.match(hitBodyBytes,/cache v1/);
      getCount=0;prepareCount=0;
    }finally{env.SITES.get=get;env.DB.prepare=prepare}
    const updated=await call(env,site,{method:'PUT',token,project,body:{html:'<h1>cache v2</h1>',stages:[]}});
    assert.equal(updated.status,200);
    const fresh=await visit(env,host);assert.equal(fresh.headers.get('x-onlyevent-cache'),'MISS');assert.match(await fresh.text(),/cache v2/);
    assert.equal((await visit(env,host)).headers.get('x-onlyevent-cache'),'HIT');
    assert.equal(cache.entries.size,2,'new publication uses a new immutable version key; old V1 is unreachable');
    assert.match(await new Response(cache.entries.get([...cache.entries.keys()][0]).body).text(),/cache v1/);
    assert.match(await new Response(cache.entries.get([...cache.entries.keys()][1]).body).text(),/cache v2/);
    const renamed=await call(env,site,{method:'PUT',token,project,body:{slug:'edge-cache-renamed',stages:[]}});
    assert.equal(renamed.status,200,JSON.stringify(renamed.data));
    const old=await visit(env,host);assert.equal(old.status,301);assert.equal(old.headers.get('location'),'https://edge-cache-renamed.onlyevent.cn');
    const newHost='edge-cache-renamed.onlyevent.cn';
    assert.match(await (await visit(env,newHost)).text(),/cache v2/);assert.equal((await visit(env,newHost)).headers.get('x-onlyevent-cache'),'HIT');
    assert.equal((await call(env,site,{method:'DELETE',token,project})).status,200);
    assert.equal((await visit(env,newHost)).status,404);
    assert.equal(cache.entries.size,3,'old immutable entries are no longer reachable after rename/delete');
  }finally{restore()}
});

test('PERF-02: a delayed cache.put for V1 cannot overwrite the published V2 entry',async()=>{
  const env=createEnv(),{token}=await signUp(env,'edge-cache-race-owner'),project=await newProject(env,token,'Edge cache race');
  const cache=memoryCache(),restore=installCache(cache);
  try{
    const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'edge-cache-race',html:'<h1>old V1</h1>'}});
    assert.equal(created.status,201);const site='/api/sites/'+created.data.site.id,host='edge-cache-race.onlyevent.cn';
    const pending=[],ctx={waitUntil(promise){pending.push(promise)}};
    cache.holdNextPut();
    const oldPutStarted=cache.waitPutStarted();
    const oldResponse=await worker.fetch(new Request('https://'+host+'/'),env,ctx);
    assert.match(await oldResponse.text(),/old V1/);
    await oldPutStarted;
    const updated=await call(env,site,{method:'PUT',token,project,body:{html:'<h1>new V2</h1>',stages:[]}});
    assert.equal(updated.status,200,JSON.stringify(updated.data));
    const fresh=await worker.fetch(new Request('https://'+host+'/'),env,ctx);
    assert.equal(fresh.headers.get('x-onlyevent-cache'),'MISS');assert.match(await fresh.text(),/new V2/);
    // Each miss queues waitUntil(track) and waitUntil(cache.put); the held V1
    // put is pending[1], while V2's new cache write is pending[3].
    await pending[3];
    // Finish the old V1 write only after V2 was published and its cache entry was written.
    cache.releaseHeldPut();await pending[1];
    const after=await worker.fetch(new Request('https://'+host+'/'),env,ctx);
    assert.equal(after.status,200);assert.equal(after.headers.get('x-onlyevent-cache'),'HIT');assert.match(await after.text(),/new V2/);
  }finally{restore()}
});

test('PERF-02: post-commit cache purge failure still deletes the site, releases media and reports degraded maintenance',async()=>{
  const env=createEnv(),{token}=await signUp(env,'delete-maintenance-owner'),project=await newProject(env,token,'Delete maintenance');
  const cache=memoryCache({deleteError:'edge delete temporarily unavailable'});
  const warnings=[],originalWarn=console.warn,restore=installCache(cache);
  console.warn=(...args)=>warnings.push(args.map(String).join(' '));
  try{
    const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'delete-maintenance',html:'<h1>delete me</h1>'}});
    assert.equal(created.status,201,JSON.stringify(created.data));const site='/api/sites/'+created.data.site.id;
    const key='uploads/'+project+'/archive-only.png';await env.SITES.put(key,'image');
    await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(project,key,'2026-01-01').run();
    const removed=await call(env,site,{method:'DELETE',token,project});
    assert.equal(removed.status,200,JSON.stringify(removed.data));assert.equal(removed.data.ok,true);
    assert.ok(removed.data.maintenance.failed.includes('cache-purge'));
    assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM sites WHERE id=?').bind(created.data.site.id).first()).n,0,'database deletion is committed and reported accurately');
    assert.equal(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,key).first(),null,'draft media reconciliation still ran after purge failure');
    const release=await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(key).first();
    assert.ok(release?.unreferenced_at,'delayed release was scheduled despite cache failure');
    assert.ok(warnings.some(line=>line.includes('cache purge failed after commit')&&line.includes('edge delete temporarily unavailable')));
    assert.ok(warnings.every(line=>!line.includes('skipped')));
  }finally{console.warn=originalWarn;restore()}
});

test('PERF-02: rollback and project trash also return the committed result when cache purge fails',async()=>{
  const env=createEnv(),{token}=await signUp(env,'post-commit-owner'),project=await newProject(env,token,'Post commit');
  const cache=memoryCache();const warnings=[],originalWarn=console.warn,restore=installCache(cache);
  console.warn=(...args)=>warnings.push(args.map(String).join(' '));
  try{
    const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'post-commit-rollback',html:'<h1>first edition</h1>'}});
    assert.equal(created.status,201);const site='/api/sites/'+created.data.site.id;
    assert.equal((await call(env,site,{method:'PUT',token,project,body:{html:'<h1>second edition</h1>',stages:[]}})).status,200);
    const version=(await call(env,site+'/versions',{token,project})).data.versions[0];
    cache.failDelete='purge unavailable';
    const originalDelete=cache.delete;cache.delete=async()=>{throw new Error(cache.failDelete)};
    const rollback=await call(env,site+'/rollback/'+version.id,{method:'POST',token,project,body:{}});
    assert.equal(rollback.status,200,JSON.stringify(rollback.data));assert.equal(rollback.data.ok,true);assert.ok(rollback.data.maintenance.failed.includes('cache-purge'));
    assert.match(await (await visit(env,'post-commit-rollback.onlyevent.cn')).text(),/first edition/);
    const trashed=await call(env,'/api/projects/'+project,{method:'DELETE',token});
    assert.equal(trashed.status,200,JSON.stringify(trashed.data));assert.equal(trashed.data.ok,true);assert.ok(trashed.data.maintenance.failed.includes('cache-purge'));
    assert.equal((await env.DB.prepare('SELECT status FROM sites WHERE id=?').bind(created.data.site.id).first()).status,'paused');
    assert.ok(warnings.some(line=>line.includes('[rollback] cache purge failed after commit')&&line.includes('purge unavailable')));
    assert.ok(warnings.some(line=>line.includes('[projects] cache purge failed after commit')&&line.includes('purge unavailable')));
    cache.delete=originalDelete;
  }finally{console.warn=originalWarn;restore()}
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

test('PERF-02: a stage becoming active and toggling visitor questions change the version key without a manual purge',async()=>{
  const env=createEnv(),{token}=await signUp(env,'edge-cache-version-owner'),project=await newProject(env,token,'Versioned cache inputs');
  const cache=memoryCache(),restore=installCache(cache);
  try{
    const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'edge-cache-versioned',html:'<h1>base edition</h1>',stages:[{at:'2099-01-01T00:00:00.000Z',html:'<h1>future timed edition</h1>'}]}});
    assert.equal(created.status,201,JSON.stringify(created.data));const host='edge-cache-versioned.onlyevent.cn';
    const first=await visit(env,host);assert.equal(first.headers.get('x-onlyevent-cache'),'MISS');assert.match(await first.text(),/base edition/);
    assert.equal((await visit(env,host)).headers.get('x-onlyevent-cache'),'HIT');
    await env.DB.prepare("UPDATE site_stages SET at='2000-01-01T00:00:00.000Z' WHERE site_id=?").bind(created.data.site.id).run();
    const staged=await visit(env,host);assert.equal(staged.headers.get('x-onlyevent-cache'),'MISS');assert.match(await staged.text(),/future timed edition/);
    assert.equal((await visit(env,host)).headers.get('x-onlyevent-cache'),'HIT');
    assert.equal((await call(env,'/api/projects/'+project+'/questions',{method:'POST',token,body:{enabled:true}})).status,200);
    const asked=await visit(env,host);assert.equal(asked.headers.get('x-onlyevent-cache'),'MISS');assert.match(await asked.text(),/oe-ask-btn/);
    assert.equal((await visit(env,host)).headers.get('x-onlyevent-cache'),'HIT');
    assert.equal((await call(env,'/api/projects/'+project+'/questions',{method:'POST',token,body:{enabled:false}})).status,200);
    const disabled=await visit(env,host);
    assert.equal(disabled.headers.get('x-onlyevent-cache'),'HIT','returning to the previous inputs may reuse an immutable entry for exactly those inputs');
    assert.doesNotMatch(await disabled.text(),/oe-ask-btn/);
  }finally{restore()}
});
