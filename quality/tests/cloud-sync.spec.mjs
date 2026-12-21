import {test,expect} from './fixtures.mjs';
import {useCloudPublisher,signInCloud,loginCloud,visitSite,PUBLISHER} from './cloud-publisher.mjs';

test.use({viewport:{width:1440,height:900}});

test('a signed-in organizer\'s project follows them to a second device',async({page,browser})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'sync-organizer');
  await page.goto('/studio/?template=01-ip-only&project=device-one');
  const field=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  await expect(field).toHaveAttribute('contenteditable','true');
  await field.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('跨设备同步测试');
  await expect(page.locator('#saveState')).toHaveText('已保存 · 云端已同步',{timeout:15000});
  const put=cloud.requests.find(r=>r.method==='PUT'&&r.path==='/api/config');
  expect(put.status).toBe(200);

  const second=await browser.newContext({viewport:{width:1440,height:900}});
  const phone=await second.newPage();
  const secondCloud=await useCloudPublisher(phone,cloud);
  await loginCloud(phone,secondCloud,'sync-organizer');
  await phone.goto('/admin/');
  await expect(phone.locator('#projectGrid .project-card')).toContainText('跨设备同步测试');
  await phone.locator('.edit-project').click();
  await expect(phone).toHaveURL(/template=01-ip-only/);
  const oldBookmark=phone.url();
  await expect(phone.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first()).toHaveText('跨设备同步测试');
  await phone.goto('/admin/');
  await expect(phone.locator('#projectGrid .project-card')).toHaveCount(1);
  await page.locator('#workspaceTemplateName').click();
  await page.locator('dialog[open] [data-template="02-scrapbook"]').click();
  await page.waitForURL(url=>url.searchParams.get('template')==='02-scrapbook');
  await expect(page.locator('#saveState')).toContainText('云端已同步');
  await phone.reload();
  await expect.poll(()=>phone.evaluate(()=>JSON.parse(localStorage.getItem('onlyevent-admin-projects-v1')).map(p=>p.templateId))).toEqual(['02-scrapbook']);
  await phone.locator('.edit-project').click();
  await expect(phone).toHaveURL(/template=02-scrapbook/);
  await expect(phone.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]:visible').first()).toHaveText('跨设备同步测试');
  // Exercise cloud resolution independently of the local project list.
  await phone.evaluate(()=>localStorage.removeItem('onlyevent-admin-projects-v1'));
  await phone.goto(oldBookmark);
  await expect(phone).toHaveURL(/template=02-scrapbook/);
  const reopened=phone.frameLocator('#liveFrame');
  await expect(reopened.locator('.trip-hero')).toBeVisible();
  await reopened.locator('[data-oe-field="eventName"]:visible').first().click();
  await phone.keyboard.press('Control+A');
  await phone.keyboard.type('旧书签编辑');
  await expect(phone.locator('#saveState')).toContainText('云端已同步');
  const {results}=await cloud.env.DB.prepare('SELECT id,config_json FROM projects').all();
  expect(results.map(p=>p.id)).toEqual([put.headers['x-onlyevent-project']]);
  expect(JSON.parse(results[0].config_json).templateId).toBe('02-scrapbook');
  expect(JSON.parse(results[0].config_json).eventName).toBe('旧书签编辑');
  await second.close();
});

test('deleting a project also removes its cloud copy, so it does not come back',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'delete-organizer');
  await page.goto('/studio/?template=01-ip-only&project=to-delete');
  const field=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  await expect(field).toHaveAttribute('contenteditable','true');
  await field.click();await page.keyboard.press('Control+A');await page.keyboard.type('将被删除');
  await expect(page.locator('#saveState')).toHaveText('已保存 · 云端已同步',{timeout:15000});
  await page.goto('/admin/');
  await expect(page.locator('#projectGrid .project-card')).toContainText('将被删除');
  page.once('dialog',d=>d.accept());
  await page.locator('.delete-project').click();
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(0);
  await expect.poll(()=>cloud.requests.filter(r=>r.method==='DELETE'&&r.path.startsWith('/api/projects/')).length).toBe(1);
  await page.reload();
  await expect(page.locator('#adminShell')).toBeVisible();
  await page.waitForTimeout(800);
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(0);
});

