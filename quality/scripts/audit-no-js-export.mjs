// 64J: inspect the gated page-only standalone HTML with scripts removed.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {writeFileSync} from 'node:fs';
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true});
try{
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
  await page.goto(origin+'/studio/render.html');
  await page.evaluate(async()=>{const mod=await import('/studio/templates/01-ip-only.js?v=nojs-audit'),s=structuredClone(mod.template01.defaults);
    Object.assign(s,{eventName:'静态核心信息测试',date:'2026-10-01',location:'上海世博展览馆',tagline:'无需脚本也应在源码中的活动说明',ticketUrl:'https://example.com/tickets',ticketLinkLabel:'购买门票',heroImage:'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22600%22 height=%22400%22%3E%3Crect width=%22600%22 height=%22400%22 fill=%22%233366cc%22/%3E%3C/svg%3E'});
    s.seo={pageTitle:'静态标题',metaDescription:'静态描述',canonical:'https://example.com/event',ogTitle:'静态分享标题',ogDescription:'静态分享描述',ogImage:'https://example.com/cover.jpg'};
    localStorage.setItem('onlyevent-studio-v8:01-ip-only:nojs-audit:iframe',JSON.stringify(s));
  });
  await page.goto(origin+'/studio/?template=01-ip-only&project=nojs-audit&oeDirectoryPageOnly=1');
  await page.waitForFunction(()=>/editor-ready|renderer-ready/.test(document.documentElement.dataset.oeBoot||''),undefined,{timeout:120000});
  const frame=page.frames().find(f=>f.url().includes('render.html'));await frame.waitForSelector('#booths .booth-directory-rich',{state:'attached',timeout:120000});
  await frame.evaluate(()=>{const box=document.querySelector('#booths .booth-directory-rich');box.dataset.directoryPageOnly='1';box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}))});
  const exported=await page.evaluate(()=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('export timeout')),120000);addEventListener('message',e=>{if(e.data?.type!=='OE_EXPORT_HTML_RESULT')return;clearTimeout(timer);resolve(e.data.html)});document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin)}));
  await context.close();
  const staticHtml=exported.replace(/<script>[\s\S]*?<\/script>/g,'');
  const auditContext=await browser.newContext({viewport:{width:390,height:844}}),audit=await auditContext.newPage();
  await audit.setContent(staticHtml,{waitUntil:'load'});
  const result=await audit.evaluate(()=>{
    const meta={};document.querySelectorAll('meta[name],meta[property]').forEach(m=>meta[m.getAttribute('name')||m.getAttribute('property')]=m.getAttribute('content'));
    const loader=document.querySelector('#loader'),hero=document.querySelector('.hero'),text=document.body.innerText;
    const rect=loader?.getBoundingClientRect(),hit=rect?document.elementFromPoint(innerWidth/2,Math.min(innerHeight-1,rect.height/2)):null;
    return {title:document.title,meta,canonical:document.querySelector('link[rel="canonical"]')?.href||'',hasName:text.includes('静态核心信息测试'),hasDate:text.includes('2026-10-01'),hasLocation:text.includes('上海世博展览馆'),hasTagline:text.includes('无需脚本也应在源码中的活动说明'),ticketLink:document.querySelector('.ticket-purchase-link')?.getAttribute('href')||'',heroDesktop:hero?.style.getPropertyValue('--oe-hero-image-desktop')||'',loaderPresent:!!loader,loaderDisplay:loader?getComputedStyle(loader).display:'',loaderRect:rect?{w:Math.round(rect.width),h:Math.round(rect.height)}:null,loaderCoversViewport:!!rect&&rect.width>=innerWidth&&rect.height>=innerHeight,hitInsideLoader:!!(loader&&hit&&loader.contains(hit)),directoryPageOnly:document.querySelector('#booths .booth-directory-rich')?.dataset.directoryPageOnly||'',cards:document.querySelectorAll('#booths [data-directory-card]').length};
  });
  await auditContext.close();
  const report={generatedBy:'quality/scripts/audit-no-js-export.mjs',environment:'Local Chromium 390x844, gated page-only standalone HTML with all script elements removed',exportedBytes:Buffer.byteLength(exported),result};
  writeFileSync('tools/no-js-export-audit.json',JSON.stringify(report,null,2)+'\n','utf8');console.log(JSON.stringify(report,null,1));
}finally{await browser.close();server.closeAllConnections();server.close()}
