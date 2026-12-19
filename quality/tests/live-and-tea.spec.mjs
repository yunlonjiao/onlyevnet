import {test,expect} from './fixtures.mjs';
import {useCloudPublisher,signInCloud,visitSite} from './cloud-publisher.mjs';

test.use({viewport:{width:1440,height:900}});

const cases=[
  {id:'05-live-poster',site:'.ls-site',slug:'live-demo',lineup:4,rows:6,lineupSelector:'#home-guests .live-performer',rowSelector:'#activities .live-running-order'},
  {id:'06-band-live',site:'.bl-site',slug:'band-demo',lineup:4,rows:6,lineupSelector:'#home-guests .bl-band',rowSelector:'#activities .bl-set'},
  {id:'07-tea-party',site:'.tp-site',slug:'tea-demo',lineup:2,rows:6,lineupSelector:'[data-oe-mirror="lineup"] .lineup-card',rowSelector:'#activities .tp-agenda'},
  {id:'08-birthday',site:'.bd-site',slug:'bday-demo',lineup:2,rows:5,lineupSelector:'[data-oe-mirror="lineup"] .lineup-card',rowSelector:'#activities .bd-step'}
];

for(const c of cases){
  test(c.id+' home shows the guest list and running order and publishes cleanly',async({page})=>{
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const cloud=await useCloudPublisher(page);
    await signInCloud(page,cloud,'tpl-'+c.id);
    await page.goto('/studio/?template='+c.id+'&project=case-'+c.id+'');
    const frame=page.frameLocator('#liveFrame');
    await expect(frame.locator(c.site+' .hero')).toBeAttached();
    await expect(frame.locator(c.lineupSelector)).toHaveCount(c.lineup);
    await expect(frame.locator(c.rowSelector)).toHaveCount(c.rows);
    // The booth page does not exist for these templates, so the editor must not offer it.
    await expect(frame.locator('#booths')).toHaveCount(0);
    await page.locator('#publishBtn').click();
    await page.locator('#publishSlug').fill(c.slug);
    await page.locator('#publishPrimary').click();
    await expect(page.locator('#publishUrl')).toHaveText('https://'+c.slug+'.onlyevent.cn');
    const visit=await visitSite(cloud,c.slug);
    expect(visit.status).toBe(200);
    expect(visit.html).toContain('lineup-card');
    expect(visit.html).toContain('timeline-row');
    const publishedMarkup=visit.html.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'');
    expect(publishedMarkup).not.toMatch(/contenteditable=/);
    if(['05-live-poster','06-band-live'].includes(c.id)){
      await expect(frame.locator(c.rowSelector).first()).toBeVisible();
      await page.route('https://visitor.test/event',route=>route.fulfill({contentType:'text/html',body:visit.html}));
      await page.goto('https://visitor.test/event');
      await expect(page.locator(c.rowSelector)).toHaveCount(c.rows);
      await expect(page.locator(c.rowSelector).first()).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('05 mobile programme keeps descriptions in the time column',async({page})=>{
  await page.goto('/studio/preview.html?template=05-live-poster&project=programme-layout');
  const rows=page.frameLocator('#previewFrame').locator('body[data-oe-ready] .live-running-order');
  await expect(rows).toHaveCount(6);
  for(const width of [360,390,820]){
    await page.setViewportSize({width,height:844});
    await expect.poll(()=>rows.evaluateAll(items=>items.every(row=>{
      const time=row.querySelector('time').getBoundingClientRect();
      const copy=row.querySelector('time + div').getBoundingClientRect();
      return copy.width>row.clientWidth/2&&copy.left===time.left&&copy.top>=time.bottom&&row.scrollWidth<=row.clientWidth;
    }))).toBe(true);
  }
});

test('05 mobile ticket price sits at the right edge of the card',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=05-live-poster&project=mobile-ticket-price');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.live-pass').first()).toBeAttached();
  const layout=await frame.locator('.live-pass').first().evaluate(card=>{
    const price=card.querySelector('.live-pass-price'),box=card.getBoundingClientRect(),range=document.createRange();
    range.selectNodeContents(price);
    return {cardRight:box.right,priceRight:range.getBoundingClientRect().right};
  });
  expect(layout.cardRight-layout.priceRight).toBeLessThan(30);
});

