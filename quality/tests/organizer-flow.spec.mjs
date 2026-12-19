import {test,expect} from './fixtures.mjs';
import {useCloudPublisher,signInCloud,visitSite} from './cloud-publisher.mjs';

const templates=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];

async function waitForName(page,templateId,projectId,name){
  await page.waitForFunction(({name})=>{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i)||'';
      if(!key.startsWith('onlyevent-studio-v8:'))continue;
      try{if(JSON.parse(localStorage.getItem(key)||'{}').eventName===name)return true}catch{}
    }
    return false;
  },{name},{timeout:10000});
}

for(const id of templates){
  test(id+' complete organizer flow: create, edit, publish, reopen, update',async({page})=>{
    const cloud=await useCloudPublisher(page);
    await signInCloud(page,cloud,'flow-'+id);
    await page.goto('/admin/');
    await page.locator('#newProjectHeroBtn').click();
    await page.locator('[data-template="'+id+'"]:visible').click();
    await expect(page.locator('#createDialog')).toBeVisible();
    await page.locator('#createProjectName').fill('主办方闭环 '+id);
    await page.locator('#createForm button[type="submit"]').click();
    await page.waitForURL(/\/studio\/\?/);

    const projectId=new URL(page.url()).searchParams.get('project');
    expect(projectId).toBeTruthy();
    const frame=page.frameLocator('#liveFrame');
    const name=frame.locator('[data-oe-field="eventName"]:visible').first();
    await expect(name).toBeVisible({timeout:20000});
    const first='Flow '+id.slice(0,2);
    await name.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.type(first);
    await waitForName(page,id,projectId,first);

    const slug='flow-'+id;
    await page.locator('#publishBtn').click();
    await expect(page.locator('#publishDialog')).toBeVisible();
    await page.locator('#publishSlug').fill(slug);
    await page.locator('#publishPrimary').click();
    await expect(page.locator('#publishUrl')).toHaveText('https://'+slug+'.onlyevent.cn');

    await page.reload({waitUntil:'domcontentloaded'});
    await expect(frame.locator('[data-oe-field="eventName"]:visible').first()).toContainText(first,{timeout:20000});

    const second='Updated '+id.slice(0,2);
    const reopened=frame.locator('[data-oe-field="eventName"]:visible').first();
    await reopened.focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.type(second);
    await waitForName(page,id,projectId,second);
    await page.locator('#publishBtn').click();
    await expect(page.locator('#publishDialog')).toBeVisible();
    await page.locator('#publishPrimary').click();
    await expect(page.locator('#publishStatus')).toHaveText('网站已上线',{timeout:20000});
    const site=await visitSite(cloud,slug);
    expect(site.status).toBe(200);
    expect(site.html).toContain(second);
  });
}
