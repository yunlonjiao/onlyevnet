import {TEMPLATE_INFO} from './template-catalogue.js';
import {configureStarter} from './07-tea-party/starter.js';
import {editor} from './07-tea-party/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 06 runs on the shared IP ONLY core; the invitation-card art and the activity-first home differ. */
export const template07=makeIpOnlyTemplate({
 ...TEMPLATE_INFO['07-tea-party'],
  structureProfile:'invitation',artDirection:'tea-party',motionProfile:'gentle',
 theme:'#f08fa8',heroTitleColor:'#5a3d3a',heroTitleAccentColor:'#f08fa8',
 presentationProfile:{entryAnimation:false,mobileDock:true,animationPage:false},
 studioPages:{hidden:['booths','animation'],hiddenContent:['explore','ribbonItems','featuredActivities'],customPages:false},
  editor,
 design:{hero:'invitation-card+round-photo',motif:'lace-dots'},
  configureStarter
});