test('06 mobile community image keeps a right inset',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=06-band-live&project=mobile-06-community');
  const frame=page.frameLocator('#liveFrame');
  const card=frame.locator('.bl-follow').first();
  await expect(card).toBeAttached();
  const inset=await card.evaluate(el=>{
    const box=el.getBoundingClientRect(),qr=el.querySelector('.bl-follow-qr').getBoundingClientRect();
    return box.right-qr.right;
  });
  expect(inset).toBeGreaterThanOrEqual(12);
});

test('07 header centers the brand and leaves room below the nav',async({page})=>{
  await page.goto('/studio/?template=07-tea-party&project=header-07-center');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.tp-site .nav .brand')).toBeAttached();
  const layout=await frame.locator('.tp-site .nav .wrap').evaluate(wrap=>{
    const box=wrap.getBoundingClientRect(),brand=wrap.querySelector('.brand').getBoundingClientRect();
    const nav=wrap.closest('.nav').getBoundingClientRect();
    const main=wrap.closest('.nav').nextElementSibling;
    const hero=main?.querySelector('.hero')?.getBoundingClientRect();
    const anchors=[...wrap.querySelectorAll('.links a')].map(a=>a.getBoundingClientRect());
    return {brandCenter:brand.x+brand.width/2,wrapCenter:box.x+box.width/2,gap:hero?hero.top-nav.bottom:0,links:anchors.length,linksCenter:anchors.length?(anchors[0].left+anchors[anchors.length-1].right)/2:0};
  });
  expect(Math.abs(layout.brandCenter-layout.wrapCenter)).toBeLessThan(2);
  expect(layout.gap).toBeGreaterThanOrEqual(45);
  expect(layout.links).toBeGreaterThan(0);
  expect(Math.abs(layout.linksCenter-layout.wrapCenter)).toBeLessThan(3);
});

test('07 mobile ticket keeps the price below the image row',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const project='mobile-07-ticket';
  await page.goto('/studio/?template=07-tea-party&project='+project);
  await page.waitForTimeout(900);
  await page.evaluate((key)=>{
    const state=JSON.parse(localStorage.getItem(key)||'{}');
    state.tickets=state.tickets||[];
    state.tickets[0].image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#d9a066"/></svg>');
    localStorage.setItem(key,JSON.stringify(state));
  },'onlyevent-studio-v8:07-tea-party:'+project+':iframe');
  await page.reload();
  const frame=page.frameLocator('#liveFrame');
  const card=frame.locator('#tickets .tp-ticket.has-art').first();
  await expect(card).toBeAttached();
  const layout=await card.evaluate(el=>{
    const box=el.getBoundingClientRect();
    const image=el.querySelector('.ticket-gift-image').getBoundingClientRect();
    const price=el.querySelector('.oe-ticket-price').getBoundingClientRect();
    return {imageBottom:image.bottom,priceTop:price.top,priceRight:price.right,cardRight:box.right,leader:getComputedStyle(el.querySelector('.tp-ticket-price'),'::before').borderBottomStyle};
  });
  expect(layout.priceTop).toBeGreaterThanOrEqual(layout.imageBottom-1);
  expect(layout.cardRight-layout.priceRight).toBeGreaterThanOrEqual(8);
  expect(layout.leader).toBe('dotted');
});

test('08 mobile dock hides only while editing',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=08-birthday&project=mobile-08-dock');
  const frame=page.frameLocator('#liveFrame');
  const dock=frame.locator('.bd-site .mobile-dock');
  await expect(dock).toBeHidden();
  await page.waitForTimeout(1200);
  await frame.locator('html').evaluate(node=>{node.classList.remove('oe-edit');node.classList.add('oe-preview')});
  await expect(dock).toBeVisible();
});

