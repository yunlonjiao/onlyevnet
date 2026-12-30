// Single import boundary for persisted-project normalization. Boot code
// consumes this facade so state normalization stays separate from controllers.
import {openTemplateDraft} from '../templates/open-draft.js';
import {normalizeTemplateState} from './studio-startup-state.js';
import {migrateDeviceImageTwins} from './studio-image-variants.js';
import {normalizeProjectState} from './studio-state-normalize.js';

export {openTemplateDraft,normalizeTemplateState,migrateDeviceImageTwins,normalizeProjectState};

// Runs persisted-project normalization steps in one fixed order. The
// storage callbacks stay supplied by boot so this boundary never writes by itself.
export function applyLoadedProjectNormalization(state,{
  activeTemplate,projectId,hasSavedProject,initialProjectName,storagePending,cloudBoot,
  markLocalDirty,writeJson,STORAGE,uid,customPageLayouts
}){
  const hadLegacyGuideTraffic=activeTemplate.id==='03-creator-market'&&Array.isArray(state.guide?.items)&&state.guide.items.some(x=>x.preset==='traffic');
  state=normalizeTemplateState(state,{activeTemplate,projectId,hasSavedProject,initialProjectName});
  if(migrateDeviceImageTwins(state)&&!storagePending){
    if(!cloudBoot?.error)markLocalDirty();
    if(!writeJson(STORAGE,state))console.warn('[OnlyEvent]','project state not saved');
  }
  state=normalizeProjectState({state,template:activeTemplate,uid,customPageLayouts});
  if(hadLegacyGuideTraffic&&!storagePending){
    if(!cloudBoot?.error)markLocalDirty();
    if(!writeJson(STORAGE,state))console.warn('[OnlyEvent]','project state not saved');
  }
  return state;
}
