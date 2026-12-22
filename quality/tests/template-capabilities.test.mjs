import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeTemplateState} from '../../studio/editor/studio-startup-state.js';

test('visitor navigation/motion behavior is declared as template capabilities', async () => {
  const expected={
    '01-ip-only':{},'02-scrapbook':{guestHome:true},'03-creator-market':{},'04-creator-catalogue':{},
    '05-live-poster':{inlineNavigation:true},'06-band-live':{inlineNavigation:true},
    '07-tea-party':{},'08-birthday':{}
  };
  for(const [id,flags] of Object.entries(expected)){
    const mod=await import(new URL('../../studio/templates/'+id+'.js',import.meta.url));
    const profile=Object.values(mod)[0].defaults.presentationProfile||{};
    for(const flag of ['guestHome','inlineNavigation']){
      assert.equal(profile[flag]===true,flags[flag]===true,id+' '+flag);
    }
    assert.equal(profile.wideHero===true,id==='02-scrapbook',id+' wideHero');
    assert.equal(profile.quickAccessHideTickets===true,id==='02-scrapbook',id+' quickAccessHideTickets');
    assert.equal(profile.exportEntryPreview===false,id==='04-creator-catalogue',id+' exportEntryPreview');
    assert.equal(profile.entryImageKvOnly===true,id==='03-creator-market',id+' entryImageKvOnly');
    assert.equal(profile.entryAutoSkip===true,id==='03-creator-market',id+' entryAutoSkip');
    assert.equal(profile.boothDetailHidePrice===true,id==='03-creator-market',id+' boothDetailHidePrice');
    assert.equal(profile.productDirectoryLightbox===false,id==='03-creator-market',id+' productDirectoryLightbox');
    assert.equal(profile.featuredSortByTime===true,id==='05-live-poster',id+' featuredSortByTime');
    assert.equal(profile.featuredSetlistMeta===true,id==='06-band-live',id+' featuredSetlistMeta');
    assert.equal(profile.topScrollUsesSheet===true,id==='06-band-live',id+' topScrollUsesSheet');
    assert.equal(profile.featuredLimit===12,id==='08-birthday',id+' featuredLimit');
    assert.equal(profile.animationPage===false,['07-tea-party','08-birthday'].includes(id),id+' animationPage');
    assert.equal(profile.clearLegacyBoothStreets===true,['01-ip-only','02-scrapbook','04-creator-catalogue'].includes(id),id+' clearLegacyBoothStreets');
    assert.equal(profile.boothStreetField===false,['01-ip-only','02-scrapbook'].includes(id),id+' boothStreetField');
    assert.equal(profile.updatesUnlimited===true,id==='02-scrapbook',id+' updatesUnlimited');
    assert.equal(profile.hideBaseTicketPrice===true,id==='03-creator-market',id+' hideBaseTicketPrice');
    assert.equal(profile.compactSponsorCard===true,id==='03-creator-market',id+' compactSponsorCard');
    assert.equal(profile.heroTitleInspector===false,id==='04-creator-catalogue',id+' heroTitleInspector');
  }
  const runtime=readFileSync(new URL('../../studio/visitor/template-runtime.js',import.meta.url),'utf8');
  assert.doesNotMatch(runtime,/0[1-8]-[a-z]/);
  assert.match(runtime,/profile\?\.inlineNavigation===true/);
  assert.match(runtime,/profile\?\.guestHome===true/);
});

test('old saved projects inherit newly declared presentation capabilities without losing overrides', async () => {
  const template=(await import(new URL('../../studio/templates/05-live-poster.js',import.meta.url))).template05;
  const state=normalizeTemplateState({presentationProfile:{inlineNavigation:false,customFlag:'keep'}},{
    activeTemplate:template,projectId:'legacy',hasSavedProject:true,initialProjectName:'',migrateDemoEventName(){}
  });
  assert.equal(state.presentationProfile.inlineNavigation,false);
  assert.equal(state.presentationProfile.customFlag,'keep');
  const inherited=normalizeTemplateState({presentationProfile:{}},{
    activeTemplate:template,projectId:'legacy',hasSavedProject:true,initialProjectName:'',migrateDemoEventName(){}
  });
  assert.equal(inherited.presentationProfile.inlineNavigation,true);
});