test('08 guide headline stays on one line on phone and desktop',async({page})=>{
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    await page.goto('/studio/?template=08-birthday&project=guide-headline-'+width);
    if(width<760)await page.locator('#mNativeApp [data-page="guide"]').click();
    else await page.locator('.page-nav [data-page="guide"]').click();
    const heading=page.frameLocator('#liveFrame').locator('.bd-guide-stack .head h2');
    await expect(heading).toHaveText('入场须知');
    const lines=await heading.evaluate(el=>{
      const style=getComputedStyle(el);
      return el.getBoundingClientRect().height/parseFloat(style.lineHeight);
    });
    expect(lines).toBeLessThan(1.2);
  }
});

test('02 desktop quick index has four cards and the community rail hides its scrollbar',async({page})=>{
  await page.goto('/studio/?template=02-scrapbook&project=desktop-02-community');
  const frame=page.frameLocator('#liveFrame');
  const rail=frame.locator('.trip-community .community').first();
  const quick=frame.locator('.trip-index .quick-grid').first();
  await expect(rail).toBeAttached();
  await expect(quick).toBeAttached();
  await rail.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const community=await rail.evaluate(node=>{
    const style=getComputedStyle(node);
    node.scrollLeft=node.scrollWidth;
    const last=node.lastElementChild;
    const action=last.querySelector('.social-action');
    const box=action.getBoundingClientRect();
    const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
    return {client:node.clientWidth,scroll:node.scrollWidth,scrollbar:style.scrollbarWidth,actionHit:!!hit?.closest('.social-action'),lastRight:last.getBoundingClientRect().right,railRight:node.getBoundingClientRect().right};
  });
  expect(community.scroll).toBeGreaterThan(community.client);
  expect(community.scrollbar).toBe('none');
  expect(community.actionHit).toBe(true);
  expect(community.lastRight).toBeLessThanOrEqual(community.railRight+2);
  const quickLayout=await quick.evaluate(node=>{
    const cards=[...node.children];
    const last=cards[cards.length-1].getBoundingClientRect();
    return {display:getComputedStyle(node).display,count:cards.length,text:node.innerText,lastRight:last.right,railRight:node.getBoundingClientRect().right};
  });
  expect(quickLayout.display).toBe('grid');
  expect(quickLayout.count).toBe(4);
  expect(quickLayout.text).not.toContain('票务与特典');
  expect(quickLayout.text).toContain('场地图');
  expect(quickLayout.lastRight).toBeLessThanOrEqual(quickLayout.railRight+2);
});

test('07 keeps the desktop brand centered on legacy saved pages',async({page})=>{
  await page.goto('/studio/?template=07-tea-party&project=legacy-07-nav');
  await expect(page.locator('#liveFrame')).toBeAttached();
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.tp-site .brand')).toBeAttached();
  await frame.locator('.tp-site').evaluate(node=>{
    node.classList.add('tp-nav-final','tp-nav-clean','tp-inner-clean','tp-breathe','tp-nav-last','tp-nav-last2','tp-nav-wide','tp-nav-tall','tp-tight-nav');
  });
  const layout=await frame.locator('.tp-site .nav .wrap').evaluate(wrap=>{
    const box=wrap.getBoundingClientRect(),brand=wrap.querySelector('.brand').getBoundingClientRect();
    return {brandCenter:brand.x+brand.width/2,wrapCenter:box.x+box.width/2};
  });
  expect(Math.abs(layout.brandCenter-layout.wrapCenter)).toBeLessThan(2);
});

