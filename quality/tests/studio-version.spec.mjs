import {test,expect} from './fixtures.mjs';

test('the editor shows the version from studio/version.js outside the production domain',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=version-check');
  const expected=await page.evaluate(async()=>'v'+(await import('/studio/version.js?v=8.52.0')).STUDIO_VERSION);
  await expect(page.locator('#studioVersion')).toBeVisible();
  await expect(page.locator('#studioVersion')).toHaveText(expected);
});

test('the version badge is hidden on onlyevent.cn and shown on previews',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=version-hide');
  const result=await page.evaluate(async()=>{
    const {applyStudioVersion}=await import('/studio/version.js?v=8.52.0');
    const probe=host=>{applyStudioVersion(document,host);return document.querySelector('#studioVersion').hidden};
    return {production:probe('onlyevent.cn'),www:probe('www.onlyevent.cn'),preview:probe('onlyevent-preview.pages.dev'),local:probe('127.0.0.1'),lookalike:probe('onlyevent.cn.evil.example')};
  });
  expect(result).toEqual({production:true,www:true,preview:false,local:false,lookalike:false});
});
