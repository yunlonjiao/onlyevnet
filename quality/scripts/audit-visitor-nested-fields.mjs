// 31A: inventory nested public snapshot fields. Audit only; it does not filter
// or change visitor output before the owner review.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';
import {visitorSnapshot} from '../../studio/shared/visitor-snapshot.js';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const paths=new Map();
function walk(value,prefix,templateId){
  if(value==null||typeof value!=='object')return;
  if(Array.isArray(value)){for(const item of value)walk(item,prefix+'[]',templateId);return}
  for(const [key,item] of Object.entries(value)){
    const next=prefix?prefix+'.'+key:key;
    const entry=paths.get(next)||{path:next,templates:new Set(),types:new Set()};
    entry.templates.add(templateId);
    entry.types.add(Array.isArray(item)?'array':item===null?'null':typeof item);
    paths.set(next,entry);
    walk(item,next,templateId);
  }
}
for(const id of OFFICIAL_TEMPLATE_IDS){
  const template=Object.values(await import('../../studio/templates/'+id+'.js'))[0];
  walk(template.defaults,'',id);
}
const appearance=['theme','paletteColor','heroTitleColor','heroTitleAccentColor','heroTitleSize'];
for(const id of OFFICIAL_TEMPLATE_IDS)for(const key of appearance){
  const p='templateAppearance.<templateId>.'+key;
  paths.set(p,{path:p,templates:new Set(['dynamic-from-template-draft']),types:new Set(['string|number'])});
}
const sample={templateId:'current',testOnly:1,guests:[{name:'A',testOnly:2}],templateAppearance:{previous:{theme:'blue'}}};
const visitor=visitorSnapshot(sample,'upcoming').state;
const report={
  generatedBy:'quality/scripts/audit-visitor-nested-fields.mjs',
  note:'Visitor object contracts are applied in visitorSnapshot only; project state keeps unknown fields untouched.',
  publicBoundaryProbe:{
    topLevelUnknownExcluded:!('testOnly' in visitor),
    nestedUnknownStillPresent:visitor.guests?.[0]?.testOnly===2,
    historicalAppearanceStillPresent:visitor.templateAppearance?.previous?.theme==='blue',
    historicalAppearanceRemoved:visitor.templateAppearance===undefined
  },
  fields:[...paths.values()].sort((a,b)=>a.path.localeCompare(b.path)).map(entry=>({
    path:entry.path,types:[...entry.types].sort(),templates:[...entry.templates].sort(),
    visibility:entry.path.startsWith('templateAppearance.')?'historical-appearance':'public-default',
    status:'classified; nested filtering policy pending owner review'
  }))
};
const target=path.join(repo,'tools/visitor-nested-field-audit.json');
writeFileSync(target,JSON.stringify(report,null,2)+'\n','utf8');
console.log('visitor nested field audit:',report.fields.length,'paths; boundary probe',JSON.stringify(report.publicBoundaryProbe));
