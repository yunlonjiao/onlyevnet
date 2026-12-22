import test from 'node:test';
import assert from 'node:assert/strict';
import {
  setEventStatusAuto,setEventStatusManual,setPaletteColor,clearPaletteColor,resetShareMetadata
} from '../../studio/shared/project-business-commands.js';

test('named business commands mutate only their owned fields', () => {
  const state={eventStatus:'upcoming',eventStatusMode:'manual',paletteColor:'#123456',
    seo:{ogTitle:'T',ogDescription:'D',ogImage:'I',other:'kept'},eventName:'KEEP'};
  assert.equal(setEventStatusAuto(state),state);
  assert.equal(state.eventStatusMode,'auto');
  assert.equal(state.eventStatus,'upcoming');
  setEventStatusManual(state,'live');
  assert.equal(state.eventStatusMode,'manual');
  assert.equal(state.eventStatus,'live');
  setPaletteColor(state,'#abcdef');
  assert.equal(state.paletteColor,'#abcdef');
  clearPaletteColor(state);
  assert.equal('paletteColor' in state,false);
  resetShareMetadata(state);
  assert.deepEqual(state.seo,{ogTitle:'',ogDescription:'',ogImage:'',other:'kept'});
  assert.equal(state.eventName,'KEEP');
});

test('resetShareMetadata creates a missing seo record without deleting unrelated fields', () => {
  const state={};
  resetShareMetadata(state);
  assert.deepEqual(state.seo,{ogTitle:'',ogDescription:'',ogImage:''});
});
