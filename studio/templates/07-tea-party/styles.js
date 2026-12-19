import {sponsorSlotStyle} from '../shared/sponsor-slot-style.js';
import {visualCoreStyle} from './styles/visual-core.js';
import {style} from './styles/style.js';
import {heroStyle} from './styles/heroStyle.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {menuStyle} from './styles/menuStyle.js';
import {ownStyle} from './styles/ownStyle.js';
import {featuredFix} from './styles/featuredFix.js';
import {featuredShape} from './styles/featuredShape.js';
import {mobileAuditStyle} from './styles/mobileAuditStyle.js';
import {navFix} from './styles/navFix.js';

export const styleLayers = Object.freeze({
  sponsorSlotStyle,
  mobileAuditStyle,
  visualCoreStyle,
  style,
  heroStyle,
  referenceStyle,
  ownStyle,
  featuredFix,
  menuStyle,
  featuredShape,
  navFix
});

export const previewStyle = Object.values(styleLayers).join('');
