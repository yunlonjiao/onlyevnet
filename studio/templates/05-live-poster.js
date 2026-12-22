import {TEMPLATE_INFO} from './template-catalogue.js';
import {configureStarter} from './05-live-poster/starter.js';
import {editor} from './05-live-poster/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 05 runs on the shared IP ONLY core; the stage-night art, the LINE UP and the TIME TABLE differ. */
export const template05=makeIpOnlyTemplate({
 ...TEMPLATE_INFO['05-live-poster'],
  structureProfile:'lineup',artDirection:'live-stage',motionProfile:'energetic',
 theme:'#ff3d8b',heroTitleColor:'#ffffff',heroTitleAccentColor:'#35e3ff',
  presentationProfile:{entryAnimation:false,mobileDock:false,inlineNavigation:true,featuredSortByTime:true},
 studioPages:{hidden:['booths','animation','activities','guests','guide'],hiddenContent:['ribbonItems','featuredActivities','explore'],customPages:false},
  editor,
 design:{hero:'fullbleed-centered',motif:'stage-beams'},
  configureStarter
});