test('signed-in image uploads go to R2 and are served back by the Worker',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'upload-organizer');
  await page.goto('/studio/?template=01-ip-only&project=upload-check');
  await expect(page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first()).toBeAttached();
  const url=await page.evaluate(async()=>{
    const m=await import('/studio/publisher.js?v=8.52.0');
    const cloudProjectId=await m.ensureCloudProjectFor({templateId:'01-ip-only',projectId:'upload-check',name:'上传测试'});
    return m.uploadCloudImage({blob:new Blob([new Uint8Array([71,73,70,56,57,97])],{type:'image/gif'}),projectId:cloudProjectId,filename:'x.gif'});
  });
  expect(url.startsWith(PUBLISHER+'/media/uploads/')).toBe(true);
  expect(cloud.requests.find(r=>r.path==='/api/upload').status).toBe(201);
  const stored=[...cloud.env.SITES.objects.keys()].filter(k=>k.startsWith('uploads/'));
  expect(stored).toHaveLength(1);
});

test('signed-out editing never calls the Worker and keeps local saves',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await page.goto('/studio/?template=02-scrapbook&project=offline-only');
  const field=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  await expect(field).toHaveAttribute('contenteditable','true');
  await field.click();await page.keyboard.press('Control+A');await page.keyboard.type('仅本机');
  await expect(page.locator('#saveState')).toHaveText('已保存');
  expect(cloud.requests).toHaveLength(0);
});

test('a second device can update and take down a site that was published from the first',async({page,browser})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'two-device-site');
  await page.goto('/studio/?template=01-ip-only&project=published-here');
  const field=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  await expect(field).toHaveAttribute('contenteditable','true');
  await field.click();await page.keyboard.press('Control+A');await page.keyboard.type('两台设备');
  await expect(page.locator('#saveState')).toHaveText('已保存 · 云端已同步',{timeout:15000});
  await page.locator('#publishBtn').click();
  await page.locator('#publishSlug').fill('two-device');
  await page.locator('#publishPrimary').click();
  await expect(page.locator('#publishStatus')).toHaveText('网站已上线');

  const second=await browser.newContext({viewport:{width:1440,height:900}});
  const phone=await second.newPage();
  const secondCloud=await useCloudPublisher(phone,cloud);
  await loginCloud(phone,secondCloud,'two-device-site');
  await phone.goto('/admin/');
  await expect(phone.locator('#projectGrid .project-card')).toContainText('两台设备');
  // The publish record is rebuilt from the Worker, so the editor offers "update" instead of a second publish.
  await phone.locator('.edit-project').click();
  await expect(phone.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first()).toBeAttached();
  await expect(phone.locator('#publishBtnLabel')).toHaveText('更新网站');
  await phone.goto('/admin/');
  await expect(phone.locator('.open-site').first()).toHaveAttribute('href',/two-device\.onlyevent\.cn/);
  await page.locator('#publishRename').click();
  await page.locator('#publishSlug').fill('renamed-device');
  await page.locator('#publishPrimary').click();
  await expect(page.locator('#publishUrl')).toHaveText('https://renamed-device.onlyevent.cn');
  await phone.reload();
  await expect(phone.locator('.open-site').first()).toHaveAttribute('href',/renamed-device\.onlyevent\.cn/);
  await phone.locator('.edit-project').click();
  await expect(phone.locator('html')).toHaveAttribute('data-oe-boot',/editor-ready|renderer-ready/);
  await expect(phone.locator('#publishBtnLabel')).toHaveText('更新网站');
  await phone.locator('#publishBtn').click();
  await expect(phone.locator('#publishSlug')).toHaveValue('renamed-device');
  await phone.goto('/admin/');
  phone.once('dialog',d=>d.accept());
  await phone.locator('.unpublish-site').first().click();
  await expect.poll(async()=>(await visitSite(cloud,'renamed-device')).status).toBe(404);
  await page.goto('/admin/');
  await expect(page.locator('body')).toHaveAttribute('data-cloud-import','done');
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(1);
  await expect(page.locator('.project-card-title span').first()).toHaveText('尚未发布游客网站');
  await expect(page.locator('.open-site').first()).toBeHidden();
  await page.locator('.edit-project').click();
  await expect(page.locator('#publishBtnLabel')).toHaveText('发布网站');
  await second.close();
});

