import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
import {template03} from './03-creator-market.js';
/* Template 04 runs on the shared IP ONLY core; its art and the page-flip web catalogue differ. */
export const template04=makeIpOnlyTemplate({
 id:'04-creator-catalogue',name:'04 · 创作者场刊',label:'创作者场刊',studioName:'创作者场刊',
 description:'把活动做成一本能翻页的电子场刊：插画封面，社团按摊位号排好，适合同人展。',
 structureProfile:'catalogue',artDirection:'illustrated-catalogue',motionProfile:'catalogue',
 theme:'#ff7eb6',heroTitleColor:'#ffffff',heroTitleAccentColor:'#ff7eb6',
 presentationProfile:{entryAnimation:true,quickAccess:false,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false,catalogueBook:true},
 studioPages:{hidden:['activities','guests','animation','booths','guide'],hiddenContent:['ribbonItems','featuredActivities','explore'],customPages:false},
 editor:{
  hideBoothStreet:true,
  hideGuideTraffic:true,
  exploreTargets:['top','tickets','booths','map-home','guide','community'],
  hideStreets:true,guideLabel:"创作展指南",hiddenCollections:["explore"],bookHeroCrop:true,entryAnimationMode:'book',imageSlots:{heroImage:{label:"封面图",ratio:0.7142857142857143,ratioLabel:"封面 KV · 比例 5:7（贴合书页）",width:1000,height:1400,fixed:true},'venueMap.image':{label:"场地图 · 画册内页",ratio:.72,ratioLabel:"画册内页 · 比例 约 1:1.39",width:900,height:1250,fixed:true}},homeContent:[{tool:'basic',label:'基本信息'},{tool:'cover',label:'封面图'},{tool:'lifecycle',label:'活动状态'},{collection:'updates',label:'最新公告'},{collection:'tickets',label:'入场票'},{tool:'map',label:'场地图'},{collection:'booths',label:'参展社团与制品'},{tool:'traffic',label:'交通到达'},{collection:'guide',label:'入场与须知'},{collection:'socialLinks',label:'社群'},{collection:'sponsors',label:'赞助'}]},
 design:{hero:'split-framed-art+title',motif:'rays-and-stars'}
});
// Same creator-fair starter content as 03; only the presentation differs.
const d=template04.defaults,base=structuredClone(template03.defaults);
for(const key of ['tagline','modules','tickets','booths','venueMap','updates','socialLinks','featuredActivities'])d[key]=base[key];
d.tagline='翻开电子场刊，找到你想去的每一个社团。';
d.modules={...(d.modules||{}),explore:false};
