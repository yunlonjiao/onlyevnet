// Round67A/B: audit static core info with real JavaScript disabled, and the
// bounded JS-runtime-failure fallback while JavaScript is enabled.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {writeFileSync} from 'node:fs';
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true});
async function inspect(context,html,{waitForFallback=false}={}){
  const page=await context.newPage(),pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));
  await page.setContent(html,{waitUntil:'load'});
  if(waitForFallback)await page.waitForFunction(()=>document.documentElement.classList.contains('oe-entry-fallback'),undefined,{timeout:10000});
  const result=await page.evaluate(()=>{
    const meta={};document.querySelectorAll('meta[name],meta[property]').forEach(m=>meta[m.getAttribute('name')||m.getAttribute('property')]=m.getAttribute('content'));
    const loader=document.querySelector('#loader'),hero=document.querySelector('.hero'),heading=hero?.querySelector('h1, h2')||document.querySelector('h1'),text=document.body.innerText;
    const loaderStyle=loader?getComputedStyle(loader):null,rect=loader?.getBoundingClientRect(),headingRect=heading?.getBoundingClientRect(),hit=rect?document.elementFromPoint(innerWidth/2,Math.min(innerHeight-1,Math.max(1,rect.height/2))):null,headingHit=headingRect?document.elementFromPoint(Math.min(innerWidth-1,Math.max(1,headingRect.left+Math.min(20,headingRect.width/2))),Math.min(innerHeight-1,Math.max(1,headingRect.top+Math.min(20,headingRect.height/2)))):null;
    const noScriptHint=document.querySelector('[data-oe-noscript-note]'),bootHint=document.querySelector('#oe-boot-fallback-note');
    return {title:document.title,meta,canonical:document.querySelector('link[rel="canonical"]')?.href||'',hasName:text.includes('静态核心信息测试'),hasDate:text.includes('2026-10-01'),hasLocation:text.includes('上海世博展览馆'),hasTagline:text.includes('无需脚本也应在源码中的活动说明'),ticketLink:document.querySelector('.ticket-purchase-link')?.getAttribute('href')||'',heroDesktop:hero?.style.getPropertyValue('--oe-hero-image-desktop')||'',loaderPresent:!!loader,loaderDisplay:loaderStyle?.display||'',loaderVisibility:loaderStyle?.visibility||'',loaderRect:rect?{w:Math.round(rect.width),h:Math.round(rect.height)}:null,loaderCoversViewport:!!rect&&loaderStyle?.display!=='none'&&rect.width>=innerWidth&&rect.height>=innerHeight,hitInsideLoader:!!(loader&&hit&&loader.contains(hit)),headingVisible:!!headingRect&&headingRect.width>0&&headingRect.height>0,headingText:heading?.textContent||'',headingHit:!!(heading&&headingHit&&(heading.contains(headingHit)||headingHit.contains(heading))),overflowY:getComputedStyle(document.documentElement).overflowY,bodyOverflowY:getComputedStyle(document.body).overflowY,directoryPageOnly:document.querySelector('#booths .booth-directory-rich')?.dataset.directoryPageOnly||'',cards:document.querySelectorAll('#booths [data-directory-card]').length,entryFallback:document.documentElement.classList.contains('oe-entry-fallback'),boot:document.documentElement.dataset.oeBoot||'',visitorReady:document.documentElement.dataset.oeVisitorReady||'',noScriptHint:noScriptHint?noScriptHint.textContent:'' ,bootHint:bootHint?bootHint.textContent:''};
  });
  await page.close();return{result,pageErrors};
}
async function coreResult(context,html,options){const {result,pageErrors}=await inspect(context,html,options);const checks={metadata:result.hasName&&result.hasDate&&result.hasLocation&&result.hasTagline&&result.meta.description==='静态描述'&&result.meta['og:image']==='https://example.com/cover.jpg'&&result.canonical==='https://example.com/event',links:result.ticketLink==='https://example.com/tickets',hero:result.heroDesktop.includes('data:image/svg+xml'),contentClickable:result.headingVisible&&result.headingHit&&!result.hitInsideLoader,loaderDismissed:result.loaderDisplay==='none'||result.loaderVisibility==='hidden',scrollUnlocked:result.overflowY!=='hidden'&&result.bodyOverflowY!=='hidden',notice:(options?.waitForFallback?result.bootHint:result.noScriptHint).includes('JavaScript')};return{result,pageErrors,checks,passed:Object.values(checks).every(Boolean)};}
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
  const noJsContext=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  const noScript=await coreResult(noJsContext,exported);await noJsContext.close();
  const failureContext=await browser.newContext({viewport:{width:390,height:844}});
  const failed=await coreResult(failureContext,exported.replace('var OnlyEventVisitor=','throw new Error("simulated visitor runtime failure");var OnlyEventVisitor='),{waitForFallback:true});
  await failureContext.close();
  const report={generatedBy:'quality/scripts/audit-no-js-export.mjs',environment:'Local Chromium 390x844; gated page-only standalone HTML; no-JS uses javaScriptEnabled:false; runtimeFailure injects a throw before the inline runtime starts',exportedBytes:Buffer.byteLength(exported),exportedHasNoscriptStyle:exported.includes('<noscript><style>')&&exported.includes('html.oe-entry-fallback #loader.loader'),noScript:{...noScript,result:noScript.result},runtimeFailure:{...failed,simulatedFailureMessage:'simulated visitor runtime failure'},passed:noScript.passed&&failed.passed&&noScript.pageErrors.length===0&&failed.pageErrors.some(message=>message.includes('simulated visitor runtime failure'))};
  writeFileSync('tools/no-js-export-audit.json',JSON.stringify(report,null,2)+'\n','utf8');console.log(JSON.stringify({passed:report.passed,exportedBytes:report.exportedBytes,noScript:{checks:noScript.checks,pageErrors:noScript.pageErrors},runtimeFailure:{checks:failed.checks,pageErrors:failed.pageErrors}},null,1));if(!report.passed)process.exitCode=1;
}finally{await browser.close();server.closeAllConnections();server.close()}
