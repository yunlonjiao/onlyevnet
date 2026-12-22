import test from 'node:test';
import assert from 'node:assert/strict';
import {migrateProjectState} from '../../studio/editor/history-compat.js';
import {template01} from '../../studio/templates/01-ip-only.js';
import {GUIDE_OLD_PLACEHOLDER_TEXT,CUSTOM_PAGE_LAYOUTS} from '../../studio/editor/studio-constants.js';

const uid=prefix=>prefix+'-id';
function migrate(state){
  return migrateProjectState({state,template:template01,storageKey:'legacy-store',writeJson:()=>{},uid,
    customPageLayouts:CUSTOM_PAGE_LAYOUTS,guideOldPlaceholderText:GUIDE_OLD_PLACEHOLDER_TEXT});
}

test('legacy saved projects recover without deleting user content',()=>{
  const state={
    ribbon1:'旧公告 A',ribbon3:'旧公告 B',modules:{stage:false,passport:false},
    guide:{items:[{preset:'traffic',text:GUIDE_OLD_PLACEHOLDER_TEXT.traffic}]},
    customPages:[{preset:'photoStudio',title:' 旧专题 ',intro:'第一段  \n\n\n第二段',items:[{title:' 条目 ',text:'条目  \n\n\n正文'}]}],
    venueMap:{links:[{label:'活动日程',target:'participation'},{label:'COS区',target:'guide'},{label:'继续探索',target:'unknown'}]},
    participation:[{id:'p1',preset:'stage',meta:'主舞台 · 10:00',title:'舞台节目',featured:false}],
    guests:[{id:'g1',name:'嘉宾',socialUrl:'https://example.test/guest',socialLabel:'旧标签'}],
    events:['保留的用户字段'],
    eventName:'用户活动'
  };
  const out=migrate(state);
  assert.equal(out,state);
  assert.equal(out.eventName,'用户活动');
  assert.deepEqual(out.events,['保留的用户字段']);
  assert.deepEqual(out.ribbonItems.map(x=>x.text),['旧公告 A','旧公告 B']);
  assert.equal('ribbon1' in out,false);
  assert.equal('passport' in out.modules,false);
  assert.equal(out.modules.activities,false,'legacy stage module is migrated to activities');
  assert.equal('stage' in out.modules,false);
  assert.ok(out.guide.items[0].text,'old placeholder guide text is re-seeded');
  assert.equal(out.guideSeedVersion,1);
  assert.equal(out.customPages[0].preset,'custom');
  assert.equal(out.customPages[0].intro,'第一段\n\n第二段');
  assert.equal(out.customPages[0].items[0].title,'条目');
  assert.equal(out.customPages[0].items[0].text,'条目\n\n正文');
  assert.equal(out.guests[0].socialLinks[0].url,'https://example.test/guest');
  assert.equal('socialUrl' in out.guests[0],false);
  assert.equal('socialLabel' in out.guests[0],false);
  assert.equal(out.participation[0].area,'主舞台');
  assert.equal(out.participation[0].meta,'10:00');
  assert.equal(out.venueMap.links.some(link=>link.target==='participation'),false);
  assert.equal(out.venueMap.links.some(link=>link.label==='COS区'),false);
  assert.equal(out.venueMap.links.length,2);
});

test('migration is repeatable and does not rewrite already-normalized content',()=>{
  const first=migrate({
    guide:{items:[{preset:'traffic',text:'用户自写指南'}]},guideSeedVersion:1,
    ribbonItems:[{id:'rb1',text:'保留公告'}],
    customPages:[{id:'cp1',preset:'custom',title:'专题',intro:'第一段\n\n第二段',items:[{title:'条目',text:'正文'}]}],
    venueMap:{links:[{id:'ml1',label:'继续探索',target:'activities'}]},
    participation:[{id:'p1',preset:'stage',area:'主舞台',meta:'10:00',title:'节目'}],
    guests:[{id:'g1',name:'嘉宾',guestType:'person',socialLinks:[{id:'gl1',url:'https://example.test/guest'}]}]
  });
  const second=migrate(structuredClone(first));
  assert.deepEqual(second.ribbonItems,first.ribbonItems);
  assert.equal(second.guide.items[0].text,'用户自写指南');
  assert.equal(second.customPages[0].intro,'第一段\n\n第二段');
  assert.equal(second.participation[0].area,'主舞台');
  assert.equal(second.participation[0].meta,'10:00');
  assert.deepEqual(second.guests[0].socialLinks,first.guests[0].socialLinks);
});
