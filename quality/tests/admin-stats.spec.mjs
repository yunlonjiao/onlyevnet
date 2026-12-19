import {test,expect} from './fixtures.mjs';
import worker from '../../cloud/src/worker.js';
import {siteTracker} from '../../cloud/src/stats.js';
import {useCloudPublisher,signInCloud} from './cloud-publisher.mjs';

test.use({viewport:{width:1440,height:900}});

test('catalogue navigation does not count as a ticket click',async({page})=>{
  await page.evaluate(()=>{
    window.clickReports=[];
    navigator.sendBeacon=(_url,payload)=>{
      window.clickReports.push(payload.text().then(JSON.parse));
      return true;
    };
  });
  await page.setContent(`
    <a href="#map" class="cb-buy cb-nav">导航到场馆</a>
    <a href="#tickets" class="cb-buy ticket-purchase-link">购买门票</a>
    ${siteTracker('catalogue')}
  `);
  await page.locator('.cb-nav').click();
  await page.locator('.ticket-purchase-link').click();
  const reports=await page.evaluate(()=>Promise.all(window.clickReports));
  expect(reports.filter(r=>r.target==='ticket')).toEqual([
    {slug:'catalogue',target:'ticket',key:'ticket',label:'购买门票'}
  ]);
});

test('statistics page shows the counts of a published site',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'stats-organizer');
  await page.goto('/studio/?template=01-ip-only&project=stats-01');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  await page.locator('#publishBtn').click();
  await page.locator('#publishSlug').fill('stats-demo');
  await page.locator('#publishPrimary').click();
  await expect(page.locator('#publishUrl')).toHaveText('https://stats-demo.onlyevent.cn');
  const ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
  const click=body=>worker.fetch(new Request('https://stats-demo.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json','user-agent':ua},body:JSON.stringify({slug:'stats-demo',...body})}),cloud.env);
  for(let i=0;i<4;i++)await click({target:'view',key:'view'});
  await click({target:'view',key:'view',channel:'weibo',label:'weibo'});
  await click({target:'booth',key:'c1',label:'浮光工房'});
  await click({target:'booth',key:'c1',label:'浮光工房'});
  await click({target:'product',key:'c1:p1',label:'星空画集'});
  await click({target:'ticket',key:'ticket',label:'购买门票'});

  await page.goto('/admin/');
  await expect(page.locator('#adminShell')).toBeVisible();
  await page.locator('[data-admin-page="stats"]').click();
  await expect(page.locator('[data-page-panel="stats"]')).toContainText('PV');
  await expect(page.locator('[data-page-panel="stats"]')).toContainText('不是独立访客人数');
  await expect(page.locator('#statToday')).toHaveText('5');
  await expect(page.locator('#statTotal')).toHaveText('5');
  await expect(page.locator('#statsBars i')).toHaveCount(30);
  await expect(page.locator('#statsChannels')).toContainText('微博');
  await expect(page.locator('#statsChannels')).toContainText('直接访问');
  await expect(page.locator('#statsDeviceBox')).toBeVisible();
  await expect(page.locator('#statsDevices')).toContainText('桌面');
  await expect(page.locator('#statsDevices')).toContainText('5 次');
  await expect(page.locator('#statsClickBox')).toBeVisible();
  await expect(page.locator('#statsClickBooths')).toContainText('浮光工房');
  await expect(page.locator('#statsClickBooths')).toContainText('2 次');
  await expect(page.locator('#statsClickProducts')).toContainText('星空画集');
  await expect(page.locator('#statsClickTickets')).toContainText('购买门票');
  await cloud.env.DB.prepare("UPDATE sites SET status='paused' WHERE slug=?").bind('stats-demo').run();
  await page.reload();
  await page.locator('[data-admin-page="stats"]').click();
  await expect(page.locator('#statsMessage')).toContainText('网站当前未上线');
  await expect(page.locator('#statsCards')).toBeVisible();
  await expect(page.locator('#statTotal')).toHaveText('5');
});

test.describe('statistics on a phone',()=>{
  test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

  test('cards, channels and chart fit without sideways scrolling',async({page})=>{
    const cloud=await useCloudPublisher(page);
    await signInCloud(page,cloud,'stats-phone');
    await page.goto('/studio/?template=01-ip-only&project=stats-phone-1');
    await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
    await page.locator('#mNativeApp [data-mn-publish]').click();
    await page.locator('#publishSlug').fill('stats-phone');
    await page.locator('#publishPrimary').click();
    await expect(page.locator('#publishUrl')).toHaveText('https://stats-phone.onlyevent.cn');
    const ua='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1';
    const click=body=>worker.fetch(new Request('https://stats-phone.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json','user-agent':ua},body:JSON.stringify({slug:'stats-phone',...body})}),cloud.env);
    for(let i=0;i<3;i++)await click({target:'view',key:'view'});
    await click({target:'view',key:'view',channel:'weibo',label:'weibo'});

    await page.goto('/admin/');
    await page.locator('[data-admin-page="stats"]').click();
    await expect(page.locator('#statToday')).toHaveText('4');
    await expect(page.locator('#statsCards')).toBeVisible();
    await expect(page.locator('#statsChannels')).toContainText('微博');
    await expect(page.locator('#statsDevices')).toContainText('手机');
    await expect(page.locator('#statsDevices')).toContainText('4 次');
    await expect(page.locator('#statsBars i')).toHaveCount(30);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test('statistics page explains when the site is not published yet',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'stats-empty');
  await page.goto('/admin/');
  await page.evaluate(()=>localStorage.setItem('onlyevent-admin-projects-v1',JSON.stringify([{id:'s1',name:'未发布',templateId:'01-ip-only',status:'draft',siteUrl:'',updatedAt:new Date().toISOString()}])));
  await page.reload();
  await page.locator('[data-admin-page="stats"]').click();
  await expect(page.locator('#statsMessage')).toContainText(/还没发布|还没有活动/);
  await expect(page.locator('#statsCards')).toBeHidden();
});
