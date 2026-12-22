import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quickMarkup,mapLinkMarkup,communityMarkup,sponsorMarkup,updateMarkup,guideMarkup,boothMarkup,productMarkup,ticketMarkup,guestMarkup,scheduleMarkup,activityMarkup} from '../../studio/templates/ip-only-component-adapters.js';
import {quickMarkupRegistry,quickMarkupAdapterFor} from '../../studio/templates/component-adapters/quick-markup-registry.js';
import {mapLinkRegistry,mapLinkAdapterFor} from '../../studio/templates/component-adapters/map-link-registry.js';
import {communityMarkupRegistry,communityMarkupAdapterFor} from '../../studio/templates/component-adapters/community-markup-registry.js';
import {sponsorMarkupRegistry,sponsorMarkupAdapterFor} from '../../studio/templates/component-adapters/sponsor-markup-registry.js';
import {updateMarkupRegistry,updateMarkupAdapterFor} from '../../studio/templates/component-adapters/update-markup-registry.js';
import {guideMarkupRegistry,guideMarkupAdapterFor} from '../../studio/templates/component-adapters/guide-markup-registry.js';
import {boothMarkupRegistry,boothMarkupAdapterFor} from '../../studio/templates/component-adapters/booth-markup-registry.js';
import {productMarkupRegistry,productMarkupAdapterFor} from '../../studio/templates/component-adapters/product-markup-registry.js';
import {ticketMarkupRegistry,ticketMarkupAdapterFor} from '../../studio/templates/component-adapters/ticket-markup-registry.js';
import {guestMarkupRegistry,guestMarkupAdapterFor} from '../../studio/templates/component-adapters/guest-markup-registry.js';
import {scheduleMarkupRegistry,scheduleMarkupAdapterFor} from '../../studio/templates/component-adapters/schedule-markup-registry.js';
import {activityMarkupRegistry,activityMarkupAdapterFor} from '../../studio/templates/component-adapters/activity-markup-registry.js';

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

test('update and guide component branches are registered per template', () => {
  assert.equal(Object.isFrozen(updateMarkupRegistry),true);
  assert.equal(Object.isFrozen(guideMarkupRegistry),true);
  assert.equal(Object.keys(updateMarkupRegistry).length,9);
  assert.equal(Object.keys(guideMarkupRegistry).length,10);
  assert.equal(updateMarkupAdapterFor('01-ip-only'),null);
  assert.equal(guideMarkupAdapterFor('01-ip-only'),null);
  const esc=s=>s;
  const update=updateMarkup({state:{templateId:'05-live-poster'},u:{title:'公告',date:'12/22'},i:3,field:(_p,v)=>v,esc,target:'activities',mode:'page'});
  assert.match(update,/^<a class="live-update"/);
  assert.match(update,/<span>04<\/span>/);
  const guide=guideMarkup({state:{templateId:'03-creator-market'},x:{title:'规则',text:'说明'},i:1,field:(_p,v)=>v,esc,image:'<img>',navigation:'<nav>',preset:'traffic',kindLabel:{traffic:'交通'},scope:'home'});
  assert.match(guide,/^<article class="cm-guide"/);
  assert.match(guide,/<div class="cm-guide-icon">02<\/div>/);
  const legacy=guideMarkup({state:{templateId:'legacy-variant'},x:{title:'规则',text:'说明'},i:1,field:(_p,v)=>v,esc,image:'<img>',navigation:'<nav>',preset:'traffic',kindLabel:{traffic:'交通'},scope:'home'});
  assert.match(legacy,/^<article class="kimetsu-guide"/);
});

test('booth and product component branches are registered per template', () => {
  assert.equal(Object.isFrozen(boothMarkupRegistry),true);
  assert.equal(Object.isFrozen(productMarkupRegistry),true);
  assert.equal(Object.keys(boothMarkupRegistry).length,6);
  assert.equal(Object.keys(productMarkupRegistry).length,6);
  assert.equal(boothMarkupAdapterFor('01-ip-only'),null);
  assert.equal(productMarkupAdapterFor('01-ip-only'),null);
  const booth=boothMarkup({state:{templateId:'03-creator-market'},b:{id:'b1',name:'社团',no:'A01',type:'插画',intro:'介绍'},i:0,field:(_p,v)=>v,esc:s=>s,logo:'<img>',fav:false,search:'社团',productCount:2});
  assert.match(booth,/^<article class="cm-booth"/);
  assert.match(booth,/data-view-booth-products="b1"/);
  const product=productMarkup({state:{templateId:'06-expo-catalogue'},b:{id:'b1',no:'A01',name:'社团'},p:{id:'p1',name:'制品',tag:'新品',price:'¥10'},i:0,j:2,field:(_p,v)=>v,esc:s=>s,img:'<img>',wished:false,search:'制品'});
  assert.match(product,/^<article class="expo-product-row"/);
  assert.match(product,/<span>G-03<\/span>/);
  const base=boothMarkup({state:{templateId:'01-ip-only'},b:{id:'b1',name:'社团'},i:0,field:(_p,v)=>v,esc:s=>s,logo:'',fav:false,search:'',productCount:0});
  assert.equal(base,'');
});

