import test from 'node:test';
import assert from 'node:assert/strict';
import {quickMarkup,mapLinkMarkup,communityMarkup,sponsorMarkup} from '../../studio/templates/ip-only-component-adapters.js';
import {quickMarkupRegistry,quickMarkupAdapterFor} from '../../studio/templates/component-adapters/quick-markup-registry.js';
import {mapLinkRegistry,mapLinkAdapterFor} from '../../studio/templates/component-adapters/map-link-registry.js';
import {communityMarkupRegistry,communityMarkupAdapterFor} from '../../studio/templates/component-adapters/community-markup-registry.js';
import {sponsorMarkupRegistry,sponsorMarkupAdapterFor} from '../../studio/templates/component-adapters/sponsor-markup-registry.js';

test('quick-access and map-link adapters are selected from frozen template registries', () => {
  assert.equal(Object.isFrozen(quickMarkupRegistry),true);
  assert.equal(Object.isFrozen(mapLinkRegistry),true);
  assert.deepEqual(Object.keys(quickMarkupRegistry).sort(),[
    '02-scrapbook','03-school-festival','04-museum-editorial','05-live-poster',
    '06-band-live','06-expo-catalogue','07-tea-party','08-birthday'
  ]);
  assert.deepEqual(Object.keys(mapLinkRegistry).sort(),[
    '02-scrapbook','03-creator-market','03-school-festival','04-museum-editorial','05-live-poster',
    '06-band-live','06-expo-catalogue','07-tea-party','08-birthday'
  ]);
  assert.equal(quickMarkupAdapterFor('03-creator-market'),null);
  assert.equal(mapLinkAdapterFor('01-ip-only'),null);
  assert.match(quickMarkup({state:{templateId:'06-band-live'},x:['id','tickets','票务','查看票种 →','home'],i:0,esc:s=>s}),/^<a class="bl-index"/);
  assert.match(quickMarkup({state:{templateId:'02-scrapbook'},x:['id','tickets','票务','查看票种 →','home'],i:1,esc:s=>s}),/^<a class="scrap-index-card"/);
  assert.match(mapLinkMarkup({state:{templateId:'05-live-poster'},item:{label:'入口'},index:0,field:(_p,v)=>v,esc:s=>s,target:'activities',kind:'activity',itemId:'a'}),/^<a class="ls-route-stop"/);
  assert.match(mapLinkMarkup({state:{templateId:'03-creator-market'},item:{label:'入口'},index:0,field:(_p,v)=>v,esc:s=>s,target:'activities',kind:'activity',itemId:'a'}),/^<a class="cm-map-tag"/);
  assert.equal(quickMarkup({state:{templateId:'01-ip-only'},x:['id','tickets','票务','查看票种 →','home'],i:0,esc:s=>s}),'');
  assert.equal(mapLinkMarkup({state:{templateId:'01-ip-only'},item:{label:'入口'},index:0,field:(_p,v)=>v,esc:s=>s,target:'activities',kind:'activity',itemId:'a'}),'');
});

test('community and sponsor component branches are registered per template', () => {
  assert.equal(Object.isFrozen(communityMarkupRegistry),true);
  assert.equal(Object.isFrozen(sponsorMarkupRegistry),true);
  assert.equal(Object.keys(communityMarkupRegistry).length,9);
  assert.equal(Object.keys(sponsorMarkupRegistry).length,8);
  assert.equal(communityMarkupAdapterFor('01-ip-only'),null);
  assert.equal(sponsorMarkupAdapterFor('02-scrapbook'),null);
  const community=communityMarkup({state:{templateId:'06-band-live'},x:{label:'群'},i:1,field:(_p,v)=>v,esc:s=>s,img:'<b>Q</b>',action:'<a>加入</a>'});
  assert.match(community,/^<article class="bl-follow"/);
  assert.match(community,/bl-follow-no">02/);
  const liveCommunity=communityMarkup({state:{templateId:'05-live-poster'},x:{label:'群'},i:0,field:(_p,v)=>v,esc:s=>s,img:'<b>Q</b>',action:''});
  assert.match(liveCommunity,/^<article class="live-social has-image"/);
  const sponsor=sponsorMarkup({state:{templateId:'03-creator-market'},x:{name:'赞助',level:'合作伙伴'},i:2,field:(_p,v)=>v,esc:s=>s,logo:'<i>L</i>',action:'<a>访问</a>'});
  assert.match(sponsor,/^<article class="sponsor-card cm-sponsor"/);
  const fallback=sponsorMarkup({state:{templateId:'legacy-variant'},x:{name:'赞助'},i:0,field:(_p,v)=>v,esc:s=>s,logo:'',action:''});
  assert.match(fallback,/^<article class="sponsor-card variant-sponsor legacy-variant"/);
});
