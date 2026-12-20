import {visualCoreStyle} from './styles/visual-core.js';
import {marketStyle} from './styles/marketStyle.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {hotStyle} from './styles/hotStyle.js';
import {spaceStyle} from './styles/spaceStyle.js';
import {phoneFix} from './styles/phoneFix.js';
import {layoutStyle} from './styles/layoutStyle.js';
import {overrideStyle} from './styles/overrideStyle.js';
import {mobileAuditStyle} from './styles/mobileAuditStyle.js';
import {carouselStyle} from './styles/carouselStyle.js';

export const previewStyle=mobileAuditStyle+visualCoreStyle+marketStyle+referenceStyle+hotStyle+spaceStyle+phoneFix+layoutStyle+overrideStyle+carouselStyle;
