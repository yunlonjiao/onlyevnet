import {test,expect} from './fixtures.mjs';

const template='03-creator-market';
async function seed(page,project,state){
  await page.goto('/studio/render.html');
  await page.evaluate(({template,project,state})=>localStorage.setItem('oe-preview-state:'+template+':'+project,JSON.stringify(state)),{template,project,state});
}
async function measure(page,project,width,state=null){
  await page.setViewportSize({width,height:844});
  if(state)await seed(page,project,state);
  await page.goto('/studio/preview.html?template='+template+'&project='+project);
  await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
  const frame=page.frameLocator('#previewFrame');
  await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
  await page.waitForTimeout(800);
  return frame.locator('body').evaluate(()=>window.__initialCls);
}
const products=count=>Array.from({length:count},(_,i)=>({id:'p'+i,name:'Work '+i,price:'10',note:'',tag:'',image:''}));

test('template03 initial CLS stays below 0.1 across the approved width matrix',async({page})=>{
  await page.addInitScript(()=>{window.__initialCls=0;new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__initialCls+=entry.value}).observe({type:'layout-shift',buffered:true})});
  for(const width of [320,360,375,390,412,430,768,1440]){
    const cls=await measure(page,'cls-width-'+width,width);
    expect(cls,width+'px initial CLS').toBeLessThan(0.1);
  }
});

test('template03 initial CLS handles product counts 0..8 and long/no street content',async({page})=>{
  await page.addInitScript(()=>{window.__initialCls=0;new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__initialCls+=entry.value}).observe({type:'layout-shift',buffered:true})});
  for(const count of [0,1,2,3,5,6,8]){
    const state={entryAnimation:{enabled:false},booths:[{id:'b',no:'A1',name:'Booth',street:'A',logo:'',type:'',intro:'',products:products(count)}]};
    const cls=await measure(page,'cls-count-'+count,390,state);
    expect(cls,count+' products initial CLS').toBeLessThan(0.1);
  }
  const longStreet={entryAnimation:{enabled:false},booths:[
    {id:'a',no:'L1',name:'Long A',street:'一个非常非常长的原创社团街区名称用于验证换行不会改变预留布局',products:products(3)},
    {id:'b',no:'L2',name:'Long B',street:'另一个同样很长的街区名称也用来验证第二张街道卡片的布局',products:products(3)}
  ]};
  expect(await measure(page,'cls-long-street',390,longStreet),'long street names initial CLS').toBeLessThan(0.1);
  expect(await measure(page,'cls-empty-project',390,{entryAnimation:{enabled:false},booths:[],sponsors:[],customPages:[]}),'no booths/street/products initial CLS').toBeLessThan(0.1);
});

test('template03 initial CLS stays stable when product and street images fail',async({page})=>{
  await page.addInitScript(()=>{window.__initialCls=0;new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__initialCls+=entry.value}).observe({type:'layout-shift',buffered:true})});
  const state={entryAnimation:{enabled:false},streets:[{name:'A',image:'/__missing-street-image.png'}],
    booths:[{id:'b',no:'A1',name:'Booth',street:'A',products:products(6).map((p,i)=>({...p,image:'/__missing-product-image-'+i+'.png'}))}]};
  expect(await measure(page,'cls-broken-images',390,state),'broken product/street images initial CLS').toBeLessThan(0.1);
});
