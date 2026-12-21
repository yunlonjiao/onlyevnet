import {test} from './fixtures.mjs';
const allowed={
 '01-ip-only':['top','tickets','booths','activities','map-home','schedule-home','guests','guide','community'],
 '02-scrapbook':['top','tickets','booths','activities','map-home','schedule-home','guests','guide','community'],
 '03-creator-market':['top','tickets','booths','map-home','guide','community'],
 '05-live-poster':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],
 '06-band-live':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],
 '07-tea-party':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],
 '08-birthday':['top','tickets','activities','map-home','schedule-home','guests','guide','community']
};
const pages={
 '01-ip-only':{booths:'booths',activities:'activities',guests:'guests',guide:'guide','schedule-home':'activities'},
 '02-scrapbook':{booths:'booths',activities:'activities',guests:'guests',guide:'guide','schedule-home':'activities'},
 '03-creator-market':{booths:'booths'},
 '05-live-poster':{},
 '06-band-live':{},
 '07-tea-party':{activities:'activities',guests:'guests',guide:'guide','schedule-home':'activities'},
 '08-birthday':{activities:'activities',guests:'guests',guide:'guide','schedule-home':'activities'}
};
const inline={'05-live-poster':{guests:'home-guests',activities:'activities','schedule-home':'activities',guide:'home-guide'},'06-band-live':{guests:'home-guests',activities:'activities','schedule-home':'activities',guide:'home-guide'}};
test.setTimeout(600000);
test('update target matrix 01-08', async ({page})=>{
  const results=[];
  for(const [id,targets] of Object.entries(allowed)){
    for(const target of targets){
      await page.goto('/studio/');
      await page.evaluate(async({id,target})=>{
        const {getTemplate}=await import('/studio/templates/registry.js');
        const d=structuredClone(getTemplate(id).defaults);
        d.updates=[{id:'u1',date:'10/01',title:'跳转测试',target}];
        d.entryAnimation={...(d.entryAnimation||{}),enabled:false};
        localStorage.setItem('oe-preview-state:'+id+':target-matrix',JSON.stringify(d));
      },{id,target});
      await page.goto('/studio/preview.html?template='+id+'&project=target-matrix');
      await page.waitForTimeout(300);
      const f=page.frameLocator('#previewFrame');
      await f.locator('body[data-oe-ready]').waitFor({timeout:8000});
      await page.waitForTimeout(1400);
      const out=await f.locator('body').evaluate(async()=>{
        const sheet=document.querySelector('.bl-sheet');window.scrollTo(0,0);if(sheet)sheet.scrollTop=0;
        // The preview is the exported visitor DOM, which intentionally drops
        // editor-only data-oe-item markers. Target the update link itself.
        const a=document.querySelector('#updates a[data-page-link]');
        const target=a?.dataset.pageLink||'';const mode=a?.dataset.targetMode||'';
        a?.click();
        await new Promise(r=>setTimeout(r,1400));
        const page=document.body.dataset.oeCurrentPage;
        const elId=target;
        const el=elId?document.getElementById(elId):null;
        const top=el?Math.round(el.getBoundingClientRect().top):null;
        const scrollY=Math.round(window.scrollY),sheetTop=sheet?Math.round(sheet.scrollTop):null;
        let ok=false,why='';
        const template=document.documentElement.dataset.oeTemplate;
        if(template==='02-scrapbook'&&target==='guests'){const g=document.getElementById('home-guests');const gt=g?Math.round(g.getBoundingClientRect().top):null;ok=page==='home'&&gt!==null&&gt>=0&&gt<innerHeight;why='page='+page+' homeGuestsTop='+gt;}
        else if(mode==='page'){ok=page===target;why='page='+page+' target='+target;}
        else if(target==='top'){ok=page==='home'&&scrollY===0&&(sheetTop===null||sheetTop===0);why='scroll='+scrollY+'/'+sheetTop;}
        else {ok=page==='home'&&top!==null&&top>=0&&top<innerHeight;why='page='+page+' top='+top+' scroll='+scrollY+'/'+sheetTop;}
        return {target,mode,ok,why,href:a?.getAttribute('href'),page};
      });
      results.push(out);
      if(!out.ok)console.log('FAIL '+id+' '+target+' '+JSON.stringify(out));
    }
  }
  const bad=results.filter(x=>!x.ok);
  console.log('SUMMARY total='+results.length+' bad='+bad.length+' '+JSON.stringify(bad));
  if(bad.length)throw new Error('update target matrix failed: '+JSON.stringify(bad));
});
