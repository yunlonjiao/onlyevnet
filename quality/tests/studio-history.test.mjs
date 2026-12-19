import test from 'node:test';
import assert from 'node:assert/strict';
import {createStudioHistory} from '../../studio/editor/studio-history.js';

test('history keeps undo/redo while bounding snapshot memory', () => {
  const changes = [];
  const history = createStudioHistory({limit:80, maxBytes:2500, onChange: s => changes.push(s)});
  let state = {step: 0, payload: 'x'.repeat(200)};
  for (let step = 1; step <= 30; step++) {
    history.checkpoint(state);
    state = {step, payload: 'x'.repeat(200)};
  }
  assert.equal(history.canUndo, true);
  assert.ok(history.bytes <= 2500 || history.bytes < 400);
  const previous = history.undo(state);
  assert.equal(previous.step, 29);
  assert.equal(history.canRedo, true);
  const restored = history.redo(previous);
  assert.equal(restored.step, 30);
  assert.ok(changes.length > 0);
});

test('history clears redo when a new checkpoint arrives', () => {
  const history = createStudioHistory({limit:10});
  const first = {value: 1};
  history.checkpoint(first);
  const second = {value: 2};
  assert.equal(history.undo(second).value, 1);
  assert.equal(history.canRedo, true);
  history.checkpoint(second);
  assert.equal(history.canRedo, false);
});
