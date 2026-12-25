// 17C: editor→renderer transport messages that are UI/session operations rather
// than project state mutations. Keep wire names in one place with the shared
// project command types.
export const EDITOR_MESSAGE_TYPES=Object.freeze({
  CROP_ACTIVE:'OE_CROP_ACTIVE',
  BLUR:'OE_BLUR',
  SHOW_PAGE:'OE_SHOW_PAGE',
  HIDE_ENTRY_PREVIEW:'OE_HIDE_ENTRY_PREVIEW',
  EXPORT_HTML:'OE_EXPORT_HTML',
  SET_MODE:'OE_SET_MODE',
  INIT_STATE:'OE_INIT_STATE',
  REVEAL_DIRECTORY:'OE_REVEAL_DIRECTORY'
});

export const cropActiveCommand=active=>({type:EDITOR_MESSAGE_TYPES.CROP_ACTIVE,active});
export const blurCommand=()=>({type:EDITOR_MESSAGE_TYPES.BLUR});
export const showPageCommand=page=>({type:EDITOR_MESSAGE_TYPES.SHOW_PAGE,page});
export const hideEntryPreviewCommand=()=>({type:EDITOR_MESSAGE_TYPES.HIDE_ENTRY_PREVIEW});
export const exportHtmlCommand=()=>({type:EDITOR_MESSAGE_TYPES.EXPORT_HTML});
export const setModeCommand=mode=>({type:EDITOR_MESSAGE_TYPES.SET_MODE,mode});
export const initStateCommand=({state,mode,page})=>({type:EDITOR_MESSAGE_TYPES.INIT_STATE,state,mode,page});
export const revealDirectoryCommand=(view,id)=>({type:EDITOR_MESSAGE_TYPES.REVEAL_DIRECTORY,view:view==='products'?'products':'booths',id:String(id??'')});
