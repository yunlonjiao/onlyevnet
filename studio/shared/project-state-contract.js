// 17A field ownership contract. Existing callers still hold one flat project
// object; this module makes the ownership explicit so new fields cannot silently
// join the wrong concern, and gives new code a split/assemble view to migrate to.
export const PROJECT_DOCUMENT_KEYS=Object.freeze([
  'activityPresetVersion','booths','customPages','customPagesReset','date','edition','eventEndDateTime','eventName','eventStartDateTime','eventStatus',
  'eventStatusMode','featuredActivities','freewalk','guests','guide','itasha','location','modules',
  'navigationUrl','participation','projectId','ribbonItems','schedule','socialLinks','sponsors','tagline',
  'ticketLinkLabel','ticketUrl','tickets','updates','venueMap','guideSeedVersion','guestSeedVersion','guestTypeVersion',
  'highlights','streetOrder','streets'
]);
export const PRESENTATION_KEYS=Object.freeze([
  'entryAnimation','heroFocalDesktop','heroFocalMobile','heroImage','heroTitle1','heroTitle2','heroTitle3',
  'heroDisplayMode','heroTitleAccentColor','heroTitleColor','heroTitleSize','mobileHeroImage','paletteColor',
  'presentationProfile','seo','sticker1','sticker2','sticker3','templateAppearance','templateId','theme'
]);
export const SEPARATE_STATE_GROUPS=Object.freeze(['editorSession','syncState','publication','visitorState']);
// Known legacy aliases kept for old projects; normalize before public snapshots.
export const LEGACY_PROJECT_KEYS=Object.freeze(['ribbon1','ribbon2','ribbon3','ribbon4']);
export const VISITOR_PUBLIC_GROUPS=Object.freeze(['projectDocument','presentation']);

export function splitProjectState(state={},runtimeGroups={}){
  const documentKeys=new Set(PROJECT_DOCUMENT_KEYS),presentationKeys=new Set(PRESENTATION_KEYS);
  const legacyKeys=new Set(LEGACY_PROJECT_KEYS);
  const groups={projectDocument:{},presentation:{},editorSession:{},syncState:{},publication:{},visitorState:{},legacy:{},extras:{}};
  for(const [key,value] of Object.entries(state||{})){
    if(documentKeys.has(key))groups.projectDocument[key]=value;
    else if(presentationKeys.has(key))groups.presentation[key]=value;
    else if(legacyKeys.has(key))groups.legacy[key]=value;
    else groups.extras[key]=value;
  }
  // 21C: these four groups are owned outside the persisted flat project JSON.
  // They are populated only from their explicit runtime view, never inferred
  // from unknown project-state fields.
  for(const name of SEPARATE_STATE_GROUPS)groups[name]={...(runtimeGroups?.[name]||{})};
  return groups;
}

export function assembleProjectState(groups={}){
  return {...(groups.projectDocument||{}),...(groups.presentation||{}),...(groups.legacy||{}),...(groups.extras||{})};
}

export function assembleVisitorState(groups={}){
  const state={};
  for(const name of VISITOR_PUBLIC_GROUPS)Object.assign(state,groups[name]||{});
  return state;
}

export function readonlyProjectStateView(groups={}){
  const clone=structuredClone(groups);
  const freeze=value=>{
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){
      Object.freeze(value);
      for(const child of Object.values(value))freeze(child);
    }
    return value;
  };
  return freeze(clone);
}
