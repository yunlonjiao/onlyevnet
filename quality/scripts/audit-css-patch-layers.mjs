// 27A: inventory historical CSS patch rules and locate exact selector owners.
import path from 'node:path';
import {existsSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const roots=['studio/renderer/runtime-style','studio/templates'].map(dir=>path.join(repo,dir));
const fixFiles=[];
function walk(dir,out=[]){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name);
    if(entry.isDirectory()){if(entry.name!=='generated'&&entry.name!=='node_modules')walk(file,out)}
    else if(file.endsWith('.css'))out.push(file.replaceAll('\\','/'));
  }
  return out;
}
const all=roots.flatMap(root=>walk(root));
const rel=file=>path.relative(repo,file).replaceAll('\\','/');
for(const file of all)if(/\/(?:fixes0[56]-runtime-fixes|mobile-fixes(?:-tea)?)\.css$/.test(file))fixFiles.push(file);
const fixSet=new Set(fixFiles);
function rules(css){
  const source=css.replace(/\/\*[\s\S]*?\*\//g,'');
  let index=0,selector='',out=[],stack=[];
  while(index<source.length){
    const char=source[index];
    if(char==='{'){
      const value=selector.trim().replace(/\s+/g,' ');selector='';
      if(value.startsWith('@')){stack.push(value);index++;continue}
      let depth=1,end=index+1;
      while(end<source.length&&depth){if(source[end]==='{')depth++;else if(source[end]==='}')depth--;end++}
      out.push({context:stack.join(' > '),selector:value,body:source.slice(index+1,end-1).trim().replace(/\s+/g,' ')});
      index=end;continue;
    }
    if(char==='}'){stack.pop();index++;continue}
    selector+=char;index++;
  }
  return out;
}
const owners=new Map();
for(const file of all){
  if(fixSet.has(file))continue;
  for(const rule of rules(readFileSync(file,'utf8'))){
    if(!owners.has(rule.selector))owners.set(rule.selector,[]);
    owners.get(rule.selector).push(rel(file));
  }
}
const layers={};
for(const file of fixFiles.sort()){
  const entries=rules(readFileSync(file,'utf8')).map(rule=>({
    context:rule.context,selector:rule.selector,body:rule.body,
    declarations:rule.body.split(';').filter(Boolean).length,
    exactOwnerFiles:[...new Set(owners.get(rule.selector)||[])]
  }));
  layers[rel(file)]={ruleCount:entries.length,declarations:entries.reduce((n,r)=>n+r.declarations,0),
    exactOwnerRefs:entries.filter(r=>r.exactOwnerFiles.length).length,rules:entries};
}
const result={generatedBy:'quality/scripts/audit-css-patch-layers.mjs',
  note:'Exact selector ownership inventory only. A missing exact owner is a candidate for manual cascade/component review, not proof the rule is dead.',
  layers,totals:Object.values(layers).reduce((sum,layer)=>({rules:sum.rules+layer.ruleCount,declarations:sum.declarations+layer.declarations,exactOwnerRefs:sum.exactOwnerRefs+layer.exactOwnerRefs}),{rules:0,declarations:0,exactOwnerRefs:0})};
const serialized=JSON.stringify(result,null,2)+'\n';
const report=path.join(repo,'tools/css-patch-layer-audit.json');
if(process.argv.includes('--check')){
  if(!existsSync(report)||readFileSync(report,'utf8')!==serialized){
    console.error('CSS patch layer audit differs from tools/css-patch-layer-audit.json');
    process.exitCode=1;
  }else console.log('CSS patch layer audit OK:',JSON.stringify(result.totals));
}else{
  writeFileSync(report,serialized,'utf8');
  console.log('CSS patch layer audit:',JSON.stringify(result.totals));
}
