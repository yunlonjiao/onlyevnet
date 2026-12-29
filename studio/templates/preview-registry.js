import {DEFAULT_TEMPLATE_ID} from './template-meta.js';
import {TEMPLATE_PREVIEW_FILES} from './template-manifest.js';

/* Each template's preview (markup + style) is loaded on demand: the editor only needs the one that is open.
   Preview paths live in template-manifest.js; the build adds preload hints for the open template. */

const loaded=new Map();
const previewExtensions=new Map();
export function registerTemplatePreviewExtension(id,preview){
  if(!id||typeof preview?.style!=='string'||typeof preview?.body!=='string')throw new TypeError('preview extension needs id/style/body');
  const value=Object.freeze({id:String(id),style:preview.style,body:preview.body});
  previewExtensions.set(value.id,value);
  loaded.set(value.id,value);
  return value;
}
export function unregisterTemplatePreviewExtension(id){previewExtensions.delete(id);loaded.delete(id)}
export async function loadTemplatePreview(id=DEFAULT_TEMPLATE_ID){
  if(previewExtensions.has(id))return previewExtensions.get(id);
  const key=TEMPLATE_PREVIEW_FILES[id]?id:DEFAULT_TEMPLATE_ID;
  if(loaded.has(key))return loaded.get(key);
  let preview;
  const mod=await import(TEMPLATE_PREVIEW_FILES[key]);
  preview=Object.freeze({id:key,style:mod.previewStyle,body:mod.previewBody});
  loaded.set(key,preview);
  return preview;
}

// Synchronous lookup for a template whose preview was loaded with loadTemplatePreview.
export function getTemplatePreview(id=DEFAULT_TEMPLATE_ID){
  return loaded.get(id)||loaded.get(DEFAULT_TEMPLATE_ID)||{id:'',style:'',body:''};
}
