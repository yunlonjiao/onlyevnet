// Round66I: isolate why headless Chromium can reject img.decode() on large
// originals. Fresh browser contexts per scenario; this is a lab diagnosis, not
// a proof of device memory behavior or a production defect claim.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const fixtures=path.resolve('test-results/image-fixtures');
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const scenarios=[];
async function fresh(){
  const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage();
  await page.route('**/__decode-test/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop();return route.fulfill({status:200,contentType:'image/jpeg',body:readFileSync(path.join(fixtures,name))})});
  await page.goto(origin+'/studio/render.html');
  await page.evaluate(()=>{document.body.innerHTML='<div id="decode-lab" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px"></div>';window.__decodeStatus=[];});
  return{context,page};
}
async function lab(page,{size='2000x3000',count=20,mounted=true,decodeMode='concurrent',removeWhen='never',phases=1,sameUrl=false,dropAfterDecode=false}){
  return await page.evaluate(async cfg=>{
    const lab=document.getElementById('decode-lab');let batchCounter=0;
    const makeBatch=(n=cfg.count)=>{const imgs=[],batch=batchCounter++;for(let i=0;i<n;i++){const img=new Image();img.alt='diag-'+batch+'-'+i;img.src='/__decode-test/'+cfg.size+'/original_'+cfg.size+'.jpg?phase='+batch+(cfg.sameUrl?'&same=1':'&i='+i)+'&t='+Date.now();if(cfg.mounted)lab.appendChild(img);imgs.push(img)}return imgs};
    const waitLoad=async imgs=>{const starts=performance.now();await Promise.all(imgs.map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.addEventListener('load',()=>resolve(),{once:true});img.addEventListener('error',()=>resolve(),{once:true})})));return Math.round((performance.now()-starts)*10)/10};
    const snapshot=img=>({id:img.alt,complete:img.complete,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,isConnected:img.isConnected,currentSrc:img.currentSrc||img.src});
    const decodeOne=async img=>{const before=snapshot(img),started=performance.now();try{await img.decode();return{ok:true,before,after:snapshot(img),durationMs:Math.round((performance.now()-started)*10)/10}}catch(error){return{ok:false,before,after:snapshot(img),durationMs:Math.round((performance.now()-started)*10)/10,errorName:error.name,errorMessage:error.message}}};
    const round=results=>({attempted:results.length,ok:results.filter(x=>x.ok).length,failed:results.filter(x=>!x.ok).length,errors:[...new Set(results.filter(x=>!x.ok).map(x=>x.errorName+': '+x.errorMessage))],failures:results.filter(x=>!x.ok).map(x=>({id:x.before.id,complete:x.before.complete,naturalWidth:x.before.naturalWidth,naturalHeight:x.before.naturalHeight,isConnectedBefore:x.before.isConnected,isConnectedAfter:x.after.isConnected,durationMs:x.durationMs,errorName:x.errorName})),successWidths:[...new Set(results.filter(x=>x.ok).map(x=>x.before.naturalWidth))]});
    const rounds=[];
    for(let phase=0;phase<cfg.phases;phase++){
      if(cfg.removeWhen==='between')lab.innerHTML='';
      const imgs=makeBatch();const loadMs=await waitLoad(imgs);
      if(cfg.decodeMode==='concurrent'){
        const promises=imgs.map(decodeOne);
        if(cfg.removeWhen==='after-start-immediate')lab.innerHTML='';
        if(cfg.removeWhen==='after-start-next-task')await new Promise(resolve=>setTimeout(resolve,5));
        if(cfg.removeWhen==='after-start-next-task')lab.innerHTML='';
        const results=await Promise.all(promises);rounds.push({phase,loadMs,...round(results),failureKinds:[...new Set(results.filter(x=>!x.ok).map(x=>'connectedBefore='+x.before.isConnected+' connectedAfter='+x.after.isConnected+' naturalWidth>0='+(x.before.naturalWidth>0)))]});
      }else if(cfg.decodeMode==='sequential'){
        const results=[];const started=performance.now();for(const img of imgs)results.push(await decodeOne(img));
        rounds.push({phase,loadMs,sequentialMs:Math.round((performance.now()-started)*10)/10,...round(results),failureKinds:[...new Set(results.filter(x=>!x.ok).map(x=>'connectedBefore='+x.before.isConnected+' connectedAfter='+x.after.isConnected+' naturalWidth>0='+(x.before.naturalWidth>0)))]});
      }else if(cfg.decodeMode==='load-only'){
        rounds.push({phase,loadMs,attempted:imgs.length,complete:imgs.filter(x=>x.complete).length,widths:[...new Set(imgs.map(x=>x.naturalWidth))]});
      }else if(cfg.decodeMode==='sequential-one'){
        const results=[];let loadTotal=0;
        for(let i=0;i<cfg.count;i++){
          const img=makeBatch(1)[0];loadTotal+=await waitLoad([img]);results.push(await decodeOne(img));if(cfg.dropAfterDecode)img.remove();
        }
        rounds.push({phase,loadMs:Math.round(loadTotal*10)/10,...round(results),failureKinds:[...new Set(results.filter(x=>!x.ok).map(x=>'connectedBefore='+x.before.isConnected+' connectedAfter='+x.after.isConnected+' naturalWidth>0='+(x.before.naturalWidth>0)))]});
      }
    }
    return{scenario:cfg,vendor:navigator.userAgent,deviceMemory:navigator.deviceMemory||null,hardwareConcurrency:navigator.hardwareConcurrency||null,rounds};
  },{size,count,mounted,decodeMode,removeWhen,phases,sameUrl,dropAfterDecode});
}
async function run(id,title,setup,params){const {context,page}=await fresh();try{const result=await setup(page);scenarios.push({id,title,...params,result});console.log(id,JSON.stringify(result.rounds||result).slice(0,280))}finally{await context.close()}}
try{
  await run('IMG01','单张大图独立解码',page=>lab(page,{count:1,decodeMode:'concurrent'}),{size:'2000x3000',count:1,decodeMode:'single'});
  await run('IMG02','20张大图同时解码（未挂载 Image 节点）',page=>lab(page,{count:20,mounted:false,decodeMode:'concurrent'}),{size:'2000x3000',count:20,mounted:false,decodeMode:'concurrent'});
  await run('IMG03','20张大图顺序解码（挂载节点）',page=>lab(page,{count:20,mounted:true,decodeMode:'sequential'}),{size:'2000x3000',count:20,mounted:true,decodeMode:'sequential'});
  await run('IMG03B','逐张加载+逐张decode并保留已处理节点',page=>lab(page,{count:20,mounted:true,decodeMode:'sequential-one',dropAfterDecode:false}),{size:'2000x3000',count:20,mounted:true,decodeMode:'sequential-one',dropAfterDecode:false});
  await run('IMG03C','逐张加载+逐张decode并在decode后移除节点',page=>lab(page,{count:20,mounted:true,decodeMode:'sequential-one',dropAfterDecode:true}),{size:'2000x3000',count:20,mounted:true,decodeMode:'sequential-one',dropAfterDecode:true});
  await run('IMG04','逐张解码完成后再翻页（每页20张，逐张load/decode/drop，三页）',page=>lab(page,{count:20,mounted:true,decodeMode:'sequential-one',removeWhen:'between',dropAfterDecode:true,phases:3}),{size:'2000x3000',count:20,mounted:true,decodeMode:'sequential-one',dropAfterDecode:true,removeWhen:'between',phases:3});
  await run('IMG05','解码过程中快速翻页（并发解码，5ms后卸载节点）',page=>lab(page,{count:20,mounted:true,decodeMode:'concurrent',removeWhen:'after-start-next-task',phases:2}),{size:'2000x3000',count:20,mounted:true,decodeMode:'concurrent',removeWhen:'after-start-next-task',phases:2});
  await run('IMG06','原始节点始终挂载的20张并发解码',page=>lab(page,{count:20,mounted:true,decodeMode:'concurrent',removeWhen:'never'}),{size:'2000x3000',count:20,mounted:true,decodeMode:'concurrent',removeWhen:'never'});
  await run('IMG07','并发解码启动后立刻移除节点再检查结果',page=>lab(page,{count:20,mounted:true,decodeMode:'concurrent',removeWhen:'after-start-immediate'}),{size:'2000x3000',count:20,mounted:true,decodeMode:'concurrent',removeWhen:'after-start-immediate'});
  await run('CTRL-800','800×800 原图20张并发挂载',page=>lab(page,{size:'800x800',count:20,mounted:true,decodeMode:'concurrent'}),{size:'800x800',count:20,mounted:true,decodeMode:'concurrent'});
  await run('CTRL-1200','1200×1600 原图20张并发挂载',page=>lab(page,{size:'1200x1600',count:20,mounted:true,decodeMode:'concurrent'}),{size:'1200x1600',count:20,mounted:true,decodeMode:'concurrent'});
  await run('CTRL-3000','3000×2000 原图20张并发挂载',page=>lab(page,{size:'3000x2000',count:20,mounted:true,decodeMode:'concurrent'}),{size:'3000x2000',count:20,mounted:true,decodeMode:'concurrent'});
  await run('SAME-URL-2000','同一URL重复20次的2000×3000并发decode',page=>lab(page,{size:'2000x3000',count:20,mounted:true,decodeMode:'concurrent',sameUrl:true}),{size:'2000x3000',count:20,mounted:true,decodeMode:'concurrent',sameUrl:true});
  for(const count of [1,4,8,11,12,16,20])await run('SWEEP-COUNT-'+count,'2000×3000串行挂载并发decode，count='+count,page=>lab(page,{size:'2000x3000',count,mounted:true,decodeMode:'concurrent'}),{size:'2000x3000',count,mounted:true,decodeMode:'concurrent'});
  // Real directory flip: load first page and attempt concurrent decode per page (same as probe) vs sequential.
  for(const mode of ['concurrent','sequential']){
    const {context,page}=await fresh();
    try{
      await page.evaluate(()=>{document.body.innerHTML='<div id="decode-lab"></div>';});
      for(const size of ['2000x3000']){const result=await lab(page,{size,count:20,mounted:true,decodeMode:mode,removeWhen:'between',phases:3});scenarios.push({id:'FLIP-'+mode,title:'三页连续翻页 '+mode+' decode',size,result});console.log('FLIP-'+mode,JSON.stringify(result.rounds.map(r=>({phase:r.phase,loadMs:r.loadMs,ok:r.ok,failed:r.failed,failureKinds:r.failureKinds}))))}
    }finally{await context.close()}
  }
  const img06=scenarios.find(scenario=>scenario.id==='IMG06');
  const displayedButRejected=(img06?.result.rounds||[]).flatMap(round=>round.failures||[]).filter(f=>f.complete&&f.naturalWidth>0);
  scenarios.push({id:'IMG08',title:'图片已成功显示但 decode 拒绝（从IMG06失败明细提取）',derivedFrom:'IMG06',displayedButRejected:displayedButRejected.length,withConnectedTrue:displayedButRejected.filter(f=>f.isConnectedBefore&&f.isConnectedAfter).length,sample:displayedButRejected.slice(0,3)});
  const report={generatedBy:'quality/scripts/diagnose-image-decode.mjs',environment:'Local headless Chromium, fresh context per scenario, real 2000×3000/3000×2000 fixtures over local HTTP route; 20 mounted 2000×3000 images would be ~480MB decoded RGBA if all retained (24MB each) — a useful pressure estimate, not measured native memory',hypotheses:{imageBytesCorrupt:'single/sequential outcomes test this',domRemoval:'observed only when isConnected=false in IMG05/IMG07',decodeResourcePressure:'supported if attached IMG06 fails while single/sequential pass',addressChange:'controlled here: src/currentSrc never changes after load',browserCancel:'possible internal cause, not observable directly'},scenarios};
  writeFileSync('tools/image-decode-diagnostics.json',JSON.stringify(report,null,2)+'\n','utf8');
}finally{await browser.close();server.closeAllConnections();server.close()}
