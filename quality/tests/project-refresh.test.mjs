import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProjectSync} from '../../admin/project-sync.js';
import {remapSelection} from '../../admin/project-refresh.js';
import {projectStateKey} from '../../studio/editor/project-keys.js';

function fixture(t,options={}){
  const previous=globalThis.localStorage;
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  t.after(()=>{globalThis.localStorage=previous});
  const model={projects:[],trash:[],token:'first',data};
  model.sync=createProjectSync({
    session:()=>model.token,getProjects:()=>model.projects,getTrash:()=>model.trash,
    commitProjects:next=>{model.projects=next},commitTrash:next=>{model.trash=next},
    getTemplateIds:()=>['a','b'],getCloudId:()=>'',setCloudId:()=>{},
    listProjects:async()=>[{id:'cloud',templateId:'b'}],
    readLocalState:()=>null,loadConfig:async()=>({config:{templateId:'b'}}),...options
  });
  return model;
}

test('simultaneous pulls share a request and never retry with the previous session',async t=>{
  let requests=0;
  const m=fixture(t,{listProjects:async()=>{requests++;return []}});
  const a=m.sync.pullProjects(),b=m.sync.pullProjects();
  assert.equal(a,b);
  m.token='second';
  const c=m.sync.pullProjects();
  assert.notEqual(a,c);
  await Promise.all([a,b,c]);
  assert.equal(requests,2);
});

test('an old project list cannot remove a project restored while loading',async t=>{
  const m=fixture(t,{listProjects:async()=>[]});
  const pending=m.sync.pullProjects();
  m.projects=[{id:'restored',cloudProjectId:'restored',shared:true}];
  await pending;
  assert.equal(m.projects.length,1);
});

for(const action of ['logout','delete','edit'])test('remote template download respects concurrent '+action,async t=>{
  const key=projectStateKey('a','local');
  const m=fixture(t,{loadConfig:async()=>{
    if(action==='logout')m.token=null;
    if(action==='delete'){m.trash=m.projects;m.projects=[]}
    if(action==='edit')m.data.set(key+':dirty','1');
    return {config:{eventName:'remote',templateId:'b'}};
  }});
  m.projects=[{id:'local',cloudProjectId:'cloud',templateId:'a'}];
  m.data.set(key,'original');
  await m.sync.pullProjects();
  assert.equal(m.data.get(key),'original');
  assert.equal((m.projects[0]||m.trash[0]).templateId,'a');
});

test('project detail concurrency is bounded and list order survives out-of-order responses',async t=>{
  const list=Array.from({length:13},(_,i)=>({id:String(i),templateId:'b'}));
  let active=0,peak=0;
  const m=fixture(t,{listProjects:async()=>list,loadConfig:async id=>{
    peak=Math.max(peak,++active);
    await new Promise(resolve=>setTimeout(resolve,id==='0'?20:1));
    active--;
    return {config:{templateId:'b'}};
  }});
  await m.sync.pullProjects();
  assert.equal(peak,4);
  assert.deepEqual(m.projects.map(p=>p.id),list.map(p=>p.id));
});

test('bulk selection follows explicit project links only',()=>{
  const selected=new Set(['gone','local']);
  remapSelection(selected,[{id:'unrelated',name:'same'},{id:'cloud',localProjectId:'local'}]);
  assert.deepEqual([...selected],['cloud']);
});
