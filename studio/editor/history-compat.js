// 20A: the single import boundary for legacy project compatibility. Boot code
// consumes this facade so old-format migrations stay separate from new-domain
// controllers and can be audited without scanning the whole editor.
import {openTemplateDraft} from '../templates/open-draft.js';
import {normalizeTemplateState} from './studio-startup-state.js';
import {migrateDeviceImageTwins} from './studio-image-variants.js';
import {migrateProjectState,migrateDemoEventName} from './studio-state-migration.js';

export {openTemplateDraft,normalizeTemplateState,migrateDeviceImageTwins,migrateProjectState,migrateDemoEventName};

// Runs every persisted-project compatibility step in one fixed order. The
// storage callbacks stay supplied by boot so this boundary never writes by itself.
export function applyLoadedProjectCompatibility(state,{
  activeTemplate,projectId,hasSavedProject,initialProjectName,storagePending,cloudBoot,
  markLocalDirty,writeJson,STORAGE,uid,customPageLayouts,guideOldPlaceholderText
}){
  state=normalizeTemplateState(state,{activeTemplate,projectId,hasSavedProject,initialProjectName,migrateDemoEventName});
  if(migrateDeviceImageTwins(state)&&!storagePending){
    if(!cloudBoot?.error)markLocalDirty();
    if(!writeJson(STORAGE,state))console.warn('[OnlyEvent]','project state not saved');
  }
  state=migrateProjectState({state,template:activeTemplate,storageKey:STORAGE,writeJson:storagePending?()=>false:writeJson,uid,customPageLayouts,guideOldPlaceholderText});
  for(const guest of state.guests||[])delete guest.attendanceNote;
  /* Older editors use this marker to identify migrated projects. */
  if(Number(state.customPagesReset||0)<1)state.customPagesReset=1;
  return state;
}
