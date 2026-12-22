import {foundationStyle} from './visual-foundation.js';
import {reducedMotionStyle} from './reduced-motion.js';
import {imageFailedStyle} from './image-failed.js';
import {visualCoreTemplate} from './generated.js';

export const visualCoreStyle = foundationStyle + visualCoreTemplate.replace('__REDUCED_MOTION_STYLE__', reducedMotionStyle).replace('__IMAGE_FAILED_STYLE__', imageFailedStyle);
