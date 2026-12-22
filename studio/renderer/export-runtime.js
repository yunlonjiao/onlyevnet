import {visitorSnapshot} from '../shared/visitor-snapshot.js';
import {VISITOR_RUNTIME_SOURCE,VISITOR_RUNTIME_SOURCES} from '../visitor/visitor-runtime.generated.js';

// The visitor runtime is built from studio/visitor/entry.js by
// cloud/scripts/build-visitor-runtime.mjs. Export only supplies the project
// snapshot and event status; it no longer serialises helper functions.
export function visitorRuntime(state,eventStatus){
  const snapshot=visitorSnapshot(state,eventStatus);
  const stateJson=JSON.stringify(snapshot.state).replace(/</g,'\\u003c');
  const source=VISITOR_RUNTIME_SOURCES[String(state?.templateId||'')]||VISITOR_RUNTIME_SOURCE;
  return source+';OnlyEventVisitor.mountVisitor({root:document,document:'+stateJson+',eventStatus:'+JSON.stringify(snapshot.eventStatus)+'});';
}
