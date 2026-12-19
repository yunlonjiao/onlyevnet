import {configureStarter} from './05-live-poster/starter.js';
import {editor} from './05-live-poster/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 05 runs on the shared IP ONLY core; the stage-night art, the LINE UP and the TIME TABLE differ. */
export const template05=makeIpOnlyTemplate({
 id:'05-live-poster',name:'05 · 舞台现场',label:'舞台现场',studioName:'舞台现场',
 description:'夜场舞台风格：首页先放出演嘉宾和节目表，适合乐队 Live、声优活动、演出和见面会。',
 structureProfile:'lineup',artDirection:'live-stage',motionProfile:'energetic',
 theme:'#ff3d8b',heroTitleColor:'#ffffff',heroTitleAccentColor:'#35e3ff',
 presentationProfile:{entryAnimation:false,mobileDock:false},
 studioPages:{hidden:['booths','animation','activities','guests','guide'],hiddenContent:['ribbonItems','featuredActivities','explore'],customPages:false},
  editor,
 group:'stage',
 design:{hero:'fullbleed-centered',motif:'stage-beams'},
  configureStarter
});
