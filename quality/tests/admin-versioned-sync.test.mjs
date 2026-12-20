import test from 'node:test';
import assert from 'node:assert/strict';
import {createProjectSync} from '../../admin/project-sync.js';
import {approveEntry} from '../../admin/collection-approval.js';
import {configVersion,saveWithRetry} from '../../admin/versioned-config.js';

const conflict = Object.assign(new Error('conflict'),{status:409});
test('missing version stops the write and a conflict never retries',async()=>{
  assert.throws(()=>configVersion({config:{}}));
  let calls=0;
  await assert.rejects(saveWithRetry(async()=>{calls++;throw conflict},{baseVersion:'v1'},async()=>{}),conflict);
  assert.equal(calls,1);
});
test('network retries keep the original version',async()=>{
  const versions=[];
  await saveWithRetry(async request=>{
    versions.push(request.baseVersion);
    if(versions.length===1)throw Object.assign(new Error('busy'),{status:503});
  },{baseVersion:'v1'},async()=>{});
  assert.deepEqual(versions,['v1','v1']);
});

function approval(){
  let config={booths:[],eventName:'A'};
  const calls=[];
  const args={projectId:'cloud',entry:{id:'x',data:{name:'test'}},no:'B2',
    loadConfig:async()=>({config,version:'v1'}),uid:()=>1,cloudMediaUrl:v=>v,
    saveConfig:async request=>{calls.push(request.baseVersion);config=request.config},
    setEntryStatus:async(...args)=>calls.push(args)};
  return {args,calls};
}
test('failed booth save never marks a submission approved',async()=>{
  const {args,calls}=approval();
  await assert.rejects(approveEntry({...args,saveConfig:async()=>{throw conflict}}),conflict);
  assert.deepEqual(calls,[]);
});
test('queue retry reuses the booth saved by the first attempt',async()=>{
  const {args,calls}=approval();
  await assert.rejects(approveEntry({...args,setEntryStatus:async()=>{throw Error('offline')}}));
  const {config}=await approveEntry(args);
  assert.deepEqual(calls,['v1',['cloud','x','approved']]);
  assert.equal(config.booths.length,1);
  assert.equal(config.booths[0].no,'B2');
});

function setup(options){
  let projects=[];
  const sync=createProjectSync({session:()=>true,getProjects:()=>projects,commitProjects:p=>projects=p,
    getTrash:()=>[],getCloudId:()=>'',setCloudId:()=>{},getTemplateIds:()=>['T'],defaultTemplateId:'T',
    listProjects:async()=>[],readLocalState:()=>null,ensureProject:async()=> 'C',...options});
  return {sync,projects};
}
test('local edits during upload survive reconciliation and keep the saved revision',async t=>{
  t.mock.method(console,'warn',()=>{});
  let name='before';
  const {projects,sync}=setup({readLocalState:()=>({eventName:name}),loadConfig:async()=>({version:'1'}),
    saveConfig:async()=>{name='after';return {version:'2'}},
    removeState:()=>assert.fail('draft removed')});
  projects.push({id:'L',cloudProjectId:'C'});
  await sync.pullProjects();
  assert.equal(projects[0].pendingUpload,true);
  assert.equal(projects[0].uploadBase.version,'2');
  assert.equal(sync.report().failed,1);
});
test('concurrent pulls share one request, unwrap config and preserve existing draft',async t=>{
  const cache=new Map([['onlyevent-studio-v8:T:B:iframe','local draft']]);
  const old=globalThis.localStorage;
  t.after(()=>{globalThis.localStorage=old});
  globalThis.localStorage={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)};
  let calls=0;
  const {sync}=setup({listProjects:async()=>{calls++;return [{id:'A'},{id:'B'}]},
    loadConfig:async()=>({version:'v1',config:{eventName:'A'}})});
  const [result]=await Promise.all([sync.pullProjects(),sync.pullProjects()]);
  assert.equal(result.added,2);
  assert.equal(calls,1);
  assert.deepEqual(JSON.parse(cache.get('onlyevent-studio-v8:T:A:iframe')),{eventName:'A',projectId:'A',templateId:'T'});
  assert.equal(cache.get('onlyevent-studio-v8:T:B:iframe'),'local draft');
});

test('a later refresh cannot silently overwrite the conflicting revision',async t=>{
  t.mock.method(console,'warn',()=>{});
  const writes=[];
  let reads=0;
  const {projects,sync}=setup({
    readLocalState:()=>({eventName:'draft'}),
    loadConfig:async()=>({version:String(++reads)}),
    saveConfig:async request=>{writes.push(request.baseVersion);throw conflict}
  });
  projects.push({id:'L'});
  await sync.uploadLocalProjects();
  await sync.uploadLocalProjects();
  assert.deepEqual(writes,['1','1']);
  assert.equal(projects[0].pendingUpload,true);
});
