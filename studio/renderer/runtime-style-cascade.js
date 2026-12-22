/* Runtime CSS cascade shared by the Studio preview and the standalone HTML export.
   Only this ordered list decides which layer wins; templates provide the values
   for templateStyle / catalogueStyle / mobileTemplateStyle plus the ownership
   table in template-style-plan.js (shared core, activity, runtime fixes). */
import {SETLIST_LAYOUT_STYLE,META_PILL_STYLE,READABLE_TYPE_STYLE_TEMPLATE} from './runtime-style/generated/cascade-defaults.js';
export {SETLIST_LAYOUT_STYLE,META_PILL_STYLE};
export const RUNTIME_STYLE_LAYERS=Object.freeze([
  'previewStyle','sharedStyle','guestStyle','activityStyle','tailStyle',
  'templateStyle','suffixStyle','activityLayoutFixStyle','mapCarouselStyle',
  'catalogueStyle','mobileFixesStyle','mobileTemplateStyle',
  'setlistLayoutStyle','metaPillStyle','readableTypeStyle'
]);

// The reading-size floor takes precedence over unlayered template typography.
const READABLE_TARGET=':where(html:not([data-oe-measuring-type])) .oe-readable-floor:where(:not([data-oe-measuring-type]))';
export const READABLE_TYPE_STYLE = READABLE_TYPE_STYLE_TEMPLATE.replaceAll('__READABLE_TARGET__', READABLE_TARGET);

export function composeRuntimeStyles(slots={}){
  const values={
    setlistLayoutStyle:SETLIST_LAYOUT_STYLE,
    metaPillStyle:META_PILL_STYLE,
    readableTypeStyle:READABLE_TYPE_STYLE,
    ...slots
  };
  return RUNTIME_STYLE_LAYERS.map(name=>values[name]||'').join('');
}