test('07 hero status and kicker sit clear of the menu border',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=07-tea-party&project=mobile-07-kicker');
  const frame=page.frameLocator('#liveFrame');
  const badge=frame.locator('.tp-menu .event-status-badge').first();
  await expect(badge).toBeAttached();
  const spacing=await badge.evaluate(node=>{
    const menu=node.closest('.tp-menu').getBoundingClientRect();
    const kicker=node.parentElement.querySelector('.hero-kicker').getBoundingClientRect();
    const box=node.getBoundingClientRect();
    const art=node.closest('.hero').querySelector('.hero-art').getBoundingClientRect();
    return {top:box.top-menu.top,right:box.right,kickerLeft:kicker.left,artGap:art.top-Math.max(box.bottom,kicker.bottom)};
  });
  expect(spacing.top).toBeGreaterThanOrEqual(28);
  expect(spacing.right).toBeLessThanOrEqual(spacing.kickerLeft+2);
  expect(spacing.artGap).toBeGreaterThanOrEqual(18);
});

test('07 mobile hero art leaves the same side margin as the dates table',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=07-tea-party&project=mobile-07-hero-art');
  const frame=page.frameLocator('#liveFrame');
  const art=frame.locator('.tp-menu .hero-art').first();
  const rows=frame.locator('.tp-menu .tp-rows').first();
  await expect(art).toBeAttached();
  await expect(rows).toBeAttached();
  const layout=await art.evaluate((node,rows)=>{
    const a=node.getBoundingClientRect(),r=rows.getBoundingClientRect();
    return {artLeft:a.left,artRight:a.right,rowsLeft:r.left,rowsRight:r.right};
  },await rows.elementHandle());
  expect(layout.artLeft).toBeGreaterThanOrEqual(layout.rowsLeft-8);
  expect(layout.artRight).toBeLessThanOrEqual(layout.rowsRight+8);
});

test('07 community keeps its last link clear of the card edge',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=07-tea-party&project=mobile-07-community');
  const frame=page.frameLocator('#liveFrame');
  const section=frame.locator('#community').first();
  await expect(section).toBeAttached();
  const spacing=await section.evaluate(node=>{
    const card=[...node.querySelectorAll('.tp-seat')].pop();
    const action=card.querySelector('.social-action');
    return {card:card.getBoundingClientRect().bottom-action.getBoundingClientRect().bottom,section:node.getBoundingClientRect().bottom-action.getBoundingClientRect().bottom};
  });
  expect(spacing.card).toBeGreaterThanOrEqual(15);
  expect(spacing.section).toBeGreaterThanOrEqual(25);
});

test('07 has no duplicate mobile navigation dock',async({page})=>{
  await page.setViewportSize({width:430,height:900});
  await page.goto('/studio/?template=07-tea-party&project=mobile-07-dock');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.tp-site .nav .links')).toBeAttached();
  await expect(frame.locator('.tp-site .mobile-dock')).toHaveCount(0);
});

test('07 mobile header centers the brand with breathing room',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=07-tea-party&project=mobile-07-header');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.tp-site .nav .brand')).toBeAttached();
  const layout=await frame.locator('.tp-site .nav .wrap').evaluate(wrap=>{
    const box=wrap.getBoundingClientRect(),brand=wrap.querySelector('.brand').getBoundingClientRect();
    const nav=wrap.closest('.nav').getBoundingClientRect();
    const menu=wrap.ownerDocument.querySelector('.tp-menu')?.getBoundingClientRect();
    return {brandCenter:brand.x+brand.width/2,wrapCenter:box.x+box.width/2,gap:menu?menu.top-nav.bottom:0};
  });
  expect(Math.abs(layout.brandCenter-layout.wrapCenter)).toBeLessThan(2);
  expect(layout.gap).toBeGreaterThanOrEqual(25);
});

