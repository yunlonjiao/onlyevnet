import {resolveLifecycleStatus} from './lifecycle.js';
import {visitorBody} from './export-body.js';
import {visitorRuntime} from './export-runtime.js';
import {visitorDocument} from './export-document.js';

export function createStandaloneExporter({getState,previewStyle,runtimeExtraStyle='',escapeHtml:esc}){
  return function buildStandaloneHtml(){
    const state=getState();
    const eventStatus=resolveLifecycleStatus(state);
    const {oeGuideLabel:guideLabel=''}=document.documentElement.dataset;
    const paged=(typeof document.querySelectorAll==='function'?[...document.querySelectorAll('.booth-directory-rich')]:[]).map(node=>/** @type {any} */ (node)).filter(box=>typeof box.__oeDirectoryExpand==='function');
    paged.forEach(box=>box.__oeDirectoryExpand());
    try{
      const clone=visitorBody(document,eventStatus,state.presentationProfile||{},state);
      const runtime=visitorRuntime(state,eventStatus);
      return visitorDocument({state,clone,eventStatus,guideLabel,previewStyle,runtimeExtraStyle,runtime,esc});
    }finally{
      paged.forEach(box=>box.__oeDirectoryRepaint?.());
    }
  };
}
