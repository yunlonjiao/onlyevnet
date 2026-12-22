// 21A: deterministic top-level project-state field ownership audit.
import fs from 'node:fs';
import path from 'node:path';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';
import {
  PROJECT_DOCUMENT_KEYS,PRESENTATION_KEYS,LEGACY_PROJECT_KEYS,SEPARATE_STATE_GROUPS,splitProjectState
} from '../../studio/shared/project-state-contract.js';

const root=path.resolve('studio');
const templates={},keys=new Set();
for(const id of OFFICIAL_TEMPLATE_IDS){
  const mod=await import('../../studio/templates/'+id+'.js');
  const defaults=Object.values(mod)[0].defaults||{};
  templates[id]=Object.keys(defaults);
  Object.keys(defaults).forEach(key=>keys.add(key));
}
[...PROJECT_DOCUMENT_KEYS,...PRESENTATION_KEYS,...LEGACY_PROJECT_KEYS].forEach(key=>keys.add(key));
const files=[];
function walk(dir){
  for(const name of fs.readdirSync(dir)){
    if(name==='node_modules'||name==='generated'||name==='dist')continue;
    const file=path.join(dir,name);
    if(fs.statSync(file).isDirectory())walk(file);
    else if(file.endsWith('.js')&&!file.endsWith('visitor-runtime.generated.js'))files.push(file);
  }
}
walk(root);
const sources=new Map(files.map(file=>[file,fs.readFileSync(file,'utf8')]));
const escape=key=>key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const typeOf=value=>Array.isArray(value)?'array':value===null?'null':typeof value;
const ownerOf=key=>PROJECT_DOCUMENT_KEYS.includes(key)?'projectDocument':PRESENTATION_KEYS.includes(key)?'presentation':
  LEGACY_PROJECT_KEYS.includes(key)?'legacy':Object.keys(splitProjectState({[key]:1}).extras).length?'extras':'unknown';
const fields={};
for(const key of [...keys].sort()){
  const types=new Set(),templateUsage=[];
  for(const [id,defaultKeys] of Object.entries(templates)){
    if(!defaultKeys.includes(key))continue;
    templateUsage.push(id);
    const mod=await import('../../studio/templates/'+id+'.js');
    types.add(typeOf(Object.values(mod)[0].defaults[key]));
  }
  const readSites=[],writeSites=[];
  const selector='(?:state|S|projectState|currentState|getState\\(\\))';
  const read=new RegExp('\\b'+selector+'(?:\\?\\.|\\.)'+escape(key)+'\\b');
  const write=new RegExp('\\b'+selector+'(?:\\?\\.|\\.)'+escape(key)+'\\s*=(?!=)');
  const del=new RegExp('\\bdelete\\s+'+selector+'(?:\\?\\.|\\.)'+escape(key)+'\\b');
  for(const [file,text] of sources){
    const lines=text.replaceAll('\r\n','\n').split('\n'),rel=path.relative(path.resolve('.'),file).replaceAll('\\','/');
    for(let index=0;index<lines.length;index++){
      const line=lines[index];
      if(read.test(line))readSites.push(rel+':'+(index+1));
      if(write.test(line)||del.test(line))writeSites.push(rel+':'+(index+1));
    }
  }
  const owner=ownerOf(key);
  fields[key]={
    owner,
    types:[...types].sort(),
    templateUsage,
    localPersisted:owner!=='extras',
    cloudSynced:owner==='projectDocument'||owner==='presentation'||owner==='legacy',
    visitorPublic:owner==='projectDocument'||owner==='presentation',
    historyCompatible:owner==='legacy'||['activityPresetVersion','customPagesReset','guideSeedVersion','guestSeedVersion','guestTypeVersion'].includes(key),
    readSites,
    writeSites
  };
}
const extras=[...keys].filter(key=>ownerOf(key)==='extras');
const report={
  generatedBy:'quality/scripts/audit-project-state-fields.mjs',
  scope:'top-level project state fields (nested collection records remain opaque template/domain records)',
  groups:{
    projectDocument:[...PROJECT_DOCUMENT_KEYS],presentation:[...PRESENTATION_KEYS],
    legacy:[...LEGACY_PROJECT_KEYS],separate:[...SEPARATE_STATE_GROUPS],
    visitorPublic:['projectDocument','presentation'],extras
  },
  templates,
  fields
};
fs.writeFileSync('tools/project-state-field-audit.json',JSON.stringify(report,null,2)+'\n','utf8');
console.log('project state field audit:',Object.keys(fields).length,'fields,',extras.length,'unclassified');
