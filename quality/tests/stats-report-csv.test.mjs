import test from 'node:test';
import assert from 'node:assert/strict';
import {buildStatsCsv} from '../../admin/stats.js';

test('organizer stats CSV includes PV totals, daily trend, sources, devices, click heat and escapes cells',()=>{
  const csv=buildStatsCsv({today:3,last7:9,last30:12,total:42,days:[{day:'2026-12-25',views:8},{day:'2026-12-26',views:4}],channels:[{channel:'wechat',views:5}],devices:[{device:'mobile',views:7},{device:'desktop',views:5}],clicks:{booth:[{label:'社团 A, "特别"',views:3}],product:[{label:'制品一',views:2}],ticket:[{label:'购票链接',views:1}]}},{projectName:'冬幕同人展',generatedAt:'2026-12-26T00:00:00.000Z'});
  assert.ok(csv.startsWith('\ufeff'));assert.match(csv,/OnlyEvent 数据统计报告/);assert.match(csv,/PV/);assert.match(csv,/冬幕同人展/);assert.ok(csv.includes('"2026-12-25","8"'));assert.ok(csv.includes('"wechat","5"'));assert.ok(csv.includes('"直接访问","7"'));assert.ok(csv.includes('"手机","7"'));assert.ok(csv.includes('"社团 A, ""特别""","社团","3"'));assert.ok(csv.includes('"购票链接","购票链接","1"'));assert.ok(csv.endsWith('\r\n'));
  assert.ok(csv.includes('"昨天","8"'));assert.ok(csv.includes('"今天","3"'));
});
