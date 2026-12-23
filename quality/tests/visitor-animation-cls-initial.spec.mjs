import {test,expect} from './fixtures.mjs';

for(const template of ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday']){
  test(template+' has a stable initial load before visitor ready',async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await page.addInitScript(()=>{
      window.__initialCls=0;
      new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__initialCls+=entry.value})
        .observe({type:'layout-shift',buffered:true});
    });
    await page.goto('/studio/preview.html?template='+template+'&project=initial-cls-'+template);
    await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
    const frame=page.frameLocator('#previewFrame');
    await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
    await page.waitForTimeout(800);
    const cls=await frame.locator('body').evaluate(()=>window.__initialCls);
    expect(cls).toBeLessThan(0.1);
  });
}
