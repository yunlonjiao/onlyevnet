import {homepageStyle as template} from './generated.js';
const scope = 'html[data-oe-template="02-scrapbook"]';
export const homepageStyle = template.replaceAll('@@', scope);
