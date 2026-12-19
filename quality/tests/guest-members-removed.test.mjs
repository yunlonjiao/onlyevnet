import test from 'node:test';
import assert from 'node:assert/strict';
import {IP_ONLY_CORE_CAPABILITIES} from '../../studio/templates/ip-only-core-contract.js';

test('guest members are no longer part of the shared editor contract', () => {
  assert.ok(!IP_ONLY_CORE_CAPABILITIES.guests.fields.includes('members'));
});
