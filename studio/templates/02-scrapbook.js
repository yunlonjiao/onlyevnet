import {editor} from './02-scrapbook/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
export const template02=makeIpOnlyTemplate({
 id:'02-scrapbook',name:'02 · 同人 ONLY 会场',label:'同人 ONLY 会场',studioName:'同人 ONLY 会场',
 description:'同人 ONLY 会场：拼贴手账的排版，装完整的 ONLY 展——摊位、COS、现场活动和嘉宾都能放，适合围绕一部作品或角色办的同好活动。',
 structureProfile:'editorial',artDirection:'travel-editorial',motionProfile:'editorial',
 theme:'#a7dce5',heroTitleColor:'#263e4b',heroTitleAccentColor:'#d76970',
 presentationProfile:{entryAnimation:true,quickAccess:true,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false},
  editor,
 design:{hero:'journal-scene',motif:'scrapbook-paper'}
});