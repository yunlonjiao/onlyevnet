import {DEFAULT_TEMPLATE_ID,GROUP_BY_ID,historicalTemplateIds} from './template-meta.js';
import {OFFICIAL_TEMPLATES,OFFICIAL_TEMPLATE_IDS} from './template-manifest.js';
export {DEFAULT_TEMPLATE_ID};

const loaders=Object.fromEntries(OFFICIAL_TEMPLATES.map(template=>[template.id,template.load]));
export const templateIds=OFFICIAL_TEMPLATE_IDS;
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
