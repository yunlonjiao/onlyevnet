import {entryBody} from './body/entry.js';
import {homeBody} from './body/home.js';
import {pagesBody} from './body/pages.js';
import {closingBody} from './body/closing.js';

export const previewBody = [entryBody, homeBody, pagesBody, closingBody].join('');
