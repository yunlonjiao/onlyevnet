import {streetGroups} from '/v8/renderer/street-spotlight.js';

export function createContentCounts({collectionArray,getState}){
  return function syncContentCounts(){
    /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-content-count]')).forEach(el=>{
      const key=el.dataset.contentCount;
      if(key==='streets'){
        el.textContent=String(streetGroups(getState()||{}).length);
        return;
      }
      const arr=collectionArray(key);
      el.textContent=String(Array.isArray(arr)?arr.length:0);
    });
  };
}
