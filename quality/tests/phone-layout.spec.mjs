import {test,expect} from './fixtures.mjs';
import {useCloudPublisher,signInCloud} from './cloud-publisher.mjs';

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

test('on a phone the admin pages stay reachable and nothing scrolls sideways',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'phone-organizer');
  await page.goto('/admin/');
  await expect(page.locator('#adminShell')).toBeVisible();
  for(const name of ['projects','templates','collect','stats','bin','settings']){
    const tab=page.locator('.admin-sidebar [data-admin-page="'+name+'"]');
    await expect(tab).toBeVisible();
    await tab.tap();
    await expect(page.locator('[data-page-panel="'+name+'"]')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('on a phone an organizer can edit the hero title and publish',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'phone-first-run');
  await page.goto('/studio/?template=01-ip-only&project=phone-first-run');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();

  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="hero"]:visible').click();
  const firstLine=page.locator('#mNativeApp [data-sync-path="heroTitle1"]:visible');
  await expect(firstLine).toBeVisible();
  await firstLine.fill('PHONE');
  await expect.poll(()=>page.evaluate(()=>{
    const key=Object.keys(localStorage).find(k=>k.startsWith('onlyevent-studio-v8:01-ip-only:phone-first-run')&&k.endsWith(':iframe'));
    return key?JSON.parse(localStorage.getItem(key)).heroTitle1:'';
  })).toBe('PHONE');

  await page.locator('#mNativeApp [data-mn-publish]').click();
  await page.locator('#publishSlug').fill('phone-first-run');
  await page.locator('#publishPrimary').click();
  await expect(page.locator('#publishUrl')).toHaveText('https://phone-first-run.onlyevent.cn');
});

test('on a phone page cards have no purple edge and fields are layered',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-layered-fields');
  await expect(page.locator('#mNativeApp')).toBeVisible();
  const home=page.locator('#mNativeApp [data-page="home"]');
  const shadow=await home.evaluate(el=>getComputedStyle(el).boxShadow);
  expect(shadow).toBe('none');
  await home.click();
  await page.locator('[data-page-tool="hero"]:visible').click();
  const card=page.locator('#mNativeApp .inspector-body .mn-fields > label').first();
  await expect(card).toBeVisible();
  const style=await card.evaluate(el=>{
    const s=getComputedStyle(el);
    return {background:s.backgroundColor,radius:s.borderRadius,border:s.borderTopWidth,shadow:s.boxShadow,gap:getComputedStyle(el.parentElement).rowGap};
  });
  expect(style.background).toBe('rgb(255, 255, 255)');
  expect(parseFloat(style.radius)).toBeGreaterThanOrEqual(12);
  expect(style.border).toBe('0px');
  expect(style.shadow).not.toBe('none');
  expect(parseFloat(style.gap)).toBeGreaterThan(0);
  const screenBg=await page.locator('#mNativeApp .mn-screen[data-mn-screen="fields"]').evaluate(el=>getComputedStyle(el).backgroundColor);
  expect(screenBg).toBe('rgb(243, 244, 246)');
});

test('on a phone the navigation action follows the link and palette is last',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-field-order');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="basic"]:visible').click();
  const labels=await page.locator('#mNativeApp .inspector-body .mn-fields > label, #mNativeApp .inspector-body > label').allTextContents();
  expect(labels[labels.length-1]).toContain('配色方案');
  const nav=page.locator('#mNativeApp #testNavigation');
  const link=page.locator('#mNativeApp .inspector-body label').filter({hasText:'导航链接'});
  const city=page.locator('#mNativeApp .inspector-body label').filter({hasText:'举办城市'});
  const palette=page.locator('#mNativeApp .inspector-body > label').filter({hasText:'配色方案'});
  await expect(page.locator('body')).toHaveClass(/m-native-fields/);
  await page.locator('#mNativeApp .mn-track').evaluate(async el=>{
    await Promise.allSettled(el.getAnimations().map(animation=>animation.finished));
  });
  const nbox=await nav.boundingBox(),lbox=await link.boundingBox(),cbox=await city.boundingBox(),pbox=await palette.boundingBox();
  expect(nbox.y).toBeGreaterThan(lbox.y+lbox.height-2);
  expect(pbox.y).toBeGreaterThan(nbox.y);
  expect(Math.abs(cbox.height-pbox.height)).toBeLessThan(8);
  await expect(page.locator('#mNativeApp .inspector-body > .inspector-note')).toBeHidden();
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('快捷操作');
});

