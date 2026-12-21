import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATE_INFO} from '../../studio/templates/template-catalogue.js';
import {templateIds,listTemplates} from '../../studio/templates/lazy-registry.js';
import {bindTemplateSwitch} from '../../studio/editor/template-switch.js';
import {communityHtml} from '../../studio/renderer/community.js';
import {communityLinks,hasCommunity} from '../../studio/shared/community-links.js';

test('opening and cancelling the template dialog twice loads no template definitions',t=>{
  const dialogs=[];
  const previous=globalThis.document;
  globalThis.document={
    body:{append:dialog=>dialogs.push(dialog)},
    createElement:()=>({dataset:{},style:{},children:[],append(...nodes){this.children.push(...nodes)},
      showModal(){},remove(){},close(){this.onclose()}})
  };
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
  const button={};
  bindTemplateSwitch({button,activeTemplate:{id:templateIds[0]}});
  for(let i=0;i<2;i++){
    button.onclick();
    const choices=dialogs[i].children.filter(node=>node.dataset.template);
    assert.deepEqual(choices.map(node=>node.textContent),templateIds.map(id=>TEMPLATE_INFO[id].name));
    assert.equal(choices.filter(node=>node.disabled).length,1);
    dialogs[i].close();
    assert.deepEqual(listTemplates(),[]);
  }
});

test('all eight definitions match the lightweight catalogue and retain their starter links',async()=>{
  assert.deepEqual(Object.keys(TEMPLATE_INFO),templateIds);
  for(const id of templateIds){
    const definition=(await import('../../studio/templates/'+id+'.js'))['template'+id.slice(0,2)];
    for(const key of ['id','name','label','description','group','studioName'])
      assert.equal(definition[key],TEMPLATE_INFO[id][key]);
    assert.equal(communityLinks(definition.defaults).length,definition.defaults.socialLinks.length);
  }
});

test('link visibility uses purpose, preserves edit indices and respects explicit legacy overrides',()=>{
  const socialLinks=[
    {id:'sl2',label:'Club'},
    {id:'custom',label:'报名须知',url:'https://example.org'},
    {kind:'signup',label:'Sign up'},
    {kind:'general',id:'sl3',label:'COS 交流'},
    {kind:'cosplay',label:'cos'}
  ];
  for(const templateId of templateIds){
    const state={templateId,socialLinks};
    const limited=Number(templateId.slice(0,2))>=5;
    const html=communityHtml(state,{esc:String,field:path=>path,externalHref:url=>url,communityMarkup:()=>''});
    const indices=[...html.matchAll(/data-oe-index="(\d+)"/g)].map(m=>Number(m[1]));
    assert.deepEqual(indices,limited?[1,3]:[0,1,2,3,4]);
    assert.deepEqual(communityLinks(state),indices.map(i=>socialLinks[i]));
    assert.equal(hasCommunity({...state,socialLinks:[socialLinks[0]]}),!limited);
    assert.match(html,/socialLinks\.1\.label/);
    assert.match(html,/socialLinks\.3\.label/);
  }
  assert.equal(socialLinks.length,5);
});
