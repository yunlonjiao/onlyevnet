import {guestsChunk} from './runtime-style/guests.js';
import {lateChunk} from './runtime-style/late.js';
import {responsiveChunk} from './runtime-style/responsive.js';
import {__fixMobile,__hClip,__scrollbars,__hiddenRule,__lightboxStyle,__socialShared} from './runtime-style/shared.js';
import {loadActivityStyle,loadRuntimeFixes,loadSharedStyle} from './template-style-plan.js';

/* Shared component/device/runtime layers. Template-specific CSS is selected
   through template-style-plan.js; runtime-style.js contains no template-id branches. */
export const runtimeGuestStyle = guestsChunk;
export const runtimeTailStyle = lateChunk + responsiveChunk + __fixMobile + __hClip + __scrollbars;
export const runtimeSuffixStyle = __hiddenRule + __lightboxStyle + __socialShared;

export const templateSharedStyle = loadSharedStyle;
export const templateActivityStyle = loadActivityStyle;
export const templateRuntimeStyle = loadRuntimeFixes;
