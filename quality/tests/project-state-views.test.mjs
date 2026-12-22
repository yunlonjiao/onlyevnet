import test from 'node:test';
import assert from 'node:assert/strict';
import {
  editorSessionView,syncStateView,publicationView,visitorStateView,
  visitorWishlistStorageKey,visitorStateFromStorage
} from '../../studio/shared/project-state-views.js';
import {visitorWishlistKey} from '../../studio/renderer/visitor-state.js';

test('state view adapters normalize only their owned runtime fields', () => {
  assert.deepEqual(editorSessionView({activePage:'guests',workspace:'inspect',preview:true,secret:'x'}),
    {projectId:'',activePage:'guests',workspace:'inspect',preview:true,embedPreview:false});
  assert.deepEqual(syncStateView({revision:'r2',dirty:true,conflicted:false,extra:'x'}),
    {cloudAvailable:false,revision:'r2',dirty:true,syncing:false,conflicted:false});
  const record={url:'https://example.test/site',status:'live'};
  const publication=publicationView(record);
  assert.deepEqual(publication,record);
  assert.notEqual(publication,record);
  assert.deepEqual(visitorStateView({wishlist:{booths:['b1'],products:['p1'],extra:1},extra:1}),
    {wishlist:{booths:['b1'],products:['p1']}});
});

test('VisitorState uses the same wishlist key and does not leak storage errors', () => {
  const state={eventName:'Only Event  Test'};
  assert.equal(visitorWishlistStorageKey(state),visitorWishlistKey(state));
  const storage={getItem:key=>key===visitorWishlistKey(state)?JSON.stringify({booths:['b1'],products:['p1']}):null};
  assert.deepEqual(visitorStateFromStorage(state,storage),{wishlist:{booths:['b1'],products:['p1']}});
  assert.deepEqual(visitorStateFromStorage(state,{getItem:()=>'{bad'}),{wishlist:{booths:[],products:[]}});
  assert.deepEqual(visitorStateFromStorage(state,null),{wishlist:{booths:[],products:[]}});
});
