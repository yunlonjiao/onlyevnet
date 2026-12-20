/* 02 components styles. Keep source order when editing. */
export const componentsStyle = `
/* 8.40.1: content comfort & 18TRIP MUSIC-style activity posters */
#booths .booth-directory-grid {
  grid-template-columns:repeat(auto-fit,minmax(min(100%,410px),1fr));
  gap:22px;
}
#booths .scrap-booth {
  grid-template-columns:76px minmax(0,1fr);
  gap:18px;
  padding:24px 24px 25px 48px;
  background:#fbfaf6;
}
#booths .scrap-booth-pin {
  width:31px;
  font-size:11px;
  letter-spacing:.08em;
}
#booths .scrap-booth .booth-logo {
  width:76px;
  height:76px;
  flex-shrink:0;
}
#booths .scrap-booth>div:last-child {
  min-width:0;
}
#booths .scrap-booth h3 {
  margin:9px 0 12px;
  font:650 clamp(22px,2vw,33px)/1.35 "Microsoft YaHei","PingFang SC",sans-serif;
  letter-spacing:0;
  overflow-wrap:anywhere;
}
#booths .scrap-booth small {
  font:400 13px/1.55 "Microsoft YaHei","PingFang SC",sans-serif;
  overflow-wrap:anywhere;
}
#booths .scrap-booth p {
  font:400 13px/1.7 "Microsoft YaHei","PingFang SC",sans-serif;
  margin:0;
  overflow-wrap:anywhere;
}
#booths .scrap-booth footer {
  gap:10px;
}
#booths .scrap-booth footer button {
  font:700 12px/1.35 "Microsoft YaHei",sans-serif;
  padding:8px 12px;
  white-space:normal;
}
#guests .guest-grid {
  padding-bottom:20px!important;
}
.trip-feature .featured-activity-grid {
  border:1px solid #b6bcc2!important;
}
.trip-feature .scrap-activity {
  display:flex!important;
  flex-direction:column!important;
  align-items:stretch!important;
  min-width:0!important;
  border:0!important;
  border-right:1px solid #b6bcc2!important;
  border-bottom:1px solid #b6bcc2!important;
  box-shadow:none!important;
  background:#fff!important;
  padding:clamp(20px,3vw,44px)!important;
  gap:0!important;
}
.trip-feature .scrap-activity-photo {
  align-items:center!important;
  justify-content:center!important;
}
.trip-feature .scrap-activity-photo img {
  max-height:none!important;
}
.trip-feature .scrap-activity-photo [data-oe-image],
.trip-feature .scrap-activity-photo .activity-feature-media,
.trip-feature .scrap-activity-photo button {
  width:100%!important;
  height:100%!important;
  min-width:0!important;
  max-width:100%!important;
  min-height:0!important;
  max-height:100%!important;
  overflow:hidden!important;
  border-radius:0!important;
  display:flex;
  align-items:center;
  justify-content:center;
}
.trip-feature .scrap-activity-photo .activity-feature-media img {
  width:100%!important;
  height:100%!important;
  object-fit:cover!important;
}
.trip-feature .scrap-activity-note {
  padding:22px 0 0!important;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:9px;
}
.trip-feature .scrap-activity-note>span {
  font:800 12px/1.45 monospace!important;
  letter-spacing:.12em!important;
  color:#303948!important;
}
.trip-feature .scrap-activity-note h3 {
  font:600 clamp(24px,2.5vw,41px)/1.25 "Microsoft YaHei","PingFang SC",sans-serif!important;
  letter-spacing:0!important;
  margin:8px 0!important;
  overflow-wrap:anywhere;
}
.trip-feature .scrap-activity-note small {
  font:700 12px/1.5 "Microsoft YaHei",sans-serif!important;
}
.trip-feature .scrap-activity-note p {
  font:400 14px/1.8 "Microsoft YaHei",sans-serif!important;
  color:#414950!important;
}

@media(max-width:950px) {
  .trip-feature .scrap-activity {
    padding:22px!important;
  }
}

@media(max-width:600px) {
  #booths .scrap-booth .booth-logo {
    width:70px;
    height:70px;
  }
  #booths .scrap-booth h3 {
    font-size:24px;
  }
}

/* Real CMS mounts: 18TRIP MUSIC-inspired two-column artwork sheets */
.trip-feature .featured-activity-grid {
  display:grid!important;
  grid-template-columns:repeat(2,minmax(0,1fr))!important;
  gap:0!important;
  max-width:none!important;
}
.trip-feature .featured-activity-card {
  display:flex!important;
  flex-direction:column!important;
  min-width:0!important;
  width:100%!important;
  padding:clamp(16px,2.5vw,38px)!important;
  border:1px solid #bec6c8!important;
  border-radius:0!important;
  box-shadow:none!important;
  transform:none!important;
  background:#fff!important;
  gap:22px!important;
}
.trip-feature .featured-activity-card:nth-child(even) {
  border-left:0!important;
}
.trip-feature .featured-activity-media {
  border-radius:0!important;
}
.trip-feature .featured-activity-media img {
  border-radius:0!important;
}
.trip-feature .featured-activity-copy {
  display:flex!important;
  flex-direction:column!important;
  min-width:0!important;
}
.trip-feature .featured-activity-copy h3 {
  margin:0!important;
  font:700 clamp(21px,2.4vw,39px)/1.35 "Microsoft YaHei","PingFang SC",sans-serif!important;
  letter-spacing:0!important;
  overflow-wrap:anywhere!important;
}
.trip-feature .featured-activity-copy small,
.trip-feature .featured-activity-copy p {
  font:400 13px/1.8 "Microsoft YaHei",sans-serif!important;
  margin:0!important;
}
#activities .activity-project-list {
  display:grid;
  gap:0;
  border-top:1px solid #c2c8c8;
  border-left:1px solid #c2c8c8;
  min-width:0;
}
#activities .activity-project-list .scrap-activity {
  display:flex;
  flex-direction:column;
  min-width:0;
  gap:0;
  padding:clamp(18px,2.7vw,45px);
  border:0;
  border-right:1px solid #c2c8c8;
  border-bottom:1px solid #c2c8c8;
  background:#fff;
}
#activities .activity-project-list .scrap-activity-photo {
  display:flex;
  align-items:center;
  justify-content:center;
  aspect-ratio:1;
  width:100%;
  min-height:0;
  height:auto;
  background:#f3f4ee;
  overflow:hidden;
  position:relative;
}
#activities .activity-project-list .activity-feature-media {
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  min-width:0;
  min-height:0;
  border:0;
  border-radius:0;
  display:flex;
  align-items:center;
  justify-content:center;
  background:#f0f0ed;
  padding:0;
}
#activities .activity-project-list .activity-feature-media img {
  width:100%;
  height:100%;
  display:block;
  object-fit:cover;
  object-position:center;
  border-radius:0;
}
#activities .activity-project-list .scrap-activity-note {
  width:100%;
  min-width:0;
  padding:26px 0 0;
}
#activities .activity-project-list .scrap-activity-note h3 {
  font:700 clamp(23px,2.6vw,40px)/1.3 "Microsoft YaHei",sans-serif;
  letter-spacing:0;
  margin:12px 0;
}
#activities .activity-project-list .scrap-activity-note p {
  font:400 14px/1.85 "Microsoft YaHei",sans-serif;
}

@media(max-width:1100px) {
  .trip-feature .featured-activity-grid,
  #activities .activity-project-list {
    grid-template-columns:1fr;
  }
  .trip-feature .featured-activity-card:nth-child(even) {
    border-left:1px solid #bec6c8!important;
  }
}

/* 8.40.11 — remove repetitive design-copy,bilingual nav and spacious ticket geometry */
.trip-site .trip-intro[hidden],
.trip-site .trip-transition[hidden] {
  display:none!important;
}
.trip-logo small {
  display:none!important;
}
.trip-site .trip-mobile-nav a {
  display:flex!important;
  flex-direction:column;
  align-items:flex-start;
  gap:3px;
  white-space:nowrap;
  min-width:0;
}
.trip-site .trip-mobile-nav a small {
  display:none!important;
}
.trip-site .trip-mobile-nav a strong {
  font:750 clamp(15px,1.3vw,21px)/1.2 "Microsoft YaHei","PingFang SC",sans-serif!important;
  letter-spacing:0!important;
}
.trip-site .trip-mobile-nav a em {
  font:650 10px/1.25 "Courier New",monospace!important;
  letter-spacing:.12em!important;
  opacity:.72;
  font-style:normal;
}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo small {
  display:none!important;
}
.trip-feature .featured-activity-grid {
  align-items:start!important;
}
.trip-feature .featured-activity-card {
  height:auto!important;
  min-height:0!important;
  align-self:start!important;
}
.trip-feature .featured-activity-media {
  flex:0 0 auto!important;
}
.trip-feature .featured-activity-copy {
  gap:8px!important;
}
.trip-ticket-section {
  grid-template-columns:minmax(190px,31%) minmax(0,1fr)!important;
  min-width:0!important;
}
.trip-ticket-list {
  min-width:0!important;
  padding:clamp(20px,3vw,50px)!important;
}
.trip-ticket-list .ticket-grid {
  display:grid!important;
  gap:16px!important;
  min-width:0;
}
.trip-ticket-list .scrap-pass {
  position:relative;
  display:grid!important;
  grid-template-columns:minmax(0,1fr) minmax(95px,23%) minmax(110px,22%)!important;
  gap:0!important;
  min-width:0!important;
  min-height:166px!important;
  border:1px solid #b7acaa!important;
  background:#fffdf8!important;
  overflow:hidden!important;
  box-shadow:none!important;
}
.trip-ticket-list .scrap-pass-watermark {
  position:absolute;
  right:18%;
  top:0;
  font:900 180px/1 sans-serif;
  color:#e8f7df;
  opacity:.7;
  pointer-events:none;
}
.trip-ticket-list .scrap-pass-main {
  position:relative;
  z-index:1;
  display:flex!important;
  flex-direction:column;
  justify-content:center;
  gap:9px;
  padding:24px!important;
  min-width:0!important;
}
.trip-ticket-list .scrap-pass-label {
  font:750 10px/1.5 "Microsoft YaHei",sans-serif;
  letter-spacing:.08em;
  color:#8d6974;
}
.trip-ticket-list .scrap-pass-main h3 {
  margin:0;
  font:750 clamp(19px,1.8vw,29px)/1.3 "Microsoft YaHei",sans-serif!important;
}
.trip-ticket-list .scrap-pass-main .scrap-pass-line {
  display:none;
}
.trip-ticket-list .scrap-pass-main .oe-ticket-gift,
.trip-ticket-list .scrap-pass-main .oe-ticket-note {
  font:400 12px/1.65 "Microsoft YaHei",sans-serif;
  overflow-wrap:anywhere;
}
.trip-ticket-list .scrap-pass aside {
  position:relative;
  z-index:1;
  display:flex!important;
  flex-direction:column!important;
  align-items:flex-end!important;
  justify-content:center!important;
  gap:9px;
  padding:18px 24px!important;
  border-left:1px dashed #b7acaa!important;
  min-width:0!important;
  max-width:none!important;
}
.trip-ticket-list .scrap-pass aside .oe-ticket-price {
  font:850 clamp(25px,2.2vw,38px)/1.15 Arial,"Microsoft YaHei",sans-serif!important;
  white-space:nowrap;
}
.trip-ticket-list .scrap-pass aside>span {
  font:600 11px/1.5 "Microsoft YaHei",sans-serif!important;
  letter-spacing:0;
}
.trip-ticket-list .ticket-actions {
  padding-top:16px!important;
}

@media(max-width:900px) {
  .trip-ticket-list .scrap-pass {
    grid-template-columns:minmax(0,1fr) 110px!important;
  }
  .trip-ticket-list .scrap-pass aside {
    padding:15px!important;
  }
}

@media(max-width:560px) {
  .trip-ticket-list {
    padding:14px!important;
  }
  .trip-ticket-list .scrap-pass {
    grid-template-columns:1fr!important;
  }
  .trip-ticket-list .scrap-pass aside {
    border-left:0!important;
    border-top:1px dashed #b7acaa!important;
    align-items:flex-start!important;
    padding:12px 19px!important;
  }
  .trip-ticket-list .scrap-pass-main {
    padding:18px!important;
  }
  .trip-site .trip-mobile-nav a {
    padding:10px 13px!important;
  }
  .trip-site .trip-mobile-nav a strong {
    font-size:14px!important;
  }
}
#event-introduction > .oe-editorial-rail > span {
  display:block;
  font-family:Arial,'Microsoft YaHei','PingFang SC',sans-serif;
  font-weight:900;
  line-height:1.05;
  font-size:34px!important;
  letter-spacing:-.04em;
  color:#303845;
}
#event-introduction > .oe-editorial-rail > small {
  display:block;
  margin-top:12px;
  font-family:'Courier New',monospace;
  font-weight:800;
  line-height:1.25;
  font-size:clamp(13px,1.2vw,16px)!important;
  letter-spacing:.16em;
  color:#5d7177;
}

/* The introduction is a real block immediately after the hero ticker,before NEWS. */
.trip-site #event-introduction {
  display:grid!important;
  visibility:visible!important;
  opacity:1!important;
}
.trip-site #event-introduction .trip-intro-copy p {
  display:block!important;
  visibility:visible!important;
}

/* Standalone event facts: placed above introduction,not overlaying the KV. */
.trip-site .trip-event-facts {
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  background:#455761;
  color:#fff;
  min-width:0;
}
.trip-site .trip-event-fact {
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:flex-start;
  gap:7px;
  padding:20px clamp(16px,2.6vw,44px);
  min-width:0;
  min-height:87px;
  border-right:1px solid #58666e;
}
.trip-site .trip-event-fact:last-child {
  border-right:0;
}
.trip-site .trip-event-fact span {
  font:800 12px/1.25 "Courier New",monospace;
  letter-spacing:.12em;
  color:#e5eeef;
}
.trip-site .trip-event-fact strong {
  font:750 clamp(14px,1.12vw,18px)/1.4 "Microsoft YaHei","PingFang SC",sans-serif;
  overflow-wrap:anywhere;
  max-width:100%;
}

@media(max-width:800px) {
  .trip-site .trip-event-facts {
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
  .trip-site .trip-event-fact {
    min-height:83px;
    border-bottom:1px solid #58666e;
    padding:15px 20px;
  }
}

@media(max-width:450px) {
  .trip-site .trip-event-facts {
    grid-template-columns:1fr;
  }
  .trip-site .trip-event-fact {
    min-height:65px;
    gap:4px;
    padding:11px 18px;
  }
}
.trip-site .trip-hero-copy[hidden] {
  display:none!important;
}

/* Home hero reference: full-bleed key art,centered single-line identity,no header metadata. */
body[data-oe-current-page="home"] .trip-site .trip-header,body:not([data-oe-current-page]) .trip-site .trip-header {
  position:absolute!important;
  top:0!important;
  left:0!important;
  right:0!important;
  display:block!important;
  min-height:0!important;
  height:0!important;
  padding:0!important;
  background:transparent!important;
  z-index:90!important;
  pointer-events:none;
}
body[data-oe-current-page="home"] .trip-site .trip-logo,body:not([data-oe-current-page]) .trip-site .trip-logo {
  position:absolute!important;
  left:50%!important;
  top:clamp(18px,2vw,36px)!important;
  transform:translateX(-50%)!important;
  display:block!important;
  width:max-content!important;
  max-width:calc(100vw - 240px)!important;
  padding:0!important;
  margin:0!important;
  text-align:center!important;
  background:none!important;
  border:0!important;
  color:#fff!important;
  text-shadow:0 1px 9px #1119!important;
  white-space:nowrap!important;
  pointer-events:auto;
}
body[data-oe-current-page="home"] .trip-logo b,body:not([data-oe-current-page]) .trip-logo b {
  display:block!important;
  font:800 clamp(15px,1.7vw,27px)/1.15 Arial,"Microsoft YaHei",sans-serif!important;
  white-space:nowrap!important;
  word-break:keep-all!important;
  letter-spacing:-.035em!important;
  max-width:100%!important;
  overflow:hidden!important;
  text-overflow:ellipsis!important;
}
body[data-oe-current-page="home"] .trip-site .trip-hero,body:not([data-oe-current-page]) .trip-site .trip-hero {
  display:block!important;
  position:relative!important;
  height:100svh!important;
  min-height:580px!important;
  padding:0!important;
  overflow:hidden!important;
  background:#aecbd0!important;
}
body[data-oe-current-page="home"] .trip-site .trip-hero-visual,body:not([data-oe-current-page]) .trip-site .trip-hero-visual {
  position:absolute!important;
  inset:0!important;
  width:100%!important;
  height:100%!important;
  min-height:0!important;
  padding:0!important;
  display:block!important;
  background:#b9d6d8!important;
}
body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv,body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv {
  position:absolute!important;
  inset:0!important;
  top:0!important;
  left:0!important;
  width:100%!important;
  height:100%!important;
  max-width:none!important;
  max-height:none!important;
  aspect-ratio:auto!important;
  background-size:cover!important;
  background-position:var(--oe-hero-focal-desktop,center)!important;
  background-repeat:no-repeat!important;
  background-color:#aabfc2!important;
  transform:none!important;
  box-shadow:none!important;
  border:0!important;
  border-radius:0!important;
  transition:none!important;
}
body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv:hover,body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv:hover {
  transform:none!important;
}
.trip-site .trip-news {
  min-height:0!important;
  align-content:stretch!important;
}
.trip-site .trip-news>header {
  min-height:0!important;
  padding-block:clamp(35px,4vw,60px)!important;
}
.trip-site .trip-news-columns {
  padding-block:18px!important;
}
.trip-site .trip-news .updates-list {
  min-height:0!important;
}
.trip-site .trip-news .scrap-update {
  min-height:112px!important;
  padding-block:16px!important;
}
.trip-site .trip-news .updates-list:empty {
  min-height:224px!important;
}
.trip-site #event-introduction {
  height:auto!important;
  padding-top:65px!important;
  padding-bottom:65px!important;
  align-items:center!important;
}
.trip-site #event-introduction .trip-intro-copy p {
  line-height:1.75!important;
}

@media(max-width:900px) {
  body[data-oe-current-page="home"] .trip-site .trip-hero,body:not([data-oe-current-page]) .trip-site .trip-hero {
    height:100svh!important;
    min-height:580px!important;
    padding:0!important;
    display:block!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-hero-visual,body:not([data-oe-current-page]) .trip-site .trip-hero-visual {
    position:absolute!important;
    inset:0!important;
    height:100%!important;
    padding:0!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv,body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv {
    position:absolute!important;
    inset:0!important;
    width:100%!important;
    height:100%!important;
    aspect-ratio:auto!important;
    box-shadow:none!important;
    background-size:cover!important;
    background-position:var(--oe-hero-focal-mobile,center)!important;
  }
  body[data-oe-current-page="home"] .trip-site .trip-logo,body:not([data-oe-current-page]) .trip-site .trip-logo {
    max-width:calc(100vw - 120px)!important;
    top:25px!important;
  }
  body[data-oe-current-page="home"] .trip-logo b,body:not([data-oe-current-page]) .trip-logo b {
    font-size:clamp(14px,3.3vw,23px)!important;
  }
  .trip-site .trip-news {
    grid-template-rows:auto auto auto!important;
  }
  .trip-site .trip-news>header {
    grid-row:1!important;
    min-height:135px!important;
  }
  .trip-site .trip-news-columns {
    grid-row:2!important;
  }
  .trip-site .trip-news .updates-list {
    grid-row:3!important;
  }
  .trip-site #event-introduction {
    padding-top:38px!important;
    padding-bottom:38px!important;
  }
}

/* Bind uploaded KV media: renderer writes these variables to .trip-hero. */
.trip-site .trip-hero-visual .kv {
  background-image:linear-gradient(90deg,rgba(15,26,38,.33),transparent 38%),linear-gradient(180deg,rgba(12,25,30,.28),transparent 28%),var(--oe-hero-image-desktop,none)!important;
}

@media(max-width:900px) {
  .trip-site .trip-hero-visual .kv {
    background-image:linear-gradient(180deg,rgba(12,25,30,.33),transparent 34%),var(--oe-hero-image-mobile,var(--oe-hero-image-desktop,none))!important;
  }
}

/* Chinese home readability and unified desktop left navigation */
.trip-site #event-introduction {
  min-height:0!important;
  padding-block:clamp(30px,3.2vw,50px)!important;
}
.trip-site .trip-intro-copy p {
  font-size:clamp(15px,1.2vw,19px)!important;
  line-height:1.7!important;
}
.trip-site .trip-news>header>b {
  font-family:"Microsoft YaHei","PingFang SC",sans-serif!important;
  letter-spacing:0!important;
  font-size:clamp(27px,2.6vw,48px)!important;
  line-height:1.2!important;
  overflow-wrap:anywhere;
}
.trip-site .trip-event-facts .trip-event-fact {
  min-width:0;
}
.trip-site .trip-event-facts [data-oe-field] {
  word-break:normal;
  overflow-wrap:anywhere;
}

@media(min-width:901px) {
  body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-header {
    position:relative!important;
    display:block!important;
    min-height:78px!important;
    height:78px!important;
    background:#293341!important;
    padding:0!important;
  }
  body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-logo {
    display:block!important;
    position:absolute!important;
    top:17px!important;
    left:270px!important;
    margin:0!important;
    padding:0!important;
    color:#fff!important;
    text-align:left;
  }
  body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-logo b {
    font:750 24px/1.3 "Microsoft YaHei",sans-serif!important;
  }
  body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-page,body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .custom-page-view {
    margin-left:228px!important;
    max-width:calc(100% - 228px)!important;
    box-sizing:border-box!important;
  }
}

@media(max-width:900px) {
  .trip-site .trip-news>header>b {
    font-size:38px!important;
  }
  .trip-site #event-introduction {
    padding-block:26px!important;
  }
}
.trip-site .trip-mobile-nav a[hidden] {
  display:none!important;
}

/* Four-field strip: date,city,venue and live event status */
.trip-site .trip-event-facts .trip-event-fact:last-child strong[data-oe-status] {
  font-size:clamp(15px,1.35vw,21px)!important;
}
.trip-site .trip-ticket-section {
  grid-template-columns:minmax(170px,23%) minmax(0,1fr)!important;
  min-height:0!important;
}
.trip-site .trip-ticket-list {
  padding:clamp(20px,2.2vw,36px)!important;
}
.trip-site .trip-ticket-list .ticket-grid {
  gap:14px!important;
  align-items:start!important;
}
.trip-site .trip-ticket-list .scrap-pass {
  width:100%!important;
  min-width:0!important;
  max-width:none!important;
  min-height:172px!important;
  height:auto!important;
  grid-template-columns:minmax(0,1fr) minmax(90px,19%) minmax(120px,19%)!important;
  align-self:start!important;
  margin:0!important;
  transform:none!important;
  border-radius:0!important;
}
.trip-site .trip-ticket-list .scrap-pass:nth-child(2n) {
  transform:none!important;
}
.trip-site .trip-ticket-list .scrap-pass-main {
  padding:21px 26px!important;
  gap:7px!important;
}
.trip-site .trip-ticket-list .scrap-pass aside {
  padding:17px 20px!important;
}
.trip-site .trip-ticket-list .scrap-pass-watermark {
  position:absolute!important;
  left:auto!important;
  right:15%!important;
  top:50%!important;
  width:128px!important;
  height:128px!important;
  border:2px solid #839e9280!important;
  border-radius:50%!important;
  transform:translate(50%,-50%) rotate(-13deg)!important;
  opacity:.28!important;
  display:flex!important;
  flex-direction:column!important;
  align-items:center!important;
  justify-content:center!important;
  color:#5b8175!important;
  pointer-events:none!important;
  z-index:0!important;
}
.trip-site .trip-ticket-list .scrap-pass-watermark::before,
.trip-site .trip-ticket-list .scrap-pass-watermark::after {
  content:none!important;
}

@media(max-width:900px) {
  .trip-site .trip-ticket-list .scrap-pass {
    grid-template-columns:minmax(0,1fr) 95px 125px!important;
  }
}

@media(max-width:560px) {
  .trip-site .trip-ticket-list .scrap-pass {
    grid-template-columns:minmax(0,1fr) 100px!important;
  }
  .trip-site .trip-ticket-list .scrap-pass-watermark {
    right:90px!important;
    width:96px!important;
    height:96px!important;
  }
  .trip-site .trip-ticket-list .scrap-pass aside {
    border-top:0!important;
    border-left:1px dashed #b7acaa!important;
    justify-content:center!important;
  }
}
.trip-site .trip-ticket-list .scrap-pass-watermark .stamp-svg {
  display:block;
  width:100%;
  height:100%;
  overflow:visible;
  color:#648678;
}
.trip-site .trip-ticket-list .scrap-pass-watermark {
  background:none!important;
}

/* Matched editorial rail across PICK UP / ADMISSION / DESTINATION */
.trip-site .trip-feature,
.trip-site .trip-ticket-section,
.trip-site .trip-map {
  display:grid!important;
  align-items:stretch!important;
  gap:0!important;
}
.trip-site .trip-feature>header,
.trip-site .trip-map-copy {
  display:flex!important;
  flex-direction:column!important;
  align-items:flex-start!important;
  justify-content:flex-start!important;
  gap:0!important;
}
.trip-site .trip-feature>header>span,
.trip-site .trip-map-copy>span {
  display:block!important;
  font:800 clamp(11px,.85vw,14px)/1.5 "Courier New",monospace!important;
  letter-spacing:.08em!important;
  color:inherit!important;
}
.trip-site .trip-feature>header>h2,
.trip-site .trip-map-copy>h2 {
  font:850 clamp(37px,3.3vw,58px)/1.13 "Microsoft YaHei","PingFang SC",sans-serif!important;
  letter-spacing:0!important;
  overflow-wrap:anywhere!important;
  margin:0!important;
  color:inherit!important;
}
.trip-site .trip-feature>header>h2 small,
.trip-site .trip-map-copy>h2 small {
  display:block!important;
  margin-top:13px!important;
  font:850 clamp(17px,1.4vw,24px)/1.25 Arial,sans-serif!important;
  letter-spacing:.015em!important;
  font-style:normal!important;
  color:inherit!important;
}
.trip-site .trip-feature>header {
  position:static!important;
  align-self:stretch!important;
}
.trip-site .trip-map-copy {
  min-height:0!important;
}
.trip-site .trip-feature>.featured-activity-grid,
.trip-site .trip-ticket-list,
.trip-site .trip-map-paper {
  min-width:0!important;
  align-self:start!important;
}
.trip-site .trip-event-fact [data-oe-field],
.trip-site .trip-event-fact [data-oe-status] {
  cursor:pointer!important;
}
.trip-site .trip-event-fact [data-oe-status]:hover {
  outline:2px solid #f3e45d;
  outline-offset:4px;
}

@media(max-width:900px) {
  .trip-site .trip-feature>header>span,
  .trip-site .trip-map-copy>span {
    margin-bottom:16px!important;
  }
}

/* Match feature title's visual baseline and English line behavior to TICKETS/VENUE MAP */
.trip-site .trip-feature>header>h2 {
  font:850 clamp(37px,3.3vw,58px)/1.13 "Microsoft YaHei","PingFang SC",sans-serif!important;
  margin:0!important;
}
.trip-site .trip-feature>header>h2 small {
  font:850 clamp(14px,1.2vw,21px)/1.25 Arial,sans-serif!important;
  overflow-wrap:normal!important;
  word-break:keep-all!important;
}

/* All three section rails use exactly the same column and inset. */
@media(min-width:901px) {
  .trip-site .trip-feature>header,
  .trip-site .trip-ticket-cover,
  .trip-site .trip-map-copy {
    padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)!important;
    min-height:0!important;
    height:auto!important;
  }
}
.trip-site .trip-feature>header {
  min-height:0!important;
  height:auto!important;
  max-height:none!important;
}
.trip-site .trip-feature>header>span,
.trip-site .trip-map-copy>span {
  margin:0 0 clamp(21px,2.8vw,44px)!important;
}
.trip-site .trip-feature>header>h2 small {
  white-space:nowrap!important;
}

/* One shared grid size for the three editorial rails,including nested map links */
.trip-site .trip-feature,
.trip-site .trip-ticket-section,
.trip-site .trip-map {
  grid-template-columns:minmax(250px,27%) minmax(0,1fr)!important;
}
.trip-site .trip-feature>header,
.trip-site .trip-map-copy {
  width:100%!important;
  min-width:0!important;
  max-width:none!important;
  box-sizing:border-box!important;
  padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)!important;
}
.trip-site .trip-map-copy .map-link-list {
  width:100%!important;
  max-width:100%!important;
  min-width:0!important;
}

@media(max-width:900px) {
  .trip-site .trip-feature,
  .trip-site .trip-ticket-section,
  .trip-site .trip-map {
    grid-template-columns:minmax(0,1fr)!important;
  }
}

/* Hero-local navigation: anchored beside KV,scrolls away with the home hero. */
@media(min-width:901px) {
  body[data-oe-current-page="home"] .trip-site .trip-nav,
body:not([data-oe-current-page]) .trip-site .trip-nav {
    position:absolute!important;
    left:clamp(22px,3.4vw,68px)!important;
    top:clamp(95px,14vh,175px)!important;
    bottom:auto!important;
    right:auto!important;
    z-index:95!important;
    height:auto!important;
    max-height:none!important;
    overflow:visible!important;
  }
}

/* Unified 27% editorial title rail for every standard homepage content block.
   Full-screen Hero,moving ribbon and four-column event facts retain their own layouts. */
@media(min-width:761px) {
  .trip-site {
    --oe-home-rail:minmax(250px,27%) minmax(0,1fr);
    --oe-home-rail-pad:clamp(34px,4vw,66px) clamp(24px,3vw,48px);
  }
  .trip-site #event-introduction,
  .trip-site .trip-news,
  .trip-site .trip-index,
  .trip-site .trip-feature,
  .trip-site .trip-ticket-section,
  .trip-site .trip-map {
    display:grid!important;
    grid-template-columns:var(--oe-home-rail)!important;
    column-gap:0!important;
    box-sizing:border-box!important;
  }
  .trip-site #event-introduction {
    grid-template-rows:auto!important;
    gap:0!important;
    padding:0!important;
    min-height:0!important;
  }
  .trip-site #event-introduction>aside {
    grid-column:1!important;
    grid-row:1!important;
    align-self:stretch!important;
    padding:var(--oe-home-rail-pad)!important;
    box-sizing:border-box!important;
    border-right:1px solid #c9d0cb!important;
    border-bottom:0!important;
  }
  .trip-site #event-introduction .trip-intro-copy {
    grid-column:2!important;
    grid-row:1!important;
    align-self:center!important;
    padding:var(--oe-home-rail-pad)!important;
    box-sizing:border-box!important;
  }
  .trip-site .trip-news {
    grid-template-rows:auto 1fr!important;
    min-height:0!important;
  }
  .trip-site .trip-news>header {
    grid-column:1!important;
    grid-row:1 / span 2!important;
    align-self:stretch!important;
    box-sizing:border-box!important;
    padding:var(--oe-home-rail-pad)!important;
    min-width:0!important;
  }
  .trip-site .trip-news-columns {
    grid-column:2!important;
    grid-row:1!important;
    min-width:0!important;
  }
  .trip-site .trip-news .updates-list {
    grid-column:2!important;
    grid-row:2!important;
    min-width:0!important;
  }
  .trip-site .trip-index {
    grid-template-rows:auto!important;
  }
  .trip-site .trip-index>header {
    grid-column:1!important;
    grid-row:1!important;
    align-self:stretch!important;
    box-sizing:border-box!important;
    padding:var(--oe-home-rail-pad)!important;
    min-width:0!important;
  }
  .trip-site .trip-index>.quick-grid {
    grid-column:2!important;
    grid-row:1!important;
    min-width:0!important;
  }
  .trip-site .trip-feature>header,
  .trip-site .trip-ticket-cover,
  .trip-site .trip-map-copy {
    padding:var(--oe-home-rail-pad)!important;
  }
}

/* Mobile retains vertical stacking across all sections. */
@media(max-width:760px) {
  .trip-site #event-introduction,
  .trip-site .trip-news,
  .trip-site .trip-index,
  .trip-site .trip-feature,
  .trip-site .trip-ticket-section,
  .trip-site .trip-map {
    grid-template-columns:minmax(0,1fr)!important;
  }
  .trip-site #event-introduction>aside,
  .trip-site #event-introduction .trip-intro-copy {
    grid-column:1!important;
    padding:25px 23px!important;
  }
  .trip-site #event-introduction>aside {
    border-right:0!important;
  }
}

/* Studio frame often lies between 761–900 CSS px: override old mobile single-column rules there. */
@media(min-width:761px) and (max-width:900px) {
  .trip-site #event-introduction,
  .trip-site .trip-news,
  .trip-site .trip-index,
  .trip-site .trip-feature,
  .trip-site .trip-ticket-section,
  .trip-site .trip-map {
    display:grid!important;
    grid-template-columns:minmax(200px,27%) minmax(0,1fr)!important;
    gap:0!important;
  }
  .trip-site #event-introduction {
    padding:0!important;
  }
  .trip-site #event-introduction>aside,
  .trip-site #event-introduction .trip-intro-copy {
    padding:34px 20px!important;
    border-bottom:0!important;
  }
  .trip-site #event-introduction>aside {
    border-right:1px solid #c9d0cb!important;
  }
  .trip-site .trip-news>header {
    grid-column:1!important;
    grid-row:1 / span 2!important;
    min-height:0!important;
  }
  .trip-site .trip-news-columns {
    display:grid!important;
    grid-column:2!important;
    grid-row:1!important;
  }
  .trip-site .trip-news .updates-list {
    grid-column:2!important;
    grid-row:2!important;
  }
  .trip-site .trip-index>header {
    grid-column:1!important;
    grid-row:1!important;
    border-bottom:0!important;
  }
  .trip-site .trip-index .quick-grid {
    grid-column:2!important;
    grid-row:1!important;
  }
  .trip-site .trip-feature>header,
  .trip-site .trip-ticket-cover,
  .trip-site .trip-map-copy {
    padding:34px 20px!important;
    width:100%!important;
  }
  .trip-site .trip-feature>.featured-activity-grid,
  .trip-site .trip-ticket-list,
  .trip-site .trip-map-paper {
    grid-column:2!important;
    min-width:0!important;
  }
}

/* Shared structural rail: every homepage editorial section uses the exact feature
   layout instead of separate widths inherited from legacy section CSS. */
@media(min-width:761px) {
  .trip-site .oe-editorial-section {
    display:grid!important;
    grid-template-columns:minmax(0,27%) minmax(0,73%)!important;
    column-gap:0!important;
    row-gap:0!important;
    width:100%!important;
    min-width:0!important;
    margin-inline:0!important;
    box-sizing:border-box!important;
  }
  .trip-site .oe-editorial-section>.oe-editorial-rail {
    grid-column:1!important;
    grid-row:1!important;
    width:100%!important;
    min-width:0!important;
    max-width:none!important;
    box-sizing:border-box!important;
    margin:0!important;
    align-self:stretch!important;
    padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)!important;
  }
  .trip-site .trip-news.oe-editorial-section>.oe-editorial-rail {
    grid-row:1 / span 2!important;
  }
  .trip-site .trip-news.oe-editorial-section>.trip-news-columns {
    grid-column:2!important;
    grid-row:1!important;
  }
  .trip-site .trip-news.oe-editorial-section>.updates-list {
    grid-column:2!important;
    grid-row:2!important;
  }
  .trip-site .trip-intro.oe-editorial-section>.trip-intro-copy {
    grid-column:2!important;
    grid-row:1!important;
    margin:0!important;
    min-width:0!important;
  }
  .trip-site .trip-index.oe-editorial-section>.quick-grid,
  .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid,
  .trip-site .trip-ticket-section.oe-editorial-section>.trip-ticket-list,
  .trip-site .trip-map.oe-editorial-section>.trip-map-paper {
    grid-column:2!important;
    grid-row:1!important;
    min-width:0!important;
    margin:0!important;
  }
}

@media(max-width:760px) {
  .trip-site .oe-editorial-section {
    display:grid!important;
    grid-template-columns:minmax(0,1fr)!important;
  }
  .trip-site .oe-editorial-section>.oe-editorial-rail {
    grid-column:1!important;
    grid-row:auto!important;
    min-width:0!important;
  }
}

/* Browser-measured regression fix: legacy .trip-feature has 6vw horizontal
   padding,shifting its entire 27% rail by 87px at 1450px viewport. */
@media(min-width:761px) {
  .trip-site .oe-editorial-section {
    padding:0!important;
    gap:0!important;
    margin-left:0!important;
    margin-right:0!important;
  }
  .trip-site .trip-feature.oe-editorial-section {
    padding:0!important;
    gap:0!important;
  }
}

/* Venue map: content-sized section with symmetrical image top/bottom inset. */
.trip-site .trip-map.oe-editorial-section {
  min-height:0!important;
  height:auto!important;
  align-items:stretch!important;
  grid-auto-rows:auto!important;
  padding-block:0!important;
}
.trip-site .trip-map.oe-editorial-section>.trip-map-paper {
  align-self:stretch!important;
  height:auto!important;
  min-height:0!important;
  box-sizing:border-box!important;
}
.trip-site .trip-map.oe-editorial-section>.trip-map-copy {
  align-self:stretch!important;
  min-height:0!important;
}

/* Community typography: one cropped word at each edge,no repeated LINK wallpaper. */
.trip-site .trip-community {
  padding:clamp(34px,4vw,56px) 2.5vw clamp(34px,4vw,56px);
  min-height:0;
  overflow:hidden;
}
.trip-site .trip-social-wallpaper {
  position:absolute!important;
  inset:0!important;
  z-index:0!important;
  width:100%!important;
  height:100%!important;
  overflow:hidden!important;
  pointer-events:none!important;
  opacity:.72!important;
  font-size:inherit!important;
  line-height:normal!important;
  letter-spacing:normal!important;
  word-break:normal!important;
}
.trip-site .trip-social-wallpaper span {
  position:absolute;
  left:-.04em;
  display:block;
  white-space:nowrap;
  font:900 clamp(160px,24vw,385px)/1 Arial,Helvetica,sans-serif;
  letter-spacing:-.075em;
  color:#c8ff5a;
  user-select:none;
}
.trip-site .trip-community>header {
  z-index:2;
  margin:0 0 clamp(8px,1.5vw,22px);
}
.trip-site .trip-community .community {
  padding:clamp(18px,2.5vw,35px) 3vw clamp(18px,2.5vw,35px)!important;
}

/* Small interaction polish without moving cards until visitors engage. */
@media(prefers-reduced-motion:no-preference) {
  .trip-site .trip-community .scrap-social {
    transition:transform .45s cubic-bezier(.2,.8,.2,1),filter .35s ease;
  }
  .trip-site .trip-community .scrap-social:hover {
    filter:brightness(1.035);
    z-index:5;
  }
  .trip-site .trip-community .scrap-social-stamp {
    transition:transform .3s ease;
  }
  .trip-site .trip-community .scrap-social:hover .scrap-social-stamp {
    transform:translate(3px,-4px) rotate(12deg);
  }
  .trip-site .trip-community>header h2 i {
    display:inline-block;
    animation:oe-community-arrow 2.8s ease-in-out infinite;
  }
  @keyframes oe-community-arrow {
    0%,
    100% {
      transform:translate(0,0);
    }
    50% {
      transform:translate(5px,-5px);
    }
  }
}

@media(max-width:760px) {
  .trip-site .trip-community {
    padding:34px 12px 38px;
  }
  .trip-site .trip-social-wallpaper span {
    font-size:clamp(110px,33vw,195px);
  }
  .trip-site .trip-community .community {
    padding:16px 2vw 22px!important;
  }
}

@media(prefers-reduced-motion:reduce) {
  .trip-site .trip-community>header h2 i {
    animation:none;
  }
  .trip-site .trip-community .scrap-social,
  .trip-site .trip-community .scrap-social-stamp {
    transition:none!important;
  }
}

@media(max-width:900px) {
  html.oe-edit .trip-mobile-nav {
    display:none!important;
  }
}
`;