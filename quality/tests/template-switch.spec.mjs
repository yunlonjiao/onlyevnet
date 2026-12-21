import {useCloudPublisher,signInCloud} from './cloud-publisher.mjs';
import {test,expect} from './fixtures.mjs';
const projectStateKey=(id,project)=>'onlyevent-studio-v8:'+id+':'+project+':iframe';
const sharedKey=project=>'onlyevent-project-body-v1:'+project;

const templates=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];
const option=id=>'dialog[open] [data-template="'+id+'"]';
const layout={
  '01-ip-only':'.hero > .hero-grid','02-scrapbook':'.trip-hero',
  '03-creator-market':'.cm-site','04-creator-catalogue':'.cc-site',
  '05-live-poster':'.ls-site','06-band-live':'.bl-site',
  '07-tea-party':'.tp-site','08-birthday':'.bd-site',
  '03-school-festival':'.school-hero','04-museum-editorial':'.museum-hero',
  '06-expo-catalogue':'.expo-hero','07-immersive-character':'.kimetsu-hero'
};

async function checkExport(page,id,title){
  const html=await page.evaluate(()=>new Promise(resolve=>{
    function receive(event){
      if(event.data?.type!=='OE_EXPORT_HTML_RESULT')return;
      removeEventListener('message',receive);
      resolve(event.data.html);
    }
    addEventListener('message',receive);
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  const visitor=await page.context().newPage();
  try {
    await visitor.setContent(html);
    await expect(visitor.locator('html')).toHaveAttribute('data-oe-template',id);
    await expect(visitor.locator(layout[id])).toHaveCount(1);
    await expect(visitor.locator('body')).toContainText(title);
  } finally {await visitor.close();}
}

for(const id of ['03-school-festival','04-museum-editorial','06-expo-catalogue','07-immersive-character']){
  test('reopen and export historical layout '+id,async({page})=>{
    await page.setViewportSize({width:1440,height:900});
    await page.goto('/studio/render.html');
    const key=projectStateKey(id,'historic');
    await page.evaluate(([key,id])=>localStorage.setItem(key,JSON.stringify({templateId:id,eventName:'历史活动'})),[key,id]);
    await page.goto('/studio/?template='+id+'&project=historic');
    const frame=page.frameLocator('#liveFrame');
    await expect(frame.locator('html')).toHaveAttribute('data-oe-template',id);
    await expect(frame.locator(layout[id])).toBeVisible();
    const title=frame.locator('[data-oe-field="eventName"]:visible').first();
    await expect(title).toHaveText('历史活动');
    await title.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('旧稿更新');
    await page.locator('#workspaceTemplateName').click();
    await expect(page.locator('dialog[open] [data-template]')).toHaveCount(8);
    await page.keyboard.press('Escape');
    await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).eventName,key)).toBe('旧稿更新');
    await page.reload();
    await expect(title).toHaveText('旧稿更新');
    await checkExport(page,id,'旧稿更新');
  });
}

for(const source of templates){
  test('switch from '+source+' to every other template',async({page})=>{
    await page.setViewportSize({width:1440,height:900});
    await page.goto('/admin/');
    for(const target of templates.filter(id=>id!==source)){
      await test.step(source+' → '+target,async()=>{
        const project='matrix-'+source.slice(0,2)+'-'+target.slice(0,2);
        const draft={eventName:project,templateId:source,heroDisplayMode:'poster',
          streets:[{id:'s1',name:'一街'}],booths:[{id:'b1',name:'展位',street:'一街'}]};
        await page.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify(data)),[projectStateKey(source,project),draft]);
        await page.goto('/studio/?template='+source+'&project='+project);
        await page.locator('#workspaceTemplateName').click();
        const choice=page.locator(option(target));
        await expect(choice).not.toHaveText(target);
        const name=(await choice.innerText()).replace(/^\d+\s*·\s*/,'');
        await choice.click();
        await page.waitForURL(url=>url.searchParams.get('template')===target);
        await expect(page.locator('#workspaceTemplateName')).toHaveText(name);
        const frame=page.frameLocator('#liveFrame');
        await expect(frame.locator('html')).toHaveAttribute('data-oe-template',target);
        await expect(frame.locator(layout[target])).toBeVisible();
        await expect(frame.locator('[data-oe-field="eventName"]:visible').first()).toHaveText(project);
        if(templates[(templates.indexOf(source)+1)%templates.length]===target)await checkExport(page,target,project);
        const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),sharedKey(project));
        expect(saved).toMatchObject({...draft,templateId:target});
      });
    }
  });
}

test('declining replacement keeps the unsynced target and the current template',async({page})=>{
  const [source,target]=templates;
  const key=projectStateKey(target,'cancel-switch');
  await page.goto('/studio/?template='+source+'&project=cancel-switch');
  const previous=JSON.stringify({eventName:'未同步旧稿',templateId:target});
  await page.evaluate(([key,data])=>{
    localStorage.setItem(key,data);
    localStorage.setItem(key+':dirty','1');
  },[key,previous]);
  await page.locator('#workspaceTemplateName').click();
  const prompt=page.waitForEvent('dialog').then(async dialog=>{
    await dialog.dismiss();
    return dialog.message();
  });
  await page.locator(option(target)).click();
  expect(await prompt).toContain('未同步');
  await page.locator('#workspaceTemplateName').click();
  await expect(page.locator(option(target))).toBeVisible();
  expect(new URL(page.url()).searchParams.get('template')).toBe(source);
  expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+':dirty')],key)).toEqual([previous,'1']);
});

