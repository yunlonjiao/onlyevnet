/* Canonical built-in IDs and load paths. Keep template-catalogue.js and registry.js in sync. The editor's lazy loader and the
   preview registry both derive from this list; the build script uses the preview
   paths here for bundling and modulepreload hints. */
export const OFFICIAL_TEMPLATES=Object.freeze([
  {id:'01-ip-only',preview:'/studio/templates/01-ip-only-preview.js',load:()=>import('/studio/templates/01-ip-only.js').then(m=>m.template01)},
  {id:'02-scrapbook',preview:'/studio/templates/02-scrapbook-preview.js',load:()=>import('/studio/templates/02-scrapbook.js').then(m=>m.template02)},
  {id:'03-creator-market',preview:'/studio/templates/03-creator-market-preview.js',load:()=>import('/studio/templates/03-creator-market.js').then(m=>m.template03)},
  {id:'04-creator-catalogue',preview:'/studio/templates/04-creator-catalogue-preview.js',load:()=>import('/studio/templates/04-creator-catalogue.js').then(m=>m.template04)},
  {id:'05-live-poster',preview:'/studio/templates/05-live-poster-preview.js',load:()=>import('/studio/templates/05-live-poster.js').then(m=>m.template05)},
  {id:'06-band-live',preview:'/studio/templates/06-band-live-preview.js',load:()=>import('/studio/templates/06-band-live.js').then(m=>m.template06)},
  {id:'07-tea-party',preview:'/studio/templates/07-tea-party-preview.js',load:()=>import('/studio/templates/07-tea-party.js').then(m=>m.template07)},
  {id:'08-birthday',preview:'/studio/templates/08-birthday-preview.js',load:()=>import('/studio/templates/08-birthday.js').then(m=>m.template08)}
]);
export const OFFICIAL_TEMPLATE_IDS=Object.freeze(OFFICIAL_TEMPLATES.map(template=>template.id));
export const TEMPLATE_PREVIEW_FILES=Object.freeze(Object.fromEntries(OFFICIAL_TEMPLATES.map(template=>[template.id,template.preview])));
