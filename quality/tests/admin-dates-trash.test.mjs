import test from 'node:test';
import assert from 'node:assert/strict';
import {buildDeadlines} from '../../admin/deadlines.js';
import {createProjectSync} from '../../admin/project-sync.js';

test('custom dates follow the project when upload replaces a local id',()=>{
  const [entry]=buildDeadlines({
    projects:[{id:'prj_new',localProjectId:'old',name:'test'}],
    readState:()=>({}),
    today:'2030-03-01',
    custom:[{projectId:'old',date:'2030-03-05',label:'deadline'}]
  });
  assert.equal(entry.projectId,'prj_new');
  assert.equal(entry.days,4);
});

test('an earlier trash response does not reinsert a restored project',async()=>{
  const project={id:'p',cloudProjectId:'cloud'};
  let trash=[project];
  const sync=createProjectSync({
    session:()=>true,getTrash:()=>trash,commitTrash:next=>{trash=next},
    listTrash:async()=>[{id:'cloud'}]
  });
  const pending=sync.pullTrash();
  trash=[];
  await pending;
  assert.deepEqual(trash,[]);
});

test('empty cloud trash retains only local drafts',async()=>{
  let trash=[{id:'local'},{id:'cloud',cloudProjectId:'cloud'}];
  const sync=createProjectSync({
    session:()=>true,getTrash:()=>trash,commitTrash:next=>{trash=next},
    listTrash:async()=>[]
  });
  await sync.pullTrash();
  assert.deepEqual(trash,[{id:'local'}]);
});
