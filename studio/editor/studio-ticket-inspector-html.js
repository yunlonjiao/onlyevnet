import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';

export function ticketSettingsInspectorHtml(state,escapeHtml){
  const fields=fieldsBlock([
    fieldRow('按钮文字','<input id="ticketLinkLabelInput" value="'+escapeHtml(state.ticketLinkLabel||'前往官方售票平台')+'">'),
    fieldRow('外部购票链接','<input id="ticketUrlInput" type="url" value="'+escapeHtml(state.ticketUrl||'')+'" placeholder="https://">')
  ]);
  return fields+'<div class="row"><button id="testTicketUrl" type="button">打开购票平台 ↗</button></div><p class="inspector-note">这是整场活动统一的购票入口，不需要在每个票种里重复填写。</p>';
}
