import {test,expect} from './fixtures.mjs';

test('scheduled announcements stay hidden until publication and follow home navigation',async({page,browser})=>{
  const now=Date.UTC(2030,0,1);
  await page.goto('/studio/render.html');
  await page.evaluate(now=>{
    const updates=[{id:'future',title:'Future announcement',date:'01/01',publishAt:new Date(now+15000).toISOString()}];
    localStorage.setItem('oe-preview-state:02-scrapbook:scheduled',JSON.stringify({updates,entryAnimation:{enabled:false}}));
  },now);
  await page.clock.install({time:new Date(now)});
  await page.goto('/studio/preview.html?template=02-scrapbook&project=scheduled');
  const frame=page.frameLocator('#previewFrame');
  const updates=frame.locator('body[data-oe-ready] #updates');
  await expect(updates.locator('[data-publish-at]')).toHaveCount(1);
  await expect(updates).toBeHidden({timeout:1500});
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#previewFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  await page.clock.fastForward(31000);
  await expect(updates).toBeVisible();
  const visitor=await browser.newPage();
  await visitor.clock.install({time:new Date(now)});
  await visitor.route('https://visitor.test/event',r=>r.fulfill({contentType:'text/html',body:html}));
  await visitor.goto('https://visitor.test/event',{waitUntil:'domcontentloaded'});
  const section=visitor.locator('#updates');
  await expect(section).toBeHidden({timeout:1500});
  await visitor.clock.fastForward(31000);
  await expect(section.locator('[data-publish-at]')).toBeVisible();
  await visitor.locator('[data-page-link="booths"]:visible').first().click();
  await expect(section).toBeHidden();
  await visitor.locator('#booths .section-back:visible').first().click();
  await expect(section).toBeVisible();
  await visitor.close();
});

for(const template of ['01-ip-only','02-scrapbook','03-creator-market','05-live-poster','06-band-live','07-tea-party','08-birthday']){
  test(template+' counts only published announcements toward the homepage limit',async({page,browser})=>{
    const now=Date.UTC(2030,0,1);
    await page.goto('/studio/render.html');
    await page.evaluate(({template,now})=>{
      const updates=['Soon','First','Second','Third','Fourth'].map((title,i)=>({
        id:'u'+i,title,date:'01/01',publishAt:i===0?new Date(now+15000).toISOString():''
      }));
      localStorage.setItem('oe-preview-state:'+template+':queue',JSON.stringify({updates,entryAnimation:{enabled:false}}));
    },{template,now});
    await page.clock.install({time:new Date(now)});
    await page.goto('/studio/preview.html?template='+template+'&project=queue');
    const frame=page.frameLocator('#previewFrame');
    await expect(frame.locator('body[data-oe-ready] #updates')).toBeVisible();
    const html=await page.evaluate(()=>new Promise(resolve=>{
      addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
      document.querySelector('#previewFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
    }));
    const visitor=await browser.newPage();
    await visitor.clock.install({time:new Date(now)});
    await visitor.route('https://visitor.test/event',r=>r.fulfill({contentType:'text/html',body:html}));
    await visitor.goto('https://visitor.test/event',{waitUntil:'domcontentloaded'});
    const limit=template==='02-scrapbook'?5:3;
    for(const [host,clock] of [[frame,page.clock],[visitor,visitor.clock]]){
      const rows=host.locator('#updates a[data-page-link]:visible');
      await expect(rows).toHaveCount(Math.min(limit,4),{timeout:2000});
      await expect(rows.first()).toContainText('First');
      await clock.fastForward(31000);
      await expect(rows).toHaveCount(limit);
      await expect(rows.first()).toContainText('Soon');
      await expect(rows.last()).toContainText(limit===3?'Second':'Fourth');
    }
    await visitor.close();
  });
}

test('04 catalogue rebuilds the contents when the first announcement is due',async({page,browser})=>{
  const now=Date.UTC(2030,0,1);
  await page.goto('/studio/render.html');
  await page.evaluate(now=>{
    const updates=[{id:'later',title:'Book news',publishAt:new Date(now+15000).toISOString()}];
    localStorage.setItem('oe-preview-state:04-creator-catalogue:news',JSON.stringify({updates}));
  },now);
  await page.clock.install({time:new Date(now)});
  await page.goto('/studio/preview.html?template=04-creator-catalogue&project=news');
  const frame=page.frameLocator('#previewFrame');
  await expect(frame.locator('.cb-cover-badge')).toBeVisible();
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#previewFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  const visitor=await browser.newPage();
  await visitor.clock.install({time:new Date(now)});
  await visitor.route('https://visitor.test/event',r=>r.fulfill({contentType:'text/html',body:html}));
  await visitor.goto('https://visitor.test/event',{waitUntil:'domcontentloaded'});
  await visitor.locator('.cb-cover-badge').click();
  await expect(visitor.locator('.cb-kind-contents')).toBeVisible();
  await expect(visitor.locator('.cb-news-item')).toHaveCount(0);
  await visitor.clock.runFor(31000);
  await expect(visitor.locator('.cb-news-item')).toContainText('Book news');
  await visitor.close();
  await frame.locator('.cb-cover-badge').click();
  await expect(frame.locator('.cb-kind-contents')).toBeVisible();
  await expect(frame.locator('.cb-news-item')).toHaveCount(0);
  await page.clock.runFor(31000);
  await expect(frame.locator('.cb-news-item')).toContainText('Book news');
});

for(const width of [390,1440])for(const target of ['map','tickets','circles','backcover']){
  test('04 keeps the '+target+' open when news adds a page at '+width,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({reducedMotion:'reduce'});
    const now=Date.UTC(2030,0,1);
    await page.goto('/studio/render.html');
    await page.evaluate(now=>{
      const updates=[{id:'later',title:'Book news',publishAt:new Date(now+15000).toISOString()}];
      localStorage.setItem('oe-preview-state:04-creator-catalogue:reading',JSON.stringify({updates}));
    },now);
    await page.clock.install({time:new Date(now)});
    await page.goto('/studio/preview.html?template=04-creator-catalogue&project=reading');
    const frame=page.frameLocator('#previewFrame');
    await frame.locator('.cb-cover-badge').click();
    const jump=frame.locator('.cb-jump');
    const total=Number(await jump.getAttribute('max'));
    if(target!=='backcover'){
      const label={map:'VENUE MAP',tickets:'ADMISSION',circles:'CIRCLE LIST'}[target];
      await frame.locator('.cb-contents button').filter({hasText:label}).click();
    }else{
      await jump.fill(String(total));
      await jump.press('Enter');
    }
    const current=frame.locator('.cb-kind-'+target);
    await expect(current).toBeVisible({timeout:2500});
    await page.clock.fastForward(31000);
    if(width===390)await expect(jump).toHaveAttribute('max',String(total+1),{timeout:2000});
    await expect(current).toBeVisible({timeout:1500});
    await page.setViewportSize({width:width===390?1440:390,height:844});
    await expect(frame.locator('.cb-book.is-single')).toHaveCount(width===390?0:1);
    await expect(current).toBeVisible();
  });
}
