import {idbRead,readJson,writeText} from '../studio/editor/studio-storage.js';
import {projectStateKey,projectPublishKey,sharedStateKey,templateStateKey,activeTemplateKey} from '../studio/editor/project-keys.js';

export function createProjectStorage(defaultTemplate) {
  const projectStorageKey = p => projectStateKey(p.templateId || defaultTemplate, p.id);
  const publishStorageKey = p => projectPublishKey(p.templateId || defaultTemplate, p.id);
  const getPublishRecord = p => readJson(publishStorageKey(p), {}) || {};

  async function readLocalProjectState(project) {
    if(project.id && project.id!=='default'){
      const body=sharedStateKey(project.id);
      const current=readJson(body) || await idbRead(body);
      if(current?.templateId){
        writeText(activeTemplateKey(project.id),current.templateId);
        return current;
      }
    }
    const key = templateStateKey(project.templateId || defaultTemplate,project.id);
    const direct = readJson(key);
    if (direct && typeof direct === 'object') return direct;
    const large = await idbRead(key);
    if (large) return large;
    if (!project.id) return null;
    return null;
  }
  return {projectStorageKey, publishStorageKey, getPublishRecord, readLocalProjectState};
}
