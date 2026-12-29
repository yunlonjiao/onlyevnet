import {TEMPLATE_INFO} from './template-catalogue.js';
import {editor} from './01-ip-only/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
import {createIpOnlyDefaults} from './ip-only-defaults.js';
export const template01 = makeIpOnlyTemplate({
  ...TEMPLATE_INFO['01-ip-only'],
  editor,
  structureProfile:'portal',
  design:{hero:'split-title+framed-art',motif:'sticker'},
  artDirection:'international-festival',
  motionProfile:'energetic',
  recommendedFor:['单 IP ONLY','角色主题活动','同好综合活动','几百至几千人活动'],
  presentationProfile:{entryAnimation:true,entryImageKvOnly:true,ribbon:true,quickAccess:true,mobileDock:true,scrollProgress:true,floatingStickers:true,passportProgress:true,decorativeSectionOrbits:true,clearLegacyBoothStreets:true,boothStreetField:false},
  defaults:{...createIpOnlyDefaults(),heroTitle1:'BILI',heroTitle2:'BILI',heroTitle3:'ONLY'}
});
