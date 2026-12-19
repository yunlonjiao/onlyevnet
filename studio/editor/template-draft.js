const appearanceFields=['theme','paletteColor','heroTitleColor','heroTitleAccentColor','heroTitleSize'];

function appearance(state){
  return Object.fromEntries(appearanceFields.filter(key=>state[key]!==undefined).map(key=>[key,state[key]]));
}

export function switchDraftTemplate(state,sourceId,target){
  const templateAppearance={...state.templateAppearance,[sourceId]:appearance(state)};
  const config={...state,templateId:target.id,templateAppearance};
  for(const key of appearanceFields)delete config[key];
  return Object.assign(config,appearance(target.defaults),templateAppearance[target.id]);
}
