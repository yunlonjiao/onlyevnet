import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProjectStore } from '../../studio/editor/studio-project-store.js';

function harness(overrides={}) {
  let state = { eventName: 'OLD', tickets: [{ name: 'A' }] };
  const calls = [];
  const store = createProjectStore({
    getState: () => state,
    replaceState: (next) => { state = next; calls.push(['replaceState', next]); },
    save: () => calls.push(['save']),
    send: (message) => calls.push(['send', message]),
    syncContentCounts: () => calls.push(['syncContentCounts']),
    ...overrides
  });
  return { store, calls, state: () => state };
}

test('field writes save and patch the preview without structural refresh', () => {
  const { store, calls, state } = harness();
  store.set('tickets.0.name', 'B');
  assert.equal(state().tickets[0].name, 'B');
  assert.deepEqual(calls.map(([name]) => name), ['save', 'send']);
  assert.deepEqual(calls[1][1], { type: 'OE_PATCH_FIELD', path: 'tickets.0.name', value: 'B' });
});

test('structural commit saves, replaces the full state and refreshes counts', () => {
  const { store, calls } = harness();
  store.commit();
  assert.deepEqual(calls.map(([name]) => name), ['save', 'send', 'syncContentCounts']);
  assert.equal(calls[1][1].type, 'OE_REPLACE_STATE');
});

test('replace goes through the same commit path', () => {
  const { store, calls, state } = harness();
  store.replace({ eventName: 'NEW', tickets: [] });
  assert.equal(state().eventName, 'NEW');
  assert.deepEqual(calls.map(([name]) => name), ['replaceState', 'save', 'send', 'syncContentCounts']);
});

test('update is the single-entry mutation path', () => {
  const { store, calls, state } = harness();
  store.update((next) => {
    next.eventName = 'UPDATED';
    next.tickets[0].name = 'C';
  }, {structural: false});
  assert.equal(state().eventName, 'UPDATED');
  assert.equal(state().tickets[0].name, 'C');
  assert.deepEqual(calls.map(([name]) => name), ['save', 'send']);
  assert.equal(calls[1][1].type, 'OE_REPLACE_STATE');
});

test('view exposes six owned groups without allowing runtime state into persisted fields', () => {
  const {store}=harness({
    getEditorSession:()=>({projectId:'p1',activePage:'guests',workspace:'inspect',preview:true}),
    getSyncState:()=>({cloudAvailable:true,revision:'rev-4',dirty:true,syncing:false,conflicted:false}),
    getPublication:()=>({url:'https://example.test/site',status:'live'}),
    getVisitorState:()=>({wishlist:{booths:['b1'],products:['p1']}})
  });
  const view=store.view();
  assert.equal(view.projectDocument.eventName,'OLD');
  assert.equal(view.presentation.templateId,undefined);
  assert.deepEqual(view.editorSession,{projectId:'p1',activePage:'guests',workspace:'inspect',preview:true,embedPreview:false});
  assert.deepEqual(view.syncState,{cloudAvailable:true,revision:'rev-4',dirty:true,syncing:false,conflicted:false});
  assert.deepEqual(view.publication,{url:'https://example.test/site',status:'live'});
  assert.deepEqual(view.visitorState,{wishlist:{booths:['b1'],products:['p1']}});
  assert.deepEqual(view.extras,{});
  assert.equal(Object.isFrozen(view),true);
  assert.equal(Object.isFrozen(view.projectDocument),true);
  assert.equal(Object.isFrozen(view.visitorState.wishlist.booths),true);
  assert.throws(()=>{view.projectDocument.eventName='HACKED'},TypeError);
  assert.equal(store.get('eventName'),'OLD');
});
