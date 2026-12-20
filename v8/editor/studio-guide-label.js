import {editorContractFor} from './studio-template-editor.js';

export function guideLabelFor(templateOrId){
  return editorContractFor(templateOrId).guideLabel || '观展指南';
}
