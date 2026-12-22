import {ticketArtStyle as template} from './generated.js';
const illustratedPass = 'body[data-oe-template="02-scrapbook"] .trip-site #tickets .trip-ticket-list .scrap-pass:has(.scrap-pass-art img)';
export const ticketArtStyle = template.replaceAll('@@', illustratedPass);
