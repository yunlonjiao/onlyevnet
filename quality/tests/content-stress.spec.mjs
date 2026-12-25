import {test,expect} from './fixtures.mjs';

const STORAGE='onlyevent-studio-v8:01-ip-only:iframe';

async function loadWith(page,mutator){
  // Seed the project before Studio starts, outside any active editor save cycle.
  await page.goto('/studio/render.html');
  await page.evaluate(async({storage,mutatorSource})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=qa-stress');
    const state=structuredClone(mod.template01.defaults);
    const fn=(0,eval)('('+mutatorSource+')');
    fn(state);
    localStorage.setItem(storage,JSON.stringify(state));
  },{storage:STORAGE,mutatorSource:mutator.toString()});
  await page.goto('/studio/');
  await expect(page.locator('html')).toHaveAttribute('data-oe-boot', /editor-ready|renderer-ready/, {timeout:10000});
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  return page.frameLocator('#liveFrame');
}

async function assertNoRealHorizontalScroll(frame){
  const result=await frame.locator('html').evaluate(()=>{
    window.scrollTo(99999,0);
    const x=window.scrollX;
    window.scrollTo(0,0);
    return x;
  });
  expect(result).toBe(0);
}

async function openPreview(page){
  const [preview]=await Promise.all([
    page.waitForEvent('popup'),
    page.locator('#previewBtn').click()
  ]);
  await preview.waitForLoadState('domcontentloaded');
  await expect(preview.locator('#pvLoading')).toBeHidden({timeout:15000});
  return preview;
}

test('long event name and long subtitle stay readable without horizontal scrolling',async({page})=>{
  const frame=await loadWith(page,s=>{
    s.eventName='这是一个用于测试超长活动名称在桌面端与移动端都不会破坏页面布局的超长ONLY活动名称2027';
    s.tagline='这是一段用于压力测试的超长副标题与活动介绍文字，用来确认在真实主办方输入较长中文说明时，页面能够正常换行、自适应并且不会出现横向滚动或覆盖其他重要内容。'.repeat(2);
  });
  await expect(frame.locator('.hero')).toBeVisible();
  await assertNoRealHorizontalScroll(frame);
  const title=frame.locator('.brand').first();
  await expect(title).toContainText('这是一个用于测试超长活动名称');
});

test('zero, one and twelve guests render safely',async({page})=>{
  let frame=await loadWith(page,s=>{s.guests=[]});
  await page.locator('.page-nav [data-page="guests"]').click();
  await expect(frame.locator('#guests')).toBeVisible();
  await expect(frame.locator('#guests [data-oe-item="guests"]')).toHaveCount(0);

  frame=await loadWith(page,s=>{s.guests=[{id:'g1',guestType:'person',name:'唯一嘉宾',role:'GUEST',members:'',attendanceNote:'',works:'代表作',intro:'单嘉宾状态测试',image:'',socialLinks:[]} ]});
  await page.locator('.page-nav [data-page="guests"]').click();
  await expect(frame.locator('#guests [data-oe-item="guests"]')).toHaveCount(1);

  frame=await loadWith(page,s=>{s.guests=Array.from({length:12},(_,i)=>({id:'g'+i,guestType:'person',name:'嘉宾 '+String(i+1).padStart(2,'0'),role:'GUEST',members:'',attendanceNote:'',works:'作品',intro:'测试简介 '+i,image:'',socialLinks:[]}))});
  await page.locator('.page-nav [data-page="guests"]').click();
  await expect(frame.locator('#guests [data-oe-item="guests"]')).toHaveCount(12);
  await assertNoRealHorizontalScroll(frame);
});

