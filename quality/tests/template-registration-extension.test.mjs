import test from 'node:test';
import assert from 'node:assert/strict';
import {template01} from '../../studio/templates/01-ip-only.js';
import {ensureTemplate,getTemplate,listTemplates,registerTemplateExtension,unregisterTemplateExtension,templateIds} from '../../studio/templates/lazy-registry.js';
import {registerTemplatePreviewExtension,unregisterTemplatePreviewExtension,loadTemplatePreview} from '../../studio/templates/preview-registry.js';

test('an internal ninth template can register, load and be listed without changing the official catalogue',async t=>{
  const id='09-internal-extension';
  t.after(()=>unregisterTemplateExtension(id));
  const extension=registerTemplateExtension({...template01,id,name:'内部扩展示例',label:'内部扩展示例',defaults:structuredClone(template01.defaults)});
  assert.equal(extension.id,id);
  assert.equal(Object.isFrozen(extension),true);
  assert.equal(templateIds.includes(id),false,'official catalogue remains unchanged');
  const loaded=await ensureTemplate(id);
  assert.equal(loaded.id,id);
  assert.equal(getTemplate(id),loaded);
  assert.ok(listTemplates().some(template=>template.id===id));
  unregisterTemplateExtension(id);
  assert.ok(!listTemplates().some(template=>template.id===id));
});

test('an internal template preview can be registered without touching official preview files',async t=>{
  const id='09-internal-preview';
  t.after(()=>unregisterTemplatePreviewExtension(id));
  const preview=registerTemplatePreviewExtension(id,{style:'body{color:red}',body:'<main data-extension-preview>ext</main>'});
  assert.equal(Object.isFrozen(preview),true);
  assert.equal(await loadTemplatePreview(id),preview);
  unregisterTemplatePreviewExtension(id);
});
