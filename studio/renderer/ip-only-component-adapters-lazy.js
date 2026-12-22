let adapters = null;

export async function loadComponentAdapters() {
  const load=()=>import('/studio/templates/ip-only-component-adapters.js');
  if (!adapters) adapters = await load().catch(()=>load());
  return adapters;
}

const call = (name) => (...args) => adapters ? adapters[name](...args) : '';

export const ticketMarkup = call('ticketMarkup');
export const guestMarkup = call('guestMarkup');
export const scheduleMarkup = call('scheduleMarkup');
export const updateMarkup = call('updateMarkup');
export const sponsorMarkup = call('sponsorMarkup');
export const boothMarkup = call('boothMarkup');
export const productMarkup = call('productMarkup');
export const activityMarkup = call('activityMarkup');
export const guideMarkup = call('guideMarkup');
export const communityMarkup = call('communityMarkup');
export const quickMarkup = call('quickMarkup');
export const mapLinkMarkup = call('mapLinkMarkup');