test('on a phone sponsor name and level stack in the center',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-sponsor-copy');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#mNativeApp [data-page-content-manager="sponsors"]').click();
  await page.locator('#mNativeApp [data-sidebar-content-add]').click();
  // The fields screen hides the canvas. Return to the list before measuring it.
  await expect(page.locator('body')).toHaveClass(/m-native-fields/);
  await page.locator('#mNativeApp [data-mn-back]').click();
  await expect(page.frameLocator('#liveFrame').locator('.cm-sponsor').first()).toBeVisible();
  const layout=await page.evaluate(()=>{
    const doc=document.querySelector('#liveFrame')?.contentDocument;
    const card=doc?.querySelector('.cm-sponsor');
    const copy=card?.querySelector('div'),name=card?.querySelector('b'),level=card?.querySelector('small');
    const nr=name?.getBoundingClientRect(),lr=level?.getBoundingClientRect();return {display:copy?getComputedStyle(copy).display:'',nameDisplay:name?getComputedStyle(name).display:'',nameAlign:name?getComputedStyle(name).textAlign:'',levelDisplay:level?getComputedStyle(level).display:'',nameTop:nr?.top||0,levelTop:lr?.top||0};
  });
  expect(layout.display).toBe('grid');
  expect(layout.nameDisplay).toBe('block');
  expect(layout.levelDisplay).toBe('block');
  expect(layout.nameAlign).toBe('center');
  expect(layout.levelTop).toBeGreaterThan(layout.nameTop);
});

test('on a phone content tabs keep their icons after re-render',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-content-icons');
  await page.locator('#mNativeApp [data-page="booths"]').click();
  const tabs=page.locator('#mNativeApp #pageContentNav button');
  await expect(tabs.first()).toBeVisible();
  const icons=await tabs.evaluateAll(buttons=>buttons.map(btn=>({icon:btn.dataset.mnIcon||'',glyph:getComputedStyle(btn,'::before').content})));
  expect(icons.length).toBeGreaterThan(0);
  expect(icons.every(x=>x.icon&&x.glyph&&x.glyph!=='none'&&x.glyph!=='""')).toBe(true);
  await page.evaluate(()=>{const nav=document.querySelector('#mNativeApp #pageContentNav');const html=nav.innerHTML;nav.innerHTML='';nav.innerHTML=html});
  await page.waitForTimeout(80);
  const again=await tabs.evaluateAll(buttons=>buttons.map(btn=>btn.dataset.mnIcon||''));
  expect(again.every(Boolean)).toBe(true);
});

test('on a phone 03 keeps guide content on home without a separate guide page',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-guide-home');
  await expect(page.locator('#mNativeApp [data-page="guide"]')).toBeHidden();
  const layout=await page.evaluate(()=>({overflowY:getComputedStyle(document.body).overflowY,appWidth:Math.round(document.querySelector('#mNativeApp').getBoundingClientRect().width),viewport:innerWidth}));
  expect(layout.overflowY).toBe('hidden');
  expect(layout.appWidth).toBe(layout.viewport);
});

test('on a phone view mode fills the screen width',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-view-width');
  await page.locator('#mNativeApp [data-mn-back]').click();
  await expect(page.locator('#mnViewBar')).toBeVisible();
  const width=await page.locator('.canvas').evaluate(el=>Math.round(el.getBoundingClientRect().width));
  expect(width).toBe(await page.evaluate(()=>innerWidth));
  const frame=await page.locator('#liveFrame').evaluate(f=>({frame:Math.round(f.getBoundingClientRect().width),inner:f.contentWindow.innerWidth}));
  expect(frame.frame).toBe(width);
  expect(frame.inner).toBe(width);
  await page.locator('#mnViewBar [data-view-back]').tap();
  await expect(page).toHaveURL(/\/admin\/$/);
});