test('switching through eight templates preserves hidden streets and the original hero mode',async({page})=>{
  const ids=['03-creator-market','01-ip-only','02-scrapbook','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday','03-creator-market'];
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template='+ids[0]+'&project=switch-test');
  await expect(page.locator('#workspaceTemplateName')).toBeVisible();
  await page.evaluate(()=>{
    const key='onlyevent-studio-v8:03-creator-market:switch-test:iframe';
    localStorage.setItem(key,JSON.stringify({eventName:'模板切换',streets:[{id:'s1',name:'一街'}],booths:[{id:'b1',name:'展位',street:'一街'}],heroDisplayMode:'poster'}));
  });
  await page.reload();
  const prompts=[];
  page.on('dialog',dialog=>{prompts.push(dialog.message());return dialog.dismiss()});
  for(const id of ids.slice(1)){
    await page.locator('#workspaceTemplateName').click();
    await page.locator('dialog[open] [data-template="'+id+'"]').click();
    await page.waitForURL(url=>url.searchParams.get('template')===id);
    await expect(page.frameLocator('#liveFrame').locator(layout[id])).toBeVisible();
    const state=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),sharedKey('switch-test'));
    expect(state.eventName).toBe('模板切换');
    expect(state.streets[0].name).toBe('一街');
    expect(state.booths[0].street).toBe('一街');
    expect(state.heroDisplayMode).toBe('poster');
  }
  expect(prompts).toEqual([]);
});

test('offline round trip keeps the latest text and restores each palette',async({page})=>{
  const [a,b]=templates;
  const project='offline-round-trip';
  const key=id=>projectStateKey(id,project);
  await page.goto('/studio/render.html');
  await page.evaluate(k=>{
    localStorage.setItem(k,JSON.stringify({eventName:'原稿',paletteColor:'#116699',heroTitleSize:93}));
    localStorage.setItem(k+':dirty','1');
  },key(a));
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template='+a+'&project='+project);
  async function change(id){
    await page.locator('#workspaceTemplateName').click();
    await page.locator(option(id)).click();
    await page.waitForURL(url=>url.searchParams.get('template')===id);
    await expect(page.frameLocator('#liveFrame').locator(layout[id])).toBeVisible();
    return page.evaluate(k=>JSON.parse(localStorage.getItem(k)),sharedKey(project));
  }
  const first=await change(b);
  expect(first.paletteColor).not.toBe('#116699');
  await page.evaluate(k=>{
    const state=JSON.parse(localStorage.getItem(k));
    localStorage.setItem(k,JSON.stringify({...state,paletteColor:'#ee2244'}));
  },sharedKey(project));
  await page.reload();
  const title=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]:visible').first();
  await title.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('新正文');
  expect(await change(a)).toMatchObject({eventName:'新正文',paletteColor:'#116699',heroTitleSize:93});
  expect(await change(b)).toMatchObject({eventName:'新正文',paletteColor:'#ee2244'});
  expect(await page.evaluate(keys=>keys.map(k=>localStorage.getItem(k+':dirty')),[key(a),key(b),sharedKey(project)])).toEqual([null,null,expect.stringMatching(/^[0-9]+(?:-[0-9]+){3}$/)]);
  await page.evaluate(k=>{
    localStorage.removeItem('onlyevent-admin-projects-v1');
    localStorage.removeItem(k+':template');
  },sharedKey(project));
  const bookmark='/studio/?template='+a+'&project='+project;
  await page.goto(bookmark);
  await expect(page).toHaveURL(/template=02-scrapbook/);
  await expect(title).toHaveText('新正文');
  expect(await page.evaluate(k=>localStorage.getItem(k+':template'),sharedKey(project))).toBe(b);
  await expect(page.frameLocator('#liveFrame').locator(layout[b])).toBeVisible();
  const restored=await page.evaluate(async({project,a})=>{
    const {exportProjectBackup,restoreProjectBackup,projectStateKey}=await import('/admin/project-backup.js');
    const old={id:project,templateId:a,name:'旧索引'};
    const backup=await exportProjectBackup([old],localStorage);
    const result=await restoreProjectBackup(backup,localStorage,{existingProjects:[old],makeId:()=> 'restored-copy'});
    const copy=result.added[0];
    const key=projectStateKey(a,copy.id);
    return {copy,key,state:JSON.parse(localStorage.getItem(key))};
  },{project,a});
  expect(restored.copy.templateId).toBe(b);
  expect(restored.key).toBe(sharedKey('restored-copy'));
  expect(restored.state).toMatchObject({projectId:'restored-copy',templateId:b,eventName:'新正文',templateAppearance:{[a]:{paletteColor:'#116699'}}});
  await page.evaluate(k=>{
    const old=JSON.parse(localStorage.getItem(k));
    localStorage.setItem(k,JSON.stringify({...old,eventName:'独立修改'}));
    localStorage.setItem(k+':dirty','1');
  },key(a));
  await page.goto(bookmark);
  await expect(page).toHaveURL(/template=01-ip-only/);
  await expect(title).toHaveText('独立修改');
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).eventName,sharedKey(project))).toBe('新正文');
});

