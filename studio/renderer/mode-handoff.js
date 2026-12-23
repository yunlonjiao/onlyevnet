// Unified mode-switch handoff store. Callers only use write/update/consume;
// normal projects persist in sessionStorage and quota failures fall back to
// same-origin parent memory without changing call-site behavior.
export const MODE_SWITCH_KEY='oe-frame-mode-switch-v1';
export const EDIT_CONTEXT_KEY='oe-frame-edit-context-v1';

/** @param {{sessionStorage?: Storage | null, parent?: any, slot?: string}} [options] */
export function createModeHandoffStore(options={}){
  const {sessionStorage:storage,parent:owner=null,slot=''}=options;
  const memoryKey='__oeModeHandoff'+(slot?':'+String(slot):'');
  const parent=()=>{
    try{return owner&&owner!==globalThis?owner:null}catch{return null}
  };
  const readSession=()=>{
    try{const raw=storage?.getItem(MODE_SWITCH_KEY);return raw?JSON.parse(raw):null}catch(error){console.warn('[OnlyEvent]',error);return null}
  };
  const readMemory=()=>{
    try{return parent()?.[memoryKey]||null}catch(error){console.warn('[OnlyEvent]',error);return null}
  };
  const write=handoff=>{
    try{storage?.setItem(MODE_SWITCH_KEY,JSON.stringify(handoff));return 'session'}catch(error){console.warn('[OnlyEvent]',error)}
    try{
      const p=parent();
      if(p){/** @type {any} */(p)[memoryKey]=handoff;return 'memory'}
    }catch(error){console.warn('[OnlyEvent]',error)}
    return null;
  };
  const update=patch=>{
    const session=readSession();
    if(session){
      try{storage.setItem(MODE_SWITCH_KEY,JSON.stringify({...session,...patch}));return 'session'}catch(error){console.warn('[OnlyEvent]',error)}
    }
    try{
      const p=parent(),memory=p?.[memoryKey];
      if(memory){p[memoryKey]={...memory,...patch};return 'memory'}
    }catch(error){console.warn('[OnlyEvent]',error)}
    return null;
  };
  const consume=()=>{
    const session=readSession();
    if(session){try{storage.removeItem(MODE_SWITCH_KEY)}catch(error){console.warn('[OnlyEvent]',error)};return session}
    try{
      const p=parent(),memory=p?.[memoryKey];
      if(memory){delete p[memoryKey];return memory}
    }catch(error){console.warn('[OnlyEvent]',error)}
    return null;
  };
  return Object.freeze({write,update,consume,peek:()=>readSession()||readMemory()});
}