test('on a phone the catalogue book turns with a touch swipe',async({page})=>{
  await page.goto('/studio/?template=04-creator-catalogue&project=phone-book-swipe');
  const frame=page.frameLocator('#liveFrame');
  const book=frame.locator('.cb-book');
  await expect(book).toBeVisible();
  await page.waitForTimeout(1200);
  const box=await book.boundingBox();
  const client=await page.context().newCDPSession(page);
  const x=Math.round(box.x+box.width*0.72),y=Math.round(box.y+180);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=5;i++){
    await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-i*32,y}]});
    await page.waitForTimeout(20);
  }
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(book.locator('[data-catalogue-page="1"]')).toHaveCount(1);
});

test('on a phone catalogue editing hides the page-turn bar and side clicks',async({page})=>{
  await page.goto('/studio/?template=04-creator-catalogue&project=phone-book-edit-controls');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.cb-book')).toBeVisible();
  await expect(frame.locator('.cb-controls')).toBeHidden();
  await page.waitForTimeout(1200);
  await frame.locator('.cb-cover-badge').click({force:true});
  await page.waitForTimeout(1200);
  await expect(frame.locator('.cb-page[data-catalogue-page="1"]')).toHaveCount(1);
  await frame.locator('.cb-turn-zone.right').click({position:{x:20,y:220}});
  await expect(frame.locator('.cb-page[data-catalogue-page="2"]')).toHaveCount(1);
  await page.locator('#mNativeApp [data-mn-back]').click();
  await expect(page.locator('body')).toHaveClass(/m-native-view/);
  await expect(frame.locator('.cb-controls')).toBeVisible();
  await frame.locator('.cb-book').evaluate(book=>book._oeCatalogueGoKind('community'));
  await page.waitForTimeout(800);
  const viewBox=await frame.locator('.cb-book').boundingBox();
  const before=await frame.locator('.cb-page').evaluateAll(pages=>pages.map(page=>page.dataset.cataloguePage));
  await page.touchscreen.tap(viewBox.x+viewBox.width*0.15,viewBox.y+viewBox.height/2);
  await page.waitForTimeout(700);
  const after=await frame.locator('.cb-page').evaluateAll(pages=>pages.map(page=>page.dataset.cataloguePage));
  expect(after).not.toEqual(before);
  await page.locator('[data-view-edit]').click();
  await expect(frame.locator('.cb-controls')).toBeHidden();
});

test('on a phone a catalogue edit returns to the matching book section',async({page})=>{
  await page.goto('/studio/?template=04-creator-catalogue&project=phone-book-return');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#mNativeApp [data-page-content-manager="booths"]').click();
  await page.locator('#mNativeApp .sidebar-content-row').first().click();
  await page.locator('#mNativeApp [data-mn-back]').click();
  await page.waitForTimeout(800);
  const pageKind=await page.locator('#liveFrame').evaluate(f=>f.contentDocument.querySelector('[data-catalogue-book] .cb-page')?.className||'');
  expect(pageKind).toContain('cb-kind-circles');
});

test('on a phone a street can take in another booth',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-street-members');
  await page.locator('#mNativeApp [data-page="booths"]').click();
  await page.locator('#mNativeApp [data-page-tool="streets"]').click();
  await page.locator('#mNativeApp [data-street-open]').filter({hasText:'A'}).first().click();
  const picker=page.locator('#mNativeApp [data-street-add-booth]');
  await expect(picker).toBeVisible();
  await picker.selectOption({index:1});
  await expect(page.locator('#mNativeApp .street-member-chip')).toHaveCount(3);
  await expect(page.locator('#mNativeApp .street-members')).toContainText('街道社团（3）');
});

