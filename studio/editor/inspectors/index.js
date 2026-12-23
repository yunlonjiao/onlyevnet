// Public Inspector module-group facade. Consumers outside this directory use
// these editor-facing APIs; HTML builders and lazy chunk entries stay internal.
export {createInspectorShell} from './shell.js';
export {createFieldInspector} from './field.js';
export {createImageInspector} from './image.js';
export {createInspectorStateInput} from './state-input.js';
export {createBannerInspector,createTrafficInspector} from './page.js';
export {extraInspectorHtml} from './extra.js';
export {itemInspectorHeadHtml,itemFieldsHtml,isItemLongField,itemActionsHtml} from './item-html.js';
export {inspectorChunks,lazyInspector} from './chunks.js';