test('06 mobile ticket keeps its title horizontal beside the price',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/studio/?template=06-band-live&project=mobile-06-ticket');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('#tickets .bl-ticket').first()).toBeAttached();
  const layout=await frame.locator('#tickets .bl-ticket').first().evaluate(ticket=>{
    const title=ticket.querySelector('h3').getBoundingClientRect();
    const main=ticket.querySelector('.bl-ticket-main').getBoundingClientRect();
    const price=ticket.querySelector('.bl-ticket-price').getBoundingClientRect();
    return {titleWidth:title.width,titleHeight:title.height,mainRight:main.right,priceLeft:price.left};
  });
  expect(layout.titleWidth).toBeGreaterThan(120);
  expect(layout.titleHeight).toBeLessThan(90);
  expect(layout.priceLeft).toBeGreaterThanOrEqual(layout.mainRight);
});

test('05 mobile community card keeps readable text beside its image',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const project='mobile-community-card';
  await page.goto('/studio/?template=05-live-poster&project='+project);
  await page.waitForTimeout(900);
  await page.evaluate((key)=>{
    const state=JSON.parse(localStorage.getItem(key)||'{}');
    state.socialLinks=state.socialLinks||[];
    state.socialLinks[0].image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#d9a066"/></svg>');
    localStorage.setItem(key,JSON.stringify(state));
  },'onlyevent-studio-v8:05-live-poster:'+project+':iframe');
  await page.reload();
  const frame=page.frameLocator('#liveFrame');
  const card=frame.locator('.live-social.has-image').first();
  await expect(card).toBeAttached();
  const layout=await card.evaluate(el=>{
    const image=el.querySelector('.social-image').getBoundingClientRect();
    const text=el.querySelector('b').getBoundingClientRect();
    return {imageRight:image.right,textLeft:text.left,color:getComputedStyle(el.querySelector('b')).color};
  });
  expect(layout.textLeft).toBeGreaterThan(layout.imageRight);
  expect(layout.color).not.toBe('rgb(255, 255, 255)');
});

test('05 mobile ticket art sits between the copy and the price',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const project='mobile-pass-art';
  await page.goto('/studio/?template=05-live-poster&project='+project);
  await page.waitForTimeout(900);
  await page.evaluate((key)=>{
    const state=JSON.parse(localStorage.getItem(key)||'{}');
    state.tickets=state.tickets||[];
    state.tickets[1].image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#d9a066"/></svg>');
    localStorage.setItem(key,JSON.stringify(state));
  },'onlyevent-studio-v8:05-live-poster:'+project+':iframe');
  await page.reload();
  const frame=page.frameLocator('#liveFrame');
  const card=frame.locator('.live-pass.has-art').first();
  await expect(card).toBeAttached();
  const layout=await card.evaluate(el=>{
    const art=el.querySelector('.ticket-gift-image').getBoundingClientRect();
    const price=el.querySelector('.live-pass-price').getBoundingClientRect();
    return {artRight:art.right,priceLeft:price.left};
  });
  expect(layout.priceLeft).toBeGreaterThanOrEqual(layout.artRight-1);
});

test('05 info labels keep their own column instead of touching the value',async({page})=>{
  await page.goto('/studio/?template=05-live-poster&project=info-label-columns');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.ls-info')).toBeAttached();
  const rows=await frame.locator('.ls-info .pill').evaluateAll(pills=>pills.map(pill=>{
    const box=pill.getBoundingClientRect(),range=document.createRange();
    range.selectNodeContents(pill);
    return {display:getComputedStyle(pill).display,valueLeft:range.getBoundingClientRect().left,rowLeft:box.left};
  }));
  expect(rows).toHaveLength(3);
  for(const row of rows){
    expect(row.display).toBe('flex');
    expect(row.valueLeft-row.rowLeft).toBeGreaterThanOrEqual(50);
  }
});

test('circle collection says so when the template has no booth page',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'no-booth-organizer');
  await page.goto('/admin/');
  await page.evaluate(()=>{
    localStorage.setItem('onlyevent-admin-projects-v1',JSON.stringify([{id:'nb1',name:'茶会',templateId:'07-tea-party',status:'draft',siteUrl:'',updatedAt:new Date().toISOString()}]));
    localStorage.setItem('onlyevent-studio-v8:07-tea-party:nb1:iframe',JSON.stringify({eventName:'茶会'}));
  });
  await page.reload();
  await page.locator('[data-admin-page="collect"]').click();
  await expect(page.locator('#collectMessage')).toContainText('没有摊位页');
  await expect(page.locator('#collectSetup')).toBeHidden();
});

