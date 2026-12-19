import {DEFAULT_TEMPLATE_ID,GROUP_BY_ID,historicalTemplateIds} from './template-meta.js';
export {DEFAULT_TEMPLATE_ID};

const loaders={
 '01-ip-only':()=>import('/studio/templates/01-ip-only.js').then(m=>m.template01),
 '02-scrapbook':()=>import('/studio/templates/02-scrapbook.js').then(m=>m.template02),
 '03-creator-market':()=>import('/studio/templates/03-creator-market.js').then(m=>m.template03),
 '04-creator-catalogue':()=>import('/studio/templates/04-creator-catalogue.js').then(m=>m.template04),
 '05-live-poster':()=>import('/studio/templates/05-live-poster.js').then(m=>m.template05),
 '06-band-live':()=>import('/studio/templates/06-band-live.js').then(m=>m.template06),
 '07-tea-party':()=>import('/studio/templates/07-tea-party.js').then(m=>m.template07),
 '08-birthday':()=>import('/studio/templates/08-birthday.js').then(m=>m.template08)
};
export const templateIds=Object.freeze(Object.keys(loaders));
const loaded=new Map();
function decorate(template){
 return Object.freeze({...template,
  group:template.group||GROUP_BY_ID[template.id]||'ip-only',
  category:template.category||'单一 IP / 同好活动',
  description:template.description||'单一 IP / ONLY 活动模板。',
  engine:template.engine||'onlyevent-studio-v8',
  renderer:template.renderer||template.id
 });
}
export async function ensureTemplate(id){
 const historical=historicalTemplateIds.includes(id);
 const key=historical||loaders[id]?id:DEFAULT_TEMPLATE_ID;
 if(!loaded.has(key)){
   const template=historical ? (await import('./historical.js')).historicalTemplates.get(id) : await loaders[key]();
   loaded.set(key,decorate(template));
 }
 if(!loaded.has(DEFAULT_TEMPLATE_ID)&&key!==DEFAULT_TEMPLATE_ID)loaded.set(DEFAULT_TEMPLATE_ID,decorate(await loaders[DEFAULT_TEMPLATE_ID]()));
 return loaded.get(key);
}
export function getTemplate(id=DEFAULT_TEMPLATE_ID){return loaded.get(id)||loaded.get(DEFAULT_TEMPLATE_ID)||null}
export function listTemplates(){return templateIds.filter(id=>loaded.has(id)).map(id=>loaded.get(id))}
