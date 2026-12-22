import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyProjectCommand,setProjectField,patchFieldCommand,replaceStateCommand,PROJECT_COMMAND_TYPES} from '../../studio/shared/project-commands.js';

test('project commands patch nested fields and replace state through one entry', () => {
  const state={tickets:[{name:'A'}],eventName:'EVENT'};
  assert.equal(setProjectField(state,'tickets.0.name','B'),state);
  assert.equal(state.tickets[0].name,'B');
  assert.equal(state.eventName,'EVENT');
  assert.equal(setProjectField(state,'modules.community',false),state);
  assert.equal(state.modules.community,false);
  assert.deepEqual(applyProjectCommand(state,{type:PROJECT_COMMAND_TYPES.PATCH_FIELD,path:'heroTitle1',value:'HELLO'}).heroTitle1,'HELLO');
  const replacement={templateId:'02-scrapbook',eventName:'NEW'};
  assert.equal(applyProjectCommand(state,replaceStateCommand(replacement)),replacement);
  assert.deepEqual(applyProjectCommand(state,{type:'UNKNOWN'}),state);
  assert.deepEqual(patchFieldCommand('eventName','X'),{type:'OE_PATCH_FIELD',path:'eventName',value:'X'});
  assert.throws(()=>setProjectField(state,'',1),/invalid project field path/);
});

test('renderer receives both legacy state message types through project-commands', () => {
  const source=readFileSync(new URL('../../studio/renderer/main.js',import.meta.url),'utf8');
  assert.match(source,/from '\/studio\/shared\/project-commands\.js'/);
  assert.match(source,/const setDeep=\(path,value\)=>setProjectField\(state,path,value\)/);
  assert.ok((source.match(/applyProjectCommand\(state,m\)/g)||[]).length>=2);
});

test('editor modules construct state replace/patch messages through shared command builders', async () => {
  const {readdirSync}=await import('node:fs');
  const offenders=[];
  for(const file of readdirSync(new URL('../../studio/editor/',import.meta.url)).filter(name=>name.endsWith('.js'))){
    const source=readFileSync(new URL('../../studio/editor/'+file,import.meta.url),'utf8');
    if(/send\(\{\s*type:\s*'OE_(?:REPLACE_STATE|PATCH_FIELD)'/.test(source))offenders.push(file);
  }
  assert.deepEqual(offenders,[]);
});
