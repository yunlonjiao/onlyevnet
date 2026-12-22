import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {migrateDemoEventName} from '../../studio/editor/history-compat.js';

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
