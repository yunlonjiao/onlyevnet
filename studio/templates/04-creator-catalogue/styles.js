import {visualCoreStyle} from './styles/visual-core.js';
import {catalogueStyle} from './styles/catalogueStyle.js';
import {shapeStyle} from './styles/shapeStyle.js';
import {heroStyle} from './styles/heroStyle.js';
import {referenceStyle} from './styles/referenceStyle.js';
import {listStyle} from './styles/listStyle.js';
import {bookPagesStyle} from './styles/bookPagesStyle.js';
import {paperStyle} from './styles/paperStyle.js';
import {fullBookStyle} from './styles/fullBookStyle.js';
import {mobileAuditStyle} from './styles/mobileAuditStyle.js';

export const styleLayers = Object.freeze({
  mobileAuditStyle,
  visualCoreStyle,
  catalogueStyle,
  shapeStyle,
  heroStyle,
  referenceStyle,
  listStyle,
  bookPagesStyle,
  paperStyle,
  fullBookStyle
});

export const previewStyle = Object.values(styleLayers).join('');
