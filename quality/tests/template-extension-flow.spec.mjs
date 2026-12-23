import {test,expect} from './fixtures.mjs';

test('an internal ninth template can boot, preview, export and reopen',async({page})=>{
  const id='09-internal-extension';
  const injected=[
    "import {registerTemplateExtension} from '/studio/templates/lazy-registry.js';",
    "import {template01} from '/studio/templates/01-ip-only.js';",
    "import {previewStyle,previewBody} from '/studio/templates/01-ip-only-preview.js';",
    "import {registerTemplatePreviewExtension} from '/studio/templates/preview-registry.js';",
    "import {defineTemplateAdapters,registerTemplateAdapters} from '/studio/templates/component-adapters/template-extension.js';",
    "const id='09-internal-extension';",
    "const defaults=structuredClone(template01.defaults);defaults.templateId=id;",
    "registerTemplateExtension({...template01,id,name:'内部扩展示例',label:'内部扩展示例',studioName:'内部扩展示例',defaults});",
    "registerTemplatePreviewExtension(id,{style:previewStyle,body:previewBody});",
    "registerTemplateAdapters(defineTemplateAdapters(id,{guestMarkup:({name})=>'<article class=\"ninth-guest\">'+name+'</article>'}));"
  ].join('\n');
  await page.route('**/studio/template-extension-test-register.js',route=>route.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body:injected}));
  await page.route(url=>url.pathname==='/studio/editor/studio-entry.js',async route=>{
    const response=await route.fetch();
    const source=await response.text();
    await route.fulfill({response,body:"import '/studio/template-extension-test-register.js';\n"+source,contentType:'text/javascript; charset=utf-8'});
  });
  await page.goto('/studio/?template='+id+'&project=template-extension-flow');
  const frame=page.frameLocator('#liveFrame');
  await expect(page.locator('#workspaceTemplateName')).toContainText('内部扩展示例');
  await expect(frame.locator('.hero')).toBeVisible({timeout:30000});
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',event=>{if(event.data?.type==='OE_EXPORT_HTML_RESULT')resolve(event.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  expect(html).toContain('data-oe-template="'+id+'"');
  await page.reload();
  await expect(page.locator('#workspaceTemplateName')).toContainText('内部扩展示例');
  await expect(frame.locator('.hero')).toBeVisible({timeout:30000});
});

test('the formal template picker can switch 01 to the internal ninth template and back',async({page})=>{
  const id='09-internal-extension';
  const injected=[
    "import {registerTemplateExtension} from '/studio/templates/lazy-registry.js';",
    "import {template01} from '/studio/templates/01-ip-only.js';",
    "import {previewStyle,previewBody} from '/studio/templates/01-ip-only-preview.js';",
    "import {registerTemplatePreviewExtension} from '/studio/templates/preview-registry.js';",
    "import {defineTemplateAdapters,registerTemplateAdapters} from '/studio/templates/component-adapters/template-extension.js';",
    "const id='09-internal-extension';",
    "const defaults=structuredClone(template01.defaults);defaults.templateId=id;",
    "registerTemplateExtension({...template01,id,name:'内部扩展示例',label:'内部扩展示例',studioName:'内部扩展示例',defaults});",
    "registerTemplatePreviewExtension(id,{style:previewStyle,body:previewBody});",
    "registerTemplateAdapters(defineTemplateAdapters(id,{guestMarkup:({name})=>'<article class=\"ninth-guest\">'+name+'</article>'}));"
  ].join('\n');
  await page.route('**/studio/template-extension-test-register.js',route=>route.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body:injected}));
  await page.route(url=>url.pathname==='/studio/editor/studio-entry.js',async route=>{
    const response=await route.fetch();
    const source=await response.text();
    await route.fulfill({response,body:"import '/studio/template-extension-test-register.js';\n"+source,contentType:'text/javascript; charset=utf-8'});
  });
  await page.goto('/studio/?template=01-ip-only&project=template-extension-picker');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible({timeout:30000});
  const originalName=await page.locator('#workspaceTemplateName').innerText();
  await page.locator('#workspaceTemplateName').click();
  const options=page.locator('dialog button[data-template]');
  await expect(options).toHaveCount(9);
  await expect(page.locator('dialog button[data-template="'+id+'"]')).toContainText('内部扩展示例');
  await page.locator('dialog button[data-template="'+id+'"]').click();
  await expect.poll(()=>new URL(page.url()).searchParams.get('template')).toBe(id);
  await expect(page.locator('#workspaceTemplateName')).toContainText('内部扩展示例');
  await expect(frame.locator('.hero')).toBeVisible({timeout:30000});
  await page.locator('#workspaceTemplateName').click();
  await page.locator('dialog button[data-template="01-ip-only"]').click();
  await expect.poll(()=>new URL(page.url()).searchParams.get('template')).toBe('01-ip-only');
  await expect(page.locator('#workspaceTemplateName')).toHaveText(originalName);
  await page.locator('#workspaceTemplateName').click();
  await page.locator('dialog button[data-template="'+id+'"]').click();
  await expect.poll(()=>new URL(page.url()).searchParams.get('template')).toBe(id);
  await expect(page.locator('#workspaceTemplateName')).toContainText('内部扩展示例');
  await expect(frame.locator('.hero')).toBeVisible({timeout:30000});
});
