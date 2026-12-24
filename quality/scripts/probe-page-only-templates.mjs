// Probe the gated page-only directory prototype on every official template.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {writeFileSync} from 'node:fs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';
process.env.NO_PROXY='127.0.0.1,localhost';
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const rows=[];
try{
  for(const id of OFFICIAL_TEMPLATE_IDS){
    const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
    await page.goto(origin+'/studio/render.html');
    const state=await page.evaluate(async({id})=>{
      const mod=await import('/studio/templates/'+id+'.js?v=pageonly8');
      const template=Object.values(mod)[0],s=structuredClone(template.defaults);
      s.entryAnimation={...s.entryAnimation,enabled:false};s.modules={...s.modules,booths:true};
      s.booths=Array.from({length:40},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'Eight '+i,logo:'',type:'circle',intro:'intro',products:[{id:'p'+i+'a',name:'Work '+i+' A',tag:'tag',price:'10',note:'',image:''},{id:'p'+i+'b',name:'Work '+i+' B',tag:'tag',price:'10',note:'',image:''}]}));
      return s;
    },{id});
    await page.evaluate(({id,state})=>localStorage.setItem('oe-preview-state:'+id+':pageonly-eight',JSON.stringify(state)),{id,state});
    await page.goto(origin+'/studio/preview.html?template='+id+'&project=pageonly-eight');
    const frame=page.frames().find(x=>x.url().includes('render.html'));
    await frame.waitForFunction(()=>document.documentElement.dataset.oeVisitorReady==='1',{timeout:30000});
    const before=await frame.evaluate(()=>({nodes:document.querySelectorAll('*').length,cards:document.querySelectorAll('#booths .booth-directory-rich [data-directory-card]').length,directory:!!document.querySelector('#booths .booth-directory-rich')}));
    const after=await frame.evaluate(async()=>{
      const box=document.querySelector('#booths .booth-directory-rich');if(!box||!box.querySelector('[data-directory-card]'))return null;
      box.dataset.directoryPageOnly='1';box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return {nodes:document.querySelectorAll('*').length,cards:box.querySelectorAll('[data-directory-card]').length,visible:[...box.querySelectorAll('[data-directory-card]')].filter(x=>!x.hidden).length,page:box.dataset.directoryPage||''};
    });
    rows.push({id,before,after});console.log(id,JSON.stringify(rows.at(-1)));await context.close();
  }
}finally{await browser.close();server.closeAllConnections();server.close()}
writeFileSync('tools/page-only-template-probe.json',JSON.stringify({generatedBy:'quality/scripts/probe-page-only-templates.mjs',environment:'local Chromium 390x844 preview; 40 synthetic booths / 80 products, entry animation disabled; page-only enabled after baseline',rows},null,2)+'\n','utf8');