test('a large switched body survives a missing admin index and exports from IndexedDB',async({page})=>{
  const [a,b]=templates;
  const project='large-switch';
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const {idbWrite}=await import('/studio/editor/studio-storage.js');
    await idbWrite(key,{eventName:'大稿往返',description:'x'.repeat(4800000)},{version:'rev1'});
  },projectStateKey(a,project));
  const url='/studio/?template='+a+'&project='+project;
  await page.goto(url);
  await page.locator('#workspaceTemplateName').click();
  await page.locator(option(b)).click();
  await page.waitForURL(u=>u.searchParams.get('template')===b);
  await expect(page.frameLocator('#liveFrame').locator(layout[b])).toBeVisible();
  await page.evaluate(k=>{
    localStorage.removeItem('onlyevent-admin-projects-v1');
    localStorage.removeItem(k+':template');
  },sharedKey(project));
  const saved=await page.evaluate(async({project,a})=>{
    const {exportProjectBackup}=await import('/admin/project-backup.js');
    const {records:[record]}=await exportProjectBackup([{id:project,templateId:a}],localStorage);
    return [record.source,record.baseVersion,record.state.description.length,record.project.templateId];
  },{project,a});
  expect(saved).toEqual(['indexeddb','rev1',4800000,b]);
  const admin=await page.evaluate(async({project,a})=>{
    const {createProjectStorage}=await import('/admin/project-storage.js');
    const storage=createProjectStorage(a);
    const row={id:project,templateId:a};
    const state=await storage.readLocalProjectState(row);
    return [state.templateId,storage.projectStorageKey(row)];
  },{project,a});
  expect(admin).toEqual([b,sharedKey(project)]);
  await page.evaluate(k=>localStorage.removeItem(k+':template'),sharedKey(project));
  await page.goto(url);
  await expect(page).toHaveURL(/template=02-scrapbook/);
  await expect(page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]:visible').first()).toHaveText('大稿往返');
  await page.evaluate(([k,id])=>localStorage.setItem(k+':template',id),[sharedKey(project),a]);
  await page.goto(url);
  await expect(page).toHaveURL(/template=02-scrapbook/);
  expect(await page.evaluate(k=>localStorage.getItem(k+':template'),sharedKey(project))).toBe(b);
});

test('bookmarks follow IndexedDB drafts while template previews keep their own layout',async({page})=>{
  const [a,b]=templates;
  const project='indexed-bookmark';
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/render.html');
  await page.evaluate(async({project,a,b,oldKey,key})=>{
    const {idbWrite}=await import('/studio/editor/studio-storage.js');
    localStorage.setItem('onlyevent-admin-projects-v1',JSON.stringify([{id:project,templateId:b}]));
    localStorage.setItem(oldKey,JSON.stringify({templateId:a,eventName:'旧快照'}));
    await idbWrite(key,{templateId:b,eventName:'大草稿'},{version:'revision-4'});
  },{project,a,b,oldKey:projectStateKey(a,project),key:projectStateKey(b,project)});
  const bookmark='/studio/?template='+a+'&project='+project;
  await page.goto(bookmark+'&embed=preview');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('html')).toHaveAttribute('data-oe-template',a);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('onlyevent-admin-projects-v1')))).toEqual([{id:project,templateId:b}]);
  await page.goto(bookmark);
  await expect(page).toHaveURL(/template=02-scrapbook/);
  await expect(frame.locator('[data-oe-field="eventName"]:visible').first()).toHaveText('大草稿');
});

test('a cloud template switch updates one draft without publishing',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud,'switch-owner');
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/?template=01-ip-only&project=cloud-switch');
  await expect(page.locator('#saveState')).toContainText('云端已同步',{timeout:10000});
  const first=cloud.requests.find(r=>r.path==='/api/config'&&r.method==='PUT').headers['x-onlyevent-project'];
  await page.locator('#workspaceTemplateName').click();
  await page.locator('dialog[open] [data-template="02-scrapbook"]').click();
  await page.waitForURL(url=>url.searchParams.get('template')==='02-scrapbook');
  await expect(page.locator('#saveState')).toContainText('云端已同步',{timeout:10000});
  const {results}=await cloud.env.DB.prepare('SELECT id,config_json FROM projects').all();
  expect(results.map(p=>p.id)).toEqual([first]);
  expect(JSON.parse(results[0].config_json).templateId).toBe('02-scrapbook');
  expect(cloud.requests.some(r=>r.path==='/api/sites'&&r.method==='POST')).toBe(false);
});
