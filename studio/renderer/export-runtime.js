import {communityLinks} from '../shared/community-links.js';
import {VISITOR_RUNTIME_SOURCE} from '../visitor/visitor-runtime.generated.js';

// The visitor runtime is built from studio/visitor/entry.js by
// cloud/scripts/build-visitor-runtime.mjs. Export only supplies the project
// snapshot and event status; it no longer serialises helper functions.
export function visitorRuntime(state,eventStatus){
  const stateJson=JSON.stringify({...state,socialLinks:communityLinks(state)}).replace(/</g,'\\u003c');
  return VISITOR_RUNTIME_SOURCE+';OnlyEventVisitor.mountVisitor({root:document,document:'+stateJson+',eventStatus:'+JSON.stringify(eventStatus)+'});';
}
