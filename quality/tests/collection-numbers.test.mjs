import test from 'node:test';
import assert from 'node:assert/strict';
import {collectionNumbers} from '../../admin/collection.js';

test('CSV uses stable booth IDs and only unambiguous approved legacy names', () => {
  const entries = ['A','A','B','B','C','D'].map((name,id) =>
    ({id, data:{name}, status:id === 3 ? 'pending' : 'approved'}));
  const lookup = collectionNumbers([
    {id:'collect-0',name:'renamed',no:'01'}, {name:'A',no:'02'},
    {name:'B',no:'03'}, {name:'C',no:'04'}, {name:'C',no:'05'},
    {id:'collect-99',name:'D',no:'06'}
  ], entries);
  assert.deepEqual(entries.map(lookup), ['01','','03','','','']);
});
