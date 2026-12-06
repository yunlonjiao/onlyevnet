import test from 'node:test';
import assert from 'node:assert/strict';
import {imageTwinPath,mirrorImageIfEmpty,clearImageTwin,migrateDeviceImageTwins} from '../../v8/editor/studio-image-variants.js';

test('device-specific image paths have a twin', () => {
  assert.equal(imageTwinPath('heroImage'),'mobileHeroImage');
  assert.equal(imageTwinPath('mobileHeroImage'),'heroImage');
  assert.equal(imageTwinPath('entryAnimation.kvDesktop'),'entryAnimation.kvMobile');
  assert.equal(imageTwinPath('entryAnimation.kvMobile'),'entryAnimation.kvDesktop');
  assert.equal(imageTwinPath('tickets.0.image'),'');
});

test('mirror fills only an empty twin', () => {
  const state={heroImage:'',mobileHeroImage:'',entryAnimation:{kvDesktop:'',kvMobile:''}};
  state.heroImage='photo';
  assert.equal(mirrorImageIfEmpty(state,'heroImage','photo'),'mobileHeroImage');
  assert.equal(state.mobileHeroImage,'photo');
  assert.equal(mirrorImageIfEmpty(state,'mobileHeroImage','other'),'');
  assert.equal(state.heroImage,'photo');
  assert.equal(mirrorImageIfEmpty(state,'entryAnimation.kvMobile','portrait'),'entryAnimation.kvDesktop');
  assert.equal(state.entryAnimation.kvDesktop,'portrait');
});

test('clear removes the twin only when it still matches', () => {
  const state={heroImage:'same',mobileHeroImage:'same'};
  assert.equal(clearImageTwin(state,'heroImage','same'),'mobileHeroImage');
  assert.equal(state.mobileHeroImage,'');
  const separate={heroImage:'desktop',mobileHeroImage:'mobile'};
  assert.equal(clearImageTwin(separate,'heroImage','desktop'),'');
  assert.equal(separate.mobileHeroImage,'mobile');
});

test('existing one-sided images backfill the other side', () => {
  const state={heroImage:'',mobileHeroImage:'phone',entryAnimation:{kvDesktop:'',kvMobile:'ticket'}};
  assert.equal(migrateDeviceImageTwins(state),true);
  assert.equal(state.heroImage,'phone');
  assert.equal(state.entryAnimation.kvDesktop,'ticket');
  assert.equal(migrateDeviceImageTwins(state),false);
});

test('guest desktop and mobile images stay independent', () => {
  assert.equal(imageTwinPath('guests.0.image'),'');
  assert.equal(imageTwinPath('guests.0.mobileImage'),'');
  const state={guests:[{image:'desktop',mobileImage:'mobile'}]};
  assert.equal(mirrorImageIfEmpty(state,'guests.0.image','replacement'),'');
  assert.equal(state.guests[0].image,'desktop');
  assert.equal(state.guests[0].mobileImage,'mobile');
  assert.equal(clearImageTwin(state,'guests.0.image','desktop'),'');
  assert.equal(state.guests[0].mobileImage,'mobile');
  state.guests[0].image='new-desktop';
  assert.equal(state.guests[0].mobileImage,'mobile');
  migrateDeviceImageTwins(state);
  assert.equal(state.guests[0].mobileImage,'mobile');
});
