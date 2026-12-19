import {DEFAULT_TEMPLATE_ID,historicalTemplateIds} from './template-meta.js';
import {TEMPLATE_PREVIEW_FILES} from './template-manifest.js';

/* Each template's preview (markup + style) is loaded on demand: the editor only needs the one that is open.
   Preview paths live in template-manifest.js; the build adds preload hints for the open template. */
// Older saved projects may still name these layouts; they come from the shared variant builder.
const VARIANT_IDS=new Set(historicalTemplateIds);

const loaded=new Map();
export async function loadTemplatePreview(id=DEFAULT_TEMPLATE_ID){
  const key=TEMPLATE_PREVIEW_FILES[id]||VARIANT_IDS.has(id)?id:DEFAULT_TEMPLATE_ID;
  if(loaded.has(key))return loaded.get(key);
  let preview;
  if(VARIANT_IDS.has(key)){
    const {createVariantPreview}=await import('/studio/templates/ip-only-visual-variants.js');
    preview=Object.freeze(createVariantPreview(key));
  }else{
    const mod=await import(TEMPLATE_PREVIEW_FILES[key]);
    preview=Object.freeze({id:key,style:mod.previewStyle,body:mod.previewBody});
  }
  loaded.set(key,preview);
  return preview;
}

// Synchronous lookup for a template whose preview was loaded with loadTemplatePreview.
export function getTemplatePreview(id=DEFAULT_TEMPLATE_ID){
  return loaded.get(id)||loaded.get(DEFAULT_TEMPLATE_ID)||{id:'',style:'',body:''};
}
