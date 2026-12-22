import {test,expect} from './fixtures.mjs';

const templates=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];

test('all eight templates honor reduced motion and remain ready/navigable',async({page})=>{
  test.setTimeout(180000);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const template of templates){
    await page.goto('/studio/preview.html?template='+template+'&project=reduced-motion-'+template+'&embed=1');
    await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
    const frame=page.frameLocator('#previewFrame');
    await expect(frame.locator('body')).not.toHaveText(/^\s*Loading preview/);
    const result=await frame.locator('body').evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const active=document.getAnimations().filter(animation=>animation.playState==='running').map(animation=>{
        const timing=animation.effect?.getComputedTiming?.();
        return {name:animation.animationName||'',duration:Number(timing?.duration)||0,iterations:Number(timing?.iterations)||0};
      });
      return {reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
        ready:document.documentElement.dataset.oeVisitorReady==='1',active};
    });
    expect(result.reduced,template).toBe(true);
    expect(result.ready,template).toBe(true);
    expect(result.active.filter(item=>item.name&&item.duration>100),template+' long CSS animations: '+JSON.stringify(result.active)).toEqual([]);
  }
});
