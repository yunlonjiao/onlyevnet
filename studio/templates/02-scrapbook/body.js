import {entryBody} from './body/entry.js';
import {navigationBody} from './body/navigation.js';
import {homeBody} from './body/home.js';
import {sectionsBody} from './body/sections.js';

export const previewBody = [entryBody, navigationBody, homeBody, sectionsBody].join('');
