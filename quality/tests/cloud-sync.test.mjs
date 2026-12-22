import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../studio/editor/studio-cloud-sync.js', import.meta.url), 'utf8');
const { createCloudSync } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

function harness({ bumpDuringUpload = false, conflict = false, storedVersion = '', remote = {version:'v1',project:{createdAt:'v1'}}, savedConfig, offline = false } = {}) {
  let revision = 1, bumped = false;
  const status = { textContent: '' };
  const calls = [], saved = [];
  const cloud = createCloudSync({
    getState: () => ({ eventName: 'STARDUST ONLY' }),
    getTemplate: () => ({ id: '01-ip-only' }),
    getProjectId: () => 'local-1',
    readCloudSession: () => ({ token: 't' }),
    ensureCloudProjectFor: async () => 'cloud-1',
    loadCloudConfig: async () => remote,
    initialVersion: storedVersion, getCloudConfigVersion: () => "",
    saveCloudConfig: async (payload) => {
      saved.push(payload);
      if (offline) throw new Error('offline');
      if (conflict) throw Object.assign(new Error('conflict'), { status: 409, data: { code: 'CONFIG_CONFLICT' } });
      if (bumpDuringUpload && !bumped) { bumped = true; revision++; }
      return { version: 'v2', config:savedConfig };
    },
    syncAdminProject: () => calls.push('admin'),
    saveStateEl: status,
    getRevision: () => revision,
    isLocalSaved: () => !offline,
    toast: (message) => calls.push(['toast', message])
  });
  return { cloud, status, calls, saved };
}

test('a clean upload marks the project synced', async () => {
  const { cloud, status } = harness();
  await cloud.sync();
  assert.match(status.textContent, /云端已同步/);
});

test('sync state snapshot reports availability, revision and settled state', async () => {
  const {cloud}=harness({storedVersion:'v9'});
  assert.deepEqual(cloud.snapshot(),{cloudAvailable:true,revision:'v9',conflicted:false,syncing:false});
  const pending=cloud.sync();
  assert.equal(cloud.snapshot().syncing,true);
  await pending;
  assert.deepEqual(cloud.snapshot(),{cloudAvailable:true,revision:'v2',conflicted:false,syncing:false});
});

test('an edit during upload does not claim the project is synced', async () => {
  const { cloud, status } = harness({ bumpDuringUpload: true });
  await cloud.sync();
  assert.match(status.textContent, /有新修改等待同步/);
  assert.doesNotMatch(status.textContent, /云端已同步/);
});

test('the first sync reads the server version before saving', async () => {
  const { cloud, saved } = harness();
  await cloud.sync();
  assert.equal(saved[0].baseVersion, 'v1');
});

test('a stored version is reused for later saves', async () => {
  const { cloud, saved } = harness({ storedVersion: 'v9' });
  await cloud.sync();
  assert.equal(saved[0].baseVersion, 'v9');
});

test('a conflict pauses syncing instead of overwriting newer cloud data', async () => {
  const { cloud, status, calls, saved } = harness({ conflict: true });
  await cloud.sync();
  assert.match(status.textContent, /云端有更新/);
  assert.ok(calls.some(([name, message]) => name === 'toast' && /云端有更新/.test(message)));
  assert.equal(cloud.hasConflict(), true);
  status.textContent = '已保存';
  cloud.schedule();
  assert.match(status.textContent, /暂停同步.*本机/);
  await cloud.sync();
  assert.equal(saved.length, 1, 'conflicted sync must not retry automatically');
});

test('publication snapshot is the configuration returned with the committed revision', async () => {
  const config={eventName:'STARDUST ONLY',visitorSiteUrl:'https://renamed.onlyevent.cn'};
  const {cloud}=harness({savedConfig:config});
  assert.deepEqual(await cloud.sync(), {config,version:'v2'});
});

test('a cloud failure does not claim a local save without a matching revision',async()=>{
  const {cloud,status}=harness({offline:true});
  await cloud.sync();
  assert.equal(status.textContent,'本机保存未确认 · 云端同步失败');
});

test('missing draft baseline must not authorize replacing an existing cloud draft',async()=>{
  const {cloud,saved}=harness({remote:{version:'v2',project:{createdAt:'v1'},config:{eventName:'new'}}});
  await cloud.sync();
  assert.equal(saved.length,0);
  assert.equal(cloud.hasConflict(),true);
});

