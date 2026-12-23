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

test('a ninth template contributed guest component renders in the real preview',async({page})=>{
  const id='09-internal-guest-extension';
  const injected=[
    "import {registerTemplateExtension} from '/studio/templates/lazy-registry.js';",
    "import {template05} from '/studio/templates/05-live-poster.js';",
    "import {previewStyle,previewBody} from '/studio/templates/05-live-poster-preview.js';",
    "import {registerTemplatePreviewExtension} from '/studio/templates/preview-registry.js';",
    "import {defineTemplateAdapters,registerTemplateAdapters} from '/studio/templates/component-adapters/template-extension.js';",
    "const id='09-internal-guest-extension';",
    "const defaults=structuredClone(template05.defaults);defaults.templateId=id;",
    "registerTemplateExtension({...template05,id,name:'第九模板贡献组件',label:'第九模板贡献组件',studioName:'第九模板贡献组件',defaults});",
    "registerTemplatePreviewExtension(id,{style:previewStyle,body:previewBody});",
    "registerTemplateAdapters(defineTemplateAdapters(id,{guestMarkup:({name})=>'<article class=\"ninth-guest\">'+name+'</article>'}));"
  ].join('\n');
  await page.route('**/studio/template-extension-guest-register.js',route=>route.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body:injected}));
  await page.route(url=>url.pathname==='/studio/editor/studio-entry.js',async route=>{
    const response=await route.fetch();
    const source=await response.text();
    await route.fulfill({response,body:"import '/studio/template-extension-guest-register.js';\n"+source,contentType:'text/javascript; charset=utf-8'});
  });
  await page.route(url=>url.pathname==='/studio/renderer/main.js',async route=>{
    const response=await route.fetch();
    const source=await response.text();
    await route.fulfill({response,body:"import '/studio/template-extension-guest-register.js';\n"+source,contentType:'text/javascript; charset=utf-8'});
  });
  await page.goto('/studio/?template='+id+'&project=template-extension-guest');
  const frame=page.frameLocator('#liveFrame');
  await expect(page.locator('#workspaceTemplateName')).toContainText('第九模板贡献组件');
  const contributed=frame.locator('article.ninth-guest').first();
  await expect(contributed).toBeVisible({timeout:30000});
  const editable=contributed.locator('b').first();
  await expect(editable).toHaveAttribute('contenteditable','true');
  await editable.fill('第九模板编辑保存者');
  await expect(contributed).toContainText('第九模板编辑保存者');
  await page.waitForTimeout(500);
  await page.reload();
  await expect(frame.locator('article.ninth-guest').first()).toContainText('第九模板编辑保存者',{timeout:30000});
  await page.setViewportSize({width:390,height:844});
  await expect(frame.locator('article.ninth-guest').first()).toBeVisible({timeout:30000});
});
