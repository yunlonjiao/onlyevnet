import {getTemplate} from '/studio/templates/lazy-registry.js';

export function editorContractFor(templateOrId) {
  if (templateOrId && typeof templateOrId === 'object') return templateOrId.editor || {};
  return getTemplate(String(templateOrId || '')).editor || {};
}
