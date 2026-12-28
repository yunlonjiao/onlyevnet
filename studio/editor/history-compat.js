// Single import boundary for persisted-project normalization. Boot code
// consumes this facade so state normalization stays separate from controllers.
import {openTemplateDraft} from '../templates/open-draft.js';
import {normalizeTemplateState} from './studio-startup-state.js';
import {migrateDeviceImageTwins} from './studio-image-variants.js';
import {migrateProjectState} from './studio-state-migration.js';

export {openTemplateDraft,normalizeTemplateState,migrateDeviceImageTwins,migrateProjectState};

// Runs persisted-project normalization steps in one fixed order. The
// storage callbacks stay supplied by boot so this boundary never writes by itself.
export function applyLoadedProjectCompatibility(state,{
  activeTemplate,projectId,hasSavedProject,initialProjectName,storagePending,cloudBoot,
  markLocalDirty,writeJson,STORAGE,uid,customPageLayouts
}){
  state=normalizeTemplateState(state,{activeTemplate,projectId,hasSavedProject,initialProjectName});
  if(migrateDeviceImageTwins(state)&&!storagePending){
    if(!cloudBoot?.error)markLocalDirty();
    if(!writeJson(STORAGE,state))console.warn('[OnlyEvent]','project state not saved');
  }
  state=migrateProjectState({state,template:activeTemplate,storageKey:STORAGE,writeJson:storagePending?()=>false:writeJson,uid,customPageLayouts});
  return state;
}
