import {test, expect} from './fixtures.mjs';
import {useCloudPublisher, signInCloud} from './cloud-publisher.mjs';

test('collaboration, questions and signups use the selected project', async ({page}) => {
  const cloud = await useCloudPublisher(page);
  await signInCloud(page, cloud, 'pages-owner');
  await page.goto('/admin/');
  await page.evaluate(() => {
    const projects = ['春日展','夏日展'].map((name, i) => ({
      id:'local-' + i, templateId:'01-ip-only', name, status:'draft', updatedAt:new Date().toISOString()
    }));
    localStorage.setItem('onlyevent-admin-projects-v1', JSON.stringify(projects));
    for (const p of projects) {
      localStorage.setItem('onlyevent-studio-v8:01-ip-only:' + p.id + ':iframe',
        JSON.stringify({eventName:p.name,templateId:p.templateId}));
    }
  });
  await page.reload();
  const open = name => page.locator('[data-admin-page="' + name + '"]').click();
  await open('projects');
  await page.locator('.collab-project').first().click();
  await expect(page.locator('#collabDialog')).toBeVisible();
  await expect(page.locator('#collabMembers')).toContainText('pages-owner');
  await page.locator('#collabDone').click();
  for (const name of ['ask', 'signup']) {
    await open(name);
    const selector = page.locator('#' + name + 'Project');
    await expect(selector.locator('option')).toHaveCount(2);
    await selector.selectOption({index:1});
    const selected = await selector.inputValue();
    await expect(page.locator(name === 'ask' ? '#askSetup' : '#signupRoot .signup-new')).toBeVisible();
    await open('projects');
    await open(name);
    await expect(selector).toHaveValue(selected);
  }
  await page.locator('#signupRoot [data-new="custom"]').click();
  const card=page.locator('.signup-card');
  const summary=card.locator('.signup-head small');
  await expect(summary).toContainText('还可提交 500 份');
  await card.locator('[data-edit]').click();
  await card.locator('.sf-limit').fill('1');
  await card.locator('.sf-waitlist').check();
  await card.locator('[data-saveform]').click();
  await expect(summary).toContainText('已录取 0 / 1 人');
  const form=await card.getAttribute('data-id');
  await cloud.env.DB.prepare('INSERT INTO signup_entries(id,form_id,data_json,created_at) VALUES(?,?,?,?)')
    .bind('capacity-example',form,'{"answers":[]}',new Date().toISOString()).run();
  await card.locator('[data-entries]').click();
  await expect(summary).toContainText('待审核 1，还可提交 499 份');
  await expect(page.locator('#signupCount')).toHaveText('1');
  await card.locator('[data-st="approved"]').click();
  await expect(summary).toContainText('已录取 1 / 1 人，接受候补');
  await card.locator('[data-st="cancelled"]').click();
  await expect(summary).toContainText('已录取 0 / 1 人');
  await card.locator('[data-st="rejected"]').click();
  await expect(summary).toContainText('待审核 0，还可提交 499 份');
  await expect(page.locator('#signupCount')).toBeHidden();
  page.once('dialog',dialog=>dialog.accept());
  await card.locator('[data-del]').click();
  await expect(summary).toContainText('共 0 份，待审核 0，还可提交 500 份');
});

test('public signup distinguishes waitlisting from submission capacity',async({page})=>{
  const info={ok:true,title:'报名',eventName:'展会',fields:[],open:true,admissionFull:true};
  await page.route('**/api/signup/**',route=>route.fulfill({
    json:route.request().method()==='POST'?{ok:true,waitlisted:true}:info
  }));
  await page.goto('/signup/index.html?t=0123456789abcdef0123');
  await expect(page.locator('#stateTitle')).toHaveText('录取名额已满');
  info.allowWaitlist=true;
  await page.reload();
  await page.getByRole('button',{name:'提交候补报名'}).click();
  await expect(page.locator('#stateTitle')).toHaveText('候补报名已提交');
  info.capacityFull=true;
  await page.reload();
  await expect(page.locator('#stateTitle')).toHaveText('报名表已达到提交上限');
});

test('public signup keeps values when the form changes and separates outages from invalid links',async({page})=>{
  await page.route('**/api/signup/**',route=>route.fulfill({status:503,json:{ok:false,error:'服务暂时维护'}}));
  await page.goto('/signup/index.html?t=0123456789abcdef0123');
  await expect(page.locator('#stateTitle')).toHaveText('报名服务暂时不可用');
  await page.unroute('**/api/signup/**');
  await page.route('**/api/signup/**',route=>{
    if(route.request().method()==='GET')return route.fulfill({json:{ok:true,title:'报名',eventName:'展会',fields:[{key:'f1',label:'姓名',required:true,long:false}],open:true,revision:2}});
    return route.fulfill({status:409,json:{ok:false,code:'FORM_CHANGED',error:'报名表刚刚有更新，请刷新页面后重新确认填写内容。',revision:3}});
  });
  await page.goto('/signup/index.html?t=0123456789abcdef0123');
  await page.locator('#fields input').fill('小明');
  await page.getByRole('button',{name:'提交报名'}).click();
  await expect(page.locator('#formMsg')).toContainText('报名表刚刚有更新');
  await expect(page.locator('#fields input')).toHaveValue('小明');
  await page.unroute('**/api/signup/**');
  await page.route('**/api/signup/**',route=>route.fulfill({status:404,json:{ok:false,error:'这个报名链接无效'}}));
  await page.reload();
  await expect(page.locator('#stateTitle')).toHaveText('这个报名链接无效');
});