test('two devices sharing one revision: the second stale device pauses instead of overwriting the newer cloud draft',async()=>{
  let remote={version:'v1',project:{createdAt:'v1'},config:{eventName:'base'}};
  let next=2;
  const makeDevice=name=>{
    const status={textContent:''},toasts=[];
    const cloud=createCloudSync({
      getState:()=>({eventName:name}),getTemplate:()=>({id:'01-ip-only'}),getProjectId:()=>'shared-project',
      readCloudSession:()=>({token:'t'}),ensureCloudProjectFor:async()=>'shared-cloud',
      loadCloudConfig:async()=>remote,initialVersion:'v1',
      saveCloudConfig:async ({config,baseVersion})=>{
        if(baseVersion!==remote.version)throw Object.assign(new Error('conflict'),{status:409,data:{code:'CONFIG_CONFLICT'}});
        remote={...remote,version:'v'+(next++),config};
        return {version:remote.version,config};
      },
      syncAdminProject:()=>{},saveStateEl:status,getRevision:()=>1,isLocalSaved:()=>true,
      toast:message=>toasts.push(message)
    });
    return {cloud,status,toasts};
  };
  const first=makeDevice('device-A'),second=makeDevice('device-B');
  await first.cloud.sync();
  assert.equal(remote.version,'v2');
  assert.equal(remote.config.eventName,'device-A');
  await second.cloud.sync();
  assert.equal(remote.version,'v2','stale device must not write');
  assert.equal(remote.config.eventName,'device-A');
  assert.equal(second.cloud.hasConflict(),true);
  assert.equal(second.cloud.snapshot().conflicted,true);
  assert.match(second.status.textContent,/云端有更新/);
  assert.ok(second.toasts.some(message=>/云端有更新/.test(message)));
  second.cloud.schedule();
  assert.match(second.status.textContent,/暂停同步.*本机/);
});

test('an offline device keeps its revision and succeeds after reconnecting without a conflict',async()=>{
  let online=false,attempts=0;
  const status={textContent:''};
  const cloud=createCloudSync({
    getState:()=>({eventName:'offline draft'}),getTemplate:()=>({id:'01-ip-only'}),getProjectId:()=>'offline-project',
    readCloudSession:()=>({token:'t'}),ensureCloudProjectFor:async()=>'offline-cloud',
    initialVersion:'v1',
    saveCloudConfig:async ({config})=>{
      attempts++;
      if(!online)throw new Error('offline');
      return {version:'v2',config};
    },
    syncAdminProject:()=>{},saveStateEl:status,getRevision:()=>1,isLocalSaved:()=>true
  });
  assert.equal(cloud.snapshot().revision,'v1');
  await cloud.sync();
  assert.equal(attempts,1);
  assert.equal(cloud.snapshot().revision,'v1');
  assert.equal(cloud.hasConflict(),false);
  assert.match(status.textContent,/云端同步失败/);
  online=true;
  const saved=await cloud.sync();
  assert.equal(attempts,2);
  assert.equal(saved.version,'v2');
  assert.deepEqual(cloud.snapshot(),{cloudAvailable:true,revision:'v2',conflicted:false,syncing:false});
  assert.match(status.textContent,/云端已同步/);
});

test('a conflict can adopt the newer revision through reconcile and then sync the local draft',async()=>{
  let remoteVersion='v2',attempts=0,reconciled=null;
  const status={textContent:''};
  const cloud=createCloudSync({
    getState:()=>({eventName:'local change'}),getTemplate:()=>({id:'01-ip-only'}),getProjectId:()=>'reconcile-project',
    readCloudSession:()=>({token:'t'}),ensureCloudProjectFor:async()=>'reconcile-cloud',
    initialVersion:'v1',
    saveCloudConfig:async ({config,baseVersion})=>{
      attempts++;
      if(baseVersion==='v1')throw Object.assign(new Error('conflict'),{status:409,data:{code:'CONFIG_CONFLICT'}});
      return {version:'v3',config};
    },
    reconcile:async(_projectId,oldVersion,acceptVersion)=>{reconciled={oldVersion,newVersion:'v2'};acceptVersion('v2')},
    syncAdminProject:()=>{},saveStateEl:status,getRevision:()=>1,isLocalSaved:()=>true
  });
  await cloud.sync();
  assert.deepEqual(reconciled,{oldVersion:'v1',newVersion:'v2'});
  assert.equal(cloud.hasConflict(),false,'reconcile accepted the newer baseline');
  assert.equal(cloud.snapshot().revision,'v2');
  const saved=await cloud.sync();
  assert.equal(attempts,2);
  assert.equal(saved.version,'v3');
  assert.deepEqual(cloud.snapshot(),{cloudAvailable:true,revision:'v3',conflicted:false,syncing:false});
  assert.match(status.textContent,/云端已同步/);
});
