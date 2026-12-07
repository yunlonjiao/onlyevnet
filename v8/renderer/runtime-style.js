import {guestsChunk} from './runtime-style/guests.js';
import {boothsChunk} from './runtime-style/booths.js';
import {lateChunk} from './runtime-style/late.js';
import {responsiveChunk} from './runtime-style/responsive.js';

import {__fixMobile,__hClip,__scrollbars,__hiddenRule,__lightboxStyle,__socialShared} from './runtime-style/shared.js';

/* Shared renderer CSS is loaded up front. Template-only CSS is imported only for the template that needs it. */
export const runtimeGuestStyle=guestsChunk;
export const runtimeTailStyle=lateChunk+responsiveChunk+__fixMobile+__hClip+__scrollbars;
const retry=fn=>fn().catch(()=>fn());
export const runtimeSuffixStyle=__hiddenRule+__lightboxStyle+__socialShared;

export async function templateSharedStyle(templateId){
  if(templateId==='01-ip-only'){
    const [b,g,bo]=await Promise.all([retry(()=>import('./runtime-style/base-stripped.js')),retry(()=>import('./runtime-style/guide-stripped.js')),retry(()=>import('./runtime-style/booths-stripped.js'))]);
    return b.baseChunk+g.guideChunk+bo.boothsChunk;
  }
  const [b,g,bo]=await Promise.all([retry(()=>import('./runtime-style/base.js')),retry(()=>import('./runtime-style/guide.js')),retry(()=>import('./runtime-style/booths.js'))]);
  return b.baseChunk+g.guideChunk+bo.boothsChunk;
}

export async function templateActivityStyle(templateId){
  if(templateId==='01-ip-only'){
    const m=await retry(()=>import('./runtime-style/activities-stripped.js'));
    return m.activitiesStrippedChunk;
  }
  const m=await retry(()=>import('./runtime-style/activities.js'));
  return m.activitiesChunk;
}

export async function templateRuntimeStyle(templateId){
  if(templateId==='05-live-poster'){
    const m=await retry(()=>import('./runtime-style/fixes05.js'));
    return m.__fix05+m.__fix05b+m.__fix05c+m.__fix05d+m.__fix05e+m.__fix05g+m.__fix05h;
  }
  if(templateId==='06-band-live'){
    const [m,f]=await Promise.all([retry(()=>import('./runtime-style/fixes06.js')),retry(()=>import('./runtime-style/fixes05.js'))]);
    return f.__fix05+f.__fix05b+f.__fix05c+f.__fix05d+f.__fix05e+f.__fix05g+f.__fix05h+m.__fix06+m.__fix06d+m.__fix06e+m.__fix06f+m.__fix06g+m.__fix06h+m.__kv45+m.__fix06i+m.__fix06j+m.__pane06;
  }
  return '';
}
