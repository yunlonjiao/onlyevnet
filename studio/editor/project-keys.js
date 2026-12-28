// The original default project predates project IDs. Backups always use explicit IDs.
function suffix(templateId, id) {
  return String(templateId || '') + (id === undefined ? '' : ':' + id) + ':iframe';
}

export const templateStateKey = (templateId, id) => 'onlyevent-studio-v8:' + suffix(templateId, id);
export const sharedStateKey = id => 'onlyevent-project-body-v1:'+id;
export const activeTemplateKey = id => sharedStateKey(id)+':template';

export function projectStateKey(templateId,id,storage=globalThis.localStorage){
  if(id && id!=='default' && (storage?.getItem(activeTemplateKey(id)) || storage?.getItem(sharedStateKey(id))))return sharedStateKey(id);
  return templateStateKey(templateId,id);
}
export const projectPublishKey = (templateId, id) => 'onlyevent-studio-publish:' + suffix(templateId, id);

export function studioKeys(templateId, projectId, preview) {
  const id = projectId === 'default' ? undefined : projectId;
  return {
    state: preview ? 'onlyevent-preview-scratch:' + templateId : projectStateKey(templateId, id),
    publish: projectPublishKey(templateId, id)
  };
}
