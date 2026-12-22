import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RUNTIME_STYLE_LAYERS,composeRuntimeStyles,SETLIST_LAYOUT_STYLE,META_PILL_STYLE,READABLE_TYPE_STYLE} from '../../studio/renderer/runtime-style-cascade.js';
import {guestsChunk} from '../../studio/renderer/runtime-style/guests.js';
import {lateChunk} from '../../studio/renderer/runtime-style/late.js';
import {responsiveChunk} from '../../studio/renderer/runtime-style/responsive.js';
import {__fixMobile,__hClip,__scrollbars,__hiddenRule,__lightboxStyle,__socialShared} from '../../studio/renderer/runtime-style/shared.js';

test('runtime style cascade keeps the declared layer order and trailing compatibility styles',()=>{
  const slots=Object.fromEntries(RUNTIME_STYLE_LAYERS.map((name,index)=>[name,'<'+index+' '+name+'>']));
  const output=composeRuntimeStyles(slots);
  let last=-1;
  for(const [index,name] of RUNTIME_STYLE_LAYERS.entries()){
    const at=output.indexOf('<'+index+' '+name+'>');
    assert.ok(at>last,name+' must keep its position');
    last=at;
  }
  assert.deepEqual(RUNTIME_STYLE_LAYERS.slice(-3),['setlistLayoutStyle','metaPillStyle','readableTypeStyle']);
  const withDefaults=composeRuntimeStyles({previewStyle:'A',templateStyle:'B',catalogueStyle:'C',mobileTemplateStyle:'D'});
  assert.ok(withDefaults.startsWith('ABC'));
  assert.ok(withDefaults.endsWith(SETLIST_LAYOUT_STYLE+META_PILL_STYLE+READABLE_TYPE_STYLE));
  assert.ok(withDefaults.includes('!important'),'readability floor stays the last !important layer');
});

test('trailing compatibility CSS source files are the canonical text',()=>{
  const values={SETLIST_LAYOUT_STYLE,META_PILL_STYLE,guestsChunk,lateChunk,responsiveChunk,__fixMobile,__hClip,__scrollbars,__hiddenRule,__lightboxStyle,__socialShared};
  for(const [name,file] of [['SETLIST_LAYOUT_STYLE','setlist-layout.css'],['META_PILL_STYLE','meta-pill.css'],
    ['guestsChunk','guests-chunk.css'],['lateChunk','late-chunk.css'],['responsiveChunk','responsive-chunk.css'],
    ['__fixMobile','fix-mobile.css'],['__hClip','h-clip.css'],['__scrollbars','scrollbars.css'],
    ['__hiddenRule','hidden-rule.css'],['__lightboxStyle','lightbox-style.css'],['__socialShared','social-shared.css']]){
    const fileText=readFileSync(new URL('../../studio/renderer/runtime-style/'+file,import.meta.url),'utf8');
    assert.equal(values[name],fileText);
  }
});
