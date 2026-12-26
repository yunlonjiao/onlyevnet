// Enforce separation between unwired prototypes and production source/builds.
import {readdirSync,readFileSync,statSync,existsSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const walk=dir=>{const out=[];if(!existsSync(dir))return out;for(const name of readdirSync(dir)){const full=path.join(dir,name),stat=statSync(full);if(stat.isDirectory())out.push(...walk(full));else if(/\.(?:m?js|cjs|html|json)$/.test(name))out.push(full)}return out};
export const PROTOTYPE_SYMBOLS=['createAssetRegistryPrototype','generateBrowserThumbnailVariants','trackViewPrototype','planImageDedupe','image-thumbnail-prototype','asset-model-prototype','dedupe-prototype','stats-lowcost-prototype'];
export function auditExperimentBoundary(base=root){
  const productionRoots=['studio','cloud/src','cloud/web'].map(dir=>path.join(base,dir));
  const productionFiles=productionRoots.flatMap(walk),violations=[];
  const importPattern=/(?:import[^'"\n]*from\s*|import\s*\(?\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;
  for(const file of productionFiles){
    const relative=path.relative(base,file).replaceAll('\\','/'),text=readFileSync(file,'utf8');
    for(const match of text.matchAll(importPattern)){
      const spec=match[1],resolved=spec.startsWith('.')?path.relative(base,path.resolve(path.dirname(file),spec)).replaceAll('\\','/'):spec;
      if(resolved.startsWith('experiments/')||spec.includes('/experiments/'))violations.push({type:'production-imports-experiment',file:relative,specifier:spec});
    }
    if(/(?:^|\/)[^/]*prototype\.js$/.test(relative))violations.push({type:'prototype-file-in-production-source',file:relative});
    if(/visitor-runtime\.generated\.js|\/visitor\/generated\//.test(relative)){
      for(const symbol of PROTOTYPE_SYMBOLS)if(text.includes(symbol))violations.push({type:'prototype-symbol-in-generated-runtime',file:relative,symbol});
    }
  }
  const experiments=existsSync(path.join(base,'experiments'))?walk(path.join(base,'experiments')).map(file=>path.relative(base,file).replaceAll('\\','/')).filter(file=>!file.endsWith('/README.md')).sort():[];
  return{ok:violations.length===0,productionRoots:productionRoots.map(dir=>path.relative(base,dir).replaceAll('\\','/')),productionFileCount:productionFiles.length,experiments,violations,allowedDirection:'experiments -> production public APIs only; never production -> experiments'};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const report=auditExperimentBoundary();
  if(process.argv.includes('--report'))writeFileSync(path.join(root,'tools/experiment-boundary-audit.json'),JSON.stringify(report,null,2)+'\n','utf8');
  if(!report.ok){console.error(JSON.stringify(report.violations,null,2));process.exitCode=1}
  else console.log('experiment boundary OK: '+report.productionFileCount+' production files, '+report.experiments.length+' experiment files, 0 violations');
}