test('on a phone the street tab shows its count like booths',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-street-count');
  await page.locator('#mNativeApp [data-page="booths"]').click();
  const street=page.locator('#mNativeApp [data-page-tool="streets"]');
  await expect(street).toBeVisible();
  await expect(street.locator('b')).toHaveText(/^[1-9]\d*$/);
  const boothSheetHeight=await page.locator('#mNativeApp').evaluate(el=>Math.round(el.getBoundingClientRect().height));
  await street.click();
  await expect(page.locator('#mNativeApp [data-street-add]')).toBeVisible();
  await expect(page.locator('#mNativeApp [data-street-delete]')).toHaveCount(0);
  const fieldsOpen=await page.locator('#mNativeApp').evaluate(el=>el.classList.contains('is-fields'));
  expect(fieldsOpen).toBe(false);
  const streetSheetHeight=await page.locator('#mNativeApp').evaluate(el=>Math.round(el.getBoundingClientRect().height));
  expect(streetSheetHeight).toBe(boothSheetHeight);
  const rows=page.locator('#mNativeApp [data-street-open]');
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThanOrEqual(2);
  await rows.first().click();
  await expect(page.locator('#mNativeApp [data-street-delete]')).toBeVisible();
});

test('on a phone media inspectors only show the phone upload',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-device-media');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="banner"]:visible').click();
  const media=page.locator('#mNativeApp .inspector-body .mn-media');
  await expect(media).toHaveCount(1);
  await expect(media).toContainText('横幅');
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('桌面');
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('手机');
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('可选');
});

test('on a phone the hero inspector matches the template title structure',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-hero-fields-01');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#mNativeApp [data-page-tool="hero"]').click();
  await expect(page.locator('#mNativeApp .inspector-body')).toContainText('第一行');
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('主标题');
  await page.goto('/studio/?template=06-band-live&project=phone-hero-fields-06');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#mNativeApp [data-page-tool="hero"]').click();
  await expect(page.locator('#mNativeApp .inspector-body')).toContainText('主标题');
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('第一行');
});

test('on a phone uploading the 01 hero keeps the hero inspector',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-hero-upload');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#mNativeApp [data-page-tool="hero"]').click();
  await page.locator('#mNativeApp [data-hero-image]').click();
  await page.locator('#imageInput').setInputFiles('fixtures/site-shot.png');
  await page.getByRole('button',{name:'确定'}).click();
  await expect(page.locator('#mNativeApp .mn-title')).toHaveText('标题与主图');
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('封面图');
  const template=await page.locator('#liveFrame').evaluate(f=>f.contentDocument.documentElement.dataset.oeTemplate);
  expect(template).toBe('01-ip-only');
});

test('on a phone the 05 content entries open their lists',async({page})=>{
  await page.goto('/studio/?template=05-live-poster&project=phone-05-content');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await expect(page.locator('#mNativeApp #pageContentNav button.active')).toHaveCSS('background-color','rgb(238, 248, 241)');
  await expect(page.locator('#mNativeApp #pageContentNav button.active')).toHaveCSS('color','rgb(7, 168, 84)');
  for(const [key,title] of [['participation','活动'],['guests','嘉宾'],['guide','观演秩序'],['schedule','活动日程']]){
    await page.locator('#mNativeApp [data-page-content-manager="'+key+'"]').click();
    await expect(page.locator('#mNativeApp .mn-title')).toHaveText(title);
    await page.locator('#mNativeApp [data-mn-back]').click();
  }
});

test('on a phone a sponsor added to any template appears on the page',async({page})=>{
  for(const template of ['01-ip-only','02-scrapbook','03-creator-market','05-live-poster','06-band-live','07-tea-party','08-birthday']){
    const project='phone-sponsor-'+template;
    await page.goto('/studio/?template='+template+'&project='+project);
    await page.waitForTimeout(600);
    await page.evaluate((key)=>{
      const state=JSON.parse(localStorage.getItem(key)||'{}');
      state.sponsors=[{name:'测试赞助',level:'金牌',url:''}];
      localStorage.setItem(key,JSON.stringify(state));
    },'onlyevent-studio-v8:'+template+':'+project+':iframe');
    await page.reload();
    const frame=page.frameLocator('#liveFrame');
    const section=frame.locator('#sponsors');
    await expect(section,template).toBeVisible();
    await expect(section,template).toContainText('测试赞助');
  }
});

