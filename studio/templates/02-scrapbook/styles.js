import {imageFailedStyle} from '../shared/image-failed.js';
import {baseStyle} from './styles/base.js';
import {layoutStyle} from './styles/layout.js';
import {homepageStyle} from './styles/homepage.js';
import {componentsStyle} from './styles/components.js';
import {motionStyle} from './styles/motion.js';
import {featuresStyle} from './styles/features.js';
import {pagesStyle} from './styles/pages.js';
import {entranceStyle} from './styles/entrance.js';
import {qaBaseStyle} from './styles/qa-base.js';
import {qaTicketsStyle} from './styles/qa-tickets.js';
import {qaSocialStyle} from './styles/qa-social.js';
import {sponsorsStyle} from './styles/sponsors.js';
import {ticketCoverStyle} from './styles/ticket-cover.js';
import {ticketArtStyle} from './styles/ticket-art.js';

export const styleLayers = Object.freeze({
  baseStyle,
  layoutStyle,
  homepageStyle,
  componentsStyle,
  motionStyle,
  featuresStyle,
  pagesStyle,
  entranceStyle,
  qaBaseStyle,
  qaTicketsStyle,
  qaSocialStyle,
  sponsorsStyle,
  ticketCoverStyle,
  ticketArtStyle,
  imageFailedStyle
});

export const previewStyle = Object.values(styleLayers).join('');
