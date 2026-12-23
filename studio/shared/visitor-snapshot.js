import {communityLinks} from './community-links.js';
import {splitProjectState,assembleVisitorState} from './project-state-contract.js';
import {pruneVisitorObjectState} from './visitor-object-contracts.js';

// Single public-data conversion entry for preview, editor preview and export.
// Keep template-only display filtering here so no entry can silently diverge.
export function visitorSnapshot(state,eventStatus){
  const groups=splitProjectState(state);
  groups.projectDocument.socialLinks=communityLinks(state);
  return {
    // Only the two explicit public groups cross the visitor boundary. Legacy
    // aliases and unclassified fields remain available in project storage.
    state:pruneVisitorObjectState(assembleVisitorState(groups)),
    eventStatus
  };
}
