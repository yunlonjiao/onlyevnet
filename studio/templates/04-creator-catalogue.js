import {TEMPLATE_INFO} from './template-catalogue.js';
import {configureStarter} from './04-creator-catalogue/starter.js';
import {editor} from './04-creator-catalogue/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 04 runs on the shared IP ONLY core; its art and the page-flip web catalogue differ. */
export const template04=makeIpOnlyTemplate({
 ...TEMPLATE_INFO['04-creator-catalogue'],
  structureProfile:'catalogue',artDirection:'illustrated-catalogue',motionProfile:'catalogue',
 theme:'#ff7eb6',heroTitleColor:'#ffffff',heroTitleAccentColor:'#ff7eb6',
  presentationProfile:{entryAnimation:true,quickAccess:false,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false,catalogueBook:true,exportEntryPreview:false,clearLegacyBoothStreets:true,heroTitleInspector:false},
 studioPages:{hidden:['activities','guests','animation','booths','guide'],hiddenContent:['ribbonItems','featuredActivities','explore'],customPages:false},
  editor,
 design:{hero:'split-framed-art+title',motif:'rays-and-stars'},
  configureStarter
});
