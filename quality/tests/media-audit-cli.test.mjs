import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeMediaLifecycle} from '../../cloud/scripts/media-audit.mjs';

test('read-only media audit reports shared, history-only, orphan candidates and legacy differences without deleting',()=>{
  const report=analyzeMediaLifecycle({assets:[
    {id:'a1',project_id:'p1',original_key:'uploads/u/shared.png',bytes:100,status:'ready'},
    {id:'a2',project_id:'p2',original_key:'uploads/u/shared.png',bytes:100,status:'ready'},
    {id:'a3',project_id:'p1',original_key:'uploads/u/orphan.jpg',bytes:70,status:'ready'},
    {id:'a4',project_id:'p1',original_key:'uploads/u/history.png',bytes:50,status:'ready'}
  ],variants:[{asset_id:'a1',asset_project_id:'p1',object_key:'variants/p1/a1/h1/w480.webp',bytes:20,status:'ready'},{asset_id:'a3',asset_project_id:'p1',object_key:'variants/p1/a3/h1/w480.webp',bytes:10,status:'ready'}],references:[
    {project_id:'p1',scope:'draft',scope_id:'current',asset_id:'a1'},{project_id:'p2',scope:'draft',scope_id:'current',asset_id:'a2'},{project_id:'p1',scope:'version',scope_id:'v1',asset_id:'a4'},{project_id:'p1',scope:'draft',scope_id:'current',asset_id:'missing'}
  ],projectMedia:[{project_id:'p1',object_key:'uploads/u/shared.png'},{project_id:'p2',object_key:'uploads/u/shared.png'},{project_id:'p1',object_key:'uploads/u/history.png'},{project_id:'p1',object_key:'uploads/u/legacy-only.png'}],pageMedia:[{site_id:'s1',object_key:'variants/p1/a1/h1/w480.webp'}],documentMedia:[]});
  assert.equal(report.readOnly,true);assert.equal(report.automaticDelete,false);assert.deepEqual(report.sharedObjectKeys.map(item=>item.objectKey),['uploads/u/shared.png']);assert.deepEqual(report.sharedObjectKeys[0].projects,['p1','p2']);assert.deepEqual(report.historyOnlyReferences.map(item=>item.assetId),['a4']);assert.deepEqual(report.orphanCandidates.map(item=>item.assetId),['a3']);assert.equal(report.estimatedReleaseBytes,80);assert.deepEqual(report.missingReferences.map(item=>item.assetId),['missing']);assert.deepEqual(report.unregisteredLegacyKeys,['uploads/u/legacy-only.png']);assert.ok(report.registeredKeysMissingLegacyIndex.includes('variants/p1/a3/h1/w480.webp'));assert.equal(report.r2Checked,false);
});

test('media audit compares optional R2 manifest and counts only present unique candidate keys',()=>{
  const base={assets:[{id:'a1',project_id:'p1',original_key:'uploads/u/orphan.jpg',bytes:70,status:'ready'},{id:'a2',project_id:'p2',original_key:'uploads/u/orphan.jpg',bytes:70,status:'ready'}],variants:[{asset_id:'a1',asset_project_id:'p1',object_key:'variants/p1/a1/h1/w480.webp',bytes:10,status:'ready'}],references:[],projectMedia:[],pageMedia:[],documentMedia:[]};
  const noR2=analyzeMediaLifecycle(base);assert.equal(noR2.estimatedReleaseBytes,80,'shared duplicate asset row must not double-count original bytes');
  const report=analyzeMediaLifecycle({...base,r2Objects:[{key:'uploads/u/orphan.jpg',size:75},{key:'uploads/u/extra.jpg',size:20}]});
  assert.equal(report.r2Checked,true);assert.equal(report.estimatedReleaseBytes,75,'use unique R2 key size and exclude missing variant');assert.deepEqual(report.uncertainCandidates,['variants/p1/a1/h1/w480.webp']);assert.deepEqual(report.unregisteredObjects,['uploads/u/extra.jpg']);assert.ok(report.missingObjects.includes('variants/p1/a1/h1/w480.webp'));assert.deepEqual(report.unavailable,[]);
});
