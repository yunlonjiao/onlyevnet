import {resolveLifecycleStatus} from './lifecycle.js';
import {visitorBody} from './export-body.js';
import {visitorRuntime} from './export-runtime.js';
import {visitorDocument} from './export-document.js';

export function createStandaloneExporter({getState,previewStyle,runtimeExtraStyle='',escapeHtml:esc}){
  return function buildStandaloneHtml(){
    const state=getState();
    const eventStatus=resolveLifecycleStatus(state);
    const {oeTemplate:oeTpl='',oeGuideLabel:guideLabel=''}=document.documentElement.dataset;
    const clone=visitorBody(document,eventStatus,state.presentationProfile||{});
    const runtime=visitorRuntime(state,eventStatus);
    return visitorDocument({state,clone,oeTpl,eventStatus,guideLabel,previewStyle,runtimeExtraStyle,runtime,esc});
  };
}
