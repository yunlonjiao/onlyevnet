import {test,expect} from './fixtures.mjs';

const TEMPLATES=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];
const SECTION_BY_TOOL={
  tickets:'#tickets',
  updates:'#updates',
  socialLinks:'#community',
  sponsors:'#sponsors',
  map:'#map-home',
  featuredActivities:'#participation',
  participation:'#participation',
  guests:'#guests, #home-guests',
  guide:'#guide, #home-guide',
  schedule:'#activities, #timetable'
};

test('home content tools point at real sections on phone and desktop',async({page})=>{
  test.setTimeout(120000);
  for(const width of [390,1440]){
    for(const template of TEMPLATES){
      await page.setViewportSize({width,height:900});
      await page.goto('/studio/?template='+template+'&project=contract-'+template+'-'+width);
      if(width<760)await page.locator('#mNativeApp [data-page="home"]').click();
      else await page.locator('.page-nav [data-page="home"]').click();
      const buttons=page.locator('#pageContentNav button');
      await expect(buttons.first()).toBeVisible();
      const keys=await buttons.evaluateAll(nodes=>nodes.map(node=>node.dataset.pageTool||node.dataset.pageContentManager||'').filter(Boolean));
      const hiddenContent=await page.evaluate(async template=>{
        const {templateRegistry}=await import('/studio/templates/registry.js');
        return templateRegistry[template]?.studioPages?.hiddenContent||[];
      },template);
      for(const hidden of hiddenContent){
        expect(keys,`${template} ${width} hidden content ${hidden}`).not.toContain(hidden);
      }
      const frame=page.frameLocator('#liveFrame');
      for(const [tool,selector] of Object.entries(SECTION_BY_TOOL)){
        if(!keys.includes(tool))continue;
        const bookTool=['updates','tickets','socialLinks','sponsors','guide','booths','streets'].includes(tool);
        const target=template==='04-creator-catalogue'&&bookTool?'#catalogue':selector;
        await expect(frame.locator(target).first(),`${template} ${width} ${tool} -> ${target}`).toBeAttached();
      }
    }
  }
});
