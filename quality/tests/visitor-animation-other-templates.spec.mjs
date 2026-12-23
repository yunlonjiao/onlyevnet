import {test,expect} from './fixtures.mjs';

for(const template of ['05-live-poster','06-band-live','07-tea-party','08-birthday']){
  test(template+' hero entrance animations advance across frames and finish',async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto('/studio/preview.html?template='+template+'&project=animation-probe-'+template);
    await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
    const frame=page.frameLocator('#previewFrame');
    const result=await frame.locator('body').evaluate(async()=>{
      const names=new Set(),counts=[];
      const start=performance.now();
      await new Promise(resolve=>requestAnimationFrame(function tick(){
        const running=document.getAnimations().filter(animation=>animation.playState==='running'&&animation.animationName!=='ribbon');
        counts.push(running.length);
        running.forEach(animation=>names.add(animation.animationName||''));
        if(performance.now()-start<1400)requestAnimationFrame(tick);else resolve();
      }));
      return {names:[...names],counts};
    });
    expect(result.counts[0]).toBeGreaterThan(0);
    expect(result.counts.at(-1)).toBe(0);
    expect(result.names).toContain('heroKv');
    expect(result.names.some(name=>name==='heroTitle'||name==='heroText')).toBe(true);
  });
}
