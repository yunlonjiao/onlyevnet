// Serialized into standalone visitor pages. Keep measurements independent of editor state.
export function applyReadableType(changed=null){
  const candidates=new Set();
  const previous=new Set();
  const adjusted='.oe-readable-floor,.oe-readable-type';
  if(changed){
    for(const el of changed){
      if(!el.isConnected)continue;
      if(el.matches(adjusted))previous.add(el);
      if(/[A-Za-z0-9\u3400-\u9fff]/.test(el.textContent))candidates.add(el);
    }
  }else{
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(node.parentElement&&/[A-Za-z0-9\u3400-\u9fff]/.test(node.nodeValue||''))candidates.add(node.parentElement);
    }
    document.querySelectorAll(adjusted).forEach(el=>previous.add(el));
  }
  const small=new Map();
  // Measure the original cascade without removing classes from every text node.
  const measuring=changed?previous:[document.documentElement];
  for(const el of measuring)el.setAttribute('data-oe-measuring-type','');
  for(const el of candidates){
    if(el.closest('script,style,svg,textarea,input,select,option,[data-directory-saved],[data-wishlist-count],.guide-access-heading,.trip-intro>aside,.scrap-guest'))continue;
    const style=getComputedStyle(el);
    if(style.display==='none'||style.visibility==='hidden')continue;
    const size=parseFloat(style.fontSize);
    if(size>0&&size<12)small.set(el,!el.closest('h1,h2,h3,h4,h5,h6'));
  }
  for(const el of measuring)el.removeAttribute('data-oe-measuring-type');
  previous.forEach(el=>{
    if(!small.has(el))el.classList.remove('oe-readable-type','oe-readable-floor');
  });
  small.forEach((bodyText,el)=>{
    el.classList.toggle('oe-readable-floor',true);
    el.classList.toggle('oe-readable-type',bodyText);
  });
}

export function watchReadableType(measure){
  window.__oeApplyReadableType=measure;
  let timer=0;
  let full=false;
  const changed=new Set();
  const enqueue=()=>{
    clearTimeout(timer);
    timer=setTimeout(()=>{
      measure(full?null:changed);
      changed.clear();
      full=false;
    },120);
  };
  const schedule=()=>{full=true;enqueue()};
  const observer=new MutationObserver(records=>{
    for(const record of records){
      const el=record.type==='characterData'?record.target.parentElement:record.target;
      // Structural edits can affect sibling selectors and inherited text sizes.
      if(!(el instanceof Element)||el.childElementCount||el.parentElement?.closest('.oe-readable-floor')||
        Array.from(record.removedNodes).some(node=>node.nodeType===Node.ELEMENT_NODE)){
        schedule();
        return;
      }
      changed.add(el);
    }
    enqueue();
  });
  observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  window.addEventListener('resize',schedule,{passive:true});
  const dispose=()=>{
    clearTimeout(timer);
    observer.disconnect();
    window.removeEventListener('resize',schedule);
  };
  return Object.assign(schedule,{dispose});
}
