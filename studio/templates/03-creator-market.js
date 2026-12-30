import {TEMPLATE_INFO} from './template-catalogue.js';
import {configureStarter} from './03-creator-market/starter.js';
import {editor} from './03-creator-market/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 03 runs on the shared IP ONLY core; only its art and the product spotlight differ.
   纯摊位同人创作展：只有摊位与制品，没有舞台/COS/自由行；街道由摊位的 street 字段聚合。 */
export const template03=makeIpOnlyTemplate({
 ...TEMPLATE_INFO['03-creator-market'],
  structureProfile:'catalogue',artDirection:'creator-portal',motionProfile:'portal',
 theme:'#00aeec',heroTitleColor:'#18191c',heroTitleAccentColor:'#00aeec',
  presentationProfile:{entryAnimation:true,quickAccess:false,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false,productSpotlight:true,streetSpotlight:true,entryImageKvOnly:true,entryAutoSkip:true,boothDetailHidePrice:true,productDirectoryLightbox:false,hideBaseTicketPrice:true,compactSponsorCard:true},
 studioPages:{hidden:['activities','guests','guide'],locked:['booths'],hiddenContent:['ribbonItems','featuredActivities'],customPages:false},
  editor,
 design:{hero:'portal-carousel+grid',motif:'feed'},
  configureStarter
});
