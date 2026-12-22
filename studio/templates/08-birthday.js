import {TEMPLATE_INFO} from './template-catalogue.js';
import {configureStarter} from './08-birthday/starter.js';
import {editor} from './08-birthday/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 08 runs on the shared IP ONLY core; the birthday-card art and the support-first home differ. */
export const template08=makeIpOnlyTemplate({
 ...TEMPLATE_INFO['08-birthday'],
  structureProfile:'invitation',artDirection:'birthday-card',motionProfile:'gentle',
 theme:'#ff8fb8',heroTitleColor:'#4a3358',heroTitleAccentColor:'#ff8fb8',
 presentationProfile:{entryAnimation:false,mobileDock:true,featuredLimit:12,animationPage:false},
 studioPages:{hidden:['booths','animation'],hiddenContent:['ribbonItems','explore'],customPages:false},
  editor,
 design:{hero:'saturated-block+polaroid',motif:'confetti-scallop'},
  configureStarter
});
