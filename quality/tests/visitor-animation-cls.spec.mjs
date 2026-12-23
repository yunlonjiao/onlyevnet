import {test,expect} from './fixtures.mjs';

for(const template of ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday']){
  test(template+' has no post-ready layout-shift spike',async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await page.addInitScript(()=>{
      window.__clsAfterReady=0;
      window.__clsObserve=true;
      new PerformanceObserver(list=>{
        if(!window.__clsObserve)return;
        for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__clsAfterReady+=entry.value;
      }).observe({type:'layout-shift',buffered:true});
    });
    await page.goto('/studio/preview.html?template='+template+'&project=animation-cls-'+template);
    await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
    const frame=page.frameLocator('#previewFrame');
    await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
    await frame.locator('body').evaluate(()=>{window.__clsAfterReady=0;window.__clsObserve=true});
    await page.waitForTimeout(1200);
    const cls=await frame.locator('body').evaluate(()=>window.__clsAfterReady);
    expect(cls).toBeLessThan(0.01);
  });
}
