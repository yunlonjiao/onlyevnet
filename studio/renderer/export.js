import {resolveLifecycleStatus} from './lifecycle.js';
import {visitorBody} from './export-body.js';
import {visitorRuntime} from './export-runtime.js';
import {visitorDocument} from './export-document.js';
import {renderStandaloneDirectory} from './directory-export.js';

export function createStandaloneExporter({getState,previewStyle,runtimeExtraStyle='',escapeHtml:esc}){
  return function buildStandaloneHtml(){
    const state=getState();
    const eventStatus=resolveLifecycleStatus(state);
    const {oeGuideLabel:guideLabel=''}=document.documentElement.dataset;
    const clone=visitorBody(document,eventStatus,state.presentationProfile||{},state);
    renderStandaloneDirectory(clone,state,esc);
    const runtime=visitorRuntime(state,eventStatus);
    return visitorDocument({state,clone,eventStatus,guideLabel,previewStyle,runtimeExtraStyle,runtime,esc});
  };
}
