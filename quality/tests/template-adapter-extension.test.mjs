import test from 'node:test';
import assert from 'node:assert/strict';
import {defineTemplateAdapters,registerTemplateAdapters,resetTemplateAdapterExtensions,templateAdapterOverride} from '../../studio/templates/component-adapters/template-extension.js';
import {guestMarkup} from '../../studio/templates/ip-only-component-adapters.js';
import {guestMarkupAdapterFor} from '../../studio/templates/component-adapters/guest-markup-registry.js';

test('a new template can contribute its own component adapter without editing shared registry entries', t=>{
  t.after(resetTemplateAdapterExtensions);
  const custom=args=>'<extension-guest>'+args.name+'</extension-guest>';
  const definition=defineTemplateAdapters('09-extension-test',{guestMarkup:custom});
  assert.equal(Object.isFrozen(definition),true);
  assert.equal(Object.isFrozen(definition.adapters),true);
  assert.equal(guestMarkupAdapterFor('09-extension-test'),null);
  registerTemplateAdapters(definition);
  assert.equal(templateAdapterOverride('09-extension-test','guestMarkup'),custom);
  assert.equal(guestMarkupAdapterFor('09-extension-test'),custom);
  const html=guestMarkup({
    state:{templateId:'09-extension-test'},g:{id:'g1',name:'Guest'},i:0,field:(_p,v)=>v,esc:v=>v,
    img:'',related:'',worksBlock:'',introBlock:'',social:'',guestType:'person'
  });
  assert.equal(html,'<extension-guest>Guest</extension-guest>');
  assert.equal(guestMarkupAdapterFor('01-ip-only'),null,'official base template keeps its fallback');
  resetTemplateAdapterExtensions();
  assert.equal(guestMarkupAdapterFor('09-extension-test'),null);
});
