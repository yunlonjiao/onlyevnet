import {test,expect} from './fixtures.mjs';
// Current production template lineup: 01/02 IP ONLY, 03/04 creator-fair.
// Retired visual experiments are covered in Git history rather than active release QA.
const templates=[
  ['02-scrapbook','.scrap-pass'],
  ['03-creator-market','[data-oe-mount="product-tiles"] .cm-tile'],
  ['04-creator-catalogue','[data-oe-mount="catalogue-book"] .cb-book']
];
for(const [id,selector] of templates){
 test(id+' renders its own functional visual component',async({page})=>{
   await page.goto('/studio/?template='+id+'&project=component-current-'+id);
   const frame=page.frameLocator('#liveFrame');
   await expect(frame.locator(selector).first()).toBeAttached();
   await expect(page.locator('#inspector')).toBeVisible();
 });
}
test('Market layouts remain distinct rather than sharing one skin',async({page})=>{
 const markers=[];
 for(const id of ['03-creator-market','04-creator-catalogue']){
   await page.goto('/studio/?template='+id+'&project=market-distinct-'+id);
   const frame=page.frameLocator('#liveFrame');
   await frame.locator(id.startsWith('03')?'.cm-tile':'.cb-book').first().waitFor({state:'attached'});
   const marker=await frame.locator('body').evaluate(el=>({
     hasRecommendations:!!el.querySelector('.cm-tile'),
     hasBook:!!el.querySelector('#catalogue .cb-book'),
     bg:getComputedStyle(el.querySelector('.cm-site,.cc-site')||el).backgroundColor
   }));
   markers.push(marker);
 }
 expect(markers[0].hasRecommendations).toBe(true);
 expect(markers[1].hasBook).toBe(true);
 expect(markers[0].bg).not.toBe(markers[1].bg);
});

