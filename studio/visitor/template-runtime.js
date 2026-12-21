// Template-specific rules live behind this boundary instead of being spread
// across the common page-navigation switch.
export function isInlineVisitorTemplate(templateId){
  return ['05-live-poster','06-band-live'].includes(templateId);
}

export function isGuestHomeTemplate(templateId){
  return templateId==='02-scrapbook';
}
