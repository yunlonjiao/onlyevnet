import {sponsorSlotStyle} from '../shared/sponsor-slot-style.js';
import {visualCoreStyle} from './styles/visual-core.js';
import {style} from './styles/style.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {ownStyle} from './styles/ownStyle.js';
import {phoneFix} from './styles/phoneFix.js';
import {warmStage} from './styles/warmStage.js';

export const styleLayers = Object.freeze({
  sponsorSlotStyle,
  visualCoreStyle,
  style,
  referenceStyle,
  ownStyle,
  phoneFix,
  warmStage
});

export const previewStyle = Object.values(styleLayers).join('');
