// Probe the gated page-only directory across all eight official templates.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {writeFileSync} from 'node:fs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';
process.env.NO_PROXY='127.0.0.1,localhost';
const sharedDirectory=new Set(['01-ip-only','02-scrapbook','03-creator-market']);
const dedicatedCatalogue='04-creator-catalogue';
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
    if(id===dedicatedCatalogue)await frame.waitForSelector('[data-catalogue-book] .cb-page',{timeout:15000});
    else await frame.waitForTimeout(200);
    const before=await frame.evaluate(()=>{
      const directory=document.querySelector('#booths .booth-directory-rich'),book=document.querySelector('[data-catalogue-book]');
      return {
        nodes:document.querySelectorAll('*').length,
        cards:directory?.querySelectorAll('[data-directory-card]').length||0,
        directory:!!directory,
        catalogueBook:!!book,
        cataloguePages:book?.querySelectorAll('.cb-page').length||0,
        catalogueCuts:book?.querySelectorAll('[data-catalogue-booth]').length||0,
        catalogueWorks:book?.querySelectorAll('[data-catalogue-product]').length||0
      };
    });
    if(sharedDirectory.has(id)){
      if(!before.directory||before.cards!==120)throw new Error(id+' expected the shared directory baseline');
      const after=await frame.evaluate(async()=>{
        const box=document.querySelector('#booths .booth-directory-rich');
        box.dataset.directoryPageOnly='1';box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
        const controller=getDirectoryController(box);
        return {nodes:document.querySelectorAll('*').length,cards:box.querySelectorAll('[data-directory-card]').length,visible:[...box.querySelectorAll('[data-directory-card]')].filter(x=>!x.hidden).length,page:box.dataset.directoryPage||'',modelBooths:controller?.model?.booths?.length||0,modelProducts:controller?.model?.products?.length||0,hasNodeStore:Object.hasOwn(box,'__oeDirectoryPagingStore')};
      });
      if(after.cards!==16||after.visible!==16||after.modelBooths!==40||after.modelProducts!==80||after.hasNodeStore)throw new Error(id+' page-only acceptance failed: '+JSON.stringify(after));
      rows.push({id,acceptance:'shared-directory-page-only',before,after});
    }else if(id===dedicatedCatalogue){
      if(!before.catalogueBook||before.cataloguePages<1||before.directory)throw new Error(id+' expected the dedicated catalogue-book');
      rows.push({id,acceptance:'not-applicable',reason:'dedicated catalogue-book already renders only the current browser spread; no shared booth-directory box exists',before,after:null});
    }else{
      if(before.directory||before.cards)throw new Error(id+' unexpectedly exposes a shared directory');
      rows.push({id,acceptance:'not-applicable',reason:'single-page template intentionally has no booth directory page or shared directory box',before,after:null});
    }
    console.log(id,JSON.stringify(rows.at(-1)));await context.close();
  }
}finally{await browser.close();server.closeAllConnections();server.close()}
writeFileSync('tools/page-only-template-probe.json',JSON.stringify({generatedBy:'quality/scripts/probe-page-only-templates.mjs',environment:'local Chromium 390x844 preview; 40 synthetic booths / 80 products, entry animation disabled; shared directory gated only after the baseline snapshot',rows},null,2)+'\n','utf8');