test('zero, one and 100 booths render and search without false errors',async({page})=>{
  let frame=await loadWith(page,s=>{s.booths=[]});
  await page.locator('.page-nav [data-page="booths"]').click();
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(0);
  await expect(frame.locator('#booths [data-directory-search]')).toBeVisible();

  frame=await loadWith(page,s=>{s.booths=[{id:'b1',no:'A01',name:'唯一社团',logo:'',type:'同人',intro:'单摊位测试',products:[]} ]});
  await page.locator('.page-nav [data-page="booths"]').click();
  await expect(frame.locator('#booths [data-directory-card][data-kind="booth"]')).toHaveCount(1);

  frame=await loadWith(page,s=>{s.booths=Array.from({length:100},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'压力测试社团 '+(i+1),logo:'',type:'同人制品',intro:'第 '+(i+1)+' 个社团',products:[{id:'p'+i,name:'制品 '+(i+1),tag:'测试',price:'¥10',note:'',image:''}]}))});
  await page.locator('.page-nav [data-page="booths"]').click();
  await expect(frame.locator('#booths [data-directory-card][data-kind="booth"]:visible')).toHaveCount(16);
  const search=frame.locator('#booths [data-directory-search]');
  await search.fill('压力测试社团 100');
  await expect(frame.locator('#booths [data-directory-card][data-kind="booth"]:visible')).toHaveCount(1);
  await assertNoRealHorizontalScroll(frame);
});

test('zero activities and 30+ schedule rows render safely across two days',async({page})=>{
  let frame=await loadWith(page,s=>{s.participation=[];s.schedule=[];s.featuredActivities=[]});
  await page.locator('.page-nav [data-page="activities"]').click();
  await expect(frame.locator('#activities')).toBeVisible();
  await expect(frame.locator('#activities [data-oe-item="schedule"]')).toHaveCount(0);

  frame=await loadWith(page,s=>{
    s.participation=[];
    s.schedule=Array.from({length:32},(_,i)=>({id:'s'+i,day:i<16?'DAY 1':'DAY 2',time:String(10+Math.floor((i%16)/2)).padStart(2,'0')+':'+(i%2?'30':'00'),endTime:'',title:'压力测试活动 '+(i+1),stage:i%2?'副舞台':'主舞台',category:'舞台',detail:'用于测试大量活动日程的展示。',guestIds:[],registrationUrl:''}));
  });
  await page.locator('.page-nav [data-page="activities"]').click();
  await expect(frame.locator('#activities [data-oe-item="schedule"]')).toHaveCount(32);
  await expect(frame.locator('#activities .activity-day-tabs button')).toHaveCount(2);
  await assertNoRealHorizontalScroll(frame);
});

test('guest and activity links stay consistent from both editors',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template=02-scrapbook&project=guest-activity-sync');
  await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.includes('onlyevent-studio-v8')&&k.endsWith(':iframe')));
  const stateKey=await page.evaluate(()=>Object.keys(localStorage).find(k=>k.includes('onlyevent-studio-v8')&&k.endsWith(':iframe')));
  const ids=await page.evaluate(key=>{
    const state=JSON.parse(localStorage.getItem(key));
    return {guest:state.guests[0].id,plan:state.participation[0].id,planIndex:0,guestIndex:0};
  },stateKey);
  await page.locator('.page-nav [data-page="home"]').click();
  await page.locator('[data-page-content-manager="guests"]').click();
  await page.locator('#contentListPanel [data-open-item]').nth(ids.guestIndex).click();
  const guestPlan=page.locator(`[data-guest-plan-ref="${ids.plan}"]`);
  await guestPlan.check();
  await expect(guestPlan).toBeChecked();
  await expect.poll(()=>page.evaluate(({key,plan,guest})=>{
    const state=JSON.parse(localStorage.getItem(key));
    return (state.participation.find(item=>item.id===plan)?.guestIds||[]).includes(guest);
  },{key:stateKey,plan:ids.plan,guest:ids.guest})).toBe(true);
  await page.locator('.page-nav [data-page="activities"]').click();
  await page.locator('[data-page-content-manager="participation"]').click();
  await page.locator('#contentListPanel [data-open-item]').nth(ids.planIndex).click();
  const activityGuest=page.locator(`[data-guest-ref="${ids.guest}"]`);
  await expect(activityGuest).toBeChecked();
  await activityGuest.uncheck();
  await expect.poll(()=>page.evaluate(({key,plan,guest})=>{
    const state=JSON.parse(localStorage.getItem(key));
    return !(state.participation.find(item=>item.id===plan)?.guestIds||[]).includes(guest);
  },{key:stateKey,plan:ids.plan,guest:ids.guest})).toBe(true);
});

