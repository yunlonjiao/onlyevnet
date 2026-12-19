import {configureStarter} from './03-creator-market/starter.js';
import {editor} from './03-creator-market/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 03 runs on the shared IP ONLY core; only its art and the product spotlight differ.
   纯摊位同人创作展：只有摊位与制品，没有舞台/COS/自由行；街道由摊位的 street 字段聚合。 */
export const template03=makeIpOnlyTemplate({
 id:'03-creator-market',name:'03 · 创作者集市',label:'创作者集市',studioName:'创作者集市',
 description:'首页像内容社区：一张轮换推荐图，加六件每次刷新都会变的制品，再加一条随机街道，适合社团和摊位很多的创作者集市。',
 structureProfile:'catalogue',artDirection:'creator-portal',motionProfile:'portal',
 theme:'#00aeec',heroTitleColor:'#18191c',heroTitleAccentColor:'#00aeec',
 presentationProfile:{entryAnimation:true,quickAccess:false,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false,productSpotlight:true,streetSpotlight:true},
 studioPages:{hidden:['activities','guests'],locked:['booths'],hiddenContent:['ribbonItems','featuredActivities'],customPages:false},
  editor,
 design:{hero:'portal-carousel+grid',motif:'feed'},
  configureStarter
});
