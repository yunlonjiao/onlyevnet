import {test,expect} from './fixtures.mjs';

test('mobile schedule hides single-day controls and filters multiple days',async({page})=>{
  const template='01-ip-only';
  await page.goto('/studio/render.html');
  for(const days of [1,2]){
    await page.evaluate(({template,days})=>{
      const schedule=Array.from({length:days},(_,i)=>({id:'s'+i,day:'DAY '+(i+1),title:'Show '+i,time:'12:00'}));
      localStorage.setItem('oe-preview-state:'+template+':days'+days,JSON.stringify({schedule,entryAnimation:{enabled:false}}));
    },{template,days});
    await page.goto('/studio/preview.html?template='+template+'&project=days'+days);
    const frame=page.frameLocator('#previewFrame');
    const bar=frame.locator('body[data-oe-ready] #activities .activity-day-tabs');
    await expect(bar.locator('button')).toHaveCount(days);
    for(const width of [431,430,390]){
      await page.setViewportSize({width,height:844});
      await expect(bar).toHaveCSS('display',days===1?'none':width<=430?'grid':'flex');
    }
    if(days===2){
      await frame.locator('.nav .links a[href="#activities"]').first().evaluate(el=>el.click());
      await bar.locator('button').last().click();
      const rows=frame.locator('#activities [data-activity-index][data-activity-day]');
      await expect(rows.first()).toBeHidden();
      await expect(rows.last()).toBeVisible();
    }
  }
});
