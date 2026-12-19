import {test,expect} from './fixtures.mjs';

const templates=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];
const cases=templates.flatMap(template=>[{template,width:390,height:844,name:template+' mobile'},{template,width:1440,height:900,name:template+' desktop'}]);

for(const item of cases){
  test(item.name+' passes the template browser audit',async({page,browser})=>{
    await page.setViewportSize({width:item.width,height:item.height});
    const errors=[],failed=[];
    page.on('console',msg=>{if(msg.type()==='error'&&!msg.text().includes('favicon.ico'))errors.push(msg.text())});
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',res=>{if(res.status()>=400&&!res.url().includes('favicon.ico'))failed.push(res.status()+' '+res.url())});
    await page.route('**/favicon.ico',route=>route.fulfill({status:204,body:''}));
    await page.goto('/studio/preview.html?template='+item.template+'&project=audit-'+item.width+'&embed=1',{waitUntil:'networkidle'});
    await page.waitForTimeout(900);
    const frame=page.frames().find(f=>f!==page.mainFrame());
    expect(frame).toBeTruthy();
    await frame.locator('h1').first().waitFor({state:'attached',timeout:5000}).catch(()=>{});
    await page.waitForTimeout(150);
    const audit=await frame.evaluate(()=>{
      const visible=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0&&b.width>0&&b.height>0};
      const seen={},dups=[];
      document.querySelectorAll('[id]').forEach(el=>seen[el.id]=(seen[el.id]||0)+1);
      for(const [id,count] of Object.entries(seen))if(count>1)dups.push(id);
      const broken=[...document.images].filter(visible).filter(img=>!img.naturalWidth).map(img=>img.currentSrc||img.src);
      const unlabeled=[...document.querySelectorAll('button,a[href]')].filter(visible).filter(el=>!((el.innerText||el.getAttribute('aria-label')||'').trim())).map(el=>el.tagName);
      const small=[...document.querySelectorAll('button,.trip-mobile-nav a,.nav a,.quick a')].filter(visible).map(el=>{const r=el.getBoundingClientRect();return{label:(el.innerText||el.getAttribute('aria-label')||'').trim().slice(0,18),w:Math.round(r.width),h:Math.round(r.height)}}).filter(x=>x.w<44||x.h<44);
      return{h1:document.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,dups,broken,unlabeled,small};
    });
    expect(errors).toEqual([]);
    expect(failed).toEqual([]);
    expect(audit.overflow).toBeLessThanOrEqual(1);
    expect(audit.h1).toBe(1);
    expect(audit.dups).toEqual([]);
    expect(audit.broken).toEqual([]);
    expect(audit.unlabeled).toEqual([]);
    if(item.width<=390)expect(audit.small,JSON.stringify(audit.small)).toEqual([]);
  });
}
