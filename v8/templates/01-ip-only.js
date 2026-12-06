import {IP_ONLY_CORE_MODULES,DEFAULT_IP_ONLY_PRESENTATION_PROFILE} from './ip-only-core-contract.js';
import {createIpOnlyDefaults} from './ip-only-defaults.js';
export const template01 = {
  id:'01-ip-only',
  editor:{hideStreets:true,updatesLimit:3,heroTitleMode:'three-line',imageSlots:{heroImage:({viewportWidth})=>({label:'首页主视觉',ratio:viewportWidth<=820?0.94:812/500,ratioLabel:'与首页主视觉框一致',width:viewportWidth<=820?940:1624,height:1000,fixed:true}),'entryAnimation.kvDesktop':{label:'开屏主图',ratio:1,ratioLabel:'纪念票照片 · 1:1（与照片框一致）',width:1200,height:1200,fixed:true},'entryAnimation.kvMobile':{label:'开屏主图',ratio:1,ratioLabel:'纪念票照片 · 1:1（与照片框一致）',width:1200,height:1200,fixed:true}}},
  name:'01 · 综合活动站',
  label:'综合活动站',
  studioName:'综合活动站',
  category:'单 IP / 同好活动',
  version:'1.0.0',
  description:'综合活动站：摊位、舞台、嘉宾、活动、票务、场地图都能放，相当于把 03–08 的内容装进一套模板，适合还没定形态或多块内容混办的活动。',
  structureProfile:'portal',
  design:{hero:'split-title+framed-art',motif:'sticker'},
  artDirection:'international-festival',
  motionProfile:'energetic',
  supportedModules:[...IP_ONLY_CORE_MODULES],
  recommendedFor:['单 IP ONLY','角色主题活动','同好综合活动','几百至几千人活动'],
  notRecommendedFor:['大型综合商业展会','多 IP 综合漫展'],
  heroRenderer:'hero.portal',
  guestRenderer:'guest.grid',
  boothRenderer:'booth.cards',
  programRenderer:'program.timeline',
  newsRenderer:'news.cards',
  sponsorRenderer:'sponsor.logo-wall',
  engine:'onlyevent-studio-v8',
  renderer:'01-ip-only',
  presentationProfile:{...DEFAULT_IP_ONLY_PRESENTATION_PROFILE,entryAnimation:true,ribbon:true,quickAccess:true,mobileDock:true,scrollProgress:true,floatingStickers:true,passportProgress:true,decorativeSectionOrbits:true},
  defaults:{...createIpOnlyDefaults(),heroTitle1:'BILI',heroTitle2:'BILI',heroTitle3:'ONLY'}
};