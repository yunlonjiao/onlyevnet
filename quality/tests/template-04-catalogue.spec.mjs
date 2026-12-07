import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:1440,height:900}});

const svg=color=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="'+color+'"/></svg>');
const legacyProject={
  eventName:'星海同人祭',description:'旧版 04 的活动介绍',
  creators:[{id:'c1',name:'浮光工房',booth:'A01',tags:['原创']},{id:'c2',name:'月见社',booth:'A02',tags:[]}],
  products:[{id:'p1',creatorId:'c1',name:'星空画集',price:'¥45'},{id:'p2',creatorId:'c2',name:'春日明信片',price:'¥20'}],
  maps:[{title:'一层',image:svg('#3366cc')},{title:'二层',image:svg('#cc3366')}]
};

async function openStudio(page,project,seed){
  if(seed){
    await page.goto('/v8/render.html');
    await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),['onlyevent-studio-v8:04-creator-catalogue:'+project+':iframe',seed]);
  }
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/v8/?template=04-creator-catalogue&project='+project);
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.cc-site .cb-book')).toBeAttached();
  await expect(frame.locator('body[data-oe-ready="1"]')).toBeAttached();
  await expect.poll(()=>frame.locator('body').evaluate(()=>typeof window.__oeCatalogueReplay)).toBe('function');
  await page.waitForTimeout(500);
  return {frame,errors};
}

test('04 runs on the shared Studio with the catalogue on its homepage',async({page})=>{
  const {frame,errors}=await openStudio(page,'cat-pages');
  await expect(page.locator('#workspaceTemplateName')).toHaveText('创作者场刊');
  for(const row of ['activities','guests'])await expect(page.locator('[data-page-row="'+row+'"]')).toBeHidden();
  await expect(page.locator('#createCustomPageBtn')).toBeHidden();
  await expect(frame.locator('.cb-kind-cover')).toHaveCount(1);
  await expect(frame.locator('[data-catalogue-count]')).toHaveText(/^封面 \/ \d+$/);
  expect(errors).toEqual([]);
});

test('04 tickets show their uploaded art inside the book',async({page})=>{
  const project='cat-ticket-art';
  const {frame}=await openStudio(page,project);
  const svg='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#e86a33"/><circle cx="300" cy="300" r="160" fill="#fff"/></svg>');
  await page.evaluate(([key,image])=>{
    const state=JSON.parse(localStorage.getItem(key)||'{}');
    state.tickets=state.tickets||[];
    if(!state.tickets.length)state.tickets=[{id:'t1',name:'一日票',price:'¥40',gift:'当天入场',note:'',image:''}];
    state.tickets[0].image=image;
    localStorage.setItem(key,JSON.stringify(state));
  },['onlyevent-studio-v8:04-creator-catalogue:'+project+':iframe',svg]);
  await page.reload();
  await expect(frame.locator('.cc-site .cb-book')).toBeAttached();
  await frame.locator('.cb-book').evaluate(book=>book._oeCatalogueGoKind('tickets'));
  const art=frame.locator('.cb-ticket-stub .cb-ticket-art img');
  await expect(art).toHaveCount(1);
  await expect(art).toBeVisible();
  await expect.poll(()=>art.evaluate(img=>img.complete&&img.naturalWidth>0),{timeout:5000}).toBe(true);
  await expect.poll(async()=>{
    const artBox=await art.boundingBox();
    const stubBox=await frame.locator('.cb-ticket-stub').first().boundingBox();
    if(!artBox||!stubBox)return 999;
    return Math.abs((artBox.y+artBox.height/2)-(stubBox.y+stubBox.height/2));
  },{timeout:5000}).toBeLessThan(2);
  const box=await art.boundingBox();
  expect(Math.round(box.width)).toBe(Math.round(box.height));
});

