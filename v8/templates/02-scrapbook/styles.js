import {baseStyle} from './styles/base.js';
import {layoutStyle} from './styles/layout.js';
import {homepageStyle} from './styles/homepage.js';
import {componentsStyle} from './styles/components.js';
import {motionStyle} from './styles/motion.js';
import {featuresStyle} from './styles/features.js';
import {pagesStyle} from './styles/pages.js';
import {entranceStyle} from './styles/entrance.js';
import {qaStyle} from './styles/qa.js';

export const previewStyle = [baseStyle, layoutStyle, homepageStyle, componentsStyle, motionStyle, featuresStyle, pagesStyle, entranceStyle, qaStyle].join('');
