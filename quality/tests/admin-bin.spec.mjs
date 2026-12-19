import {test,expect} from './fixtures.mjs';
import {useCloudPublisher,signInCloud,loginCloud} from './cloud-publisher.mjs';

test.use({viewport:{width:1440,height:900}});

async function seed(page,names){
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'bin-organizer');
  await page.goto('/admin/');
  await expect(page.locator('#adminShell')).toBeVisible();
  await page.evaluate(names=>{
    const list=names.map((name,i)=>({id:'p'+i,name,templateId:'01-ip-only',status:'draft',siteUrl:'',updatedAt:new Date().toISOString()}));
    localStorage.setItem('onlyevent-admin-projects-v1',JSON.stringify(list));
    list.forEach(p=>localStorage.setItem('onlyevent-studio-v8:01-ip-only:'+p.id+':iframe',JSON.stringify({eventName:p.name})));
  },names);
  await page.reload();
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(names.length);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(300);
  return cloud;
}

test('duplicating a project copies its content under a new name',async({page})=>{
  await seed(page,['春季展']);
  await page.locator('.duplicate-project').click();
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(2);
  await expect(page.locator('#projectGrid')).toContainText('春季展 副本');
  const copied=await page.evaluate(()=>{
    const list=JSON.parse(localStorage.getItem('onlyevent-admin-projects-v1'));
    const copy=list.find(p=>p.name==='春季展 副本');
    return JSON.parse(localStorage.getItem('onlyevent-studio-v8:01-ip-only:'+copy.id+':iframe'));
  });
  expect(copied.eventName).toBe('春季展 副本');
});

test('deleted projects wait in the recycle bin and can be restored or purged',async({page})=>{
  await seed(page,['甲','乙']);
  page.on('dialog',d=>d.accept());
  await page.locator('.delete-project').first().click();
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(1);
  await expect(page.locator('#binCount')).toHaveText('1');
  await page.locator('[data-admin-page="bin"]').click();
  await expect(page.locator('#binGrid .bin-card')).toHaveCount(1);
  await expect(page.locator('#binGrid .bin-card')).toContainText('还可恢复 30 天');
  await page.locator('.restore-project').click();
  await expect(page.locator('#binGrid .bin-card')).toHaveCount(0);
  await page.locator('[data-admin-page="projects"]').click();
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(2);
  await page.locator('.delete-project').first().click();
  await page.locator('[data-admin-page="bin"]').click();
  await page.locator('.purge-project').click();
  await expect(page.locator('#emptyBin')).toBeVisible();
  await expect(page.locator('#binCount')).toBeHidden();
});

test('batch select moves several projects to the bin and back',async({page})=>{
  await seed(page,['一','二','三']);
  page.on('dialog',d=>d.accept());
  await page.locator('#selectModeBtn').click();
  await page.locator('#selectAllProjects').evaluate(el=>el.click());
  await expect(page.locator('#selectedCount')).toHaveText('3');
  await page.locator('#bulkTrashBtn').evaluate(el=>el.click());
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(0);
  await page.locator('[data-admin-page="bin"]').click();
  await expect(page.locator('#binGrid .bin-card')).toHaveCount(3);
  await page.locator('#selectAllBin').check();
  await page.locator('#binRestoreBtn').click();
  await page.locator('[data-admin-page="projects"]').click();
  await expect(page.locator('#projectGrid .project-card')).toHaveCount(3);
});

test('account settings change the password',async({page})=>{
  await seed(page,[]);
  await page.locator('[data-admin-page="settings"]').click();
  await expect(page.locator('#settingsUsername')).toHaveText('bin-organizer');
  await page.locator('#oldPassword').fill('wrong-password');
  await page.locator('#newPassword').fill('another-pass-1');
  await page.locator('#newPassword2').fill('another-pass-1');
  await page.locator('#changePasswordForm button[type=submit]').click();
  await expect(page.locator('#changePasswordMessage')).not.toBeEmpty();
  await expect(page.locator('#changePasswordMessage')).not.toContainText('已修改');
});

test('a copy keeps its template, booths and image on a second device after the source is trashed',async({page,browser,baseURL})=>{
  const cloud=await seed(page,['原活动']);
  const {id}=await cloud.env.DB.prepare('SELECT id FROM projects WHERE name=?').bind('原活动').first();
  const booths=[{id:'circle',no:'A1',name:'春',logo:'/media/uploads/shared/cover.png'}];
  await cloud.env.SITES.put('uploads/shared/cover.png','cover');
  await cloud.env.DB.prepare('UPDATE projects SET config_json=? WHERE id=?')
    .bind(JSON.stringify({templateId:'01-ip-only',eventName:'原活动',booths}),id).run();
  await page.locator('.duplicate-project').click();
  await expect.poll(()=>cloud.requests.filter(r=>r.method==='PUT'&&r.path==='/api/config'&&r.status===200&&r.body.includes('副本')).length).toBe(1);
  page.on('dialog',d=>d.accept());
  await page.locator('.project-card').filter({has:page.getByText('原活动',{exact:true})}).locator('.delete-project').click();
  await expect(page.locator('#binCount')).toHaveText('1');
  const device=await browser.newContext({baseURL});
  try {
    const second=await device.newPage();
    const shared=await useCloudPublisher(second,cloud);
    await loginCloud(second,shared,'bin-organizer');
    await second.goto('/admin/');
    await expect(second.locator('#projectGrid .project-card')).toHaveCount(1);
    await expect(second.locator('#projectGrid')).toContainText('原活动 副本');
    const draft=await second.evaluate(()=>{
      const [project]=JSON.parse(localStorage.getItem('onlyevent-admin-projects-v1'));
      return JSON.parse(localStorage.getItem('onlyevent-studio-v8:'+project.templateId+':'+project.id+':iframe'));
    });
    expect(draft.templateId).toBe('01-ip-only');
    expect(draft.booths).toEqual(booths);
    expect(await (await cloud.env.SITES.get('uploads/shared/cover.png')).text()).toBe('cover');
  } finally {await device.close();}
});

test('a collaborator opens the organizer template and existing activity content',async({page,browser,baseURL})=>{
  const cloud=await seed(page,['协作活动']);
  const context=await browser.newContext({baseURL});
  try {
    const other=await context.newPage();
    const shared=await useCloudPublisher(other,cloud);
    await signInCloud(other,shared,'invited-editor');
    await page.locator('.collab-project').click();
    await page.locator('#collabName').fill('invited-editor');
    await page.locator('#collabAdd').click();
    await expect(page.locator('#collabMembers')).toContainText('invited-editor');
    await other.goto('/admin/');
    await expect(other.locator('#projectGrid .shared-badge')).toBeVisible();
    await other.locator('.edit-project').click();
    await expect(other).toHaveURL(/template=01-ip-only/);
    await expect(other.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first()).toHaveText('协作活动');
  } finally {await context.close();}
});
