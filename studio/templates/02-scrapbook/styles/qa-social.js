/* 02 QA: social overrides. */
export const qaSocialStyle = `/* 02 community artwork fills the whole face; no coral frame or corner arrow. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-community .scrap-social-face:has(img){
 padding:0;border:0;background:transparent
}body[data-oe-template="02-scrapbook"] .trip-site .trip-community .scrap-social-face .social-image{
 position:absolute;inset:0;width:100%;height:100%;
 padding:0;margin:0;border:0;background:transparent;overflow:hidden
}body[data-oe-template="02-scrapbook"] .trip-site .trip-community .scrap-social-face img{
 width:100%;height:100%;padding:0;margin:0;
 object-fit:cover;object-position:center;border-radius:inherit
}
/* Venue map: full-bleed natural ratio,no letterbox bars or decorative paper. */
body[data-oe-template="02-scrapbook"] .trip-site #map-home .trip-map-paper{
 padding:0;background:transparent;box-shadow:none
}body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-static{
 height:auto;min-height:0;max-height:none;
 padding:0;background:transparent;box-shadow:none;overflow:visible
}body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-static img{
 display:block;width:100%;height:auto;max-height:none;
 object-fit:contain;padding:0;margin:0
}body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-image-view{
 display:block;width:100%;height:auto;padding:0;border:0;background:transparent
}body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-carousel,body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-track,body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-slide{
 height:auto;min-height:0
}
@media(max-width:900px){body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid{padding:22px 0}
}/* Wishlist count is inline text in the 02 pill,not a white badge. */
body[data-oe-template="02-scrapbook"] .trip-site .booth-directory-tools>[data-directory-saved]{
 justify-content:flex-start;text-align:left
}body[data-oe-template="02-scrapbook"] .trip-site .booth-directory-tools>[data-directory-saved] b[data-wishlist-count]{
 display:inline;place-items:initial;min-width:0;width:auto;height:auto;
 margin:0 0 0 4px;padding:0;border-radius:0;background:transparent;
 color:inherit;font:inherit;line-height:inherit;vertical-align:baseline
}/* Keep hidden grid items out of the layout. */
/* The header event name is the page h1; reset heading defaults so the logo stays identical. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-logo .trip-logo-title{margin:0;font:inherit;line-height:inherit;color:inherit}
`;
