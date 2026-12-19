import {sponsorSlotStyle} from '../shared/sponsor-slot-style.js';
import {visualCoreStyle} from './styles/visual-core.js';
import {style} from './styles/style.js';
import {heroStyle} from './styles/heroStyle.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {splitStyle} from './styles/splitStyle.js';
import {ownStyle} from './styles/ownStyle.js';
import {featuredFix} from './styles/featuredFix.js';
import {phoneFix} from './styles/phoneFix.js';
import {featuredShape} from './styles/featuredShape.js';
import {bandPalettes} from './styles/bandPalettes.js';

export const styleLayers = Object.freeze({
  sponsorSlotStyle,
  visualCoreStyle,
  style,
  heroStyle,
  referenceStyle,
  ownStyle,
  featuredFix,
  phoneFix,
  splitStyle,
  featuredShape,
  bandPalettes
});

export const previewStyle = Object.values(styleLayers).join('');
