// 16C: audit the composed runtime CSS for exact duplicate rules in each official template.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const server=createStaticServer(repo);
server.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const result={generatedBy:'quality/scripts/audit-css-duplicates.mjs',templates:{},totalDuplicates:0};

function rules(css){
  const source=css.replace(/\/\*[\s\S]*?\*\//g,'');
  let index=0,selector='',out=[];
  const stack=[];
  while(index<source.length){
    const char=source[index];
    if(char==='{'){
      const value=selector.trim().replace(/\s+/g,' ');selector='';
      if(value.startsWith('@')){stack.push(value);index+=1;continue;}
      let depth=1,end=index+1;
      while(end<source.length&&depth){if(source[end]==='{')depth+=1;else if(source[end]==='}')depth-=1;end+=1;}
      out.push({context:stack.join(' > '),selector:value,body:source.slice(index+1,end-1).trim().replace(/\s+/g,' ')});
      index=end;continue;
    }
    if(char==='}'){stack.pop();index+=1;continue;}
    selector+=char;index+=1;
  }
  return out;
}

try {
  for(const id of OFFICIAL_TEMPLATE_IDS){
    await page.goto(origin+'/studio/preview.html?template='+id+'&project=css-dup-audit-'+id+'&embed=1',{waitUntil:'domcontentloaded'});
    await page.locator('#pvLoading').waitFor({state:'hidden',timeout:30000});
    const frame=page.frames().find(candidate=>candidate.url().includes('render.html'));
    const css=await frame.evaluate(()=>document.querySelector('style[data-oe-runtime]')?.textContent||'');
    const seen=new Map(),duplicates=[];
    let count=0;
    for(const rule of rules(css)){
      if(!rule.selector||rule.selector.startsWith('@')||!rule.body)continue;
      count++;
      const key=rule.context+'|'+rule.selector+'{'+rule.body+'}';
      if(seen.has(key))duplicates.push({context:rule.context,selector:rule.selector,body:rule.body});
      else seen.set(key,1);
    }
    result.templates[id]={rules:count,duplicates};
    result.totalDuplicates+=duplicates.length;
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
writeFileSync(path.join(repo,'tools/css-duplicate-report.json'),JSON.stringify(result,null,2)+'\n','utf8');
console.log('CSS duplicate audit:',result.totalDuplicates,'exact duplicates across',OFFICIAL_TEMPLATE_IDS.length,'templates');
