/* Responsive layout and accessibility. Keep the shared rules in cascade order. */
export const qaBaseStyle = `
@media(min-width:761px) and (max-width:900px) {
  body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section {
    display:grid!important;
    grid-template-columns:minmax(0,27%) minmax(0,73%)!important;
    gap:0!important;
    padding:0!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section>.oe-editorial-rail {
    grid-column:1!important;
    grid-row:1!important;
    width:100%!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid {
    grid-column:2!important;
    grid-row:1!important;
    min-width:0!important;
  }
}

body[data-oe-template="02-scrapbook"] .trip-ticket-list [hidden],
body[data-oe-template="02-scrapbook"] .trip-ticket-section [hidden] {
  display:none!important;
}

@media(max-width:720px) {
  nav a,
  nav button,
  [role="tab"],
  .tabs a,
  .tabs button,
  .cm-tabs a,
  .cm-tabs button,
  a.btn,
  a.pill,
  .ticket-purchase-link,
  .skip,
  .section-back {
    min-height:44px;
    min-width:44px;
    display:inline-flex;
    align-items:center;
    justify-content:center;
    padding-top:10px;
    padding-bottom:10px;
  }
  .brand,
  .ls-more,
  .bl-more,
  .tp-more,
  .bd-more,
  .tp-update,
  .bd-update,
  .update-item,
  .map-jump-tag {
    min-height:44px;
    display:inline-flex;
    align-items:center;
    justify-content:center;
    padding-top:10px;
    padding-bottom:10px;
  }
  .trip-logo,
  .venue-nav,
  .scrap-map-tag,
  .cm-shuffle,
  .cm-map-tag {
    min-height:44px;
    display:inline-flex;
    align-items:center;
    justify-content:center;
    padding-top:8px;
    padding-bottom:8px;
  }
  button {
    min-width:44px;
    min-height:44px;
  }
}

html body[data-oe-template="02-scrapbook"] #booths .scrap-booth footer {
  display:flex!important;
}

@media(max-width:600px) {
  html body[data-oe-template="02-scrapbook"] .trip-hero,
  html body .trip-hero {
    display:flex!important;
    flex-direction:column!important;
    min-height:0!important;
  }
  html body[data-oe-template="02-scrapbook"] .trip-hero-visual,
  html body .trip-hero-visual {
    position:relative!important;
    inset:auto!important;
    min-height:62svh!important;
    height:auto!important;
  }
  html body[data-oe-template="02-scrapbook"] .trip-hero-visual .kv,
  html body .trip-hero-visual .kv {
    position:absolute!important;
    inset:5%!important;
    width:auto!important;
    height:auto!important;
    aspect-ratio:auto!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-hero,
  body:not([data-oe-current-page]) .trip-site .trip-hero {
    display:flex!important;
    flex-direction:column!important;
    min-height:0!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-hero-visual,
  body:not([data-oe-current-page]) .trip-site .trip-hero-visual {
    position:relative!important;
    inset:auto!important;
    min-height:62svh!important;
    height:auto!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv,
  body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv {
    position:absolute!important;
    inset:5%!important;
    width:auto!important;
    height:auto!important;
    aspect-ratio:auto!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-hero-copy,
  body:not([data-oe-current-page]) .trip-site .trip-hero-copy {
    position:relative!important;
    inset:auto!important;
    width:100%!important;
    max-width:none!important;
    min-height:0!important;
    padding:24px 7vw 30px!important;
    background:#d7e7e4!important;
    color:#284a54!important;
    text-shadow:none!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-hero-copy>p,
  body:not([data-oe-current-page]) .trip-site .trip-hero-copy>p {
    color:#3c5862!important;
  }
}

.trip-site .trip-event-facts {
  border-top:0!important;
}
html.oe-edit body[data-oe-template="02-scrapbook"] .trip-mobile-nav {
  display:none!important;
}

@media(max-width:760px) {
  body[data-oe-template="02-scrapbook"] .trip-mobile-nav {
    display:flex!important;
    overflow-x:hidden!important;
    overflow-y:hidden!important;
    -webkit-overflow-scrolling:touch;
  }
  body[data-oe-template="02-scrapbook"] .trip-mobile-nav.is-scroll {
    overflow-x:auto!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-mobile-nav a {
    flex:1 1 0!important;
    min-width:0!important;
    justify-content:center!important;
    text-align:center!important;
    white-space:nowrap;
  }
  body[data-oe-template="02-scrapbook"] .trip-mobile-nav.is-scroll a {
    flex:0 0 auto!important;
    min-width:72px!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual {
    aspect-ratio:3/4!important;
    height:auto!important;
    min-height:0!important;
  }
}

@media(max-width:560px) {
  body[data-oe-template="02-scrapbook"] #guests .scrap-polaroid {
    width:48%!important;
    max-width:176px!important;
    margin:0 auto!important;
  }
}

@media(max-width:900px) {
  body[data-oe-template="02-scrapbook"] #booths .booth-directory-grid {
    grid-template-columns:1fr!important;
  }
  body[data-oe-template="02-scrapbook"] #booths .scrap-booth {
    grid-template-columns:72px minmax(0,1fr)!important;
    padding:18px 16px 20px 44px!important;
    gap:14px!important;
  }
}

@media(min-width:761px) {
  .trip-site .trip-index .quick-grid {
    display:grid!important;
    grid-template-columns:repeat(4,minmax(0,1fr))!important;
    overflow:visible!important;
  }
  .trip-site .trip-index .quick-grid>* {
    min-width:0!important;
  }
  .trip-site .trip-community .community {
    gap:16px;
    padding-bottom:34px;
    scroll-padding-inline:16px;
  }
  .trip-site .trip-community .scrap-social {
    margin-right:0;
  }
  .trip-site .trip-community .scrap-social-caption {
    position:relative;
    z-index:2;
  }
}

@media(max-width:900px) {
  body[data-oe-template="02-scrapbook"] .trip-hero-visual {
    padding:0!important;
    display:block!important;
    background:#d7e7e4!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv {
    position:relative!important;
    inset:auto!important;
    width:100%!important;
    max-width:none!important;
    height:auto!important;
    aspect-ratio:3/4!important;
    max-height:none!important;
    transform:none!important;
    background-size:cover!important;
    background-position:center!important;
    box-shadow:none!important;
    border:0!important;
    border-radius:0!important;
  }
}

@media(max-width:760px) {
  body[data-oe-template="02-scrapbook"] .trip-site {
    padding-bottom:calc(64px + env(safe-area-inset-bottom))!important;
  }
  body[data-oe-template="02-scrapbook"] .trip-mobile-nav {
    position:fixed!important;
    left:0!important;
    right:0!important;
    bottom:0!important;
    top:auto!important;
    z-index:120!important;
    width:100%!important;
    padding-bottom:env(safe-area-inset-bottom)!important;
  }
}

body[data-oe-template="02-scrapbook"] .trip-logo,
body[data-oe-template="02-scrapbook"] .trip-logo b,
body[data-oe-template="02-scrapbook"] .trip-logo small {
  background:transparent!important;
  color:#fff!important;
  border:0!important;
  outline:0!important;
  box-shadow:none!important;
  text-shadow:none!important;
  text-decoration:none!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-intro-copy h2,
body[data-oe-template="02-scrapbook"] .trip-site .trip-feature>header>h2,
body[data-oe-template="02-scrapbook"] .trip-site .trip-map-copy h2,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2 {
  font-size:clamp(37px,3.3vw,58px)!important;
  line-height:1.13!important;
  letter-spacing:-.03em!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-intro-copy h2 small,
body[data-oe-template="02-scrapbook"] .trip-site .trip-feature>header>h2 small,
body[data-oe-template="02-scrapbook"] .trip-site .trip-map-copy h2 small,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2 small {
  display:block!important;
  font-size:clamp(14px,1.2vw,20px)!important;
  line-height:1.35!important;
  letter-spacing:.12em!important;
  margin-top:10px!important;
}

@media(max-width:760px) {
  body[data-oe-template="02-scrapbook"] .trip-site .trip-hero {
    min-height:0!important;
    height:auto!important;
    padding-top:0!important;
  }
}

body[data-oe-template="02-scrapbook"] .trip-site .oe-editorial-rail>span,
body[data-oe-template="02-scrapbook"] .trip-site .trip-news>header>span {
  font-family:Inter,"Noto Sans SC","Microsoft YaHei",system-ui,sans-serif!important;
  font-size:clamp(11px,1vw,13px)!important;
  font-weight:800!important;
  letter-spacing:.12em!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .oe-editorial-rail>small,
body[data-oe-template="02-scrapbook"] .trip-site .trip-news>header>small {
  font-family:"Courier New",monospace!important;
  font-size:clamp(11px,1vw,14px)!important;
  font-weight:700!important;
  letter-spacing:.14em!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact>span {
  font-family:"Courier New",monospace!important;
  font-size:clamp(10px,1vw,12px)!important;
  font-weight:800!important;
  letter-spacing:.14em!important;
  line-height:1.2!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact strong,
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact .venue-nav,
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact .venue-nav strong {
  font-family:Inter,"Noto Sans SC","Microsoft YaHei",system-ui,sans-serif!important;
  font-size:clamp(16px,1.4vw,21px)!important;
  font-weight:800!important;
  line-height:1.25!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-event-fact:last-child strong[data-oe-status] {
  font-size:clamp(16px,1.4vw,21px)!important;
  font-weight:800!important;
  line-height:1.25!important;
}

`;
