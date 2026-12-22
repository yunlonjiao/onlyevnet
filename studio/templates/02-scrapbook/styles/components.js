import {componentsStyle as template} from './generated.js';
const scope = 'html[data-oe-template="02-scrapbook"]';
export const componentsStyle = template.replaceAll('@@', scope);
