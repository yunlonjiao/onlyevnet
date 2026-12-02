import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';

export function customPageSettingsHtml(page,preset,escapeHtml){
  const fields=fieldsBlock([
    fieldRow('页面标题','<input data-custom-page-field="title" value="'+escapeHtml(page.title||'')+'">'),
    fieldRow('英文小标题','<input data-custom-page-field="eyebrow" value="'+escapeHtml(page.eyebrow||'SPECIAL')+'">'),
    fieldRow('页面介绍','<textarea data-custom-page-field="intro" rows="4">'+escapeHtml(page.intro||'')+'</textarea>')
  ]);
  return fields+'<div class="reference-panel"><b>页面预设</b><p class="inspector-note">'+escapeHtml(preset.title)+' · 页面已按该内容类型配置展示结构。</p></div>';
}
