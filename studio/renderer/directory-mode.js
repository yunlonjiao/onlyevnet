/**
 * V1 defaults to page-only. The explicit URL opt-out, a false test default and
 * an already rendered full-DOM box remain temporary rollback paths until the
 * new rendering has passed staging and real-device acceptance.
 * @param {any} box
 */
export function directoryPageOnlyRequested(box){
  if(box?.dataset?.directoryPageOnly==='1')return true;
  try{
    if(typeof location!=='undefined'){
      const explicit=new URLSearchParams(location.search).get('oeDirectoryPageOnly');
      if(explicit==='0')return false;
      if(explicit==='1')return true;
    }
  }catch(error){console.warn('[OnlyEvent]',error)}
  try{
    const fallback=globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__;
    if(fallback===true)return true;
    if(fallback===false)return false;
  }catch(error){console.warn('[OnlyEvent]',error)}
  return true;
}
