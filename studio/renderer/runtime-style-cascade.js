/* Runtime CSS cascade shared by the Studio preview and the standalone HTML export.
   Only this ordered list decides which layer wins; templates provide the values
   for templateStyle / catalogueStyle / mobileTemplateStyle plus the ownership
   table in template-style-plan.js (shared core, activity, runtime fixes). */
export const RUNTIME_STYLE_LAYERS=Object.freeze([
  'previewStyle','sharedStyle','guestStyle','activityStyle','tailStyle',
  'templateStyle','suffixStyle','activityLayoutFixStyle','mapCarouselStyle',
  'catalogueStyle','mobileFixesStyle','mobileTemplateStyle',
  'setlistLayoutStyle','metaPillStyle','readableTypeStyle'
]);

export const SETLIST_LAYOUT_STYLE='.timetable-main .bl-setlist{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.timetable-main .bl-setlist span{font-size:13px;font-weight:700;line-height:1.5}';
export const META_PILL_STYLE='.meta .pill,.meta .pill.venue-nav{display:inline-flex;align-items:center;justify-content:center;line-height:1.2}.hero .meta .event-status-badge{margin-bottom:0}';
// The reading-size floor takes precedence over unlayered template typography.
const READABLE_TARGET=':where(html:not([data-oe-measuring-type])) .oe-readable-floor:where(:not([data-oe-measuring-type]))';
export const READABLE_TYPE_STYLE = `
@layer readability {
  :where(html[data-oe-template] small) {
    --oe-reading-size:var(--oe-small-size,clamp(12px,.75em,15px));
  }
  ${READABLE_TARGET} { --oe-reading-size:clamp(12px,1vw,14px) }
  @media(min-width:821px) {
    ${READABLE_TARGET}.oe-readable-type { --oe-reading-size:clamp(14px,1.15vw,16px) }
  }
  :where(html[data-oe-template] small), ${READABLE_TARGET} {
    font-size:var(--oe-reading-size)!important;
  }
}
`;

export function composeRuntimeStyles(slots={}){
  const values={
    setlistLayoutStyle:SETLIST_LAYOUT_STYLE,
    metaPillStyle:META_PILL_STYLE,
    readableTypeStyle:READABLE_TYPE_STYLE,
    ...slots
  };
  return RUNTIME_STYLE_LAYERS.map(name=>values[name]||'').join('');
}
