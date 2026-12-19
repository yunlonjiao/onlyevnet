/* 02 QA: base overrides. */
export const qaBaseStyle = `/* QA 2026-10-20: enforce consistent editorial rail at Studio iframe widths. */
@media(min-width:761px) and (max-width:900px){
 body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section{
  display:grid;
  grid-template-columns:minmax(0,27%) minmax(0,73%);
  gap:0;
  padding:0;
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section>.oe-editorial-rail{
  grid-column:1;grid-row:1;width:100%;
 }
 body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
  grid-column:2;grid-row:1;min-width:0;
 }
}/* P0 usability: mobile tap targets ≥44px (WCAG 2.5.5). Scoped to navigation and CTAs only. */
@media(max-width:720px){
 nav a,nav button,[role="tab"],.tabs a,.tabs button,.cm-tabs a,.cm-tabs button,a.btn,a.pill,.ticket-purchase-link,.skip,.section-back{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding-top:10px;padding-bottom:10px}

@media(max-width:720px){
 .brand,.ls-more,.bl-more,.tp-more,.bd-more,.tp-update,.bd-update,.update-item,.map-jump-tag{min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding-top:10px;padding-bottom:10px}

@media(max-width:720px){
 .trip-logo,.venue-nav,.scrap-map-tag,.cm-shuffle,.cm-map-tag{min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding-top:8px;padding-bottom:8px}
 button{min-width:44px;min-height:44px}
}}}.trip-site .trip-event-facts{border-top:0}
@media(max-width:900px){body[data-oe-template="02-scrapbook"] #booths .booth-directory-grid{--oe-mobile-grid-columns:1fr;grid-template-columns:1fr}body[data-oe-template="02-scrapbook"] #booths .scrap-booth{grid-template-columns:72px minmax(0,1fr);padding:18px 16px 20px 44px;gap:14px}
}@media(min-width:761px){body[data-oe-template="02-scrapbook"] .trip-site .trip-index .quick-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));overflow:visible}.trip-site .trip-index .quick-grid>*{min-width:0}.trip-site .trip-community .community{gap:16px;padding-bottom:34px;scroll-padding-inline:16px}.trip-site .trip-community .scrap-social{margin-right:0}.trip-site .trip-community .scrap-social-caption{position:relative;z-index:2}
}/* Phone and tablet artwork determines the height of the cover. */
@media(max-width:900px){
  html[data-oe-template="02-scrapbook"] body:is([data-oe-current-page="home"],:not([data-oe-current-page])) .trip-site .trip-hero{
    min-height:0;height:auto;padding-top:0
  }
  html[data-oe-template="02-scrapbook"] body:is([data-oe-current-page="home"],:not([data-oe-current-page])) .trip-site .trip-hero-visual{
    position:relative;inset:auto;min-height:0;height:auto;aspect-ratio:3/4;
    padding:0;display:block;background:#d7e7e4
  }
  html[data-oe-template="02-scrapbook"] body:is([data-oe-current-page="home"],:not([data-oe-current-page])) .trip-site .trip-hero-visual .kv{
    position:relative;inset:auto;width:100%;max-width:none;height:auto;aspect-ratio:3/4;
    max-height:none;transform:none;background-size:cover;background-position:center;
    box-shadow:none;border:0;border-radius:0
  }
}
@media(max-width:600px){
  html[data-oe-template="02-scrapbook"] body:is([data-oe-current-page="home"],:not([data-oe-current-page])) .trip-site .trip-hero{display:flex;flex-direction:column}
}
/* Put the 02 mobile navigation at the bottom instead of over the hero. */
@media(max-width:760px){
body[data-oe-template="02-scrapbook"] .trip-site{padding-bottom:calc(64px + env(safe-area-inset-bottom))}

}/* Header wordmark: plain white text on the hero,no chip or shadow. */
body[data-oe-template="02-scrapbook"] .trip-logo,body[data-oe-template="02-scrapbook"] .trip-logo b,body[data-oe-template="02-scrapbook"] .trip-logo small{
 background:transparent;color:#fff;border:0;outline:0;
 box-shadow:none;text-shadow:none;text-decoration:none;
}/* One responsive type scale for all editorial section headings. */
body[data-oe-template="02-scrapbook"] .trip-site :is(.trip-intro-copy,.trip-feature>header,.trip-map-copy,#home-guests>.oe-editorial-rail) h2{
 font-size:clamp(37px,3.3vw,58px);line-height:1.13;letter-spacing:-.03em
}body[data-oe-template="02-scrapbook"] .trip-site :is(.trip-intro-copy,.trip-feature>header,.trip-map-copy,#home-guests>.oe-editorial-rail) h2 small{
 display:block;--oe-small-size:clamp(14px,1.2vw,20px);line-height:1.35;letter-spacing:.12em;margin-top:10px
}/* One contract for editorial rail labels: Chinese sans,English mono. */
.trip-intro>aside.oe-editorial-rail>span{display:block;line-height:1.05;color:#303845}
.trip-intro>aside.oe-editorial-rail>small{display:block;margin-top:12px;line-height:1.25;color:#5d7177}
body[data-oe-template="02-scrapbook"] .trip-site :is(.oe-editorial-rail,.trip-news>header)>span{
 font-family:Inter,"Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
 font-size:clamp(11px,1vw,13px);font-weight:800;letter-spacing:.12em
}body[data-oe-template="02-scrapbook"] .trip-site :is(.oe-editorial-rail,.trip-news>header)>small{
 font-family:"Courier New",monospace;
 --oe-small-size:clamp(11px,1vw,14px);font-weight:700;letter-spacing:.14em
}/* Event facts: one label and one value style for all four cells. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact>span{
 font-family:"Courier New",monospace;font-size:clamp(10px,1vw,12px);
 font-weight:800;letter-spacing:.14em;line-height:1.2
}body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact strong,body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact .venue-nav,body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact .venue-nav strong{
 font-family:Inter,"Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
 font-size:clamp(16px,1.4vw,21px);font-weight:800;line-height:1.25
}`;