test('on a phone every template exposes the community content tool',async({page})=>{
  for(const template of ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday']){
    await page.goto('/studio/?template='+template+'&project=phone-tools-'+template);
    await page.locator('#mNativeApp [data-page="home"]').click();
    const tool=page.locator('#mNativeApp [data-page-content-manager="socialLinks"]');
    await expect(tool, template).toBeVisible();
    await expect(tool, template).toContainText('社群');
  }
});

test('on a phone content actions do not navigate extra live frames',async({page})=>{
  const navigations=[];
  page.on('framenavigated',frame=>{if(frame!==page.mainFrame())navigations.push(frame.url())});
  await page.goto('/studio/?template=05-live-poster&project=phone-frame-nav');
  await page.waitForTimeout(900);
  for(let i=0;i<3;i++){
    await page.locator('#mNativeApp [data-page="home"]').click();
    await page.locator('#mNativeApp [data-page-content-manager="participation"]').click();
    await page.waitForTimeout(250);
    await page.locator('#mNativeApp [data-mn-back]').click();
    await page.waitForTimeout(250);
    await page.locator('#mNativeApp [data-mn-back]').click();
    await page.waitForTimeout(250);
  }
  const frames=await page.evaluate(()=>document.querySelectorAll('iframe#liveFrame').length);
  expect(frames).toBe(1);
  expect(navigations.length).toBeLessThanOrEqual(1);
});

test('on a phone section highlights do not leave green outlines behind',async({page})=>{
  await page.goto('/studio/?template=05-live-poster&project=phone-highlight-cleanup');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#mNativeApp [data-page-content-manager="participation"]').click();
  await page.locator('#mNativeApp [data-open-item]').first().click();
  await page.locator('#mNativeApp [data-mn-back]').click();
  await page.locator('#mNativeApp [data-mn-back]').click();
  await page.locator('#mNativeApp [data-page-content-manager="guide"]').click();
  await page.locator('#mNativeApp [data-open-item]').first().click();
  await page.locator('#mNativeApp [data-mn-back]').click();
  await page.waitForTimeout(1800);
  const details=await page.locator('#liveFrame').evaluate(frame=>[...frame.contentDocument.querySelectorAll('[style*="outline"]')].map(el=>({tag:el.tagName,id:el.id,cls:el.className,style:el.getAttribute('style')})));
  expect(details, JSON.stringify(details)).toHaveLength(0);
});

test('on a phone the 04 page list has no duplicate street guide row',async({page})=>{
  await page.goto('/studio/?template=04-creator-catalogue&project=phone-book-street-row');
  await expect(page.locator('#mNativeApp [data-page-row="bookStreets"]')).toHaveCount(0);
  await expect(page.locator('#mNativeApp [data-page="home"]')).toHaveCount(1);
});

test('on a phone the 04 cover uses a named white upload card',async({page})=>{
  await page.goto('/studio/?template=04-creator-catalogue&project=phone-cover-card');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#mNativeApp [data-page-tool="cover"]').click();
  await expect(page.locator('#mNativeApp .mn-title')).toHaveText('封面图');
  const body=page.locator('#mNativeApp .inspector-body');
  await expect(body).not.toContainText('快捷操作');
  const media=body.locator('.mn-media');
  await expect(media).toHaveCount(1);
  await expect(media).toHaveCSS('background-color','rgb(255, 255, 255)');
});

test('on a phone the traffic navigation link saves without a save button',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=phone-traffic-nav');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="traffic"]:visible').click();
  const input=page.locator('#mNativeApp #trafficNavInput');
  await expect(input).toBeVisible();
  await expect(page.locator('#saveTrafficNav')).toHaveCount(0);
  await input.fill('https://uri.amap.com/marker?position=120.1,30.2');
  await input.blur();
  await page.waitForTimeout(900);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="traffic"]:visible').click();
  await expect(page.locator('#mNativeApp #trafficNavInput')).toHaveValue('https://uri.amap.com/marker?position=120.1,30.2');
});

