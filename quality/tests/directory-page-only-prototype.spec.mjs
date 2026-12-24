import {test,expect} from './fixtures.mjs';

test('page-only directory prototype keeps full search, tabs, wishlist and booth detail behavior',async({page})=>{
  const key='oe-preview-state:01-ip-only:page-only-prototype';
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=page-only-prototype');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};
    state.booths=Array.from({length:100},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'原型社团 '+i,logo:'',type:'同人',intro:'介绍 '+i,products:[{id:'p'+i,name:'原型制品 '+i,tag:'测试',price:'¥10',note:'',image:''}]}));
    localStorage.setItem(key,JSON.stringify(state));
  },key);
  await page.goto('/studio/preview.html?template=01-ip-only&project=page-only-prototype');
  const frame=page.frameLocator('#previewFrame');
  await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
  await frame.locator('a[data-page-link="booths"]').first().evaluate(el=>el.click());
  await expect(frame.locator('#booths')).toBeVisible();
  await frame.locator('body').evaluate(()=>{
    const box=document.querySelector('#booths .booth-directory-rich');box.dataset.directoryPageOnly='1';
    box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
  });
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
  await frame.locator('#booths [data-directory-search]').fill('原型制品 77');
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(1);
  const product=frame.locator('#booths [data-wishlist-product]');
  await product.click();
  await expect(product).toHaveText('★ 已加入');
  await expect(frame.locator('#booths [data-wishlist-count]')).toHaveText('1');
  await frame.locator('#booths [data-directory-search]').fill('');
  await frame.locator('#booths [data-directory-view-btn="booths"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  const booth=frame.locator('#booths [data-directory-card][data-kind="booth"]').first();
  await booth.evaluate(el=>el.click());
  await expect(frame.locator('.oe-booth-detail')).toBeVisible();
});
