import {test,expect} from './fixtures.mjs';
import {resolve} from 'node:path';
import {useCloudPublisher,signInCloud} from './cloud-publisher.mjs';

test.use({viewport:{width:1440,height:900}});

test('a new organizer can register, choose a template and reach the editor',async({page})=>{
  await useCloudPublisher(page);
  await page.goto('/admin/');
  await page.locator('[data-auth-page="register"]').click();
  await page.locator('#authQuickName').fill('首次体验主办方');
  await page.locator('#authQuickPassword').fill('test-password-01');
  await page.locator('#authQuickPassword2').fill('test-password-01');
  await page.locator('#authQuickRegisterForm button[type="submit"]').click();
  await expect(page.locator('#authRecoveryCodeResult')).toBeVisible();
  await page.locator('#authEnterAdmin').click();

  await expect(page.locator('#adminShell')).toBeVisible();
  await expect(page.locator('#newProjectHeroBtn')).toBeVisible();
  await page.locator('#newProjectHeroBtn').click();
  await expect(page.locator('#templateGrid')).toBeVisible();
  await page.locator('[data-template="01-ip-only"]:visible').click();
  await expect(page.locator('#createDialog')).toBeVisible();
  await page.locator('#createProjectName').fill('首次体验活动');
  await page.locator('#createForm button[type="submit"]').click();

  await page.waitForURL(/\/studio\/\?/);
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  await expect(page.locator('#publishBtn')).toBeVisible();
  await expect(page.locator('[data-page-tool="hero"]')).toBeVisible();
});

test('the first hero upload confirms the crop and refreshes the panel',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'上传体验');
  await page.goto('/admin/');
  await page.evaluate(()=>localStorage.setItem('onlyevent-admin-projects-v1',JSON.stringify([{id:'first-run-upload',name:'上传体验活动',templateId:'01-ip-only',status:'draft',updatedAt:new Date().toISOString(),siteUrl:''}])));
  await page.goto('/studio/?template=01-ip-only&project=first-run-upload&name=%E4%B8%8A%E4%BC%A0%E4%BD%93%E9%AA%8C%E6%B4%BB%E5%8A%A8');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();

  await page.locator('[data-page-tool="hero"]').click();
  const upload=page.locator('[data-hero-image="heroImage"]:visible');
  expect(await upload.evaluate(el=>getComputedStyle(el,'::before').content)).toContain('上传');
  await upload.click();
  await page.locator('#imageInput').setInputFiles(resolve(process.cwd(),'..','admin/covers/template-01.png'));
  await expect(page.locator('#imageCropDialog')).toBeVisible();
  await page.locator('#cropApply').click();

  await expect(page.locator('#inspector .item-media img')).toBeVisible();
  await expect(page.locator('#inspector [data-hero-image="heroImage"]')).toHaveCount(0);
  await expect(page.locator('#inspector [data-hero-image-remove="heroImage"]')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>{
    const key=Object.keys(localStorage).find(k=>k.startsWith('onlyevent-studio-v8:01-ip-only:first-run-upload')&&k.endsWith(':iframe'));
    return key?String(JSON.parse(localStorage.getItem(key)).heroImage||''):'';
  })).not.toBe('');
});

test('first preview opens a visitor page and the first publish returns a public URL',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'发布体验');
  await page.goto('/studio/?template=01-ip-only&project=first-run-publish');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();

  const popupPromise=page.waitForEvent('popup');
  await page.locator('#previewBtn').click();
  const popup=await popupPromise;
  const preview=popup.frameLocator('#previewFrame');
  await expect(preview.locator('.hero')).toBeVisible({timeout:15000});
  await popup.close();

  await page.locator('#publishBtn').click();
  await expect(page.locator('#publishDialog')).toBeVisible();
  await page.locator('#publishSlug').fill('first-run-publish');
  await page.locator('#publishPrimary').click();
  await expect(page.locator('#publishUrl')).toHaveText('https://first-run-publish.onlyevent.cn');
  await expect(page.locator('#publishStatus')).toHaveText('网站已上线');
});
