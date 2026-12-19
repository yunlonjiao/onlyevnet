import {createCustomPages} from './studio-custom-pages.js';
import {customPageRowsHtml} from './studio-custom-page-rows.js';
import {customPageSettingsHtml} from './studio-custom-page-settings-html.js';
import {customPageItemsPanelHtml} from './studio-custom-page-items-html.js';
import {customPageItemInspectorHtml} from './studio-custom-page-item-html.js';

export function createCustomPagesComplete(ctx){
  return createCustomPages({
    ...ctx,
    customPageRowsHtml,
    customPageSettingsHtml,
    customPageItemsPanelHtml,
    customPageItemInspectorHtml,
  });
}
