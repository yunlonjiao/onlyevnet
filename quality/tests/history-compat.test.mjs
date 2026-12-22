import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {migrateDemoEventName,applyLoadedProjectCompatibility} from '../../studio/editor/history-compat.js';

test('history compatibility keeps demo title migration scoped to the default demo project', () => {
  const demo={eventName:'STARDUST ONLY 2026',heroTitle1:'STAR',heroTitle2:'BEAT',heroTitle3:'ONLY'};
  migrateDemoEventName(demo,'default');
  assert.equal(demo.eventName,'STARDUST ONLY');
  assert.equal(demo.heroTitle2,'DUST');
  const owned={eventName:'STARDUST ONLY 2026',heroTitle1:'STAR',heroTitle2:'BEAT',heroTitle3:'ONLY'};
  migrateDemoEventName(owned,'my-project');
  assert.deepEqual(owned,{eventName:'STARDUST ONLY 2026',heroTitle1:'STAR',heroTitle2:'BEAT',heroTitle3:'ONLY'});
});

test('editor boot and cloud bootstrap use the single history compatibility boundary', () => {
  const boot=readFileSync(new URL('../../studio/editor/studio-boot.js',import.meta.url),'utf8');
  assert.match(boot,/from '\/studio\/editor\/history-compat\.js'/);
  for(const legacy of ['studio-startup-state.js','studio-image-variants.js','studio-state-migration.js','templates/open-draft.js']){
    assert.ok(!boot.includes(legacy),'boot must not import legacy module directly: '+legacy);
  }
  const cloud=readFileSync(new URL('../../studio/editor/studio-cloud-bootstrap.js',import.meta.url),'utf8');
  assert.match(cloud,/from '\.\/history-compat\.js'/);
  assert.ok(!cloud.includes('templates/open-draft.js'));
});

test('loaded project compatibility applies the fixed migration sequence in one boundary', async () => {
  const template=(await import(new URL('../../studio/templates/05-live-poster.js',import.meta.url))).template05;
  let writes=0;
  const state={presentationProfile:{inlineNavigation:false},guests:[{attendanceNote:'legacy note'}],ribbon1:'旧公告',guide:{items:[{preset:'traffic',text:''}]}};
  const out=applyLoadedProjectCompatibility(state,{
    activeTemplate:template,projectId:'legacy',hasSavedProject:true,initialProjectName:'',
    storagePending:false,cloudBoot:{},markLocalDirty(){},writeJson(){writes++;return true},STORAGE:'legacy',
    uid:prefix=>prefix+'-id',customPageLayouts:{},guideOldPlaceholderText:{}
  });
  assert.equal(out.presentationProfile.inlineNavigation,false);
  assert.equal(out.presentationProfile.guestHome,undefined);
  assert.equal(out.guests[0].attendanceNote,undefined);
  assert.deepEqual(out.ribbonItems.map(item=>item.text),['旧公告']);
  assert.equal(out.customPagesReset,1);
  assert.equal(typeof writes,'number');
});
