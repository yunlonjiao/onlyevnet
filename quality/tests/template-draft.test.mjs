import test from 'node:test';
import assert from 'node:assert/strict';
import {switchDraftTemplate} from '../../studio/editor/template-draft.js';

test('returning to a template respects reset colors and retains shared content',()=>{
  const a={id:'a',defaults:{theme:'blue',heroTitleSize:100}};
  const b={id:'b',defaults:{theme:'red',heroTitleSize:70}};
  const original={templateId:'a',theme:'green',paletteColor:'#123456',heroTitleSize:125,
    heroTitleColor:'navy',heroTitleAccentColor:'pink',heroDisplayMode:'poster'};
  const second=switchDraftTemplate(original,'a',b);
  assert.equal(second.theme,'red');
  assert.equal(second.heroTitleSize,70);
  assert.equal(second.paletteColor,undefined);
  const back=switchDraftTemplate({...second,eventName:'new'},'b',a);
  assert.deepEqual(back,{...original,eventName:'new',templateAppearance:back.templateAppearance});
  delete back.paletteColor;
  const again=switchDraftTemplate(switchDraftTemplate(back,'a',b),'b',a);
  assert.equal(again.paletteColor,undefined);
  assert.equal(original.paletteColor,'#123456');
});
