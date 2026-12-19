import {test,expect} from './fixtures.mjs';

const TEMPLATES=(process.env.OE_VISUAL_TEMPLATES||'01-ip-only,02-scrapbook,03-creator-market,04-creator-catalogue,05-live-poster,06-band-live,07-tea-party,08-birthday').split(',').filter(Boolean);
const WIDTHS=(process.env.OE_VISUAL_WIDTHS||'390,1440').split(',').map(Number).filter(Boolean);
const SECTIONS=[['tickets','#tickets'],['community','#community'],['sponsors','#sponsors']];
const PAGES=[['booths','#booths'],['activities','#activities'],['guests','#guests'],['guide','#guide']];

for(const width of WIDTHS){
  for (const template of TEMPLATES) {
    test(template+' visual baseline at '+width,async({page})=>{
      test.setTimeout(240000);
      await page.setViewportSize({width,height:width===390?844:900});
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.goto('/studio/preview.html?template='+template+'&project=visual-'+width+'&embed=1');
      const preview=page.frameLocator('#previewFrame');
      await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
      await expect(preview.locator('body')).not.toHaveText(/^\s*Loading preview/);
      await preview.locator('body').evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(250);
      await expect(page).toHaveScreenshot(`template-${template}-${width}.png`,{
        animations:'disabled',
        caret:'hide',
        maxDiffPixelRatio:0.01
      });
      for(const [key,selector] of SECTIONS){
        const section=preview.locator(selector);
        if(!await section.count()||!await section.isVisible())continue;
        const box=await section.boundingBox();
        if(!box||box.height<40)continue;
        await section.evaluate(el=>window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+window.scrollY),behavior:'instant'}));
        await page.waitForTimeout(200);
        await expect(page).toHaveScreenshot(`template-${template}-${width}-${key}.png`,{
          animations:'disabled',
          caret:'hide',
          maxDiffPixelRatio:0.01
        });
      }
      if(template==='01-ip-only'){
        for(const [key,selector] of PAGES){
          await preview.locator(`.nav .links a[href="${selector}"]`).evaluate(el=>el.click());
          await page.waitForTimeout(250);
          await expect(page).toHaveScreenshot(`template-${template}-${width}-page-${key}.png`,{
            animations:'disabled',
            caret:'hide',
            maxDiffPixelRatio:0.01
          });
        }
      }
    });
  }
}
