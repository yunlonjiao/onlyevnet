export function createContentCounts({collectionArray,getState}){
  return function syncContentCounts(){
    /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-content-count]')).forEach(el=>{
      const key=el.dataset.contentCount;
      if(key==='streets'){
        const state=getState()||{},names=new Set();
        (state.streets||[]).forEach((s)=>{const name=String(s?.name||'').trim();if(name)names.add(name)});
        (state.booths||[]).forEach((b)=>{
          const raw=String(b?.street||'').trim();
          const letter=(String(b?.no||'').trim().match(/^[A-Za-z]/)||[])[0];
          names.add(raw||(letter?letter.toUpperCase()+' 区':'未分街道'));
        });
        el.textContent=String(names.size);
        return;
      }
      const arr=collectionArray(key);
      el.textContent=String(Array.isArray(arr)?arr.length:0);
    });
  };
}