for (const scenario of ['two devices','two tabs','phone after reload']) test(scenario+' keep distinct cloud and local drafts after a conflict, another edit and a reload',async({page,browser,baseURL})=>{
  const sameBrowser=scenario==='two tabs';
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'conflict-owner');
  const field=tab=>tab.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  const edit=async(tab,name)=>{
    await expect(field(tab)).toHaveAttribute('contenteditable','true');
    await field(tab).click();
    await tab.keyboard.press('Control+A');
    await tab.keyboard.insertText(name);
    await expect(field(tab)).toHaveText(name);
  };
  await page.goto('/studio/?template=01-ip-only&project=first-device');
  await edit(page,'初始稿');
  await expect(page.locator('#saveState')).toContainText('云端已同步');
  const project=cloud.requests.find(r=>r.path==='/api/config'&&r.method==='PUT').headers['x-onlyevent-project'];
  const remoteName=async()=>JSON.parse((await cloud.env.DB.prepare('SELECT config_json FROM projects WHERE id=?').bind(project).first()).config_json).eventName;
  const context=sameBrowser?page.context():await browser.newContext({baseURL,viewport:{width:1440,height:900}});
  try {
    const other=await context.newPage();
    const device=await useCloudPublisher(other,cloud);
    if(!sameBrowser)await loginCloud(other,device,'conflict-owner');
    else {
      await page.goto('/studio/?template=01-ip-only&project='+project);
      await expect(field(page)).toHaveText('初始稿');
    }
    await other.goto('/studio/?template=01-ip-only&project='+project);
    await expect(field(other)).toHaveText('初始稿');
    await edit(page,'设备甲已提交');
    await expect.poll(remoteName,{timeout:10000}).toBe('设备甲已提交');
    await edit(other,'设备乙草稿');
    const status=other.locator('#saveState');
    await expect(status).toContainText('暂停同步');
    await edit(other,'设备乙继续编辑');
    await expect(status).toHaveText('云端有更新，已暂停同步 · 已保存到本机',{timeout:3000});
    await other.reload();
    await expect(field(other)).toHaveText('设备乙继续编辑');
    await expect(status).toContainText('暂停同步');
    await other.locator('#publishBtn').click();
    await other.locator('#publishSlug').fill('conflict-demo');
    await other.locator('#publishPrimary').click();
    await expect(other.locator('#publishStatus')).toContainText('草稿尚未同步');
    expect(device.requests.some(r=>r.path==='/api/sites'&&r.method==='POST')).toBe(false);
    expect(await remoteName()).toBe('设备甲已提交');
    expect(device.requests.filter(r=>r.method==='PUT'&&r.path==='/api/config').map(r=>r.status)).toEqual([409,409]);
    await other.locator('#publishCancel').click();
    if(scenario==='phone after reload'){
      await other.setViewportSize({width:390,height:844});
      await other.reload();
      const bar=other.locator('#mNativeApp .mn-project-bar');
      await expect(bar.locator('#resolveDraft')).toBeVisible();
      await bar.locator('#workspaceTemplateName').click();
      await expect(other.locator('dialog[open] [data-template]')).toHaveCount(8);
      await other.getByRole('button',{name:'取消',exact:true}).click();
      await expect(bar.locator('#resolveDraft')).toBeVisible();
    }
    await other.locator('#resolveDraft').click();
    await other.getByRole('button',{name:'暂不处理',exact:true}).click();
    expect(await remoteName()).toBe('设备甲已提交');
    await other.locator('#resolveDraft').click();
    await other.getByRole('button',{name:'保留本机',exact:true}).click();
    await expect.poll(remoteName,{timeout:10000}).toBe('设备乙继续编辑');
    await expect(other.locator('#resolveDraft')).toBeHidden();
  } finally {if(!sameBrowser)await context.close();}
});

test('non-overlapping edits merge automatically without publishing',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'auto-merge-owner');
  await page.goto('/studio/?template=01-ip-only&project=merge-device');
  const status=page.locator('#saveState');
  await expect(status).toContainText('云端已同步',{timeout:10000});
  const id=cloud.requests.find(r=>r.path==='/api/config'&&r.method==='PUT').headers['x-onlyevent-project'];
  await cloud.env.DB.prepare("UPDATE projects SET config_json=json_set(config_json,'$.eventLocation','云端场馆'),updated_at=? WHERE id=?").bind(new Date(Date.now()+1000).toISOString(),id).run();
  const field=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  await field.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.insertText('本机活动名');
  await expect.poll(async()=>{
    const row=await cloud.env.DB.prepare('SELECT config_json FROM projects WHERE id=?').bind(id).first();
    const config=JSON.parse(row.config_json);
    return [config.eventName,config.eventLocation];
  },{timeout:14000}).toEqual(['本机活动名','云端场馆']);
  await expect(page.locator('#resolveDraft')).toBeHidden();
  expect(cloud.requests.some(r=>r.path==='/api/sites'&&r.method==='POST')).toBe(false);
});
