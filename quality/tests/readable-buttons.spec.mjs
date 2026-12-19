import {test,expect} from './fixtures.mjs';

test('01 activity link keeps its size across repeated typography passes and resizing',async({page})=>{
  await page.goto('/studio/preview.html?template=01-ip-only&project=readable-link');
  const link=page.frameLocator('#previewFrame').locator('body[data-oe-ready] .featured-all-link');
  await expect(link).toBeVisible();
  for(const [width,font] of [[390,12],[1440,16],[821,14],[820,12]]){
    await page.setViewportSize({width,height:870});
    const samples=await link.evaluate(async el=>{
      await document.fonts.ready;
      const results=[];
      for(let i=0;i<3;i++){
        window.__oeApplyReadableType();
        await Promise.all(el.getAnimations().filter(a=>a.transitionProperty==='font-size').map(a=>a.finished.catch(()=>{})));
        const style=getComputedStyle(el);
        results.push([parseFloat(style.fontSize),style.width,style.height]);
      }
      return results;
    });
    expect(samples[0][0]).toBe(font);
    expect(samples).toEqual(Array(3).fill(samples[0]));
  }
});

for(const [template,selector] of [
  ['02-scrapbook','.trip-event-fact>span'],
  ['04-creator-catalogue','.cb-cover-badge']
]){
  test(template+' exported labels follow preview typography after resizing',async({page,browser})=>{
    await page.setViewportSize({width:1440,height:900});
    await page.goto('/studio/preview.html?template='+template+'&project=type-export');
    const frame=page.frameLocator('#previewFrame');
    const label=frame.locator('body[data-oe-ready] '+selector).first();
    await expect(label).toBeAttached();
    const html=await page.evaluate(()=>new Promise(resolve=>{
      addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
      document.querySelector('#previewFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
    }));
    const visitor=await browser.newPage({viewport:{width:390,height:844}});
    await visitor.setContent(html);
    const exported=visitor.locator(selector).first();
    for(const width of [390,1440,390]){
      await Promise.all([page,visitor].map(tab=>tab.setViewportSize({width,height:844})));
      await expect.poll(async()=>{
        const font=el=>el.evaluate(x=>parseFloat(getComputedStyle(x).fontSize));
        const [preview,actual]=await Promise.all([font(label),font(exported)]);
        return actual>=12&&preview===actual;
      }).toBe(true);
    }
    await visitor.close();
  });
}

test('typography keeps stable classes and remeasures changed content',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/preview.html?template=01-ip-only&project=type-measure');
  const body=page.frameLocator('#previewFrame').locator('body[data-oe-ready]');
  const result=await body.evaluate(root=>{
    const sample=document.createElement('section');
    sample.innerHTML='<h2><span style="font-size:10px">Heading</span></h2><p style="font-size:10px">One <i></i> two</p>';
    root.append(sample);
    const heading=sample.querySelector('span'),copy=sample.querySelector('p');
    window.__oeApplyReadableType();
    const observer=new MutationObserver(()=>{});
    observer.observe(root,{subtree:true,attributes:true,attributeFilter:['class']});
    window.__oeApplyReadableType();
    const writes=observer.takeRecords().length;
    observer.disconnect();
    const sizes=[heading,copy].map(el=>getComputedStyle(el).fontSize);
    copy.style.fontSize='20px';
    window.__oeApplyReadableType();
    sizes.push(getComputedStyle(copy).fontSize);
    sample.remove();
    return {writes,sizes};
  });
  expect(result).toEqual({writes:0,sizes:['14px','16px','20px']});
});

test('local edits update text size without remeasuring unrelated labels',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/preview.html?template=01-ip-only&project=type-local');
  const frame=page.frameLocator('#previewFrame');
  await frame.locator('body[data-oe-ready]').evaluate(root=>{
    const sample=document.createElement('div');
    sample.id='type-sample';
    sample.innerHTML='<span style="font-size:10px">First</span><span style="font-size:10px">Second</span>';
    root.append(sample);
  });
  const labels=frame.locator('#type-sample span');
  await expect(labels.first()).toHaveCSS('font-size','16px');
  await labels.first().evaluate(el=>{
    const sibling=el.nextElementSibling;
    const read=window.getComputedStyle;
    window.getComputedStyle=(node,...args)=>{
      if(node===sibling)sibling.dataset.measured='yes';
      return read(node,...args);
    };
    el.textContent='Interim';
    el.firstChild.nodeValue='!';
  });
  await expect(labels.first()).toHaveCSS('font-size','10px');
  expect(await labels.last().getAttribute('data-measured')).toBeNull();
  await labels.first().evaluate(el=>{el.textContent='Again'});
  await expect(labels.first()).toHaveCSS('font-size','16px');
  await labels.first().evaluate(el=>{el.textContent=''});
  await expect(labels.first()).toHaveCSS('font-size','10px');
  await page.setViewportSize({width:390,height:844});
  await expect(labels.last()).toHaveCSS('font-size','12px');
  await expect(labels.last()).toHaveAttribute('data-measured','yes');
});

test('small labels keep their own size inside adjusted text and headings',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/studio/preview.html?template=01-ip-only&project=small-type');
  const body=page.frameLocator('#previewFrame').locator('body[data-oe-ready]');
  const sizes=await body.evaluate(root=>{
    const sample=document.createElement('section');
    sample.innerHTML='<p style="font-size:10px">Body <small>Label</small></p>'+
      '<h2 style="font-size:32px">Title <small>Heading</small></h2>'+
      '<small style="--oe-small-size:18px">Custom</small>'+
      '<small style="--oe-small-size:10px">Tiny</small>';
    root.append(sample);
    const results=[];
    for(let i=0;i<3;i++){
      window.__oeApplyReadableType();
      results.push([...sample.querySelectorAll('p,small')].map(el=>getComputedStyle(el).fontSize));
    }
    sample.remove();
    return results;
  });
  expect(sizes).toEqual(Array(3).fill(['16px','12px','15px','18px','16px']));
});