test('04 catalogue turns pages, jumps from the contents and has circle cuts',async({page})=>{
  const {frame}=await openStudio(page,'cat-flip');
  await frame.locator('.cb-cover-badge').evaluate(el=>el.click());
  await expect(frame.locator('.cb-kind-contents')).toBeVisible();
  await expect(frame.locator('[data-catalogue-count]')).toHaveText(/^2-3 \//);
  await frame.locator('.cb-contents button').filter({hasText:'参展社团'}).click();
  await expect(frame.locator('.cb-cut')).toHaveCount(3);
  await expect(frame.locator('.cb-cut .cb-space').first()).toHaveText('A01');
  await expect(frame.locator('.cb-leaf')).toHaveCount(0);
  await frame.locator('[data-catalogue-step="-1"]').click();
  await expect(frame.locator('.cb-cut')).toHaveCount(0);
});

test('04 circle cuts and works open their editors',async({page})=>{
  const {frame}=await openStudio(page,'cat-edit');
  await expect(frame.locator('.cb-cover-badge')).toBeVisible();
  await frame.locator('.cb-cover-badge').evaluate(el=>el.click());
  await frame.locator('.cb-contents button').filter({hasText:'新刊与制品'}).click();
  await frame.locator('.cb-work').first().click();
  await expect(page.locator('#inspector')).toContainText('编辑制品');
  await page.waitForTimeout(800);
  await frame.locator('.cb-jump').fill('1');
  await frame.locator('.cb-jump').press('Enter');
  await page.waitForTimeout(800);
  await expect(frame.locator('.cb-cover-badge')).toBeVisible();
  await frame.locator('.cb-cover-badge').evaluate(el=>el.click());
  await page.waitForTimeout(800);
  await frame.locator('.cb-contents button').filter({hasText:'参展社团'}).click();
  await frame.locator('.cb-cut').first().click();
  await expect(page.locator('#inspector')).toContainText('浮光工房');
});

test('old 04 projects migrate and keep every map in the catalogue and the map section',async({page})=>{
  const {frame,errors}=await openStudio(page,'cat-legacy',legacyProject);
  await expect(frame.locator('.hero-copy h1,.cb-cover h1')).toHaveText('星海同人祭');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('onlyevent-studio-v8:04-creator-catalogue:cat-legacy:iframe')));
  expect(saved.booths.map(b=>b.products.map(p=>p.name))).toEqual([['星空画集'],['春日明信片']]);
  await frame.locator('.cb-cover-badge').evaluate(el=>el.click());
  await frame.locator('.cb-contents button').filter({hasText:'场地图'}).click();
  // the two map pages may sit on neighbouring spreads, so collect the map pictures while turning pages
  const seen=new Set();
  for(let i=0;i<3;i++){
    for(const src of await frame.locator('.cb-kind-map img').evaluateAll(list=>list.map(x=>x.getAttribute('src'))))seen.add(src);
    await frame.locator('[data-catalogue-step="1"]').click();
    await expect(frame.locator('.cb-leaf')).toHaveCount(0);
  }
  expect(seen.size).toBe(2);
  expect(errors).toEqual([]);
});

test('04 exported catalogue works on its own, as single pages on phones',async({page,browser})=>{
  await openStudio(page,'cat-export');
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  for(const [viewport,pattern] of [[{width:1440,height:900},/^2-3 \//],[{width:390,height:844},/^2 \//]]){
    const visitor=await browser.newPage({viewport});
    const errors=[];visitor.on('pageerror',e=>errors.push(e.message));
    await visitor.setContent(html);
    await visitor.evaluate(()=>document.querySelector('#skip')?.click());
    await visitor.evaluate(()=>document.querySelector('.cb-cover-badge')?.click());
    await expect(visitor.locator('[data-catalogue-count]')).toHaveText(pattern);
    await expect(visitor.locator('.cb-book.is-single')).toHaveCount(viewport.width<760?1:0);
    const pageIds=()=>visitor.locator('.cb-page').evaluateAll(pages=>pages.map(page=>page.dataset.cataloguePage));
    const before=await pageIds();
    const box=await visitor.locator('.cb-book').boundingBox();
    await visitor.mouse.click(box.x+box.width*0.85,box.y+50);
    await visitor.waitForTimeout(700);
    const after=await pageIds();
    expect(after).not.toEqual(before);
    await visitor.mouse.click(box.x+box.width*0.15,box.y+50);
    await visitor.waitForTimeout(700);
    expect(await pageIds()).toEqual(before);
    expect(errors).toEqual([]);
    await visitor.close();
  }
});

test('04 venue map crops at the catalogue page ratio',async({page})=>{
  await page.goto('/v8/?template=04-creator-catalogue&project=crop04-ratio');
  await page.locator('[data-page-tool="map"]').click({force:true});
  const chooserPromise=page.waitForEvent('filechooser');
  await page.locator('#replaceImage').click({force:true});
  const chooser=await chooserPromise;
  const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=900;c.height=1200;const x=c.getContext('2d');x.fillStyle='#3366cc';x.fillRect(0,0,900,1200);return c.toDataURL('image/png')});
  await chooser.setFiles({name:'map.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});
  await expect(page.locator('#imageCropDialog')).toHaveAttribute('open','');
  await expect(page.locator('#cropRatioLabel')).toContainText('画册内页');
  const ratio=await page.locator('#cropStage cropper-selection').evaluate(el=>({w:el.width,h:el.height,ratio:el.width/el.height}));
  expect(ratio.ratio).toBeGreaterThan(.7);
  expect(ratio.ratio).toBeLessThan(.74);
  await page.locator('#cropCancel').click();
});
