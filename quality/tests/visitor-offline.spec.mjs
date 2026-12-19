import http from 'node:http';
import {once} from 'node:events';
import {test,expect} from '@playwright/test';
import {VISITOR_SW,VISITOR_SW_HEADERS} from '../../cloud/src/visitor-sw.js';

test('visitor worker upgrades only its own cache and serves the homepage and image offline',async({browser})=>{
  const server=http.createServer((request,response)=>{
    if (request.url==='/sw.js') {
      response.writeHead(200,VISITOR_SW_HEADERS);
      return response.end(VISITOR_SW);
    }
    if (request.url==='/logo.svg') {
      response.writeHead(200,{'content-type':'image/svg+xml','cache-control':'no-store'});
      return response.end('<svg xmlns="http://www.w3.org/2000/svg" width="25" height="25"><circle cx="12" cy="12" r="10"/></svg>');
    }
    response.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});
    response.end('<h1>展会首页</h1><img src="/logo.svg">');
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  const context=await browser.newContext({serviceWorkers:'allow',viewport:{width:390,height:844}});
  try {
    const page=await context.newPage();
    await page.goto(origin);
    await page.evaluate(async()=>{
      await caches.open('unrelated');
      await caches.open('oe-visitor-v2');
      await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await page.reload();
    await expect.poll(()=>page.evaluate(async()=>!!(await caches.match('/')) && !!(await caches.match('/logo.svg')))).toBe(true);
    const keys=await page.evaluate(()=>caches.keys());
    expect(keys).toContain('unrelated');
    expect(keys).not.toContain('oe-visitor-v2');
    await context.setOffline(true);
    const response=await page.goto(origin+'/?offline');
    expect(response.fromServiceWorker()).toBe(true);
    await expect(page.locator('h1')).toHaveText('展会首页');
    await expect(page.locator('img')).toHaveJSProperty('naturalWidth',25);
  } finally {
    await context.close();
    server.close();
    server.closeAllConnections();
  }
});
