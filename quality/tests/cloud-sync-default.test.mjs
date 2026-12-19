import test from 'node:test';
import assert from 'node:assert/strict';
import {createCloudSync} from '../../studio/editor/studio-cloud-sync.js';

test('the default local project can sync through a cloud project', () => {
  const sync=createCloudSync({
    getState:()=>({}),
    getTemplate:()=>({id:'01-ip-only'}),
    getProjectId:()=> 'default',
    readCloudSession:()=>({token:'test'}),
    ensureCloudProjectFor:async()=> 'prj_default',
    loadCloudConfig:async()=>({}),
    saveCloudConfig:async()=>{},
    getCloudConfigVersion:()=> '',
    syncAdminProject:()=>{},
    saveStateEl:{textContent:''},
    getRevision:()=> 0
  });
  assert.equal(sync.available(),true);
});

test('signed-out editors do not sync', () => {
  const sync=createCloudSync({
    getState:()=>({}),
    getTemplate:()=>({id:'01-ip-only'}),
    getProjectId:()=> 'default',
    readCloudSession:()=> null,
    ensureCloudProjectFor:async()=> 'prj_default',
    loadCloudConfig:async()=>({}),
    saveCloudConfig:async()=>{},
    getCloudConfigVersion:()=> '',
    syncAdminProject:()=>{},
    saveStateEl:{textContent:''},
    getRevision:()=> 0
  });
  assert.equal(sync.available(),false);
});