test('desktop featured image uses the shared full-width upload action',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template=02-scrapbook&project=desktop-featured-upload');
  await page.locator('.page-nav [data-page="home"]').click();
  await page.locator('[data-page-content-manager="featuredActivities"]').click();
  await page.locator('#contentListPanel [data-open-item]').first().click();
  const upload=page.locator('#inspector .featured-image-field [data-media-path]').first();
  await expect(upload).toBeVisible();
  expect(await upload.evaluate(node=>getComputedStyle(node,'::before').content)).toContain('上传');
  await expect(page.locator('#inspector .featured-image-field .item-media-empty')).toBeHidden();
});

test('desktop crop selection can be dragged without resetting',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template=02-scrapbook&project=desktop-crop-drag');
  const dataUrl=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');canvas.width=900;canvas.height=600;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#d9a066';ctx.fillRect(0,0,900,600);
    return canvas.toDataURL('image/png');
  });
  await page.locator('.page-nav [data-page="home"]').click();
  await page.locator('[data-page-content-manager="guests"]').click();
  await page.locator('#contentListPanel [data-open-item]').first().click();
  const chooserPromise=page.waitForEvent('filechooser');
  await page.locator('[data-media-path="guests.0.image"]').first().click();
  const chooser=await chooserPromise;
  await chooser.setFiles({name:'crop.png',mimeType:'image/png',buffer:Buffer.from(dataUrl.split(',')[1],'base64')});
  await expect(page.locator('#imageCropDialog')).toHaveAttribute('open','');
  const selection=page.locator('#cropStage cropper-selection');
  await expect(selection).toBeVisible();
  const edges=await page.evaluate(()=>{
    const box=selector=>document.querySelector(selector).getBoundingClientRect();
    const image=box('#cropStage cropper-image'),pane=box('.crop-pane-source');
    return {imageLeft:image.left,imageRight:image.right,paneLeft:pane.left,paneRight:pane.right};
  });
  // The crop image should touch the source pane; allow a 1px rendering tolerance.
  expect(Math.abs(edges.imageLeft - edges.paneLeft)).toBeLessThanOrEqual(1);
  expect(Math.abs(edges.imageRight - edges.paneRight)).toBeLessThanOrEqual(1);
  const before=await selection.evaluate(node=>{
    const box=node.getBoundingClientRect();
    return {x:node.x,y:node.y,left:box.left,top:box.top,handles:node.querySelectorAll('cropper-handle').length};
  });
  expect(before.handles).toBeGreaterThanOrEqual(9);
  await page.mouse.move(before.left+20,before.top+20);
  await page.mouse.down();
  await page.mouse.move(before.left+60,before.top+40,{steps:8});
  await page.mouse.up();
  await page.waitForTimeout(150);
  const after=await selection.evaluate(node=>({x:node.x,y:node.y}));
  expect(after.x).not.toBe(before.x);
  await page.locator('#cropCancel').click();
});

test('desktop inspector keeps field, media and action spacing consistent',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template=02-scrapbook&project=desktop-inspector-space');
  await page.locator('.page-nav [data-page="home"]').click();
  await page.locator('[data-page-content-manager="socialLinks"]').click();
  await page.locator('#contentListPanel [data-open-item]').first().click();
  const readSpacing=()=>page.locator('#inspector .inspector-body').evaluate(body=>{
    const nodes={fields:body.querySelector('.item-fields'),media:body.querySelector('.item-media'),actions:body.querySelector('.item-actions')};
    if(!nodes.fields||!nodes.media||!nodes.actions)return null;
    const style=key=>getComputedStyle(nodes[key]);
    return {
      fields:parseFloat(style('fields').marginTop),
      media:parseFloat(style('media').marginTop),
      actions:parseFloat(style('actions').marginTop),
      placeholder:body.querySelector('input[data-key="url"]')?.placeholder||''
    };
  });
  await expect.poll(readSpacing).not.toBeNull();
  const spacing=await readSpacing();
  expect(spacing.fields).toBeGreaterThanOrEqual(10);
  expect(spacing.media).toBeGreaterThanOrEqual(10);
  expect(spacing.actions).toBeGreaterThanOrEqual(12);
  expect(spacing.placeholder).toContain('https://');
});

