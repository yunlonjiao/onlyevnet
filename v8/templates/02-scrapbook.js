import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
export const template02=makeIpOnlyTemplate({
 id:'02-scrapbook',name:'02 · 同人 ONLY 会场',label:'同人 ONLY 会场',studioName:'同人 ONLY 会场',
 description:'同人 ONLY 会场：拼贴手账的排版，装完整的 ONLY 展——摊位、COS、现场活动和嘉宾都能放，适合围绕一部作品或角色办的同好活动。',
 structureProfile:'editorial',artDirection:'travel-editorial',motionProfile:'editorial',
 theme:'#a7dce5',heroTitleColor:'#263e4b',heroTitleAccentColor:'#d76970',
 presentationProfile:{entryAnimation:true,quickAccess:true,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false},
 editor:{hideStreets:true,homeContent:[{tool:'basic',label:'基本信息'},{tool:'lifecycle',label:'活动状态'},{tool:'hero',label:'主视觉'},{tool:'intro',label:'活动简介'},{collection:'updates',label:'重要更新'},{collection:'featuredActivities',label:'活动精选'},{collection:'tickets',label:'票务'},{tool:'map',label:'场地图'},{collection:'explore',label:'继续探索'},{collection:'guests',label:'嘉宾阵容'},{collection:'socialLinks',label:'社群'},{collection:'sponsors',label:'赞助'}],homeContentMode:'scrapbook',hideGuestToggle:true,heroTitleMode:"travel",taglineMode:"travel",homeMapImage:true,entryAnimationMedia:false,imageSlots:{heroImage:{label:"首页全屏 KV",ratio:1.7777777777777777,ratioLabel:"全屏主视觉 · 1920 × 1080",width:1920,height:1080,fixed:true},mobileHeroImage:{label:"主视觉",ratio:0.75,ratioLabel:"标准海报 · 比例 3:4",width:1080,height:1440,fixed:true}}},design:{hero:'journal-scene',motif:'scrapbook-paper'}
});