import {IP_ONLY_CORE_MODULES,DEFAULT_IP_ONLY_PRESENTATION_PROFILE} from './ip-only-core-contract.js';
import {createIpOnlyDefaults} from './ip-only-defaults.js';
/** @param {{id:string, name:string, label:string, description:string, structureProfile:string, artDirection:string, motionProfile:string, theme?:string, heroTitleColor?:string, heroTitleAccentColor?:string, studioName?:string, presentationProfile?:Record<string, boolean|number>, studioPages?:{locked?:string[], hidden?:string[], hiddenContent?:string[], customPages?:boolean}, group?:string, design?:unknown, recommendedFor?:string[], defaults?:ReturnType<typeof createIpOnlyDefaults>, configureStarter?:(defaults:any)=>void, editor?:Record<string, unknown>}} options */
export function makeIpOnlyTemplate({
  id,name,label,description,structureProfile,artDirection,motionProfile,
  theme,heroTitleColor,heroTitleAccentColor,studioName,presentationProfile={},
  studioPages={hidden:[],customPages:true},editor={},group,design,recommendedFor,defaults:initialDefaults,configureStarter
}){
  const defaults=initialDefaults ?? createIpOnlyDefaults();
  const resolvedPresentation={...DEFAULT_IP_ONLY_PRESENTATION_PROFILE,...presentationProfile,...(defaults.presentationProfile||{})};
  defaults.presentationProfile=resolvedPresentation;
  if (!initialDefaults) {
    defaults.templateId=id;
    if(defaults.entryAnimation)defaults.entryAnimation.enabled=!!resolvedPresentation.entryAnimation;
    defaults.modules={...(defaults.modules||{}),ribbon:!!resolvedPresentation.ribbon};
    if(theme)defaults.theme=theme;
    if(heroTitleColor)defaults.heroTitleColor=heroTitleColor;
    if(heroTitleAccentColor)defaults.heroTitleAccentColor=heroTitleAccentColor;
  }
  configureStarter?.(defaults);
  return {
    id,name,label,studioName,group,design,category:'单 IP / 同好活动',version:'1.0.0',
    description,
    structureProfile,
    artDirection,
    motionProfile,
    supportedModules:[...IP_ONLY_CORE_MODULES],
    recommendedFor:recommendedFor ?? ['单 IP ONLY','角色主题活动','作品周年活动','几百至几千人同好活动'],
    notRecommendedFor:['大型综合商业展会','多 IP 综合漫展'],
    heroRenderer:'hero.'+structureProfile,
    guestRenderer:'guest.'+(structureProfile==='editorial'?'editorial-index':structureProfile==='lineup'?'horizontal':structureProfile==='immersive'?'fullscreen':'grid'),
    boothRenderer:'booth.'+(structureProfile==='catalogue'?'directory':'cards'),
    programRenderer:'program.'+(structureProfile==='lineup'?'stage-board':structureProfile==='catalogue'?'compact-list':'timeline'),
    newsRenderer:'news.'+(structureProfile==='editorial'?'editorial':structureProfile==='catalogue'?'list':'cards'),
    sponsorRenderer:'sponsor.'+(structureProfile==='catalogue'?'tiered':'logo-wall'),
    engine:'onlyevent-studio-v8',
    renderer:id,
    previewFallbackTemplateId:'08-birthday',
    presentationProfile:resolvedPresentation,
    studioPages,
    editor,
    defaults
  };
}
