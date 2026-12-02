import {baseStyle} from './styles/base.js';
import {homeStyle} from './styles/home.js';
import {pagesStyle} from './styles/pages.js';
import {typographyStyle} from './styles/typography.js';
import {responsiveStyle} from './styles/responsive.js';
import {entryStyle} from './styles/entry.js';

export const previewStyle = [baseStyle, homeStyle, pagesStyle, typographyStyle, responsiveStyle, entryStyle].join('');