test('activity entry can reverse-select guests for every activity type',async({page})=>{
  await page.goto('/studio/?template=02-scrapbook&project=activity-guest-refs');
  const result=await page.evaluate(async()=>{
    const {extraInspectorHtml}=await import('/studio/editor/inspectors/extra.js');
    const guest={id:'g1',name:'测试嘉宾'};
    const item={id:'pa1',preset:'cosplay',title:'COS活动',guestIds:['g1']};
    const state={guests:[guest],participation:[item],schedule:[],guides:[]};
    const html=extraInspectorHtml('participation',0,item,state,{esc:value=>String(value),guideLabelText:()=>'指南',customPageKey:value=>value,guestPlatformName:()=>''});
    return html.includes('data-guest-ref="g1"');
  });
  expect(result).toBe(true);
});

test('updates handle zero items and very long titles',async({page})=>{
  let frame=await loadWith(page,s=>{s.updates=[]});
  await expect(frame.locator('#updates .update-item')).toHaveCount(0);

  frame=await loadWith(page,s=>{s.updates=[{id:'u1',date:'10/11',title:'这是一个用于验证重要更新区域超长资讯标题换行和布局稳定性的测试标题，它不应该撑破页面宽度或遮挡其他内容',target:'activities'}]});
  await expect(frame.locator('#updates .update-item')).toHaveCount(1);
  await expect(frame.locator('#updates .update-item')).toContainText('这是一个用于验证重要更新区域');
  await assertNoRealHorizontalScroll(frame);
});

test('zero sponsors hide in visitor preview while populated sponsors render',async({page})=>{
  let frame=await loadWith(page,s=>{s.sponsors=[];s.modules.sponsors=true});
  let preview=await openPreview(page);
  frame=preview.frameLocator('#previewFrame');
  await expect(frame.locator('#sponsors')).toHaveClass(/oe-page-hidden/);
  await preview.close();

  frame=await loadWith(page,s=>{s.modules.sponsors=true;s.sponsors=[{id:'sp1',name:'测试赞助商',level:'合作伙伴',url:'https://example.com',logo:''}]});
  preview=await openPreview(page);
  frame=preview.frameLocator('#previewFrame');
  await expect(frame.locator('#sponsors')).not.toHaveClass(/oe-page-hidden/);
  await expect(frame.locator('#sponsors .sponsor-card')).toHaveCount(1);
  await preview.close();
});

test('zero-content standalone modules disappear from visitor navigation but remain editable',async({page})=>{
  await loadWith(page,s=>{
    s.booths=[];s.guests=[];s.participation=[];s.schedule=[];
    s.modules.booths=true;s.modules.guests=true;s.modules.activities=true;
  });
  await expect(page.locator('.page-nav [data-page="booths"]')).toBeVisible();
  await expect(page.locator('.page-nav [data-page="guests"]')).toBeVisible();
  await expect(page.locator('.page-nav [data-page="activities"]')).toBeVisible();

  const preview=await openPreview(page);
  const frame=preview.frameLocator('#previewFrame');
  await expect(frame.locator('.quick-grid [data-page-link="booths"]')).toHaveCount(0);
  await expect(frame.locator('.quick-grid [data-page-link="activities"]')).toHaveCount(0);
  await expect(frame.locator('.nav [data-page-link="booths"]')).toBeHidden();
  await expect(frame.locator('.nav [data-page-link="guests"]')).toBeHidden();
  await expect(frame.locator('.nav [data-page-link="activities"]')).toBeHidden();
  await preview.close();
});

test('missing hero, guest, product and guide images keep usable fallback surfaces',async({page})=>{
  const frame=await loadWith(page,s=>{
    s.heroImage='';
    s.guests=[{id:'g1',guestType:'person',name:'无图嘉宾',role:'GUEST',members:'',attendanceNote:'',works:'',intro:'',image:'',socialLinks:[]}];
    s.booths=[{id:'b1',no:'A01',name:'无图社团',logo:'',type:'测试',intro:'',products:[{id:'p1',name:'无图制品',tag:'测试',price:'¥10',note:'',image:''}]}];
    s.guide.items[0].image='';
  });
  await expect(frame.locator('.kv')).toBeVisible();
  await page.locator('.page-nav [data-page="guests"]').click();
  await expect(frame.locator('#guests .guest-image.empty')).toBeVisible();
  await page.locator('.page-nav [data-page="booths"]').click();
  await frame.locator('#booths [data-directory-view-btn="products"]').click();
  await expect(frame.locator('#booths .directory-product-image.empty')).toBeVisible();
  await page.locator('.page-nav [data-page="guide"]').click();
  await expect(frame.locator('#guide .guide-access')).toBeVisible();
});

