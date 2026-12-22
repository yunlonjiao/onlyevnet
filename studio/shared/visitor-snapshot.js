import {communityLinks} from './community-links.js';
import {splitProjectState,assembleProjectState} from './project-state-contract.js';

// Single public-data conversion entry for preview, editor preview and export.
// Keep template-only display filtering here so no entry can silently diverge.
export function visitorSnapshot(state,eventStatus){
  const groups=splitProjectState(state);
  groups.projectDocument.socialLinks=communityLinks(state);
  return {
    state:assembleProjectState(groups),
    eventStatus
  };
}
