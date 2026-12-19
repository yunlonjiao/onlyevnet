/* 02 components styles. Keep source order when editing. */
const scope = 'html[data-oe-template="02-scrapbook"]';
export const componentsStyle = `/* 8.40.1: content comfort & 18TRIP MUSIC-style activity posters */
#booths .booth-directory-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,410px),1fr));gap:22px}#booths .scrap-booth{grid-template-columns:76px minmax(0,1fr);gap:18px;padding:24px 24px 25px 48px;min-height:250px;background:#fbfaf6}#booths .scrap-booth-pin{width:31px;font-size:11px;letter-spacing:.08em}#booths .scrap-booth .booth-logo{width:76px;height:76px;flex-shrink:0}#booths .scrap-booth>div:last-child{min-width:0}#booths .scrap-booth h3{margin:9px 0 12px;font:650 clamp(22px,2vw,33px)/1.35 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0;overflow-wrap:anywhere}#booths .scrap-booth small{font:400 13px/1.55 "Microsoft YaHei","PingFang SC",sans-serif;overflow-wrap:anywhere}#booths .scrap-booth p{font:400 13px/1.7 "Microsoft YaHei","PingFang SC",sans-serif;margin:0;overflow-wrap:anywhere}#booths .scrap-booth footer{margin-top:20px;gap:10px}#booths .scrap-booth footer button{font:700 12px/1.35 "Microsoft YaHei",sans-serif;padding:8px 12px;white-space:normal}
${scope} #guests .guest-grid{padding-bottom:20px}
${scope} .trip-feature .featured-activity-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;background:#fff;border:1px solid #b6bcc2}
${scope} .trip-feature .scrap-activity{display:flex;flex-direction:column;align-items:stretch;min-width:0;border:0;border-right:1px solid #b6bcc2;border-bottom:1px solid #b6bcc2;box-shadow:none;background:#fff;padding:clamp(20px,3vw,44px);gap:0}
${scope} .trip-feature .scrap-activity-photo{display:flex;align-items:center;justify-content:center;width:100%;height:auto;min-height:0;aspect-ratio:1;background:#f6f6f1;overflow:hidden;border:1px solid #d0d4d1}
${scope} .trip-feature .scrap-activity-photo img{display:block;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;object-position:center}
.trip-feature .scrap-activity-photo [data-oe-image],.trip-feature .scrap-activity-photo .activity-feature-media,.trip-feature .scrap-activity-photo button{display:flex;align-items:center;justify-content:center}
${scope} .trip-feature .scrap-activity-photo [data-oe-image],${scope} .trip-feature .scrap-activity-photo .activity-feature-media,${scope} .trip-feature .scrap-activity-photo button{width:100%;height:100%;min-width:0;max-width:100%;min-height:0;max-height:100%;overflow:hidden;border-radius:0}
${scope} .trip-feature .scrap-activity-photo .activity-feature-media img{width:100%;height:100%;object-fit:cover}
.trip-feature .scrap-activity-note{display:flex;flex-direction:column;align-items:flex-start;gap:9px}
${scope} .trip-feature .scrap-activity-note{padding:22px 0 0}
${scope} .trip-feature .scrap-activity-note>span{font:800 12px/1.45 monospace;letter-spacing:.12em;color:#303948}
.trip-feature .scrap-activity-note h3{overflow-wrap:anywhere}
${scope} .trip-feature .scrap-activity-note h3{font:600 clamp(24px,2.5vw,41px)/1.25 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0;margin:8px 0}
${scope} .trip-feature .scrap-activity-note small{font:700 12px/1.5 "Microsoft YaHei",sans-serif}
${scope} .trip-feature .scrap-activity-note p{font:400 14px/1.8 "Microsoft YaHei",sans-serif;color:#414950}
@media(max-width:950px){
${scope} .trip-feature .featured-activity-grid{grid-template-columns:1fr}
${scope} .trip-feature .scrap-activity{padding:22px}
}@media(max-width:600px){#booths .booth-directory-grid{grid-template-columns:1fr}#booths .scrap-booth{grid-template-columns:70px minmax(0,1fr);padding:18px 14px 20px 42px;gap:12px}#booths .scrap-booth .booth-logo{width:70px;height:70px}#booths .scrap-booth h3{font-size:24px}}/* Real CMS mounts: 18TRIP MUSIC-inspired two-column artwork sheets */
${scope} .trip-feature .featured-activity-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;align-items:stretch;max-width:none}
${scope} .trip-feature .featured-activity-card{display:flex;flex-direction:column;min-width:0;width:100%;padding:clamp(16px,2.5vw,38px);border:1px solid #bec6c8;border-radius:0;box-shadow:none;transform:none;background:#fff;gap:22px}
${scope} .trip-feature .featured-activity-card:nth-child(even){border-left:0}
${scope} .trip-feature .featured-activity-media{display:block;position:relative;width:100%;aspect-ratio:1;min-height:0;height:auto;overflow:hidden;border-radius:0;background:#d2ff68}
${scope} .trip-feature .featured-activity-media img{display:block;width:100%;height:100%;position:absolute;inset:0;object-fit:cover;object-position:center;border-radius:0}
${scope} .trip-feature .featured-activity-copy{display:flex;flex-direction:column;gap:10px;padding:0;min-width:0}
${scope} .trip-feature .featured-activity-copy h3{margin:0;font:700 clamp(21px,2.4vw,39px)/1.35 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0;overflow-wrap:anywhere}
${scope} .trip-feature .featured-activity-copy small,${scope} .trip-feature .featured-activity-copy p{font:400 13px/1.8 "Microsoft YaHei",sans-serif;margin:0}
#activities .activity-project-list{border-top:1px solid #c2c8c8;border-left:1px solid #c2c8c8;min-width:0}#activities .activity-project-list .scrap-activity{display:flex;flex-direction:column;min-width:0;gap:0;padding:clamp(18px,2.7vw,45px);border:0;border-right:1px solid #c2c8c8;border-bottom:1px solid #c2c8c8;background:#fff}#activities .activity-project-list .scrap-activity-photo{display:flex;align-items:center;justify-content:center;aspect-ratio:1;width:100%;min-height:0;height:auto;background:#f3f4ee;overflow:hidden;position:relative}#activities .activity-project-list .activity-feature-media{position:absolute;inset:0;width:100%;height:100%;min-width:0;min-height:0;border:0;border-radius:0;display:flex;align-items:center;justify-content:center;background:#f0f0ed;padding:0}#activities .activity-project-list .activity-feature-media img{width:100%;height:100%;display:block;object-fit:cover;object-position:center;border-radius:0}#activities .activity-project-list .scrap-activity-note{width:100%;min-width:0;padding:26px 0 0}#activities .activity-project-list .scrap-activity-note h3{font:700 clamp(23px,2.6vw,40px)/1.12 "Microsoft YaHei",sans-serif;letter-spacing:0;margin:12px 0}#activities .activity-project-list .scrap-activity-note p{font:400 14px/1.85 "Microsoft YaHei",sans-serif}@media(max-width:1100px){.trip-feature .featured-activity-grid{grid-template-columns:1fr}
${scope} .trip-feature .featured-activity-card:nth-child(even){border-left:1px solid #bec6c8}
}/* 8.40.11 — remove repetitive design-copy,bilingual nav and spacious ticket geometry */
${scope} .trip-site .trip-intro[hidden],${scope} .trip-site .trip-transition[hidden]{display:none}
${scope} .trip-logo small{display:none}
.trip-site .trip-mobile-nav a{flex-direction:column;align-items:flex-start;gap:3px;white-space:nowrap;min-width:0}
${scope} .trip-site .trip-mobile-nav a{display:flex}
${scope} .trip-site .trip-mobile-nav a small{display:none}
${scope} .trip-site .trip-mobile-nav a strong{font:750 clamp(15px,1.3vw,21px)/1.2 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0}
.trip-site .trip-mobile-nav a em{opacity:.72;font-style:normal}
${scope} .trip-site .trip-mobile-nav a em{font:650 10px/1.25 "Courier New",monospace;letter-spacing:.12em}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo small{display:none}
${scope} .trip-feature .featured-activity-grid{align-items:start}
${scope} .trip-feature .featured-activity-card{height:auto;min-height:0;align-self:start}
${scope} .trip-feature .featured-activity-media{max-height:300px;aspect-ratio:4/3;flex:0 0 auto}
${scope} .trip-feature .featured-activity-media img{object-fit:contain;background:#f3f5f1}
${scope} .trip-feature .featured-activity-copy{gap:8px}
${scope} .trip-ticket-section{grid-template-columns:minmax(190px,31%) minmax(0,1fr);min-width:0}
${scope} .trip-ticket-list{min-width:0;padding:clamp(20px,3vw,50px)}
.trip-ticket-list .ticket-grid{min-width:0}
${scope} .trip-ticket-list .ticket-grid{display:grid;gap:16px}
.trip-ticket-list .scrap-pass{position:relative}
${scope} .trip-ticket-list .scrap-pass{display:grid;grid-template-columns:minmax(0,1fr) minmax(95px,23%) minmax(110px,22%);gap:0;min-width:0;min-height:166px;border:1px solid #b7acaa;background:#fffdf8;overflow:hidden;box-shadow:none}
.trip-ticket-list .scrap-pass-watermark{position:absolute;right:18%;top:0;font:900 180px/1 sans-serif;color:#e8f7df;opacity:.7;pointer-events:none}.trip-ticket-list .scrap-pass-main{position:relative;z-index:1;flex-direction:column;justify-content:center;gap:9px}
${scope} .trip-ticket-list .scrap-pass-main{display:flex;padding:24px;min-width:0}
.trip-ticket-list .scrap-pass-label{font:750 10px/1.5 "Microsoft YaHei",sans-serif;letter-spacing:.08em;color:#8d6974}.trip-ticket-list .scrap-pass-main h3{margin:0}
${scope} .trip-ticket-list .scrap-pass-main h3{font:750 clamp(19px,1.8vw,29px)/1.3 "Microsoft YaHei",sans-serif}
.trip-ticket-list .scrap-pass-main .scrap-pass-line{display:none}.trip-ticket-list .scrap-pass-main .oe-ticket-gift,.trip-ticket-list .scrap-pass-main .oe-ticket-note{font:400 12px/1.65 "Microsoft YaHei",sans-serif;overflow-wrap:anywhere}.trip-ticket-list .scrap-pass aside{position:relative;z-index:1;gap:9px}
${scope} .trip-ticket-list .scrap-pass aside{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;padding:18px 24px;border-left:1px dashed #b7acaa;min-width:0;max-width:none}
.trip-ticket-list .scrap-pass aside .oe-ticket-price{white-space:nowrap}
${scope} .trip-ticket-list .scrap-pass aside .oe-ticket-price{font:850 clamp(25px,2.2vw,38px)/1.15 Arial,"Microsoft YaHei",sans-serif}
.trip-ticket-list .scrap-pass aside>span{letter-spacing:0}
${scope} .trip-ticket-list .scrap-pass aside>span{font:600 11px/1.5 "Microsoft YaHei",sans-serif}
${scope} .trip-ticket-list .ticket-actions{padding-top:16px}
@media(max-width:900px){
${scope} .trip-ticket-section{grid-template-columns:1fr}
${scope} .trip-ticket-list .scrap-pass{grid-template-columns:minmax(0,1fr) 110px}
${scope} .trip-ticket-list .scrap-pass aside{padding:15px}
${scope} .trip-feature .featured-activity-media{max-height:260px}
}@media(max-width:560px){
${scope} .trip-ticket-list{padding:14px}
${scope} .trip-ticket-list .scrap-pass{grid-template-columns:1fr}
${scope} .trip-ticket-list .scrap-pass aside{border-left:0;border-top:1px dashed #b7acaa;align-items:flex-start;padding:12px 19px}
${scope} .trip-ticket-list .scrap-pass-main{padding:18px}
${scope} .trip-site .trip-mobile-nav a{padding:10px 13px}
${scope} .trip-site .trip-mobile-nav a strong{font-size:14px}
}/* The introduction is a real block immediately after the hero ticker,before NEWS. */
${scope} .trip-site #event-introduction{display:grid;visibility:visible;opacity:1}
${scope} .trip-site #event-introduction .trip-intro-copy p{display:block;visibility:visible}
/* Standalone event facts: placed above introduction,not overlaying the KV. */
.trip-site .trip-event-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:#455761;color:#fff;min-width:0;border-top:3px solid #c5d3d4}.trip-site .trip-event-fact{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:7px;padding:20px clamp(16px,2.6vw,44px);min-width:0;min-height:87px;border-right:1px solid #58666e}.trip-site .trip-event-fact:last-child{border-right:0}.trip-site .trip-event-fact span{font:800 12px/1.25 "Courier New",monospace;letter-spacing:.12em;color:#e5eeef}.trip-site .trip-event-fact strong{font:750 clamp(14px,1.12vw,18px)/1.4 "Microsoft YaHei","PingFang SC",sans-serif;overflow-wrap:anywhere;max-width:100%}@media(max-width:800px){.trip-site .trip-event-facts{grid-template-columns:repeat(2,minmax(0,1fr))}.trip-site .trip-event-fact{min-height:83px;border-bottom:1px solid #58666e;padding:15px 20px}}@media(max-width:450px){.trip-site .trip-event-facts{grid-template-columns:1fr}.trip-site .trip-event-fact{min-height:65px;gap:4px;padding:11px 18px}}
/* Home hero reference: full-bleed key art,centered single-line identity,no header metadata. */
body[data-oe-current-page="home"] .trip-site .trip-header,body:not([data-oe-current-page]) .trip-site .trip-header{pointer-events:none}
${scope} body[data-oe-current-page="home"] .trip-site .trip-header,${scope} body:not([data-oe-current-page]) .trip-site .trip-header{position:absolute;top:0;left:0;right:0;display:block;min-height:0;height:0;padding:0;background:transparent;z-index:90}
body[data-oe-current-page="home"] .trip-site .trip-logo,body:not([data-oe-current-page]) .trip-site .trip-logo{pointer-events:auto}
${scope} body[data-oe-current-page="home"] .trip-site .trip-logo,${scope} body:not([data-oe-current-page]) .trip-site .trip-logo{position:absolute;left:50%;top:clamp(18px,2vw,36px);transform:translateX(-50%);display:block;width:max-content;max-width:calc(100vw - 240px);padding:0;margin:0;text-align:center;background:none;border:0;color:#fff;white-space:nowrap}
${scope} body[data-oe-current-page="home"] .trip-logo b,${scope} body:not([data-oe-current-page]) .trip-logo b{display:block;font:800 clamp(15px,1.7vw,27px)/1.15 Arial,"Microsoft YaHei",sans-serif;white-space:nowrap;word-break:keep-all;letter-spacing:-.035em;max-width:100%;overflow:hidden;text-overflow:ellipsis}
${scope} body[data-oe-current-page="home"] .trip-site .trip-hero,${scope} body:not([data-oe-current-page]) .trip-site .trip-hero{display:block;position:relative;height:100svh;min-height:580px;padding:0;overflow:hidden;background:#aecbd0}
${scope} body[data-oe-current-page="home"] .trip-site .trip-hero-visual,${scope} body:not([data-oe-current-page]) .trip-site .trip-hero-visual{position:absolute;inset:0;width:100%;height:100%;min-height:0;padding:0;display:block;background:#b9d6d8}
${scope} body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv,${scope} body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv{position:absolute;inset:0;top:0;left:0;width:100%;height:100%;max-width:none;max-height:none;aspect-ratio:auto;background-size:cover;background-position:var(--oe-hero-focal-desktop,center);background-repeat:no-repeat;background-color:#aabfc2;transform:none;box-shadow:none;border:0;border-radius:0;transition:none}
${scope} body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv:hover,${scope} body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv:hover{transform:none}
${scope} .trip-site .trip-news{min-height:0;grid-template-rows:auto auto;align-content:stretch}
${scope} .trip-site .trip-news>header{min-height:0;grid-row:1 / 3;padding-block:clamp(35px,4vw,60px)}
${scope} .trip-site .trip-news-columns{grid-row:1;padding-block:18px}
${scope} .trip-site .trip-news .updates-list{grid-row:2;min-height:0}
${scope} .trip-site .trip-news .scrap-update{min-height:112px;padding-block:16px}
${scope} .trip-site .trip-news .updates-list:empty{min-height:224px}
${scope} .trip-site #event-introduction{min-height:265px;height:auto;padding-top:65px;padding-bottom:65px;align-items:center}
${scope} .trip-site #event-introduction .trip-intro-copy p{line-height:1.75}
@media(max-width:900px){
${scope} body[data-oe-current-page="home"] .trip-site .trip-hero,${scope} body:not([data-oe-current-page]) .trip-site .trip-hero{height:100svh;min-height:580px;padding:0;display:block}
${scope} body[data-oe-current-page="home"] .trip-site .trip-hero-visual,${scope} body:not([data-oe-current-page]) .trip-site .trip-hero-visual{position:absolute;inset:0;height:100%;padding:0}
${scope} body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv,${scope} body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;box-shadow:none;background-size:cover;background-position:var(--oe-hero-focal-mobile,center)}
${scope} body[data-oe-current-page="home"] .trip-site .trip-logo,${scope} body:not([data-oe-current-page]) .trip-site .trip-logo{max-width:calc(100vw - 120px);top:25px}
${scope} body[data-oe-current-page="home"] .trip-logo b,${scope} body:not([data-oe-current-page]) .trip-logo b{font-size:clamp(14px,3.3vw,23px)}
${scope} .trip-site .trip-news{grid-template-rows:auto auto auto}
${scope} .trip-site .trip-news>header{grid-row:1;min-height:135px}
${scope} .trip-site .trip-news-columns{grid-row:2}
${scope} .trip-site .trip-news .updates-list{grid-row:3}
${scope} .trip-site #event-introduction{min-height:235px;padding-top:38px;padding-bottom:38px}
}/* Bind uploaded KV media: renderer writes these variables to .trip-hero. */
${scope} .trip-site .trip-hero-visual .kv{background-image:linear-gradient(90deg,rgba(15,26,38,.33),transparent 38%),linear-gradient(180deg,rgba(12,25,30,.28),transparent 28%),var(--oe-hero-image-desktop,none)}
@media(max-width:900px){
${scope} .trip-site .trip-hero-visual .kv{background-image:linear-gradient(180deg,rgba(12,25,30,.33),transparent 34%),var(--oe-hero-image-mobile,var(--oe-hero-image-desktop,none))}
}/* Chinese home readability and unified desktop left navigation */
${scope} .trip-site #event-introduction{min-height:0;padding-block:clamp(30px,3.2vw,50px)}
${scope} .trip-site .trip-intro-copy p{font-size:clamp(15px,1.2vw,19px);line-height:1.7}
.trip-site .trip-news>header>b{overflow-wrap:anywhere}
${scope} .trip-site .trip-news>header>b{font-family:"Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0;font-size:clamp(27px,2.6vw,48px);line-height:1.2}
.trip-site .trip-event-facts .trip-event-fact{min-width:0}.trip-site .trip-event-facts [data-oe-field]{word-break:normal;overflow-wrap:anywhere}@media(min-width:901px){
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-header{position:relative;display:block;min-height:78px;height:78px;background:#293341;padding:0}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-logo{text-align:left}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-logo{display:block;position:absolute;top:17px;left:270px;margin:0;padding:0;color:#fff}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-logo b{font:750 24px/1.3 "Microsoft YaHei",sans-serif}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-page,${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .custom-page-view{margin-left:228px;max-width:calc(100% - 228px);box-sizing:border-box}
}@media(max-width:900px){
${scope} .trip-site .trip-news>header>b{font-size:38px}
${scope} .trip-site #event-introduction{padding-block:26px}
}
${scope} .trip-site .trip-mobile-nav a[hidden]{display:none}
/* Four-field strip: date,city,venue and live event status */
.trip-site .trip-ticket-section{align-items:stretch}
${scope} .trip-site .trip-ticket-section{grid-template-columns:minmax(170px,23%) minmax(0,1fr);min-height:0}
${scope} .trip-site .trip-ticket-list{padding:clamp(20px,2.2vw,36px)}
${scope} .trip-site .trip-ticket-list .ticket-grid{gap:14px;align-items:start}
${scope} .trip-site .trip-ticket-list .scrap-pass{width:100%;min-width:0;max-width:none;min-height:172px;height:auto;grid-template-columns:minmax(0,1fr) minmax(90px,19%) minmax(120px,19%);align-self:start;margin:0;transform:none;border-radius:0}
${scope} .trip-site .trip-ticket-list .scrap-pass:nth-child(2n){transform:none}
${scope} .trip-site .trip-ticket-list .scrap-pass-main{padding:21px 26px;gap:7px}
${scope} .trip-site .trip-ticket-list .scrap-pass aside{padding:17px 20px}
${scope} .trip-site .trip-ticket-list .scrap-pass-watermark{position:absolute;left:auto;right:15%;top:50%;width:128px;height:128px;border:2px solid #839e9280;border-radius:50%;transform:translate(50%,-50%) rotate(-13deg);opacity:.28;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#5b8175;background:none;pointer-events:none;z-index:0}
${scope} .trip-site .trip-ticket-list .scrap-pass-watermark::before,${scope} .trip-site .trip-ticket-list .scrap-pass-watermark::after{content:none}
@media(max-width:900px){
${scope} .trip-site .trip-ticket-section{grid-template-columns:1fr}
${scope} .trip-site .trip-ticket-list .scrap-pass{grid-template-columns:minmax(0,1fr) 95px 125px}
}@media(max-width:560px){
${scope} .trip-site .trip-ticket-list .scrap-pass{grid-template-columns:minmax(0,1fr) 100px}
${scope} .trip-site .trip-ticket-list .scrap-pass-watermark{right:90px;width:96px;height:96px}
${scope} .trip-site .trip-ticket-list .scrap-pass aside{border-top:0;border-left:1px dashed #b7acaa;justify-content:center}
}.trip-site .trip-ticket-list .scrap-pass-watermark .stamp-svg{display:block;width:100%;height:100%;overflow:visible;color:#648678}
${scope} .trip-site .trip-ticket-list .scrap-pass-watermark{background:none}
/* Matched editorial rail across PICK UP / ADMISSION / DESTINATION */
${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{display:grid;grid-template-columns:minmax(215px,27%) minmax(0,1fr);align-items:stretch;gap:0}
${scope} .trip-site .trip-feature>header,${scope} .trip-site .trip-map-copy{min-width:0;padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px);display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:0;box-sizing:border-box}
${scope} .trip-site .trip-feature>header>span,${scope} .trip-site .trip-map-copy>span{display:block;font:800 clamp(11px,.85vw,14px)/1.5 "Courier New",monospace;letter-spacing:.08em;margin:0 0 clamp(21px,2.8vw,44px);color:inherit}
${scope} .trip-site .trip-feature>header>h2,${scope} .trip-site .trip-map-copy>h2{font:850 clamp(37px,3.3vw,58px)/1.13 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0;overflow-wrap:anywhere;margin:0;color:inherit}
${scope} .trip-site .trip-feature>header>h2 small,${scope} .trip-site .trip-map-copy>h2 small{display:block;margin-top:13px;font:850 clamp(17px,1.4vw,24px)/1.25 Arial,sans-serif;letter-spacing:.015em;font-style:normal;color:inherit}
${scope} .trip-site .trip-feature>header{position:static;align-self:stretch}
${scope} .trip-site .trip-map-copy{min-height:0}
${scope} .trip-site .trip-feature>.featured-activity-grid,${scope} .trip-site .trip-ticket-list,${scope} .trip-site .trip-map-paper{min-width:0;align-self:start}
${scope} .trip-site .trip-event-fact [data-oe-field],${scope} .trip-site .trip-event-fact [data-oe-status]{cursor:pointer}
.trip-site .trip-event-fact [data-oe-status]:hover{outline:2px solid #f3e45d;outline-offset:4px}@media(max-width:900px){
${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{grid-template-columns:1fr}
${scope} .trip-site .trip-feature>header,${scope} .trip-site .trip-map-copy{padding:32px 23px}
${scope} .trip-site .trip-feature>header>span,${scope} .trip-site .trip-map-copy>span{margin-bottom:16px}
}/* Match feature title's visual baseline and English line behavior to TICKETS/VENUE MAP */
${scope} .trip-site .trip-feature>header>h2{font:850 clamp(37px,3.3vw,58px)/1.13 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0;margin:0}
${scope} .trip-site .trip-feature>header>h2 small{font:850 clamp(14px,1.2vw,21px)/1.25 Arial,sans-serif;letter-spacing:-.035em;margin-top:13px;white-space:nowrap;overflow-wrap:normal;word-break:keep-all}
/* All three section rails use exactly the same column and inset. */
@media(min-width:901px){
${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{grid-template-columns:minmax(250px,27%) minmax(0,1fr)}
${scope} .trip-site .trip-feature>header,${scope} .trip-site .trip-ticket-cover,${scope} .trip-site .trip-map-copy{padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px);min-height:0;height:auto}
}
${scope} .trip-site .trip-feature>header{min-height:0;height:auto;max-height:none}
${scope} .trip-site .trip-feature>header>span,${scope} .trip-site .trip-map-copy>span{margin:0 0 clamp(21px,2.8vw,44px)}
${scope} .trip-site .trip-feature>header>h2 small{font-size:clamp(14px,1.08vw,18px);white-space:nowrap;letter-spacing:-.045em}
@media(max-width:900px){
${scope} .trip-site .trip-feature>header>h2 small{font-size:clamp(14px,3.2vw,20px)}
}/* One shared grid size for the three editorial rails,including nested map links */
${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{grid-template-columns:minmax(250px,27%) minmax(0,1fr)}
${scope} .trip-site .trip-feature>header,${scope} .trip-site .trip-map-copy{width:100%;min-width:0;max-width:none;box-sizing:border-box;padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)}
${scope} .trip-site .trip-map-copy .map-link-list{width:100%;max-width:100%;min-width:0}
@media(max-width:900px){
${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{grid-template-columns:minmax(0,1fr)}
}/* Hero-local navigation: anchored beside KV,scrolls away with the home hero. */
@media(min-width:901px){
${scope} body[data-oe-current-page="home"] .trip-site .trip-nav,${scope} body:not([data-oe-current-page]) .trip-site .trip-nav{
position:absolute;left:clamp(22px,3.4vw,68px);top:clamp(95px,14vh,175px);
bottom:auto;right:auto;z-index:95;
height:auto;max-height:none;overflow:visible}
}/* Unified 27% editorial title rail for every standard homepage content block.
   Full-screen Hero,moving ribbon and four-column event facts retain their own layouts. */
@media(min-width:761px){
.trip-site{--oe-home-rail:minmax(250px,27%) minmax(0,1fr);--oe-home-rail-pad:clamp(34px,4vw,66px) clamp(24px,3vw,48px)}
${scope} .trip-site #event-introduction,${scope} .trip-site .trip-news,${scope} .trip-site .trip-index,${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{display:grid;grid-template-columns:var(--oe-home-rail);column-gap:0;box-sizing:border-box}
${scope} .trip-site #event-introduction{grid-template-rows:auto;gap:0;padding:0;min-height:0}
${scope} .trip-site #event-introduction>aside{grid-column:1;grid-row:1;align-self:stretch;padding:var(--oe-home-rail-pad);box-sizing:border-box;border-right:1px solid #c9d0cb;border-bottom:0}
${scope} .trip-site #event-introduction .trip-intro-copy{grid-column:2;grid-row:1;align-self:center;padding:var(--oe-home-rail-pad);box-sizing:border-box}
${scope} .trip-site .trip-news{grid-template-rows:auto 1fr;min-height:0}
${scope} .trip-site .trip-news>header{grid-column:1;grid-row:1 / span 2;align-self:stretch;box-sizing:border-box;padding:var(--oe-home-rail-pad);min-width:0}
${scope} .trip-site .trip-news-columns{grid-column:2;grid-row:1;min-width:0}
${scope} .trip-site .trip-news .updates-list{grid-column:2;grid-row:2;min-width:0}
${scope} .trip-site .trip-index{grid-template-rows:auto}
${scope} .trip-site .trip-index>header{grid-column:1;grid-row:1;align-self:stretch;box-sizing:border-box;padding:var(--oe-home-rail-pad);min-width:0}
${scope} .trip-site .trip-index>.quick-grid{grid-column:2;grid-row:1;min-width:0}
${scope} .trip-site .trip-feature>header,${scope} .trip-site .trip-ticket-cover,${scope} .trip-site .trip-map-copy{padding:var(--oe-home-rail-pad)}
}/* Mobile retains vertical stacking across all sections. */
@media(max-width:760px){
${scope} .trip-site #event-introduction,${scope} .trip-site .trip-news,${scope} .trip-site .trip-index,${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{grid-template-columns:minmax(0,1fr)}
${scope} .trip-site #event-introduction>aside,${scope} .trip-site #event-introduction .trip-intro-copy{grid-column:1;padding:25px 23px}
${scope} .trip-site #event-introduction>aside{border-right:0}
}/* Studio frame often lies between 761–900 CSS px: override old mobile single-column rules there. */
@media(min-width:761px) and (max-width:900px){
${scope} .trip-site #event-introduction,${scope} .trip-site .trip-news,${scope} .trip-site .trip-index,${scope} .trip-site .trip-feature,${scope} .trip-site .trip-ticket-section,${scope} .trip-site .trip-map{display:grid;grid-template-columns:minmax(200px,27%) minmax(0,1fr);gap:0}
${scope} .trip-site #event-introduction{padding:0}
${scope} .trip-site #event-introduction>aside,${scope} .trip-site #event-introduction .trip-intro-copy{padding:34px 20px;border-bottom:0}
${scope} .trip-site #event-introduction>aside{border-right:1px solid #c9d0cb}
${scope} .trip-site .trip-news>header{grid-column:1;grid-row:1 / span 2;min-height:0}
${scope} .trip-site .trip-news-columns{display:grid;grid-column:2;grid-row:1}
${scope} .trip-site .trip-news .updates-list{grid-column:2;grid-row:2}
${scope} .trip-site .trip-index>header{grid-column:1;grid-row:1;border-bottom:0}
${scope} .trip-site .trip-index .quick-grid{grid-column:2;grid-row:1}
${scope} .trip-site .trip-feature>header,${scope} .trip-site .trip-ticket-cover,${scope} .trip-site .trip-map-copy{padding:34px 20px;width:100%}
${scope} .trip-site .trip-feature>.featured-activity-grid,${scope} .trip-site .trip-ticket-list,${scope} .trip-site .trip-map-paper{grid-column:2;min-width:0}
}/* Shared structural rail: every homepage editorial section uses the exact feature
   layout instead of separate widths inherited from legacy section CSS. */
@media(min-width:761px){
${scope} .trip-site .oe-editorial-section{display:grid;grid-template-columns:minmax(0,27%) minmax(0,73%);column-gap:0;row-gap:0;width:100%;min-width:0;margin-inline:0;box-sizing:border-box}
${scope} .trip-site .oe-editorial-section>.oe-editorial-rail{grid-column:1;grid-row:1;width:100%;min-width:0;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)}
${scope} .trip-site .trip-news.oe-editorial-section>.oe-editorial-rail{grid-row:1 / span 2}
${scope} .trip-site .trip-news.oe-editorial-section>.trip-news-columns{grid-column:2;grid-row:1}
${scope} .trip-site .trip-news.oe-editorial-section>.updates-list{grid-column:2;grid-row:2}
${scope} .trip-site .trip-intro.oe-editorial-section>.trip-intro-copy{grid-column:2;grid-row:1;margin:0;min-width:0}
${scope} .trip-site .trip-index.oe-editorial-section>.quick-grid,${scope} .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid,${scope} .trip-site .trip-ticket-section.oe-editorial-section>.trip-ticket-list,${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-paper{grid-column:2;grid-row:1;min-width:0;margin:0}
}@media(max-width:760px){
${scope} .trip-site .oe-editorial-section{display:grid;grid-template-columns:minmax(0,1fr)}
${scope} .trip-site .oe-editorial-section>.oe-editorial-rail{grid-column:1;grid-row:auto;min-width:0}
}/* Browser-measured regression fix: legacy .trip-feature has 6vw horizontal
   padding,shifting its entire 27% rail by 87px at 1450px viewport. */
@media(min-width:761px){
${scope} .trip-site .oe-editorial-section{padding:0;gap:0;margin-left:0;margin-right:0}
${scope} .trip-site .trip-feature.oe-editorial-section{padding:0;gap:0}
}/* Venue map: content-sized section with symmetrical image top/bottom inset. */
${scope} .trip-site .trip-map.oe-editorial-section{
  min-height:0;
  height:auto;
  align-items:stretch;
  grid-auto-rows:auto;
  padding-block:0}
${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-paper{
  align-self:stretch;
  height:auto;
  min-height:0;
  padding:clamp(20px,3vw,44px);
  box-sizing:border-box}
${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-copy{
  align-self:stretch;
  min-height:0}
@media(max-width:760px){
${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-paper{
    padding:20px 23px}
}/* Community typography: one cropped word at each edge,no repeated LINK wallpaper. */
.trip-site .trip-community{
  padding:clamp(34px,4vw,56px) 2.5vw clamp(34px,4vw,56px);
  min-height:0;
  overflow:hidden;
}
${scope} .trip-site .trip-social-wallpaper{
  position:absolute;inset:0;
  z-index:0;width:100%;height:100%;
  overflow:hidden;pointer-events:none;
  opacity:.72;font-size:inherit;line-height:normal;
  letter-spacing:normal;word-break:normal}
.trip-site .trip-social-wallpaper span{
  position:absolute;left:-.04em;display:block;white-space:nowrap;
  font:900 clamp(160px,24vw,385px)/1 Arial,Helvetica,sans-serif;
  letter-spacing:-.075em;color:#c8ff5a;
  user-select:none;
}.trip-site .trip-social-wallpaper .trip-wallpaper-top{top:-.51em}.trip-site .trip-social-wallpaper .trip-wallpaper-bottom{bottom:-.52em}.trip-site .trip-community>header{z-index:2;margin:0 0 clamp(8px,1.5vw,22px)}
${scope} .trip-site .trip-community .community{padding:clamp(18px,2.5vw,35px) 3vw clamp(18px,2.5vw,35px)}
/* Small interaction polish without moving cards until visitors engage. */
@media(prefers-reduced-motion:no-preference){
.trip-site .trip-community .scrap-social{transition:transform .45s cubic-bezier(.2,.8,.2,1),filter .35s ease}
.trip-site .trip-community .scrap-social:hover{filter:brightness(1.035);z-index:5}
.trip-site .trip-community .scrap-social-stamp{transition:transform .3s ease}
.trip-site .trip-community .scrap-social:hover .scrap-social-stamp{transform:translate(3px,-4px) rotate(12deg)}
.trip-site .trip-community>header h2 i{display:inline-block;animation:oe-community-arrow 2.8s ease-in-out infinite}
@keyframes oe-community-arrow{0%,100%{transform:translate(0,0)}50%{transform:translate(5px,-5px)}}
}@media(max-width:760px){.trip-site .trip-community{padding:34px 12px 38px}.trip-site .trip-social-wallpaper span{font-size:clamp(110px,33vw,195px)}
${scope} .trip-site .trip-community .community{padding:16px 2vw 22px}
}@media(prefers-reduced-motion:reduce){.trip-site .trip-community>header h2 i{animation:none}
${scope} .trip-site .trip-community .scrap-social,${scope} .trip-site .trip-community .scrap-social-stamp{transition:none}
}
@media(max-width:760px){
  .trip-site .trip-mobile-nav{
    display:flex;
    position:fixed;
    inset:auto 0 0;
    z-index:120;
    width:100%;
    padding-bottom:env(safe-area-inset-bottom);
    overflow:hidden;
    -webkit-overflow-scrolling:touch;
    background:#2f2926;
    color:#fff;
  }
  .trip-site .trip-mobile-nav a{
    flex:1 1 0;
    min-width:0;
    justify-content:center;
    text-align:center;
    white-space:nowrap;
  }
  .trip-site .trip-mobile-nav.is-scroll{overflow-x:auto}
  .trip-site .trip-mobile-nav.is-scroll a{flex:0 0 auto;min-width:72px}
  html.oe-edit .trip-site .trip-mobile-nav{display:none}
}
`;