test('broken remote images do not crash renderer',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const frame=await loadWith(page,s=>{
    const bad='https://127.0.0.1:1/definitely-missing.jpg';
    s.heroImage=bad;
    s.guests=[{id:'g1',guestType:'person',name:'坏图嘉宾',role:'GUEST',members:'',attendanceNote:'',works:'',intro:'',image:bad,socialLinks:[]}];
    s.booths=[{id:'b1',no:'A01',name:'坏图社团',logo:bad,type:'测试',intro:'',products:[{id:'p1',name:'坏图制品',tag:'测试',price:'¥10',note:'',image:bad}]}];
  });
  await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('.page-nav [data-page="guests"]').click();
  await expect(frame.locator('#guests [data-oe-item="guests"]')).toHaveCount(1);
  await page.locator('.page-nav [data-page="booths"]').click();
  await expect(frame.locator('#booths [data-directory-card][data-kind="booth"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('one-day schedule hides day selector; two-day schedule exposes it',async({page})=>{
  let frame=await loadWith(page,s=>{s.schedule=[{id:'s1',day:'DAY 1',time:'12:00',endTime:'13:00',title:'单日活动',stage:'MAIN STAGE',category:'舞台',detail:'',guestIds:[],registrationUrl:''}]});
  await page.locator('.page-nav [data-page="activities"]').click();
  await expect(frame.locator('#activities .activity-day-tabs')).toBeHidden();

  frame=await loadWith(page,s=>{s.schedule=[{id:'s1',day:'DAY 1',time:'12:00',endTime:'13:00',title:'第一天',stage:'MAIN STAGE',category:'舞台',detail:'',guestIds:[],registrationUrl:''},{id:'s2',day:'DAY 2',time:'12:00',endTime:'13:00',title:'第二天',stage:'MAIN STAGE',category:'舞台',detail:'',guestIds:[],registrationUrl:''}]});
  await page.locator('.page-nav [data-page="activities"]').click();
  await expect(frame.locator('#activities .activity-day-tabs')).toBeVisible();
  await expect(frame.locator('#activities .activity-day-tabs button')).toHaveCount(2);
});

test('interactive-looking controls are keyboard reachable in visitor preview',async({page})=>{
  await loadWith(page,s=>{s.ticketUrl='https://example.com';s.navigationUrl='https://example.com'});
  const preview=await openPreview(page);
  const frame=preview.frameLocator('#previewFrame');
  await expect(frame.locator('#loader')).toBeVisible();
  await frame.locator('.gate').click();
  await expect.poll(async()=>await frame.locator('#loader').evaluate(el=>el.classList.contains('hide')),{timeout:5000}).toBe(true);
  const controls=frame.locator('a[href],button,input,[tabindex="0"]');
  expect(await controls.count()).toBeGreaterThan(5);
  const unlabeled=await frame.locator('button').evaluateAll(btns=>btns.filter(b=>!((b.textContent||'').trim()||b.getAttribute('aria-label')||b.getAttribute('title'))).length);
  expect(unlabeled).toBe(0);
  await preview.close();
});

test('existing map image can be removed',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template=02-scrapbook&project=map-remove-regression');
  const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=400;const x=c.getContext('2d');x.fillStyle='#3366cc';x.fillRect(0,0,600,400);return c.toDataURL('image/png')});
  await page.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify({venueMap:{image:data,links:[]}})),['onlyevent-studio-v8:02-scrapbook:map-remove-regression:iframe',data]);
  await page.reload();
  await page.locator('[data-page-tool="map"]').click();
  await expect(page.locator('#removeImage')).toBeVisible();
  await page.locator('#removeImage').click();
  await expect(page.locator('#removeImage')).toHaveCount(0);
  await expect(page.locator('#replaceImage')).toBeVisible();
});

test('canvas address field selects the basic-info module on the left',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=canvas-linkage');
  const frame=page.frameLocator('#liveFrame');
  await frame.locator('#skip').click({force:true}).catch(()=>{});
  await frame.locator('.venue-nav').first().evaluate(el=>el.click());
  await expect(page.locator('[data-page-tool="basic"]')).toHaveClass(/active/);
  await expect(page.locator('[data-page-tool="lifecycle"]')).not.toHaveClass(/active/);
});
