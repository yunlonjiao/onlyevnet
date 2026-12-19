import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrashClock} from '../../admin/trash-clock.js';

const day=86400000;
const deletedAt='2026-01-01T00:00:00.000Z';
const iso=days=>new Date(Date.parse(deletedAt)+days*day).toISOString();

test('cloud countdown follows server time and the current deletion',t=>{
  let elapsed=100;
  const clock=createTrashClock(p=>p.cloudProjectId,()=>elapsed);
  const item={cloudProjectId:'remote',deletedAt};
  assert.equal(clock.daysLeft(item),null);
  clock.record('remote',{deletedAt,expiresAt:iso(30),serverTime:iso(15)});
  const now=t.mock.method(Date,'now',()=>Date.parse(iso(90)));
  assert.equal(clock.daysLeft(item),15);
  now.mock.mockImplementation(()=>Date.parse(iso(-90)));
  assert.equal(clock.daysLeft(item),15);
  elapsed+=15*day-1;
  assert.equal(clock.daysLeft(item),1);
  elapsed++;
  assert.equal(clock.daysLeft(item),0);
  assert.equal(clock.daysLeft({...item,deletedAt:iso(31)}),null);
});

test('local projects use device time within the 30 day window',t=>{
  const clock=createTrashClock(()=>'');
  t.mock.method(Date,'now',()=>Date.parse(iso(30)));
  assert.equal(clock.daysLeft({deletedAt}),0);
  assert.equal(clock.daysLeft({deletedAt:iso(1)}),1);
  assert.equal(clock.daysLeft({deletedAt:iso(31)}),30);
  assert.equal(clock.daysLeft({deletedAt:'invalid'}),30);
});
