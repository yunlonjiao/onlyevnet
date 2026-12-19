import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:1440,height:900}});

for(const [template,collection,path] of [
  ['02-scrapbook','guests','guests.0.image'],
  ['02-scrapbook','socialLinks','socialLinks.0.image'],
  ['07-tea-party','guide','guide.items.0.image']
]){
  test(template+' '+collection+' accepts a PNG and restores it after reload',async({page})=>{
    const section=collection==='guide'?'guide':'home';
    await page.goto('/studio/?template='+template+'&project=media-roundtrip-'+collection);
    const navigate=()=>page.locator('.page-nav [data-page="'+section+'"]').click();
    await navigate();
    await page.locator('[data-page-content-manager="'+collection+'"]').click();
    await page.locator('#contentListPanel [data-open-item="0"]').click();
    const chooser=page.waitForEvent('filechooser');
    await page.locator('[data-media-path="'+path+'"]').first().click();
    await (await chooser).setFiles('fixtures/site-shot.png');
    await expect(page.locator('#cropStage:not(.loading) cropper-selection')).toBeVisible();
    await page.locator('#cropApply').click();
    const image=page.frameLocator('#liveFrame').locator('[data-oe-image="'+path+'"] img').first();
    await expect(page.locator('#imageCropDialog')).toBeHidden();
    await page.reload();
    await navigate();
    await expect(image).toBeVisible();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
  });
}