test('ticket and guest component branches are registered per template', () => {
  assert.equal(Object.isFrozen(ticketMarkupRegistry),true);
  assert.equal(Object.isFrozen(guestMarkupRegistry),true);
  assert.equal(Object.keys(ticketMarkupRegistry).length,9);
  assert.equal(Object.keys(guestMarkupRegistry).length,8);
  assert.equal(ticketMarkupAdapterFor('01-ip-only'),null);
  assert.equal(guestMarkupAdapterFor('01-ip-only'),null);
  const esc=s=>s,field=(_p,v)=>v;
  const ticket=ticketMarkup({state:{templateId:'03-creator-market'},x:{name:'入场票',price:'¥88',gift:'特典',note:'说明'},i:0,field,esc,image:'<img>'});
  assert.match(ticket,/^<article class="ticket cm-ticket"/);
  assert.match(ticket,/cm-ticket-badge/);
  const scrap=ticketMarkup({state:{templateId:'02-scrapbook'},x:{name:'入场票',price:'¥88',gift:'特典',note:'说明'},i:2,field,esc,image:'<img>'});
  assert.match(scrap,/^<article class="ticket scrap-pass"/);
  assert.match(scrap,/journey-seal-ring-2/);
  const guest=guestMarkup({state:{templateId:'06-band-live'},g:{id:'g1',name:'嘉宾',role:'主唱'},i:1,field,esc,img:'<img>',related:'',worksBlock:'',introBlock:'',social:'',guestType:'person'});
  assert.match(guest,/^<article class="bl-band guest-type-person"/);
  assert.match(guest,/bl-band-no">02/);
  const fallback=guestMarkup({state:{templateId:'legacy-variant'},g:{id:'g1',name:'嘉宾'},i:0,field,esc,img:'',related:'',worksBlock:'',introBlock:'',social:'',guestType:'person'});
  assert.match(fallback,/^<article class="kimetsu-person guest-type-person"/);
});

test('schedule and activity component branches are registered per template', () => {
  assert.equal(Object.isFrozen(scheduleMarkupRegistry),true);
  assert.equal(Object.isFrozen(activityMarkupRegistry),true);
  assert.equal(Object.keys(scheduleMarkupRegistry).length,8);
  assert.equal(Object.keys(activityMarkupRegistry).length,8);
  assert.equal(scheduleMarkupAdapterFor('01-ip-only'),null);
  assert.equal(activityMarkupAdapterFor('01-ip-only'),null);
  const esc=s=>s,field=(_p,v)=>v;
  const schedule=scheduleMarkup({state:{templateId:'06-band-live',participation:[]},x:{id:'s1',title:'演出',time:'12:00',endTime:'13:00',setlist:'《A》'},i:1,field,esc,day:'DAY 1',area:'MAIN',endTime:'13:00',guestHtml:'',planLink:'',reg:''});
  assert.match(schedule,/^<article class="bl-set"/);
  assert.match(schedule,/bl-setlist/);
  const activity=activityMarkup({state:{templateId:'05-live-poster'},x:{id:'a1',title:'活动',time:'12:00',setlist:'《A》'},i:0,field,esc,image:'<img>',scheduleInfo:'',venueInfo:'',guestHtml:'',action:'',modules:[],type:'general',typeLabel:'活动'});
  assert.match(activity,/^<article class="live-activity"/);
  assert.ok(activity.includes('《A》'));
  const fallback=activityMarkup({state:{templateId:'legacy-variant'},x:{id:'a1',title:'活动'},i:0,field,esc,image:'',scheduleInfo:'',venueInfo:'',guestHtml:'',action:'',modules:[],type:'general',typeLabel:'活动'});
  assert.match(fallback,/^<article class="kimetsu-activity"/);
  const adapterSource=readFileSync(new URL('../../studio/templates/ip-only-component-adapters.js',import.meta.url),'utf8');
  assert.ok(!adapterSource.includes('if(id==='),'all component branches should dispatch via registries');
});
