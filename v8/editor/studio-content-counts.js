import {editorContractFor} from './studio-template-editor.js';
import {streetGroups} from '/v8/renderer/street-spotlight.js';

export function createContentCounts({collectionArray,getState}){
  return function syncContentCounts(){
    /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-content-count]')).forEach(el=>{
      const key=el.dataset.contentCount;
      if(key==='streets'){
        el.textContent=String(streetGroups(getState()||{}).length);
        return;
      }
      let arr=collectionArray(key);
      if(key==='guide'&&editorContractFor(getState().templateId).hideGuideTraffic&&Array.isArray(arr))arr=arr.filter(x=>x.preset!=='traffic');
      el.textContent=String(Array.isArray(arr)?arr.length:0);
    });
  };
}
