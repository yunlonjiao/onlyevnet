import {CUSTOM_PAGE_PRESETS} from './studio-presets.js';


export function customPagePreset(page){
  return CUSTOM_PAGE_PRESETS[page?.preset]||CUSTOM_PAGE_PRESETS.custom;
}
