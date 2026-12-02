import {previewStyle as coreStyle} from '../01-ip-only-preview.js';
import {marketStyle} from './styles/marketStyle.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {hotStyle} from './styles/hotStyle.js';
import {spaceStyle} from './styles/spaceStyle.js';
import {phoneFix} from './styles/phoneFix.js';
import {splashStyle} from './styles/splashStyle.js';
import {layoutStyle} from './styles/layoutStyle.js';
import {orderStyle} from './styles/orderStyle.js';
import {overrideStyle} from './styles/overrideStyle.js';
import {mobileAuditStyle} from './styles/mobileAuditStyle.js';
import {carouselStyle} from './styles/carouselStyle.js';

export const previewStyle=mobileAuditStyle+coreStyle+marketStyle+referenceStyle+hotStyle+spaceStyle+phoneFix+splashStyle+layoutStyle+orderStyle+overrideStyle+carouselStyle;
