import test from 'node:test';
import assert from 'node:assert/strict';
import {template03} from '../../v8/templates/03-creator-market.js';
import {template04} from '../../v8/templates/04-creator-catalogue.js';
import {template06} from '../../v8/templates/06-band-live.js';
import {template07} from '../../v8/templates/07-tea-party.js';
import {template08} from '../../v8/templates/08-birthday.js';
import {imageSlotConfigBaseFor} from '../../v8/editor/studio-image-slot-config.js';
import {createImageSlotController} from '../../v8/editor/studio-image-slot-controller.js';

function slot(template,path) {
  const controller=createImageSlotController({
    getFrame:()=>null,getTemplate:()=>template,getState:()=>({templateId:template.id}),
    resolveImageSlotConfig:base=>base,imageSlotConfigBaseFor
  });
  return controller.config(path,1200);
}

test('collection image sizes come from the active template',()=>{
  const path='participation.12.image';
  assert.equal(slot(template03,path).ratio,16/9);
  assert.equal(slot(template06,path).ratio,2/3);
  assert.match(slot(template06,path).ratioLabel,/2:3$/);
  assert.equal(slot(template07,path).ratio,1);
  assert.equal(slot(template07,'guests.2.image').width,1000);
  assert.equal(slot(template06,'guests.2.image').ratio,3/4);
});

test('circle fallback is scoped to the configured slots before preview loads',()=>{
  assert.equal(slot(template07,'featuredActivities.1.image').shape,'circle');
  assert.notEqual(slot(template07,'guests.0.image').shape,'circle');
  assert.equal(slot(template08,'mobileHeroImage').shape,'circle');
  assert.notEqual(slot(template06,'participation.0.image').shape,'circle');
});

test('catalogue and market retain different guide and booth controls',()=>{
  assert.ok(template04.editor.hideGuideTraffic && template04.editor.hideBoothStreet);
  assert.ok(!template03.editor.hideGuideTraffic && !template03.editor.hideBoothStreet);
  assert.ok(template04.editor.exploreTargets.includes('guide'));
  assert.ok(!template03.editor.exploreTargets.includes('guide'));
});
