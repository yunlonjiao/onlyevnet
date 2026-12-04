import {visualCoreStyle} from './styles/visual-core.js';
import {style} from './styles/style.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {ownStyle} from './styles/ownStyle.js';
import {phoneFix} from './styles/phoneFix.js';
import {warmStage} from './styles/warmStage.js';

export const previewStyle=visualCoreStyle+style+referenceStyle+ownStyle+phoneFix+warmStage;
