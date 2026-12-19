import {editor} from './01-ip-only/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
import {createIpOnlyDefaults} from './ip-only-defaults.js';
export const template01 = makeIpOnlyTemplate({
  id:'01-ip-only',
  editor,
  name:'01 · 综合活动站',
  label:'综合活动站',
  studioName:'综合活动站',
  description:'综合活动站：摊位、舞台、嘉宾、活动、票务、场地图都能放，相当于把 03–08 的内容装进一套模板，适合还没定形态或多块内容混办的活动。',
  structureProfile:'portal',
  design:{hero:'split-title+framed-art',motif:'sticker'},
  artDirection:'international-festival',
  motionProfile:'energetic',
  recommendedFor:['单 IP ONLY','角色主题活动','同好综合活动','几百至几千人活动'],
  presentationProfile:{entryAnimation:true,ribbon:true,quickAccess:true,mobileDock:true,scrollProgress:true,floatingStickers:true,passportProgress:true,decorativeSectionOrbits:true},
  defaults:{...createIpOnlyDefaults(),heroTitle1:'BILI',heroTitle2:'BILI',heroTitle3:'ONLY'}
});
