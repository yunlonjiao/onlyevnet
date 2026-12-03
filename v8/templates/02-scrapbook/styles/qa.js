/* 02 qa styles. Keep source order when editing. */
export const qaStyle = `/* QA 2026-10-20: enforce consistent editorial rail at Studio iframe widths. */
@media(min-width:761px) and (max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section{
  display:grid!important;
  grid-template-columns:minmax(0,27%) minmax(0,73%)!important;
  gap:0!important;
  padding:0!important;
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section>.oe-editorial-rail{
  grid-column:1!important;grid-row:1!important;width:100%!important;
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
  grid-column:2!important;grid-row:1!important;min-width:0!important;
 }
}/* Respect semantic hidden state even when earlier layout rules force grid/flex. */
body[data-oe-template="02-scrapbook"] .trip-ticket-list [hidden],body[data-oe-template="02-scrapbook"] .trip-ticket-section [hidden]{
 display:none!important;
}/* P0 usability: mobile tap targets ≥44px (WCAG 2.5.5). Scoped to navigation and CTAs only. */
@media(max-width:720px){
 nav a,nav button,[role="tab"],.tabs a,.tabs button,.cm-tabs a,.cm-tabs button,a.btn,a.pill,.ticket-purchase-link,.skip,.section-back{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding-top:10px;padding-bottom:10px}

@media(max-width:720px){
 .brand,.ls-more,.bl-more,.tp-more,.bd-more,.tp-update,.bd-update,.update-item,.map-jump-tag{min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding-top:10px;padding-bottom:10px}

@media(max-width:720px){
 .trip-logo,.venue-nav,.scrap-map-tag,.cm-shuffle,.cm-map-tag{min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding-top:8px;padding-bottom:8px}
 button{min-width:44px;min-height:44px}
}}}html body[data-oe-template="02-scrapbook"] #booths .scrap-booth footer{display:flex!important}
@media(max-width:600px){html body[data-oe-template="02-scrapbook"] .trip-hero,html body .trip-hero{display:flex!important;flex-direction:column!important;min-height:0!important}html body[data-oe-template="02-scrapbook"] .trip-hero-visual,html body .trip-hero-visual{position:relative!important;inset:auto!important;min-height:62svh!important;height:auto!important}html body[data-oe-template="02-scrapbook"] .trip-hero-visual .kv,html body .trip-hero-visual .kv{position:absolute!important;inset:5%!important;width:auto!important;height:auto!important;aspect-ratio:auto!important}html body[data-oe-template="02-scrapbook"] .trip-hero-copy,html body .trip-hero-copy{position:relative!important;inset:auto!important;width:100%!important;max-width:none!important;min-height:0!important;padding:24px 7vw 30px!important;background:#d7e7e4!important;color:#284a54!important;text-shadow:none!important}html body[data-oe-template="02-scrapbook"] .trip-hero-copy>p,html body .trip-hero-copy>p{color:#3c5862!important}body[data-oe-current-page="home"] .trip-site .trip-hero,body:not([data-oe-current-page]) .trip-site .trip-hero{display:flex!important;flex-direction:column!important;min-height:0!important}body[data-oe-current-page="home"] .trip-site .trip-hero-visual,body:not([data-oe-current-page]) .trip-site .trip-hero-visual{position:relative!important;inset:auto!important;min-height:62svh!important;height:auto!important}body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv,body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv{position:absolute!important;inset:5%!important;width:auto!important;height:auto!important;aspect-ratio:auto!important}body[data-oe-current-page="home"] .trip-site .trip-hero-copy,body:not([data-oe-current-page]) .trip-site .trip-hero-copy{position:relative!important;inset:auto!important;width:100%!important;max-width:none!important;min-height:0!important;padding:24px 7vw 30px!important;background:#d7e7e4!important;color:#284a54!important;text-shadow:none!important}body[data-oe-current-page="home"] .trip-site .trip-hero-copy>p,body:not([data-oe-current-page]) .trip-site .trip-hero-copy>p{color:#3c5862!important}
}.trip-site .trip-event-facts{border-top:0!important}html.oe-edit body[data-oe-template="02-scrapbook"] .trip-mobile-nav{display:none!important}
@media(max-width:760px){body[data-oe-template="02-scrapbook"] .trip-mobile-nav{display:flex!important;overflow-x:hidden!important;overflow-y:hidden!important;scrollbar-width:none;-webkit-overflow-scrolling:touch}body[data-oe-template="02-scrapbook"] .trip-mobile-nav.is-scroll{overflow-x:auto!important}body[data-oe-template="02-scrapbook"] .trip-mobile-nav::-webkit-scrollbar{display:none}body[data-oe-template="02-scrapbook"] .trip-mobile-nav a{flex:1 1 0!important;min-width:0!important;justify-content:center!important;text-align:center!important;white-space:nowrap}body[data-oe-template="02-scrapbook"] .trip-mobile-nav.is-scroll a{flex:0 0 auto!important;min-width:72px!important}body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual{aspect-ratio:3/4!important;height:auto!important;min-height:0!important}body[data-oe-template="02-scrapbook"] .trip-hero-copy{display:none!important}
}
@media(max-width:560px){body[data-oe-template="02-scrapbook"] #guests .scrap-polaroid{width:48%!important;max-width:176px!important;margin:0 auto!important}
}
@media(max-width:900px){body[data-oe-template="02-scrapbook"] #booths .booth-directory-grid{grid-template-columns:1fr!important}body[data-oe-template="02-scrapbook"] #booths .scrap-booth{grid-template-columns:72px minmax(0,1fr)!important;padding:18px 16px 20px 44px!important;gap:14px!important}
}
@media(min-width:761px){.trip-site .trip-index .quick-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;overflow:visible!important}.trip-site .trip-index .quick-grid>*{min-width:0!important}.trip-site .trip-community .community{gap:16px!important;padding-bottom:34px!important;scroll-padding-inline:16px}.trip-site .trip-community .scrap-social{margin-right:0!important}.trip-site .trip-community .scrap-social-caption{position:relative;z-index:2}
}/* Mobile hero: full-bleed 3:4 artwork instead of an 80vw inset card. */
@media(max-width:900px){
body[data-oe-template="02-scrapbook"] .trip-hero-visual{padding:0!important;display:block!important;background:#d7e7e4!important}
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv{position:relative!important;inset:auto!important;width:100%!important;max-width:none!important;height:auto!important;aspect-ratio:3/4!important;max-height:none!important;transform:none!important;background-size:cover!important;background-position:center!important;box-shadow:none!important;border:0!important;border-radius:0!important}
}

/* Put the 02 mobile navigation at the bottom instead of over the hero. */
@media(max-width:760px){
body[data-oe-template="02-scrapbook"] .trip-site{padding-bottom:calc(64px + env(safe-area-inset-bottom))!important}
body[data-oe-template="02-scrapbook"] .trip-mobile-nav{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;z-index:120!important;width:100%!important;padding-bottom:env(safe-area-inset-bottom)!important}
}

/* Header wordmark: plain white text on the hero, no chip or shadow. */
body[data-oe-template="02-scrapbook"] .trip-logo,
body[data-oe-template="02-scrapbook"] .trip-logo b,
body[data-oe-template="02-scrapbook"] .trip-logo small{
 background:transparent!important;color:#fff!important;border:0!important;outline:0!important;
 box-shadow:none!important;text-shadow:none!important;text-decoration:none!important;
}

/* One responsive type scale for all editorial section headings. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-intro-copy h2,
body[data-oe-template="02-scrapbook"] .trip-site .trip-feature>header>h2,
body[data-oe-template="02-scrapbook"] .trip-site .trip-map-copy h2,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2{
 font-size:clamp(37px,3.3vw,58px)!important;line-height:1.13!important;letter-spacing:-.03em!important
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-intro-copy h2 small,
body[data-oe-template="02-scrapbook"] .trip-site .trip-feature>header>h2 small,
body[data-oe-template="02-scrapbook"] .trip-site .trip-map-copy h2 small,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2 small{
 display:block!important;font-size:clamp(14px,1.2vw,20px)!important;line-height:1.35!important;letter-spacing:.12em!important;margin-top:10px!important
}

/* Mobile hero ends at the artwork instead of leaving a 100svh gap. */
@media(max-width:760px){
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero{min-height:0!important;height:auto!important;padding-top:0!important}
}

/* One contract for editorial rail labels: Chinese sans, English mono. */
body[data-oe-template="02-scrapbook"] .trip-site .oe-editorial-rail>span,
body[data-oe-template="02-scrapbook"] .trip-site .trip-news>header>span{
 font-family:Inter,"Noto Sans SC","Microsoft YaHei",system-ui,sans-serif!important;
 font-size:clamp(11px,1vw,13px)!important;font-weight:800!important;letter-spacing:.12em!important
}
body[data-oe-template="02-scrapbook"] .trip-site .oe-editorial-rail>small,
body[data-oe-template="02-scrapbook"] .trip-site .trip-news>header>small{
 font-family:"Courier New",monospace!important;
 font-size:clamp(11px,1vw,14px)!important;font-weight:700!important;letter-spacing:.14em!important
}

/* Event facts: one label and one value style for all four cells. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact>span{
 font-family:"Courier New",monospace!important;font-size:clamp(10px,1vw,12px)!important;
 font-weight:800!important;letter-spacing:.14em!important;line-height:1.2!important
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact strong,
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact .venue-nav,
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact .venue-nav strong{
 font-family:Inter,"Noto Sans SC","Microsoft YaHei",system-ui,sans-serif!important;
 font-size:clamp(16px,1.4vw,21px)!important;font-weight:800!important;line-height:1.25!important
}

body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact:last-child strong[data-oe-status]{
 font-size:clamp(16px,1.4vw,21px)!important;font-weight:800!important;line-height:1.25!important
}

/* Mobile tickets: copy left, square artwork right, no stamp collision. */
@media(max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img){
  grid-template-columns:minmax(0,1fr) 120px!important;
  grid-template-rows:1fr auto!important;
  grid-template-areas:"main art" "aside art"!important;
  align-items:stretch!important
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-art{grid-area:art!important;display:block!important;position:relative!important;overflow:hidden!important;border-radius:8px!important;padding:0!important;margin:14px 20px 0 auto!important;align-self:start!important;justify-self:end!important;width:96px!important;height:96px!important;aspect-ratio:1!important;z-index:1!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-art img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-height:none!important;object-fit:cover!important;border-radius:0!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-main{grid-area:main!important;padding:18px 10px 6px 18px!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) aside{grid-area:aside!important;border-left:0!important;border-top:0!important;padding:0 10px 18px 18px!important;align-items:flex-start!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark{display:block!important;width:54px!important;height:54px!important;max-width:54px!important;max-height:54px!important;left:auto!important;top:auto!important;bottom:10px!important;right:12px!important;z-index:0!important;transform:none!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark .stamp-svg{display:block!important;width:54px!important;height:54px!important}
}
@media(max-width:560px){
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img){grid-template-columns:minmax(0,1fr) 104px!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-art{margin:12px 16px 0 auto!important;width:80px!important;height:80px!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-main{padding:15px 8px 4px 14px!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) aside{padding:0 8px 15px 14px!important}
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-feature{background:#E8F0E2!important}

body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass-art:not(:has(img)){display:none!important}

body[data-oe-template="02-scrapbook"] .trip-site .trip-feature .featured-activity-grid{background:transparent!important}

@media(max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-guest{flex:0 0 100%!important;width:100%!important;max-width:none!important;margin:0!important}
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid{width:50%!important;max-width:260px!important;margin:0 auto!important}
}

@media(max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid{padding:0 0 28px!important;justify-content:flex-start!important}
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid .guest-image{width:100%!important;max-width:none!important;height:auto!important;aspect-ratio:3/4!important;margin:0!important;border-radius:0!important}
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid>span{left:12px!important;bottom:9px!important}
}

@media(max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass{min-height:clamp(210px,42vw,280px)!important}
}

@media(max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-guest-note{width:100%!important;max-width:none!important;align-self:stretch!important;padding:0 18px 18px!important}
}

@media(max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-guest{flex:0 0 88%!important;width:88%!important;max-width:480px!important;margin:0 auto!important}
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid{width:100%!important;max-width:none!important;margin:0!important}
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid .guest-image{width:50%!important;max-width:260px!important;margin:0 auto!important}
}

/* 02 community artwork fills the whole face; no coral frame or corner arrow. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-community .scrap-social-face:has(img){
 padding:0!important;border:0!important;background:transparent!important
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-community .scrap-social-face .social-image{
 position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
 padding:0!important;margin:0!important;border:0!important;background:transparent!important;overflow:hidden!important
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-community .scrap-social-face img{
 width:100%!important;height:100%!important;padding:0!important;margin:0!important;
 object-fit:cover!important;object-position:center!important;border-radius:inherit!important
}

/* <=560: keep the untouched ticket layout and overlay the artwork on top. */
@media(max-width:560px){
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img){
  grid-template-columns:1fr!important;grid-template-areas:none!important;position:relative!important;align-items:stretch!important
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-main{
  padding:18px 122px 6px 18px!important
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) aside{
  padding:0 18px 18px!important
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-art{
  grid-area:auto!important;position:absolute!important;top:14px!important;right:18px!important;
  width:92px!important;height:92px!important;margin:0!important;align-self:auto!important;justify-self:auto!important;z-index:2!important
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark{
  display:block!important;width:86px!important;height:86px!important;max-width:86px!important;max-height:86px!important;
  top:50%!important;right:18px!important;bottom:auto!important;transform:translateY(-50%)!important;z-index:0!important
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark .stamp-svg{
  width:86px!important;height:86px!important
 }
}

@media(max-width:560px){
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-main{grid-area:auto!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) aside{grid-area:auto!important}
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark{
  display:block!important;width:115px!important;height:115px!important;max-width:115px!important;max-height:115px!important;
  top:50%!important;right:33px!important;bottom:auto!important;transform:translateY(-50%)!important;z-index:0!important
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .scrap-pass:has(.scrap-pass-art img) .scrap-pass-watermark .stamp-svg{width:115px!important;height:115px!important}
}

/* Venue map: full-bleed natural ratio, no letterbox bars or decorative paper. */
body[data-oe-template="02-scrapbook"] .trip-site #map-home .trip-map-paper{
 padding:0!important;background:transparent!important;box-shadow:none!important
}
body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-static{
 height:auto!important;min-height:0!important;max-height:none!important;
 background:transparent!important;box-shadow:none!important;overflow:visible!important
}
body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-static img{
 display:block!important;width:100%!important;height:auto!important;max-height:none!important;
 object-fit:contain!important;padding:0!important;margin:0!important
}
body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-image-view{
 display:block!important;width:100%!important;height:auto!important;padding:0!important;border:0!important;background:transparent!important
}
body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-carousel,
body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-track,
body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-slide{
 height:auto!important;min-height:0!important
}

body[data-oe-template="02-scrapbook"] .trip-site #map-home .map-static{padding:0!important}

@media(max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site #home-guests .scrap-polaroid{padding:22px 0!important}
}

/* Wishlist count is inline text in the 02 pill, not a white badge. */
body[data-oe-template="02-scrapbook"] .trip-site .booth-directory-tools>[data-directory-saved]{
 justify-content:flex-start!important;text-align:left!important
}
body[data-oe-template="02-scrapbook"] .trip-site .booth-directory-tools>[data-directory-saved] b[data-wishlist-count]{
 display:inline!important;place-items:initial!important;min-width:0!important;width:auto!important;height:auto!important;
 margin:0 0 0 4px!important;padding:0!important;border-radius:0!important;background:transparent!important;
 color:inherit!important;font:inherit!important;line-height:inherit!important;vertical-align:baseline!important
}

/* Hidden blocks must always stay hidden, even when their base rule uses display:grid!important. */
body[data-oe-template="02-scrapbook"] .trip-site [hidden]{display:none!important}

/* The header event name is the page h1; reset heading defaults so the logo stays identical. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-logo .trip-logo-title{margin:0!important;font:inherit!important;line-height:inherit!important;color:inherit!important}

/* The admission grid uses display:flex!important; make the hidden attribute win. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-ticket-list .ticket-grid[hidden]{display:none!important}
`;
