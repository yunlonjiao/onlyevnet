import {configureStarter} from './04-creator-catalogue/starter.js';
import {editor} from './04-creator-catalogue/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 04 runs on the shared IP ONLY core; its art and the page-flip web catalogue differ. */
export const template04=makeIpOnlyTemplate({
 id:'04-creator-catalogue',name:'04 · 创作者场刊',label:'创作者场刊',studioName:'创作者场刊',
 description:'把活动做成一本能翻页的电子场刊：插画封面，社团按摊位号排好，适合同人展。',
 structureProfile:'catalogue',artDirection:'illustrated-catalogue',motionProfile:'catalogue',
 theme:'#ff7eb6',heroTitleColor:'#ffffff',heroTitleAccentColor:'#ff7eb6',
 presentationProfile:{entryAnimation:true,quickAccess:false,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false,catalogueBook:true},
 studioPages:{hidden:['activities','guests','animation','booths','guide'],hiddenContent:['ribbonItems','featuredActivities','explore'],customPages:false},
  editor,
 design:{hero:'split-framed-art+title',motif:'rays-and-stars'},
  configureStarter
});
