const illustratedPass = 'body[data-oe-template="02-scrapbook"] .trip-site #tickets .trip-ticket-list .scrap-pass:has(.scrap-pass-art img)'

export const ticketArtStyle = `/* 02 ticket artwork: canonical ticket image layer. */
.trip-ticket-list .scrap-pass-art{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;max-height:170px;overflow:hidden;z-index:1}
.trip-ticket-list .scrap-pass-art img{display:block;width:100%;height:100%;max-width:100%;max-height:150px;object-fit:contain}
@media(max-width:900px){
.trip-ticket-list .scrap-pass-art{display:none}
}
.trip-site .trip-ticket-list .scrap-pass-art{max-height:175px;min-height:0}
body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass-art:not(:has(img)){display:none}
body[data-oe-template="02-scrapbook"] .trip-ticket-list .scrap-pass aside::before{content:"";position:absolute;left:0;right:0;top:0;border-top:1px dashed #b7acaa;z-index:5;pointer-events:none}

@media(max-width:900px){
 ${illustratedPass}{
  grid-template-columns:minmax(0,1fr) 120px;
  grid-template-rows:1fr auto;
  grid-template-areas:"main art" "aside art";
  align-items:stretch
 }
 ${illustratedPass} .scrap-pass-art{grid-area:art;display:block;position:relative;overflow:hidden;border-radius:8px;padding:0;margin:14px 20px 0 auto;align-self:start;justify-self:end;width:96px;height:96px;aspect-ratio:1;z-index:1}
 ${illustratedPass} .scrap-pass-art img{position:absolute;inset:0;width:100%;height:100%;max-height:none;object-fit:cover;border-radius:0}
 ${illustratedPass} .scrap-pass-main{grid-area:main;padding:18px 10px 6px 18px}
 ${illustratedPass} aside{grid-area:aside;border-left:0;border-top:0;padding:0 10px 18px 18px;align-items:flex-start}
 ${illustratedPass} .scrap-pass-watermark{display:block;width:54px;height:54px;max-width:54px;max-height:54px;left:auto;top:auto;bottom:10px;right:12px;z-index:0;transform:none}
 ${illustratedPass} .scrap-pass-watermark .stamp-svg{display:block;width:54px;height:54px}
}
@media(max-width:560px){
 ${illustratedPass}{grid-template-columns:1fr;grid-template-areas:none;grid-template-rows:auto auto;min-height:0;position:relative}
 ${illustratedPass} .scrap-pass-main{grid-area:auto;padding:18px 122px 6px 18px}
 ${illustratedPass} aside{grid-area:auto;padding:0 18px 18px;border-top:1px dashed #b7acaa}
 ${illustratedPass} .scrap-pass-art{
  grid-area:auto;position:absolute;top:14px;right:18px;width:92px;height:92px;
  margin:0;align-self:auto;justify-self:auto;z-index:2
 }
 ${illustratedPass} .scrap-pass-watermark{
  width:86px;height:86px;max-width:86px;max-height:86px;
  top:50%;right:18px;bottom:auto;transform:translateY(-50%)
 }
 ${illustratedPass} .scrap-pass-watermark .stamp-svg{width:86px;height:86px}
}
`;
