export const qaTicketsStyle = `
/* Mobile tickets: copy left,square artwork right,no stamp collision. */
@media(max-width:900px) {
  body[data-oe-template="02-scrapbook"] #tickets.trip-ticket-section .scrap-pass {
    min-height:270px!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) {
    grid-template-columns:minmax(0,1fr) 120px!important;
    grid-template-rows:1fr auto!important;
    grid-template-areas:"main art" "aside art"!important;
    align-items:stretch!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-art {
    grid-area:art!important;
    display:block!important;
    position:relative!important;
    overflow:hidden!important;
    border-radius:8px!important;
    padding:0!important;
    margin:14px 20px 0 auto!important;
    align-self:start!important;
    justify-self:end!important;
    width:96px!important;
    height:96px!important;
    aspect-ratio:1!important;
    z-index:1!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-art img {
    position:absolute!important;
    inset:0!important;
    width:100%!important;
    height:100%!important;
    max-height:none!important;
    object-fit:cover!important;
    border-radius:0!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-main {
    grid-area:main!important;
    padding:18px 10px 6px 18px!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) aside {
    grid-area:aside!important;
    border-left:0!important;
    border-top:0!important;
    padding:0 10px 18px 18px!important;
    align-items:flex-start!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark {
    display:block!important;
    width:54px!important;
    height:54px!important;
    max-width:54px!important;
    max-height:54px!important;
    left:auto!important;
    top:auto!important;
    bottom:10px!important;
    right:12px!important;
    z-index:0!important;
    transform:none!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark .stamp-svg {
    display:block!important;
    width:54px!important;
    height:54px!important;
  }
}
`;
