import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:1440,height:900}});

const ids=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];

// Every template must let the organizer do the same things on the page: type into visible copy,
// click a card to open it in the side panel, click an image to replace it. 01 and 02 set the bar.
async function openEditor(page,id){
  await page.goto('/studio/?template='+id+'&project=parity-'+id+'');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('[data-oe-field="eventName"]:visible').first()).toBeVisible();
  await page.waitForTimeout(1500);
  await page.evaluate(()=>{const d=document.querySelector('#liveFrame').contentDocument;d.querySelectorAll('#loader,.loader').forEach(e=>e.remove())});
  return frame;
}
async function showPage(page,name){
  return page.evaluate(n=>{
    const d=document.querySelector('#liveFrame').contentDocument;
    const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
    // Templates share the same pages but not the same navigation HTML. Prefer a control that is
    // actually visible on this device; never click a hidden sync anchor just to satisfy the test.
    const link=[...d.querySelectorAll('[data-page-link="'+n+'"],a[href="#'+n+'"]')].find(visible);
    if(link){link.click();return 'click'}
    // One-page templates expose the page as a section reached by scrolling.
    const section=d.querySelector('#'+n)||d.querySelector('[data-page="'+n+'"]');
    if(section){section.scrollIntoView({block:'start'});return 'scroll'}
    return false;
  },name);
}
const saved=(page,id)=>page.evaluate(id=>{const k=Object.keys(localStorage).find(x=>x.startsWith('onlyevent-studio-v8:'+id+':parity-')&&x.endsWith(':iframe'));return JSON.parse(localStorage.getItem(k)||'{}')},id);

async function typeInto(page,locator,text){
  await locator.evaluate(el=>el.scrollIntoView({block:'center'}));
  await locator.fill(text);
}

// Creator events (03, 04: Comiket and CP style) have circles and booths, not guests or a programme, so they have no such pages.
const withGuestsAndProgramme=id=>!['03-creator-market','04-creator-catalogue'].includes(id);

for(const id of ids){
  test(id+' can be edited the same way as 01 and 02',async({page})=>{
    const frame=await openEditor(page,id);

    // 1. visible copy is editable in place
    await typeInto(page,frame.locator('[data-oe-field="eventName"]:visible').first(),'奇偶测试');
    // 04 keeps tickets and announcements inside its catalogue book: open the cover, then turn to that page.
    if(id==='04-creator-catalogue'){
      const coverHero=frame.locator('[data-oe-image="heroImage"]:visible').first();
      await coverHero.click({force:true});
      await expect(page.locator('#inspector [data-banner-image="heroImage"],#inspector [data-hero-image],#inspector #replaceImage,#inspector [data-media-path]').first()).toBeVisible();
      await frame.locator('.cb-cover-badge').click();
      await page.waitForTimeout(900);
      await frame.locator('[data-catalogue-goto]').filter({hasText:'ADMISSION'}).first().click();
      await expect(frame.locator('.cb-ticket').first()).toBeVisible();
    }
    await typeInto(page,frame.locator('[data-oe-field="tickets.0.name"]:visible').first(),'票名已改');
    await typeInto(page,frame.locator('[data-oe-field="updates.0.title"]:visible').first(),'公告已改');
    await expect.poll(async()=>{const s=await saved(page,id);return [s.eventName,s.tickets?.[0]?.name,s.updates?.[0]?.title].join('|')}).toBe('奇偶测试|票名已改|公告已改');

    // 2. clicking a card opens it in the side panel
    const ticket=frame.locator('[data-oe-item="tickets"]:visible').first();
    await ticket.evaluate(el=>el.scrollIntoView({block:'center'}));
    await ticket.evaluate(el=>el.click());
    await expect(page.locator('#inspector [data-key="name"]').first()).toBeVisible();
    await expect(page.locator('#inspector [data-key="name"]').first()).toHaveValue('票名已改');

    // 3. clicking the hero image opens the image controls (04 checks this on the closed cover above)
    if(id!=='04-creator-catalogue'){
      const hero=frame.locator('[data-oe-image="heroImage"]:visible').first();
      await hero.evaluate(el=>{el.scrollIntoView({block:'center'});el.click()});
      await expect(page.locator('#inspector [data-banner-image="heroImage"],#inspector [data-hero-image],#inspector #replaceImage,#inspector [data-media-path]').first()).toBeVisible();
    }

    // 04 catalogue and 05 poster intentionally hide booths/guests/activities/guide in studioPages.
    if(['04-creator-catalogue','05-live-poster'].includes(id)) return;
    if(!withGuestsAndProgramme(id)){
      // the booth page is their equivalent: a card opens in the side panel
      expect(await showPage(page,'booths')).toBeTruthy();
      await page.waitForTimeout(500);
      await frame.locator('[data-oe-item="booths"]:visible').first().evaluate(el=>el.click());
      await expect(page.locator('#inspector [data-key="name"]').first()).toBeVisible();
      return;
    }
    // 4. the guest page: edit a name in place, open a card
    expect(await showPage(page,'guests')).toBeTruthy();
    await page.waitForTimeout(500);
    await typeInto(page,frame.locator('[data-oe-field="guests.0.name"]:visible').first(),'嘉宾已改');
    const guest=frame.locator('[data-oe-item="guests"]:visible').first();
    await guest.evaluate(el=>el.click());
    await expect(page.locator('#inspector [data-key="name"]').first()).toHaveValue('嘉宾已改');

    // 5. the activity page: a card opens in the side panel
    expect(await showPage(page,'activities')).toBeTruthy();
    await page.waitForTimeout(500);
    const row=frame.locator('[data-oe-item="schedule"]:visible,[data-oe-item="participation"]:visible').first();
    // 01 and 02 only open schedule rows through the timetable; every other template must offer the click.
    if(await row.count()||!['01-ip-only','02-scrapbook'].includes(id)){
      await row.evaluate(el=>el.click());
      await expect(page.locator('#inspector [data-key="title"]').first()).toBeVisible();
    }
  });
}
