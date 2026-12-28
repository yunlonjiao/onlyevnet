import {test,expect} from './fixtures.mjs';

test('workspace template is a non-clickable label and opens no template switch dialog',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=template-switch-removed');
  const label=page.locator('#workspaceTemplateName');
  await expect(label).toBeVisible();
  expect(await label.evaluate(element=>element.tagName)).toBe('SPAN');
  await expect(label).toHaveAttribute('title','当前模板');
  await expect(label).toHaveText('综合活动站');
  await label.click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await page.locator('dialog [data-template]').count()).toBe(0);
  expect(page.url()).toContain('template=01-ip-only');
});