test('on a phone map related entries open their field editor without edit labels',async({page})=>{
  await page.goto('/studio/?template=02-scrapbook&project=phone-map-links');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="map"]:visible').click();
  const links=page.locator('#mNativeApp .map-link-edit');
  await expect(links.first()).toBeVisible();
  await expect(page.locator('#mNativeApp .map-links-editor-preview')).not.toContainText('编辑');
  await expect(page.locator('#mNativeApp .map-links-editor-preview')).not.toContainText('↗');
  await links.first().click();
  await expect(page.locator('#mNativeApp .inspector-body input[data-key="label"]')).toHaveValue('主舞台');
});

test('on a phone template 02 hides empty streets and keeps booths in one column',async({page})=>{
  await page.goto('/studio/?template=02-scrapbook&project=phone-02-booths');
  await page.locator('#mNativeApp [data-page="booths"]').click();
  await expect(page.locator('#pageContentNav')).not.toContainText('街道');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('#booths .booth-directory-grid')).toBeVisible({timeout:10000});
  await expect(frame.locator('#booths .scrap-booth').first()).toBeVisible({timeout:10000});
  const layout=await page.evaluate(()=>{
    const doc=document.querySelector('#liveFrame')?.contentDocument;
    const grid=doc?.querySelector('#booths .booth-directory-grid');
    const card=doc?.querySelector('#booths .scrap-booth');
    return {columns:grid?getComputedStyle(grid).gridTemplateColumns.split(' ').length:0,width:card?Math.round(card.getBoundingClientRect().width):0};
  });
  expect(layout.columns).toBe(1);
  expect(layout.width).toBeGreaterThan(300);
  await frame.locator('[data-directory-view-btn="products"]').click();
  const product=frame.locator('.scrap-product:visible').first();
  await expect(product).toBeVisible();
  const bounds=await product.evaluate(card=>{
    const button=card.querySelector('[data-wishlist-product]');
    return {width:card.clientWidth,overflow:card.scrollWidth-card.clientWidth,
      buttonInset:card.getBoundingClientRect().right-button.getBoundingClientRect().right};
  });
  expect(bounds.width).toBeGreaterThan(300);
  expect(bounds.overflow).toBe(0);
  expect(bounds.buttonInset).toBeGreaterThanOrEqual(0);
});

test('on a phone the animation switch controls 02 entry and 02 has no hero upload',async({page})=>{
  await page.goto('/studio/?template=02-scrapbook&project=phone-entry-switch');
  await page.locator('#mNativeApp [data-page="animation"]').click();
  await page.evaluate(()=>document.querySelector('#pageContentNav button')?.click());
  await expect(page.locator('#mNativeApp [data-entry-enabled]')).toBeChecked();
  await expect(page.locator('#mNativeApp [data-kv-image]')).toHaveCount(0);
  const card=page.locator('#mNativeApp .entry-enabled-row');
  await expect(card).toHaveCSS('background-color','rgb(255, 255, 255)');
  const switchBox=await page.locator('#mNativeApp .entry-switch').boundingBox();
  expect(switchBox.width).toBeGreaterThanOrEqual(40);
  expect(switchBox.height).toBeGreaterThanOrEqual(24);
  const frame=page.frameLocator('#liveFrame');
  await page.locator('#mNativeApp .entry-enabled-row .entry-switch').click();
  await expect(page.locator('#mNativeApp [data-entry-enabled]')).not.toBeChecked();
  await expect(frame.locator('#loader')).toBeHidden();
});

test('on a phone active pages have no background block',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-active-switch');
  await page.locator('#mNativeApp [data-page="activities"]').click();
  await page.locator('#mNativeApp [data-mn-back]').click();
  const row=page.locator('#mNativeApp .page-tree-row.active');
  await expect(row).toHaveCount(1);
  const style=await row.evaluate(el=>{
    const button=el.querySelector('button'),sw=el.querySelector('.page-inline-switch');
    return {background:getComputedStyle(el).backgroundColor,shadow:getComputedStyle(el).boxShadow,buttonShadow:getComputedStyle(button).boxShadow,switchVisible:!!sw&&getComputedStyle(sw).display!=='none'};
  });
  expect(style.background).toBe('rgba(0, 0, 0, 0)');
  expect(style.shadow).toBe('none');
  expect(style.buttonShadow).toBe('none');
  expect(style.switchVisible).toBe(true);
});

