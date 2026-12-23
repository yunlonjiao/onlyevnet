import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const manifest=JSON.parse(readFileSync(new URL('../../studio/templates/template-style-sources.json',import.meta.url),'utf8'));

test('template CSS files are canonical for every generated style export',async()=>{
  let modules=0, exports=0;
  for(const [template,entries] of Object.entries(manifest.templates)){
    const generated=await import(new URL('../../studio/templates/'+template+'/styles/generated.js',import.meta.url));
    for(const entry of entries){
      modules++;
      const css=readFileSync(new URL('../../studio/templates/'+template+'/styles/'+entry.css,import.meta.url),'utf8');
      assert.equal(generated[entry.export],css,template+'/'+entry.module+' != '+entry.css);
      exports++;
    }
  }
  if(manifest.shared?.length){
    const generated=await import(new URL('../../studio/templates/shared/generated.js',import.meta.url));
    for(const entry of manifest.shared){
      modules++;
      const css=readFileSync(new URL('../../studio/templates/shared/'+entry.css,import.meta.url),'utf8');
      assert.equal(generated[entry.export],css,'shared/'+entry.module+' != '+entry.css);
      exports++;
    }
  }
  assert.equal(Object.keys(manifest.templates).length,8);
  assert.equal(modules,79);
  assert.equal(exports,79);
  for(const id of ['03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday']){
    const source=readFileSync(new URL('../../studio/templates/'+id+'/styles/visual-core.js',import.meta.url),'utf8');
    assert.match(source,/from '\.\.\/\.\.\/shared\/visual-core\.js'/,'shared visual core must not be duplicated for '+id);
  }
  const shared=await import(new URL('../../studio/templates/shared/visual-core.js',import.meta.url));
  assert.equal(shared.visualCoreStyle.length,25765);
  assert.ok(!shared.visualCoreStyle.includes('__REDUCED_MOTION_STYLE__'));
  for(const [name,file] of [['baseStyle','base.js'],['componentsStyle','components.js'],['featuresStyle','features.js'],['homepageStyle','homepage.js'],['pagesStyle','pages.js'],['ticketArtStyle','ticket-art.js']]){
    const mod=await import(new URL('../../studio/templates/02-scrapbook/styles/'+file,import.meta.url));
    assert.ok(mod[name].length>3000,name+' must resolve interpolation');
    assert.ok(!mod[name].includes('@@'),name+' placeholder leaked');
  }
});
