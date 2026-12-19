import {DEFAULT_TEMPLATE_ID,historicalTemplateIds} from './template-meta.js';

/* Each template's preview (markup + style) is loaded on demand: the editor only needs the one that is open.
   The build script (cloud/scripts/sync-web.mjs) reads this table to add preload hints for the open template. */
const PREVIEW_FILES={
  '01-ip-only':'/studio/templates/01-ip-only-preview.js',
  '02-scrapbook':'/studio/templates/02-scrapbook-preview.js',
  '03-creator-market':'/studio/templates/03-creator-market-preview.js',
  '04-creator-catalogue':'/studio/templates/04-creator-catalogue-preview.js',
  '05-live-poster':'/studio/templates/05-live-poster-preview.js',
  '06-band-live':'/studio/templates/06-band-live-preview.js',
  '07-tea-party':'/studio/templates/07-tea-party-preview.js',
  '08-birthday':'/studio/templates/08-birthday-preview.js'
};
// Older saved projects may still name these layouts; they come from the shared variant builder.
const VARIANT_IDS=new Set(historicalTemplateIds);

const loaded=new Map();
export async function loadTemplatePreview(id=DEFAULT_TEMPLATE_ID){
  const key=PREVIEW_FILES[id]||VARIANT_IDS.has(id)?id:DEFAULT_TEMPLATE_ID;
  if(loaded.has(key))return loaded.get(key);
  let preview;
  if(VARIANT_IDS.has(key)){
    const {createVariantPreview}=await import('/studio/templates/ip-only-visual-variants.js');
    preview=Object.freeze(createVariantPreview(key));
  }else{
    const mod=await import(PREVIEW_FILES[key]);
    preview=Object.freeze({id:key,style:mod.previewStyle,body:mod.previewBody});
  }
  loaded.set(key,preview);
  return preview;
}

// Synchronous lookup for a template whose preview was loaded with loadTemplatePreview.
export function getTemplatePreview(id=DEFAULT_TEMPLATE_ID){
  return loaded.get(id)||loaded.get(DEFAULT_TEMPLATE_ID)||{id:'',style:'',body:''};
}
