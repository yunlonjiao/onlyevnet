import {test,expect} from './fixtures.mjs';

for(const template of ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue']){
  test(template+' does not replay entry animation after page navigation',async({page})=>{
    await page.goto('/studio/preview.html?template='+template+'&project=animation-nav-'+template);
    await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
    const frame=page.frameLocator('#previewFrame');
    await expect(frame.locator('body')).not.toHaveText(/^\s*Loading preview/);
    const skip=frame.locator('#skip');
    if(await skip.count()&&await skip.isVisible())await skip.click();
    else await frame.locator('.gate').evaluate(el=>el.click());
    await expect(frame.locator('#loader')).toHaveClass(/hide/,{timeout:7000});
    const before=await frame.locator('#loader').evaluate(el=>({hide:el.classList.contains('hide'),playing:el.classList.contains('entry-playing')}));
    expect(before).toEqual({hide:true,playing:false});
    const pageLink=frame.locator('[data-page-link="booths"]:visible').first();
    if(await pageLink.count())await pageLink.click();
    const sampled=await frame.locator('body').evaluate(async()=>{
      const loader=document.querySelector('#loader');
      const samples=[];
      await new Promise(resolve=>{
        requestAnimationFrame(function tick(){samples.push({hide:loader.classList.contains('hide'),playing:loader.classList.contains('entry-playing')});
          if(samples.length<25)requestAnimationFrame(tick);else resolve()});
      });
      return samples;
    });
    expect(sampled.every(sample=>sample.hide&&!sample.playing)).toBe(true);
  });
}