for(const id of ['05-live-poster','06-band-live','07-tea-party','08-birthday']){
  test(id+' does not scroll sideways on a phone',async({page})=>{
    await page.setViewportSize({width:390,height:844});
    const cloud=await useCloudPublisher(page);
    await signInCloud(page,cloud,'wide-'+id);
    await page.goto('/studio/?template='+id+'&project=wide-1');
    await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeAttached();
    await page.waitForTimeout(800);
    const widths=await page.evaluate(()=>{const d=document.querySelector('#liveFrame').contentDocument;return {frame:d.documentElement.scrollWidth,page:document.documentElement.scrollWidth}});
    expect(widths.frame).toBeLessThanOrEqual(390);
    expect(widths.page).toBeLessThanOrEqual(390);
  });
}

test('the gallery shows every template and filters by category',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'gallery-organizer');
  await page.goto('/admin/');
  await page.locator('[data-admin-page="templates"]').click();
  const chips=page.locator('#templateFilters button');
  await expect(chips).toHaveCount(5);
  await expect(chips.first()).toContainText('全部');
  await expect(page.locator('#templateGrid .template-card')).toHaveCount(8);
  await expect(page.locator('#templateGrid .template-group')).toHaveCount(0);
  for(const [label,count] of [['IP ONLY',2],['创作者展',2],['舞台演出',2],['小型活动',2]]){
    await chips.filter({hasText:label}).click();
    await expect(page.locator('#templateGrid .template-card')).toHaveCount(count);
  }
  await chips.first().click();
  await expect(page.locator('#templateGrid .template-card')).toHaveCount(8);
});

test('every template can be previewed on desktop and phone before it is used',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'preview-organizer');
  await page.goto('/admin/');
  await page.locator('[data-admin-page="templates"]').click();
  for(const id of ['01-ip-only','05-live-poster','08-birthday']){
    await page.locator('#templateGrid [data-template-id="'+id+'"] .preview-template').click();
    await expect(page.locator('#previewDialog')).toBeVisible();
    const frame=page.frameLocator('#previewFrame').frameLocator('#previewFrame');
    await expect(frame.locator('.hero').first()).toBeAttached({timeout:15000});
    await page.locator('[data-preview-device="mobile"]').click();
    await expect(page.locator('#previewStage')).toHaveClass(/mobile/);
    await page.locator('[data-preview-device="desktop"]').click();
    await page.locator('#previewClose').click();
    await expect(page.locator('#previewDialog')).toBeHidden();
  }
  // previewing creates nothing
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('onlyevent-admin-projects-v1')||'[]').length)).toBe(0);
  // from the preview, "use this template" goes to the normal create dialog
  await page.locator('#templateGrid [data-template-id="07-tea-party"] .template-cover').click();
  await page.locator('#previewUse').click();
  await expect(page.locator('#createDialog')).toBeVisible();
  await expect(page.locator('#createProjectName')).toBeVisible();
});

test('small-event templates are created like every other template, with no extra questions',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'plain-organizer');
  await page.goto('/admin/');
  await page.locator('[data-admin-page="templates"]').click();
  await page.locator('#templateGrid [data-template="07-tea-party"]').click();
  await expect(page.locator('#createDialog input:visible')).toHaveCount(1);
  await page.locator('#createProjectName').fill('周末茶会');
  await page.locator('#createForm button[type=submit]').click();
  await page.waitForURL(/\/studio\//);
  await expect(page.frameLocator('#liveFrame').locator('.tp-site .hero')).toBeAttached();
  await page.waitForTimeout(900);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});
