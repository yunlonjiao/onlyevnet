import {communityLinks} from './community-links.js';

// Single public-data conversion entry for preview, editor preview and export.
// Keep template-only display filtering here so no entry can silently diverge.
export function visitorSnapshot(state,eventStatus){
  return {
    state:{...state,socialLinks:communityLinks(state)},
    eventStatus
  };
}
