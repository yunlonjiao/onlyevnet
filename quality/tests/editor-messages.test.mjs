import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {
  EDITOR_MESSAGE_TYPES,cropActiveCommand,blurCommand,showPageCommand,hideEntryPreviewCommand,exportHtmlCommand,initStateCommand
} from '../../studio/shared/editor-messages.js';

test('editor UI/session messages have shared frozen type names and builders', () => {
  assert.equal(Object.isFrozen(EDITOR_MESSAGE_TYPES),true);
  assert.deepEqual(cropActiveCommand(true),{type:'OE_CROP_ACTIVE',active:true});
  assert.deepEqual(blurCommand(),{type:'OE_BLUR'});
  assert.deepEqual(showPageCommand('booths'),{type:'OE_SHOW_PAGE',page:'booths'});
  assert.deepEqual(hideEntryPreviewCommand(),{type:'OE_HIDE_ENTRY_PREVIEW'});
  assert.deepEqual(exportHtmlCommand(),{type:'OE_EXPORT_HTML'});
  const state={templateId:'01-ip-only'};
  assert.deepEqual(initStateCommand({state,mode:'edit',page:'home'}),{type:'OE_INIT_STATE',state,mode:'edit',page:'home'});
});

test('editor modules do not construct raw UI/session message objects', () => {
  const dir=new URL('../../studio/editor/',import.meta.url);
  const offenders=[];
  for(const file of readdirSync(dir).filter(name=>name.endsWith('.js'))){
    const source=readFileSync(new URL(file,dir),'utf8');
    if(/send\(\{\s*type:\s*'OE_[A-Z_]+'/.test(source))offenders.push(file);
  }
  assert.deepEqual(offenders,[]);
});
