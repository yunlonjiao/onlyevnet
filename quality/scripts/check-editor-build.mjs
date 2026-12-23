import {readdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createStaticServer} from './static-server.mjs';
import {inspectorChunks} from '../../studio/editor/inspectors/chunks.js';

const server = createStaticServer(fileURLToPath(new URL('../../cloud/web', import.meta.url)));
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({viewport:{width:2000,height:1000}});
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => console.error(error.message));
  page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text().slice(0,160)); });
  const assets = new Set();
  const requests = new Map();
  page.on('request', request=>{
    if(request.resourceType()!=='script')return;
    const url=new URL(request.url());
    if(url.pathname.startsWith('/studio/renderer/')){
      const list=requests.get(url.pathname)||[];
      list.push(url.search);
      requests.set(url.pathname,list);
    }
  });
  page.on('response', response => {
    if (!response.ok()) console.error(response.status(), response.url());
    if (response.ok()) assets.add(new URL(response.url()).pathname);
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/studio/');
  const frame = page.frameLocator('#liveFrame');
  await frame.locator('.hero').first().waitFor();
  await page.locator('[data-page-tool="basic"]').first().click();
  await page.locator('#inspector input').first().waitFor();
  await page.locator('.page-nav [data-page="booths"]').click();
  await frame.locator('#booths [data-oe-item="booths"]').first().evaluate(el => el.click());
  await page.locator('#inspector [data-key="name"]').waitFor();
  await page.locator('#createCustomPageBtn').click();
  await page.locator('[data-custom-page-preset="custom"]').click();
  await page.locator('.custom-page-row').first().waitFor();
  for (const {source,dist} of Object.values(inspectorChunks)) {
    assert.ok(assets.has(dist), dist);
    assert.ok(!assets.has(source), 'Unexpected source fallback: ' + source);
  }
  const web=new URL('../../cloud/web/',import.meta.url);
  const version=path=>createHash('sha256').update(readFileSync(new URL(path.slice(1),web))).digest('hex').slice(0,12);
  const bundle=readFileSync(new URL('studio/dist/editor.js',web),'utf8');
  for(const path of ['/studio/vendor/qrcode.js',...Object.values(inspectorChunks).map(chunk=>chunk.dist)]){
    assert.ok(bundle.includes(path+'?v='+version(path)),path);
  }
  const crop=await browser.newPage({viewport:{width:1440,height:900}});
  crop.setDefaultTimeout(10000);
  const attempts=[];
  const cropPath='/studio/vendor/cropperjs.js';
  await crop.route('**/vendor/cropperjs.js*',route=>{
    attempts.push(new URL(route.request().url()).searchParams);
    return attempts.length===1?route.abort():route.continue();
  });
  await crop.goto('http://127.0.0.1:'+server.address().port+'/studio/?template=02-scrapbook&project=build-crop');
  await crop.locator('.page-nav [data-page="home"]').click();
  await crop.locator('[data-page-content-manager="guests"]').click();
  await crop.locator('#contentListPanel [data-open-item]').first().click();
  const chooser=crop.waitForEvent('filechooser');
  await crop.locator('[data-media-path="guests.0.image"]').first().click();
  await (await chooser).setFiles(fileURLToPath(new URL('../fixtures/site-shot.png',import.meta.url)));
  await crop.locator('#cropStage:not(.loading) cropper-selection').waitFor();
  assert.deepEqual(attempts.map(params=>params.get('retry')),[null,'1']);
  for(const params of attempts)assert.equal(params.get('v'),version(cropPath));
  await crop.close();
  const studio=await browser.newPage({viewport:{width:1440,height:900}});
  const unversioned=new Set();
  studio.on('request',request=>{
    const url=new URL(request.url());
    if(url.origin===new URL(page.url()).origin&&url.pathname.endsWith('.js')&&!url.searchParams.has('v'))unversioned.add(url.pathname);
  });
  const previews=readdirSync(new URL('../../cloud/web/studio/dist/previews/',import.meta.url))
    .filter(file=>file.endsWith('-preview.js'));
  assert.equal(previews.length,8);
  for(const file of previews){
    const id=file.slice(0,-'-preview.js'.length);
    await studio.goto('http://127.0.0.1:'+server.address().port+'/studio/?template='+id+'&project=build-'+id);
    const ready='body[data-oe-ready="1"][data-oe-template="'+id+'"]';
    await studio.frameLocator('#liveFrame').locator(ready).waitFor({state:'attached',timeout:10000});
    assets.clear();
    requests.clear();
    await page.goto('http://127.0.0.1:'+server.address().port+'/studio/preview.html?template='+id+'&project=build-check');
    const preview=page.frameLocator('#previewFrame');
    await preview.locator('body[data-oe-ready="1"][data-oe-template="'+id+'"]').waitFor({state:'attached'});
    const hints=await preview.locator('link[rel="modulepreload"]').evaluateAll(links=>links.map(link=>new URL(link.href).pathname));
    for(const module of ['readable-type','publication','lifecycle']){
      const path='/studio/renderer/'+module+'.js';
      assert.ok(hints.includes(path),id+' missing hint '+path);
      assert.equal(requests.get(path)?.length,1,id+' duplicate or missing '+path);
    }
    assert.ok(!hints.includes('/studio/renderer/export.js'));
    assert.ok(assets.has('/studio/dist/previews/'+file),file);
    assert.ok(!assets.has('/studio/templates/'+file),'Unexpected preview source fallback: '+file);
    const html=await page.evaluate(()=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('Export timed out')),10000);
      const frame=document.querySelector('#previewFrame').contentWindow;
      addEventListener('message',event=>{
        if(event.source!==frame||event.data?.type!=='OE_EXPORT_HTML_RESULT')return;
        clearTimeout(timer);
        resolve(event.data.html);
      });
      frame.postMessage({type:'OE_EXPORT_HTML'},location.origin);
    }));
    const visitor=await browser.newPage();
    const errors=[];
    visitor.on('pageerror',error=>errors.push(error.message));
    await visitor.route('**/*',route=>route.abort());
    await visitor.setContent(html,{waitUntil:'domcontentloaded'});
    assert.equal(await visitor.locator('html').getAttribute('data-oe-template'),id);
    assert.equal(await visitor.evaluate(()=>typeof window.__oeApplyReadableType),'function');
    assert.equal(await visitor.locator('script[src],link[rel="stylesheet"]').count(),0);
    assert.deepEqual(errors,[],id);
    await visitor.close();
  }
  assert.deepEqual([...unversioned],[]);
  await studio.close();
  console.log('Checked three inspector bundles, eight editors, previews and offline exports.');
} finally {
  await browser?.close();
  server.close();
  server.closeAllConnections();
}
