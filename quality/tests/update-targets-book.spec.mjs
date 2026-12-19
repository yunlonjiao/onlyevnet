import {test} from './fixtures.mjs';
test('04 book update targets', async ({page})=>{
  test.setTimeout(300000);
  const targets={top:'cover',tickets:'tickets',booths:'circles','map-home':'map',guide:'rules',community:'community'};
  for(const [target,kind] of Object.entries(targets)){
    await page.goto('/studio/');
    await page.evaluate(async(target)=>{
      const {getTemplate}=await import('/studio/templates/registry.js');
      const d=structuredClone(getTemplate('04-creator-catalogue').defaults);
      d.updates=[{id:'u1',date:'10/01',title:'跳转测试',target}];
      d.entryAnimation={...(d.entryAnimation||{}),enabled:false};
      localStorage.setItem('oe-preview-state:04-creator-catalogue:04-target-'+target,JSON.stringify(d));
    },target);
    await page.goto('/studio/preview.html?template=04-creator-catalogue&project=04-target-'+target);
    const f=page.frameLocator('#previewFrame');
    await f.locator('body[data-oe-ready]').waitFor({timeout:8000});
    await page.waitForTimeout(1800);
    const out=await f.locator('body').evaluate(async({target})=>{
      const book=document.querySelector('[data-catalogue-book]');const opened=book?._oeCatalogueGoKind?.('news');
      await new Promise(r=>setTimeout(r,1200));
      const a=document.querySelector('.cb-news-item[data-catalogue-open]');
      const before=a?.dataset.catalogueOpen;
      a?.click();
      await new Promise(r=>setTimeout(r,900));
      const visible=[...document.querySelectorAll('.cb-page')].filter(x=>x.getClientRects().length).map(x=>({kind:x.className.match(/cb-kind-(\w+)/)?.[1],page:x.dataset.cataloguePage}));
      return {target,opened,book:!!book,method:typeof book?._oeCatalogueGoKind,before,visible};
    },{target});
    const passed=out.visible.some(x=>x.kind===kind);
  console.log(JSON.stringify({...out,expected:kind,ok:passed}));
  if(!passed)throw new Error('04 target failed: '+target+' expected '+kind+' visible '+JSON.stringify(out.visible));
  }
});
