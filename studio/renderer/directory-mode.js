/**
 * Page-only is still gated. A test/staging harness may set an explicit default
 * flag before templates load; production builds never set it. URL opt-in and
 * the per-box data attribute remain supported for focused probes.
 * @param {any} box
 */
export function directoryPageOnlyRequested(box){
  if(box?.dataset?.directoryPageOnly==='1')return true;
  try{if(globalThis.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__===true)return true}catch(error){console.warn('[OnlyEvent]',error)}
  try{if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('oeDirectoryPageOnly')==='1')return true}catch(error){console.warn('[OnlyEvent]',error)}
  return false;
}
