import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:1440,height:900}});

const legacyProject={
  eventName:'夏日创作祭',description:'旧版 03 的活动介绍',date:'2027.07.20',location:'示例会展中心',
  ticketUrl:'https://tickets.example.com/summer',guide:'请提前 30 分钟到场。',
  creators:[{id:'c1',name:'浮光工房',booth:'A01',description:'原创插画',tags:['原创','画集'],image:''},{id:'c2',name:'月见社',booth:'A02',tags:[]}],
  products:[{id:'p1',creatorId:'c1',name:'星空画集',price:'¥45',tags:['画集']},{id:'p2',creatorId:'c2',name:'春日明信片',price:'¥20'},{id:'p3',creatorId:'gone',name:'无主制品'}],
  maps:[{title:'一层',image:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}],
  news:[{date:'07/01',title:'社团名单公开'}],
  community:[{label:'游客群',url:'https://example.com/group'}],
  sponsors:[{name:'星尘赞助'}]
};

async function openStudio(page,project,seed){
  if(seed){
    await page.goto('/studio/render.html');
    await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),['onlyevent-studio-v8:03-creator-market:'+project+':iframe',seed]);
  }
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/studio/?template=03-creator-market&project='+project);
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.cm-site')).toBeAttached();
  return {frame,errors};
}

test('03 opens in the shared Studio with only its own pages and content groups',async({page})=>{
  const {frame,errors}=await openStudio(page,'unified-pages');
  await expect(page.locator('#workspaceTemplateName')).toHaveText('创作者集市');
  for(const row of ['activities','guests'])await expect(page.locator('[data-page-row="'+row+'"]')).toBeHidden();
  for(const row of ['booths','guide'])await expect(page.locator('[data-page-row="'+row+'"]')).toBeVisible();
  await expect(page.locator('#createCustomPageBtn')).toBeHidden();
  await expect(page.locator('#pageContentNav')).not.toContainText('滚动公告');
  await expect(page.locator('#pageContentNav')).not.toContainText('活动精选');
  await expect(frame.locator('.cm-tile')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('03 event name edits reach the brand, hero card and KV fallback',async({page})=>{
  const {frame}=await openStudio(page,'unified-name');
  const title=frame.locator('.cm-title h1');
  await expect(title).toHaveAttribute('contenteditable','true');
  await title.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('夏日创作祭');
  await expect(title).toHaveText('夏日创作祭');
  await expect(frame.locator('.cm-kv-fallback')).toHaveText('夏日创作祭');
  await expect(page.locator('#projectEventName')).toHaveText('夏日创作祭');
});

test('old standalone 03 projects migrate onto the shared core without losing data',async({page})=>{
  const {frame,errors}=await openStudio(page,'unified-legacy',legacyProject);
  await expect(frame.locator('.cm-title h1')).toHaveText('夏日创作祭');
  await expect(frame.locator('.cm-title [data-oe-field="tagline"]')).toHaveText('旧版 03 的活动介绍');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('onlyevent-studio-v8:03-creator-market:unified-legacy:iframe')));
  expect(saved.creatorMarketMigrated).toBe(true);
  expect(saved.booths.map(b=>[b.no,b.name,b.products.map(p=>p.name)])).toEqual([
    ['A01','浮光工房',['星空画集']],['A02','月见社',['春日明信片']],['','其他制品',['无主制品']]
  ]);
  expect(saved.booths[0].type).toBe('原创 · 画集');
  expect(saved.venueMap.image).toBe(legacyProject.maps[0].image);
  expect(saved.updates[0]).toMatchObject({date:'07/01',title:'社团名单公开'});
  expect(saved.socialLinks[0]).toMatchObject({label:'游客群',url:'https://example.com/group'});
  expect(saved.guide.items[0].text).toBe('请提前 30 分钟到场。');
  expect(saved.legacyCreatorMarket.creators).toHaveLength(2);
  expect(saved).not.toHaveProperty('creators');
  await expect(frame.locator('.cm-tile')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('03 spotlight tiles open the booth page in preview',async({page})=>{
  const {frame}=await openStudio(page,'unified-spotlight');
  await page.locator('#liveFrame').evaluate(f=>{
    f.contentWindow.postMessage({type:'OE_SET_MODE',mode:'preview'},location.origin);
    f.contentWindow.postMessage({type:'OE_HIDE_ENTRY_PREVIEW'},location.origin);
  });
  await expect(frame.locator('html')).toHaveClass(/oe-preview/);
  await frame.locator('.cm-tile').first().click();
  await expect(frame.locator('#booths')).toBeVisible();
  await expect(frame.locator('#spotlight')).toBeHidden();
});

for(const id of ['01-ip-only','02-scrapbook','03-creator-market'])test(id+' exported visitor HTML runs on its own',async({page,browser})=>{
  await page.goto('/studio/?template='+id+'&project=export-runs-'+id);
  await expect(page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first()).toBeAttached();
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  expect(html).not.toContain('<\\/script>');
  const visitor=await browser.newPage();
  const errors=[];visitor.on('pageerror',e=>errors.push(e.message));
  const published='https://visitor.test/event';
  await visitor.route(published,route=>route.fulfill({contentType:'text/html',body:html}));
  await visitor.goto(published,{waitUntil:'domcontentloaded'});
  expect(await visitor.evaluate(()=>{try{new Function(document.scripts[document.scripts.length-1].textContent);return true}catch{return false}})).toBe(true);
  async function openBooths(){
    await visitor.locator('#skip').click();
    await expect(visitor.locator('#loader')).toBeHidden();
    await visitor.locator('[data-page-link="booths"]:visible').first().click();
  }
  await openBooths();
  await expect(visitor.locator('#booths')).toBeVisible();
  const directory=visitor.locator('#booths');
  const favorite=directory.locator('[data-favorite-booth]:visible').first();
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await directory.locator('[data-view-booth-products]:visible').first().click();
  const wish=directory.locator('[data-wishlist-product]:visible').first();
  await wish.click();
  await expect(wish).toHaveAttribute('aria-pressed','true');
  await visitor.reload({waitUntil:'domcontentloaded'});
  await openBooths();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await directory.locator('[data-view-booth-products]:visible').first().click();
  await expect(wish).toHaveAttribute('aria-pressed','true');
  if(id==='03-creator-market'){
    await visitor.evaluate(()=>document.querySelector('a[data-page-link="home"]').click());
    await expect(visitor.locator('.cm-tile')).toHaveCount(6);
    await visitor.evaluate(()=>{const a=document.createElement('a');a.href='#guide';a.dataset.pageLink='guide';document.body.append(a);a.click()});
    await expect(visitor.locator('#guide')).toBeVisible();
    await expect(visitor.locator('#guide .guide-detail-grid')).toBeVisible();
    await expect(visitor.locator('.hero')).toBeHidden();
  }
  expect(errors).toEqual([]);
  await visitor.close();
});

test('03 spotlight products open their product editor while editing',async({page})=>{
  const {frame}=await openStudio(page,'unified-spotlight-edit');
  const tile=frame.locator('.cm-tile').first();
  const name=(await tile.locator('b').textContent())?.trim();
  await tile.click();
  await expect(page.locator('#inspector')).toContainText('编辑制品');
  await expect(page.locator('#inspector input[value="'+name+'"]').first()).toBeAttached();
  await expect(frame.locator('#spotlight')).toBeVisible();
});
