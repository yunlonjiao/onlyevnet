// 41A/42A audit only: inventory layout, naming and dependency fan-in. No files
// are moved. Output is evidence for deciding later low-risk renames/merges.
import {readdirSync,readFileSync,statSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const roots=['studio','cloud/src','quality/scripts'];
const skip=/node_modules|\/generated\/|\.generated\./;
function walk(dir,out=[]){
  for(const entry of readdirSync(dir)){
    const full=path.join(dir,entry),rel=path.relative(repo,full).replaceAll('\\','/');
    if(skip.test(full))continue;
    if(statSync(full).isDirectory())walk(full,out);
    else if(/\.(js|mjs)$/.test(entry))out.push(rel);
  }
  return out;
}
const files=roots.flatMap(root=>walk(path.join(repo,root)));
const info=new Map(files.map(rel=>{
  const source=readFileSync(path.join(repo,rel),'utf8');
  const lines=source.split(/\r?\n/).length-1;
  const imports=[...source.matchAll(/(?:import|export)[^'"\n]*?(?:from\s+)?['"]([^'"]+)['"]|import\(['"]([^'"]+)['"]\)/g)].map(match=>match[1]||match[2]).filter(Boolean);
  const localImports=imports.map(spec=>{
    if(spec.startsWith('/studio/'))return 'studio/'+spec.slice(8);
    if(spec.startsWith('.'))return path.relative(repo,path.resolve(path.dirname(path.join(repo,rel)),spec)).replaceAll('\\','/');
    return null;
  }).filter(Boolean);
  const exportOnly=exportsOnly(source);
  return [rel,{file:rel,lines,imports:imports.length,localImports,exportOnly,prefixed:rel.startsWith('studio/editor/studio-'),templates:rel.startsWith('studio/templates/')}];
}));
function exportsOnly(source){
  const code=source.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'').trim();
  if(!code)return true;
  return code.split(/;|\n/).map(line=>line.trim()).filter(Boolean).every(line=>line.startsWith('export ')||line.startsWith('import '));
}
for(const file of info.values()){
  for(const target of file.localImports){if(info.has(target))info.get(target).inbound=(info.get(target).inbound||0)+1}
}
const byDir={};
for(const file of info.values()){
  const editable=file.file.startsWith('studio/editor/');
  if(!editable&&!file.file.startsWith('studio/shared/'))continue;
  const dir=path.dirname(file.file);
  const row=byDir[dir]||(byDir[dir]={files:0,lines:0});
  row.files++;row.lines+=file.lines;
}
const editor=[...info.values()].filter(file=>file.file.startsWith('studio/editor/'));
const report={
  generatedBy:'quality/scripts/audit-architecture-layout.mjs',
  scope:roots,fileCount:files.length,
  directories:byDir,
  editor:{
    files:editor.length,
    prefixStudio:editor.filter(file=>file.prefixed).length,
    linesLe10:editor.filter(file=>file.lines<=10).length,
    linesLe25:editor.filter(file=>file.lines<=25).length,
    exportOnlyFiles:editor.filter(file=>file.exportOnly).length,
    zeroInbound:editor.filter(file=>!file.inbound).length
  },
  candidates:{prefixStudio:editor.filter(file=>file.prefixed).map(file=>file.file).sort(),
    thin:editor.filter(file=>file.lines<=10).map(file=>({file:file.file,lines:file.lines,inbound:file.inbound||0})).sort((a,b)=>a.lines-b.lines||a.file.localeCompare(b.file))},
  files:[...info.values()].sort((a,b)=>a.file.localeCompare(b.file)).map(file=>({file:file.file,lines:file.lines,imports:file.imports,inbound:file.inbound||0,exportOnly:file.exportOnly,prefixed:file.prefixed}))
};
writeFileSync(path.join(repo,'tools/architecture-layout-audit.json'),JSON.stringify(report,null,2)+'\n','utf8');
console.log('architecture layout audit:',JSON.stringify({files:report.fileCount,directories:report.directories,editor:report.editor}));
