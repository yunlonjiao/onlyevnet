import {TEMPLATE_INFO} from './template-catalogue.js';
import {configureStarter} from './06-band-live/starter.js';
import {editor} from './06-band-live/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 06 runs on the shared IP ONLY core; the live-house flyer art, the band list and the set times differ. */
export const template06=makeIpOnlyTemplate({
 ...TEMPLATE_INFO['06-band-live'],
  structureProfile:'lineup',artDirection:'band-live',motionProfile:'energetic',
 theme:'#ffd500',heroTitleColor:'#ffffff',heroTitleAccentColor:'#ffd500',
  presentationProfile:{ribbon:true,entryAnimation:false,mobileDock:false,inlineNavigation:true,featuredSetlistMeta:true,topScrollUsesSheet:true},
 studioPages:{hidden:['booths','animation','activities','guests','guide'],hiddenContent:['featuredActivities','explore'],customPages:false},
  editor,
 design:{hero:'split-tilted-photo',motif:'photocopy-tape'},
  configureStarter
});