test('on a phone removing the hero image clears the thumbnail',async({page})=>{
  const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=';
  await page.goto('/studio/?template=01-ip-only&project=phone-remove-hero');
  await expect(page.locator('#mNativeApp')).toBeVisible();
  await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.includes('onlyevent-studio-v8')&&k.endsWith(':iframe')));
  const studioUrl=page.url();
  await page.goto('/studio/render.html');
  await page.evaluate(src=>{
    const key=Object.keys(localStorage).find(k=>k.includes('onlyevent-studio-v8')&&k.endsWith(':iframe'));
    const state=JSON.parse(localStorage.getItem(key));
    state.heroImage=src;
    localStorage.setItem(key,JSON.stringify(state));
  },image);
  await page.goto(studioUrl);
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="hero"]:visible').click();
  const row=page.locator('#mNativeApp .inspector-body .mn-media-row').first();
  await expect(row.locator('img')).toHaveCount(1);
  await row.locator('[data-hero-image-remove]').click();
  await expect(row.locator('img')).toHaveCount(0);
  await expect(row.locator('[data-hero-image]')).toBeVisible();
});

test('on a phone entry KV shows remove instead of crop when set',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-kv-remove');
  const openAnimation=async()=>{
    await page.locator('#mNativeApp [data-page="animation"]').click();
    await page.locator('#pageContentNav button').first().evaluate(button=>button.click());
  };
  const choose=page.locator('#mNativeApp [data-kv-image="kvMobile"]');
  const remove=page.locator('#mNativeApp [data-kv-image-remove="kvMobile"]');
  await openAnimation();
  await choose.click();
  await page.locator('#imageInput').setInputFiles('fixtures/site-shot.png');
  await expect(page.locator('#cropStage:not(.loading) cropper-selection')).toBeVisible();
  await page.locator('#cropApply').click();
  await expect(remove).toBeVisible();
  const savedImage=()=>page.evaluate(()=>{
    const draft=localStorage.getItem('onlyevent-studio-v8:01-ip-only:phone-kv-remove:iframe');
    return Boolean(JSON.parse(draft)?.entryAnimation?.kvMobile);
  });
  await expect.poll(savedImage).toBe(true);
  await page.reload();
  await openAnimation();
  await expect(choose).toBeHidden();
  await expect(remove).toBeVisible();
  await remove.click();
  await expect(choose).toBeVisible();
  await expect.poll(savedImage).toBe(false);
});

test('on a phone media cards keep their upload row inside the card',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-media-contained');
  await page.locator('#mNativeApp [data-page="booths"]').click();
  await page.evaluate(()=>document.querySelector('#mNativeApp .sidebar-content-row')?.click());
  const media=page.locator('#mNativeApp .inspector-body .mn-media').first();
  const row=media.locator('.mn-media-row');
  const m=await media.boundingBox(),r=await row.boundingBox();
  expect(m.height).toBeGreaterThan(50);
  expect(r.y+r.height).toBeLessThanOrEqual(m.y+m.height+1);
});

test('on a phone schedule setlist sits under guests and wraps titles',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-setlist');
  await expect(page.locator('#mNativeApp')).toBeVisible();
  await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.includes('onlyevent-studio-v8')&&k.endsWith(':iframe')));
  const studioUrl=page.url();
  await page.goto('/studio/render.html');
  await page.evaluate(()=>{
    const key=Object.keys(localStorage).find(k=>k.includes('onlyevent-studio-v8')&&k.endsWith(':iframe'));
    const state=JSON.parse(localStorage.getItem(key));
    if(state.schedule?.[0])state.schedule[0].setlist='1111';
    localStorage.setItem(key,JSON.stringify(state));
  });
  await page.goto(studioUrl);
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.timetable-main .bl-setlist')).toContainText('《1111》');
  await expect(frame.locator('.timetable-time .bl-setlist')).toHaveCount(0);
  await page.locator('#mNativeApp [data-page="activities"]').click();
  await page.evaluate(()=>document.querySelector('#mNativeApp .sidebar-content-row')?.click());
  const input=page.locator('#mNativeApp .chip-input');
  await input.fill('2222');
  await input.press('Enter');
  await expect(page.locator('#mNativeApp .chip',{hasText:'《2222》'})).toHaveCount(1);
  await input.fill('3333');
  await input.evaluate(el=>{
    el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
    el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true,cancelable:true}));
    el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));
    el.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter',bubbles:true,cancelable:true}));
  });
  await expect(page.locator('#mNativeApp .chip',{hasText:'《3333》'})).toHaveCount(1);
  await expect(input).toHaveValue('');
});

