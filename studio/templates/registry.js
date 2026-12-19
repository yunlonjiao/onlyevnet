export {listEventTypes,getEventType,getEventTypeForTemplate} from '/studio/templates/event-type-contract.js';
import {validateIpOnlyTemplateDefinition} from '/studio/templates/ip-only-core-contract.js';
import {template01} from '/studio/templates/01-ip-only.js';
import {template02} from '/studio/templates/02-scrapbook.js';

import {template03} from '/studio/templates/03-creator-market.js';
import {template04} from '/studio/templates/04-creator-catalogue.js';
import {template05} from '/studio/templates/05-live-poster.js';
import {template06} from '/studio/templates/06-band-live.js';
import {template07} from '/studio/templates/07-tea-party.js';
import {template08} from '/studio/templates/08-birthday.js';

export {DEFAULT_TEMPLATE_ID,TEMPLATE_GROUPS,GROUP_BY_ID} from './template-meta.js';
import {DEFAULT_TEMPLATE_ID,GROUP_BY_ID} from './template-meta.js';
import {historicalTemplates} from './historical.js';
export {historicalTemplateIds} from './template-meta.js';

const all=[template01,template02,template03,template04,template05,template06,template07,template08];
const contractErrors=all.flatMap(template=>validateIpOnlyTemplateDefinition(template).map(message=>template.id+': '+message));
if(contractErrors.length)console.error('[OnlyEvent IP ONLY Core Contract]',contractErrors);


export const templateRegistry=Object.freeze(Object.fromEntries(
  all.map(template=>[template.id,Object.freeze({
    ...template,
    group:template.group||GROUP_BY_ID[template.id]||'ip-only',
    category:template.category||'单 IP / 同好活动',
    description:template.description||'单 IP / ONLY 活动模板。',
    engine:template.engine||'onlyevent-studio-v8',
    renderer:template.renderer||template.id
  })])
));

export function getTemplate(id=DEFAULT_TEMPLATE_ID){
  return templateRegistry[id]||historicalTemplates.get(id)||templateRegistry[DEFAULT_TEMPLATE_ID];
}

export function listTemplates(){
  return all.map(x=>templateRegistry[x.id]);
}
