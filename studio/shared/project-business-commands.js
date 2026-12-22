// 22A: named project mutations used by editor callers instead of repeating
// inline `state.x = y` paths. They run inside projectStore.update(...), keeping
// save/preview/count commit semantics in the store.

export function setEventStatusAuto(state){
  state.eventStatusMode='auto';
  return state;
}

export function setEventStatusManual(state,status){
  state.eventStatusMode='manual';
  state.eventStatus=status;
  return state;
}

export function setPaletteColor(state,color){
  state.paletteColor=color;
  return state;
}

export function clearPaletteColor(state){
  delete state.paletteColor;
  return state;
}

export function resetShareMetadata(state){
  if(state.seo==null||typeof state.seo!=='object')state.seo={};
  state.seo.ogTitle='';
  state.seo.ogDescription='';
  state.seo.ogImage='';
  return state;
}
