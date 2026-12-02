import {coreStyle} from '../shared-sections.js';
import {style} from './styles/style.js';
import {heroStyle} from './styles/heroStyle.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {menuStyle} from './styles/menuStyle.js';
import {ownStyle} from './styles/ownStyle.js';
import {featuredFix} from './styles/featuredFix.js';
import {featuredShape} from './styles/featuredShape.js';
import {mobileAuditStyle} from './styles/mobileAuditStyle.js';
import {navMobileFix} from './styles/navMobileFix.js';
import {navLegacyFix} from './styles/navLegacyFix.js';
import {navCenterFix} from './styles/navCenterFix.js';

export const previewStyle=mobileAuditStyle+coreStyle+style+heroStyle+referenceStyle+ownStyle+featuredFix+menuStyle+featuredShape+navMobileFix+navLegacyFix+navCenterFix;
