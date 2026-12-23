import {DEFAULT_TEMPLATE_ID,decorateTemplate,historicalTemplateIds} from './template-meta.js';
import {OFFICIAL_TEMPLATES,OFFICIAL_TEMPLATE_IDS} from './template-manifest.js';
export {DEFAULT_TEMPLATE_ID};

const loaders=Object.fromEntries(OFFICIAL_TEMPLATES.map(template=>[template.id,template.load]));
export const templateIds=OFFICIAL_TEMPLATE_IDS;
const loaded=new Map();
const extensions=new Map();
export function registerTemplateExtension(template){
 if(!template?.id)throw new TypeError('template extension id is required');
 const decorated=decorateTemplate(template);
 extensions.set(decorated.id,decorated);
 loaded.set(decorated.id,decorated);
 return decorated;
}
export function unregisterTemplateExtension(id){extensions.delete(id);loaded.delete(id)}
export function listTemplateIds(){return [...templateIds,...extensions.keys()]}
export async function ensureTemplate(id){
 const historical=historicalTemplateIds.includes(id);
 const key=historical||loaders[id]||extensions.has(id)?id:DEFAULT_TEMPLATE_ID;
 if(!loaded.has(key)){
   const template=historical ? (await import('./historical.js')).historicalTemplates.get(id) : await loaders[key]();
   loaded.set(key,decorateTemplate(template));
 }
 if(!extensions.has(key)&&!loaded.has(DEFAULT_TEMPLATE_ID)&&key!==DEFAULT_TEMPLATE_ID)loaded.set(DEFAULT_TEMPLATE_ID,decorateTemplate(await loaders[DEFAULT_TEMPLATE_ID]()));
 return loaded.get(key);
}
export function getTemplate(id=DEFAULT_TEMPLATE_ID){return loaded.get(id)||loaded.get(DEFAULT_TEMPLATE_ID)||null}
export function listTemplates(){return [...templateIds,...extensions.keys()].filter(id=>loaded.has(id)).map(id=>loaded.get(id))}