test('on a phone grouped inspector fields flatten into white cards',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-grouped-card');
  await page.locator('#mNativeApp [data-page="activities"]').click();
  await page.evaluate(()=>document.querySelector('#mNativeApp .sidebar-content-row')?.click());
  const panel=page.locator('#mNativeApp .inspector-body .mn-reference-panel').first();
  await expect(panel).toBeVisible();
  const style=await panel.evaluate(el=>{
    const s=getComputedStyle(el);
    return {background:s.backgroundColor,border:s.borderTopWidth,radius:s.borderRadius};
  });
  expect(style.background).toBe('rgb(255, 255, 255)');
  expect(style.border).toBe('0px');
  expect(parseFloat(style.radius)).toBeGreaterThanOrEqual(12);
  const headings=await page.locator('#mNativeApp .inspector-body .mn-reference-panel > b').evaluateAll(nodes=>nodes.filter(n=>getComputedStyle(n).display!=='none').length);
  expect(headings).toBeGreaterThan(0);
  await expect(page.locator('#mNativeApp .inspector-body .mn-reference-panel > b').first()).toHaveCSS('color', 'rgb(154, 154, 164)');
});

test('on a phone media fields keep one hero and one full-width upload',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-media-controls');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('[data-page-tool="hero"]:visible').click();
  const hero=page.locator('#mNativeApp .inspector-body');
  await expect(hero).not.toContainText('手机主图');
  await expect(page.locator('#mNativeApp .inspector-body .mn-media')).toHaveCount(1);

  await page.locator('#mNativeApp [data-mn-back]').click();
  await page.locator('[data-page-tool="map"]:visible').click();
  const upload=page.locator('#mNativeApp #replaceImage');
  await expect(upload).toBeVisible();
  const box=await upload.boundingBox();
  expect(box.width).toBeGreaterThan(200);
  await expect(page.locator('#mNativeApp .mn-media-empty')).toBeHidden();
});

test('on a phone activity and explore inspectors stay flat',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=phone-flat-inspectors');
  await page.locator('#mNativeApp [data-page="home"]').click();
  await page.locator('#pageContentNav [data-page-content-manager="featuredActivities"]').click();
  await page.locator('#mNativeApp .sidebar-content-row').first().click();
  const featured=page.locator('#mNativeApp .featured-slot-fields');
  await expect(featured).toBeVisible();
  await expect(featured).toContainText('精选活动图片');
  await expect(featured).toContainText('选择已有活动');
  await expect(featured.locator('label')).toHaveCount(2);
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('首页专用图片');
  await expect(page.locator('#mNativeApp .inspector-body')).not.toContainText('精选活动 01');
  await expect(page.locator('#mNativeApp [data-edit-featured-source]')).toHaveCount(0);

  await page.locator('#mNativeApp [data-mn-back]').click();
  await page.evaluate(()=>document.querySelector('#pageContentNav [data-page-content-manager="explore"]')?.click());
  await page.locator('#mNativeApp .sidebar-content-row').first().click();
  const explore=page.locator('#mNativeApp .explore-link-settings');
  await expect(explore).toBeVisible();
  await expect(explore.locator('label')).toHaveCount(1);
  await expect(explore).toContainText('跳转目标');
  await expect(explore).not.toContainText('一级页面');
});

test('on a phone the editor top bar keeps the publish button readable',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'phone-editor');
  await page.goto('/studio/?template=01-ip-only&project=phone-1');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  const publish=page.locator('#mNativeApp [data-mn-publish]');
  await expect(publish).toBeVisible();
  const box=await publish.boundingBox();
  expect(box.height).toBeLessThan(50);
  expect(box.x+box.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
