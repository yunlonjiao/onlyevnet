import test from 'node:test';
import assert from 'node:assert/strict';
import {directoryPageOnlyRequested} from '../../studio/renderer/directory-mode.js';

test('V1 page-only is the default while explicit rollback inputs still opt out',()=>{
  const previous=globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__;
  try{
    delete globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__;
    assert.equal(directoryPageOnlyRequested({dataset:{}}),true,'a fresh browser directory box uses page-only without any flag');
    globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__=false;
    assert.equal(directoryPageOnlyRequested({dataset:{}}),false,'quality tests and emergency harnesses can explicitly force full DOM');
    assert.equal(directoryPageOnlyRequested({dataset:{directoryPageOnly:'1'}}),true,'a node already rendered page-only is never downgraded');
    globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__=true;
    assert.equal(directoryPageOnlyRequested({dataset:{}}),true);
  }finally{
    if(previous===undefined)delete globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__;
    else globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__=previous;
  }
});
