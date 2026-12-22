// 26A: extension contribution point for a template's own component adapters.
// Official eight registries remain unchanged; a future template can register
// its overrides without editing the shared lookup tables.
const adaptersByTemplate=new Map();

export function defineTemplateAdapters(templateId,adapters={}){
  if(!templateId)throw new TypeError('templateId is required');
  return Object.freeze({templateId:String(templateId),adapters:Object.freeze({...adapters})});
}

export function registerTemplateAdapters(definition){
  const entry=definition?.templateId&&definition?.adapters?definition:defineTemplateAdapters(definition?.templateId,definition?.adapters);
  adaptersByTemplate.set(entry.templateId,entry);
  return entry;
}

export function templateAdapterOverride(templateId,name){
  const adapters=adaptersByTemplate.get(String(templateId))?.adapters;
  return typeof adapters?.[name]==='function'?adapters[name]:null;
}

export function resetTemplateAdapterExtensions(){
  adaptersByTemplate.clear();
}
