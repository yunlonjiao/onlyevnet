import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:1440,height:900}});
for(const [template,path] of [
  ['02-scrapbook','eventName'],
  ['02-scrapbook','guests.0.works'],
  ['05-live-poster','date'],
  ['06-band-live','guide.items.0.title'],
  ['08-birthday','tagline']
]){
  test(template+' restores '+path+' styling after inline editing',async({page})=>{
    await page.goto('/studio/?template='+template+'&project=focus-'+path);
    const field=page.frameLocator('#liveFrame').locator('[data-oe-field="'+path+'"][contenteditable=true]:visible').first();
    await expect(field).toBeVisible();
    const colors=()=>field.evaluate(el=>{
      const style=getComputedStyle(el);
      return [style.backgroundColor,style.webkitTextFillColor,style.caretColor];
    });
    const original=await colors();
    await field.focus();
    await expect(field).toBeFocused();
    await expect.poll(colors).toEqual(['rgb(255, 247, 179)','rgb(23, 21, 27)','rgb(23, 21, 27)']);
    await field.blur();
    await expect.poll(colors).toEqual(original);
  });
}
