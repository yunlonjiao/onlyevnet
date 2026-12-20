import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';

export function taglineEditorHtml(value,escapeHtml){
  return fieldsBlock([fieldRow('活动介绍','<textarea id="fieldInput" data-path="tagline">'+escapeHtml(value||'')+'</textarea>')]);
}

export function fieldEditorHtml(path,value,escapeHtml){
  return fieldsBlock([fieldRow('内容','<textarea id="fieldInput" data-path="'+escapeHtml(path)+'">'+escapeHtml(value)+'</textarea>')]);
}
