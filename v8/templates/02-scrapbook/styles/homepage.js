/* 02 homepage styles. Keep source order when editing. */
export const homepageStyle = `/* Template 02 homepage final composition pass — 18TRIP reference structure,
   with organizer poster support. No reused scrapbook/polaroid styling. */
.trip-site .trip-intro{position:relative;display:grid;grid-template-columns:minmax(130px,18%) minmax(0,1fr);gap:clamp(20px,4vw,70px);align-items:start;background:#f7f8f2!important;padding:clamp(80px,10vw,170px) max(6vw,24px)!important;overflow:hidden;min-height:460px}
.trip-intro>aside{display:flex;flex-direction:column;gap:16px;align-items:start}
.trip-intro>aside span{color:#353c4a;font:850 11px/1.5 "Courier New",monospace;letter-spacing:.22em}
.trip-intro>aside b{font:900 clamp(45px,7vw,120px)/1 Arial,sans-serif;color:#d7ff60;margin:0}
.trip-intro-copy{max-width:850px}
.trip-intro-copy h2{font:900 clamp(42px,7vw,110px)/.95 Arial,"Noto Sans SC",sans-serif!important;letter-spacing:-.085em!important;text-transform:uppercase;color:#303845}
.trip-intro-copy p{margin:28px 0 0;font-size:clamp(14px,1.45vw,20px);line-height:1.8;max-width:520px;color:#444e59}
.trip-intro .trip-collage{display:none!important}
.trip-transition{display:grid;grid-template-columns:22% 1fr auto!important;background:#cafd60!important;border:0!important;padding:clamp(36px,5vw,78px) max(6vw,24px)!important;color:#303845!important;min-height:220px}
.trip-transition>span{font:850 11px/1.5 monospace!important;letter-spacing:.12em!important;color:#303845!important}
.trip-transition>b{font:900 clamp(32px,4.8vw,76px)/.96 Arial,sans-serif!important;letter-spacing:-.075em!important}
.trip-transition>i{color:#303845!important}
.trip-index{background:#2d3543!important;grid-template-columns:minmax(190px,22%) 1fr!important}
.trip-index>header{border-color:#606777!important;padding:50px clamp(18px,3vw,48px)!important}
.trip-index>header span{color:#d9ff61!important}
.trip-index>header b{font:900 clamp(26px,3vw,48px)/.95 Arial,"Noto Sans SC",sans-serif!important;letter-spacing:-.055em}
.trip-index .quick-grid{grid-template-columns:repeat(5,minmax(0,1fr))!important}
.trip-index .scrap-index-card{border-color:#636e7c!important;transition:background .2s,transform .2s!important}
.trip-index .scrap-index-card:hover{background:#3d4658!important;transform:none!important}
.trip-index .scrap-index-card small{color:#c9fa60!important}
.trip-index .scrap-index-card b{font:800 clamp(17px,1.8vw,28px)/1.15 Arial,"Noto Sans SC",sans-serif!important}
.trip-feature{position:relative;background:#e5f1f1!important;grid-template-columns:minmax(190px,25%) minmax(0,1fr)!important;gap:clamp(30px,5vw,100px);padding:clamp(85px,10vw,155px) max(6vw,24px)!important}
.trip-feature>header{top:40px}
.trip-feature>header h2{font:900 clamp(38px,5.4vw,86px)/.92 Arial,"Noto Sans SC",sans-serif!important;letter-spacing:-.075em}
.trip-feature>header>span{color:#34636e!important;font-size:11px!important}
.trip-feature .featured-activity-grid{min-width:0}
.trip-feature .scrap-activity{border:0!important;box-shadow:0 18px 34px #2748511c!important;transform:none!important}
.trip-ticket-section{background:#f9f7f0!important}
.trip-ticket-cover{background:#ef687d!important}
.trip-ticket-cover b{font:900 clamp(55px,6.4vw,110px)/.85 Arial,sans-serif!important;letter-spacing:-.075em!important}
.trip-ticket-list{background:#f9f7f0}
.trip-map{background:#d8eaf0!important}
.trip-map-copy{background:#d8eaf0!important;border:0!important}
.trip-map-copy h2{font:900 clamp(43px,5vw,84px)/.95 Arial,sans-serif!important;letter-spacing:-.075em}
.trip-map-paper{background:#eaf1f2}
.trip-news .scrap-update b{white-space:normal}
.trip-community{border-top:0!important}
@media(max-width:900px){
.trip-site .trip-intro{grid-template-columns:1fr;gap:20px;min-height:0}
.trip-intro>aside{flex-direction:row;justify-content:space-between;align-items:center}
.trip-intro>aside b{font-size:58px}
.trip-intro-copy h2{font-size:clamp(42px,11vw,90px)!important}
.trip-transition{grid-template-columns:1fr!important;gap:22px!important}
.trip-transition>b{font-size:clamp(33px,8vw,65px)!important}
.trip-index{grid-template-columns:1fr!important}
.trip-index>header{border-right:0!important;border-bottom:1px solid #606777}
.trip-index .quick-grid{display:flex!important;overflow-x:auto!important}
.trip-index .scrap-index-card{flex:0 0 65%;min-width:210px}
.trip-feature{grid-template-columns:1fr!important;gap:25px!important}
.trip-feature>header{position:static!important}
.trip-ticket-section,.trip-map{grid-template-columns:1fr!important}
.trip-map-copy{padding:46px 22px!important}
.trip-map-paper{padding:20px!important}
}
@media(max-width:520px){
.trip-intro-copy h2{font-size:41px!important}
.trip-transition>b{font-size:38px!important}
.trip-feature>header h2{font-size:47px!important}
.trip-feature .scrap-activity{grid-template-columns:1fr!important}
.trip-index .scrap-index-card{flex-basis:79%}
}

/* Poster-mode layout audit: exact 3:4 artwork, readable empty state,
   and nonoverlapping vertical mobile arrangement. */
.trip-hero-visual .kv .trip-kv-placeholder{display:none}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual .kv.empty .trip-kv-placeholder{display:flex;position:absolute;inset:0;justify-content:center;align-items:center;flex-direction:column;text-align:center;font:900 clamp(26px,3.8vw,65px)/.92 Arial,sans-serif;letter-spacing:-.07em;color:#395963;background:repeating-linear-gradient(135deg,#e8f0eb,#e8f0eb 20px,#dce9e6 20px,#dce9e6 40px)}
.trip-hero-visual .kv .trip-kv-placeholder small{margin-top:15px;font:700 11px/1.4 "Courier New",monospace;letter-spacing:.16em}
@media(min-width:901px){
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual .kv{inset:auto!important;left:25%!important;top:50%!important;width:min(34vw,calc(75vh * .75))!important;height:auto!important;max-height:75vh!important;aspect-ratio:3/4!important;transform:translateY(-50%)!important;background-position:center!important;box-shadow:15px 22px 50px #20373e38!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual:hover .kv{transform:translateY(-50%)!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy{left:min(69%,calc(25% + min(34vw,56.25vh) + 4%))!important;right:3%!important;width:auto!important;max-width:none!important}
}
@media(max-width:900px){
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero{min-height:0!important;padding-top:85px!important;display:flex!important;flex-direction:column!important;background:#d7e7e4!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual{position:relative!important;inset:auto!important;display:flex!important;justify-content:center;align-items:center;min-height:0!important;height:auto!important;padding:12px 16px 22px!important;background:#d7e7e4!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual .kv{position:relative!important;inset:auto!important;width:min(80vw,380px)!important;height:auto!important;aspect-ratio:3/4!important;max-height:none!important;transform:none!important;background-size:contain!important;box-shadow:0 10px 30px #17384428!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy{position:relative!important;inset:auto!important;display:flex!important;min-height:0!important;width:100%!important;max-width:none!important;padding:24px 7vw 30px!important;background:#d7e7e4!important;text-shadow:none!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-weather-strip{position:relative!important;inset:auto!important;width:100%!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy h1{font-size:clamp(38px,9vw,70px)!important}
}

/* Template 02 visual QA — layout typography and editable ticker. */
.trip-route-ticker.ribbon{display:block!important;overflow:hidden;background:#c9fb62!important;color:#26333c!important;min-height:65px;padding:0!important;border:0!important}
.trip-route-ticker .ribbon-track{display:flex!important;align-items:center;min-width:max-content;width:max-content;gap:0;animation:tripTicker 26s linear infinite}
.trip-route-ticker .ribbon-sequence{display:flex!important;align-items:center;gap:0;flex-shrink:0}
.trip-route-ticker .ribbon-edit{display:inline-block!important;font:900 clamp(17px,2.2vw,34px)/1 Arial,sans-serif!important;letter-spacing:-.06em!important;padding:17px 38px!important;min-width:0;background:none!important;color:#25333c!important;white-space:nowrap}
.trip-route-ticker .ribbon-edit::after{content:" ↗";font-weight:900;padding-left:25px}
.trip-route-ticker .ribbon-sequence[aria-hidden="true"]{pointer-events:none}
.trip-route-ticker .ribbon-sequence[aria-hidden="true"] [data-oe-field]{user-select:none;pointer-events:none}
.trip-route-ticker:hover .ribbon-track,.trip-route-ticker:focus-within .ribbon-track{animation-play-state:paused}
.trip-route-ticker [contenteditable="true"]{outline-offset:2px}
.trip-site .trip-page{background:#f8f8f1!important;padding:clamp(70px,7vw,120px) clamp(24px,5vw,88px) 130px!important;min-height:calc(100vh - 78px);max-width:none!important}
.trip-site .trip-page-head{display:grid!important;grid-template-columns:minmax(150px,21%) 1fr auto!important;align-items:end!important;gap:25px!important;max-width:none!important;margin:0 0 clamp(40px,5vw,90px)!important;padding:0 0 34px!important;border-bottom:2px solid #293342!important}
.trip-site .trip-page-head>span{grid-column:1!important;font:800 clamp(10px,.8vw,13px)/1.4 "Courier New",monospace!important;letter-spacing:.15em!important;color:#e46b73!important}
.trip-site .trip-page-head h2{grid-column:2!important;font:900 clamp(45px,6vw,110px)/.88 Arial,"Noto Sans SC",sans-serif!important;letter-spacing:-.075em!important;color:#293342!important;text-transform:uppercase;overflow-wrap:anywhere}
.trip-site .trip-page-head .section-back{grid-column:3!important;align-self:end;font-size:12px!important;color:#293342!important}
.trip-page-head:after{display:none!important}
#guests .trip-guest-carousel{width:100%;overflow:hidden}
#guests .guest-grid{display:flex!important;flex-wrap:nowrap!important;gap:clamp(15px,2.7vw,42px)!important;align-items:stretch;overflow-x:auto!important;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-padding-inline:2px;overscroll-behavior-inline:contain;scrollbar-width:thin;padding:8px 6px 42px!important}
#guests .scrap-guest{display:flex!important;flex:0 0 min(70vw,560px)!important;min-width:0!important;scroll-snap-align:start;align-items:stretch!important;gap:0!important;background:#eaf0ed!important;border:1px solid #8da6a9!important}
#guests .scrap-polaroid{width:47%;flex-shrink:0;transform:none!important;box-shadow:none!important;background:#d7e5e3!important;padding:12px!important}
#guests .scrap-polaroid .guest-image{width:100%;aspect-ratio:3/4!important;overflow:hidden}
#guests .scrap-polaroid>span{letter-spacing:.17em!important}
#guests .scrap-guest-note{flex:1;padding:clamp(18px,2vw,34px)!important;min-width:0}
#guests .scrap-guest-note>.guest-poster-name{font-family:Arial,"Noto Sans SC",sans-serif!important;font-size:clamp(26px,2.8vw,50px)!important;font-weight:900!important;letter-spacing:-.06em!important;overflow-wrap:anywhere}
#guests .scrap-tape-meta{border-block:1px solid #b9c9c7!important}
#guests .guest-grid:focus-visible{outline:2px solid #263847;outline-offset:3px}
@media(max-width:760px){
.trip-site .trip-page{padding:72px 16px 85px!important}
.trip-site .trip-page-head{grid-template-columns:1fr auto!important;gap:14px!important;padding-bottom:22px!important}
.trip-site .trip-page-head>span{grid-column:1/-1!important}
.trip-site .trip-page-head h2{grid-column:1!important;font-size:clamp(35px,10vw,64px)!important}
.trip-site .trip-page-head .section-back{grid-column:2!important;font-size:10px!important}
#guests .scrap-guest{flex:0 0 min(88vw,370px)!important;flex-direction:column!important}
#guests .scrap-polaroid{width:100%!important}
#guests .scrap-polaroid .guest-image{aspect-ratio:4/3!important}
#guests .scrap-guest-note{padding:21px!important}
.trip-route-ticker .ribbon-edit{padding:13px 22px!important;font-size:20px!important}
}
@media(prefers-reduced-motion:reduce){.trip-route-ticker .ribbon-track{animation:none!important}}

/* Chinese typography and collision regression fixes — desktop/mobile. */
.trip-site{font-family:Arial,"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif!important}
.trip-site [data-oe-field],.trip-site [data-oe-item]{overflow-wrap:anywhere;word-break:normal;min-width:0}
.trip-site h1,.trip-site h2,.trip-site h3{line-height:1.12!important;overflow-wrap:anywhere;word-break:normal}
.trip-route-ticker .ribbon-track{position:relative;z-index:1;min-height:72px}
.trip-route-ticker .ribbon-sequence{gap:0}
.trip-route-ticker .ribbon-edit{line-height:1.2!important;white-space:nowrap;letter-spacing:.005em!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-header{position:relative!important;inset:auto!important;background:#27323e!important;min-height:88px!important;display:flex!important;flex-wrap:wrap;align-items:center;gap:22px;justify-content:space-between;pointer-events:auto}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo{padding:12px 22px!important;color:#fff!important;text-shadow:none!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo b{font-size:clamp(20px,2.1vw,33px)!important;letter-spacing:-.035em!important;line-height:1.12!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo small{font-size:9px!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-flight-info{display:none!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-nav{position:static!important;display:flex!important;flex-direction:row!important;align-items:center!important;flex-wrap:wrap;margin:0!important;padding:0!important;max-width:none!important;gap:8px}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-nav a{color:#fff!important;text-shadow:none!important;font:700 13px/1.5 Arial,"Microsoft YaHei",sans-serif!important;padding:8px 12px!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-ticket{position:static!important;margin:0 22px 0 0!important;align-self:center!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-mobile-nav{position:relative!important;top:auto!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-page{min-height:calc(100vh - 88px)!important}
.trip-page-head{grid-template-columns:minmax(130px,19%) minmax(0,1fr) auto!important;gap:clamp(14px,3vw,45px)!important}
.trip-page-head h2{font-size:clamp(36px,5vw,82px)!important;line-height:1.07!important;letter-spacing:-.055em!important;min-width:0}
#guide .guide-detail-grid{grid-template-columns:minmax(0,1fr)!important;gap:28px!important;width:100%!important;max-width:none!important}
#guide .scrap-guide{display:grid!important;grid-template-columns:minmax(62px,12%) minmax(0,1fr)!important;column-gap:clamp(20px,3vw,50px)!important;row-gap:25px!important;padding:clamp(24px,4vw,62px)!important;background:#f9f9f5!important;min-width:0!important;border:1px solid #d0d2cb!important}
#guide .scrap-guide>span{font:800 12px/1.5 monospace!important;letter-spacing:.12em!important}
#guide .scrap-guide>div{min-width:0!important;width:100%!important}
#guide .scrap-guide h3{font:600 clamp(28px,3.1vw,48px)/1.3 "Microsoft YaHei","PingFang SC",sans-serif!important;letter-spacing:0!important}
#guide .scrap-guide p{font:400 clamp(13px,1.1vw,17px)/1.95 "Microsoft YaHei","PingFang SC",sans-serif!important;color:#48515a;white-space:normal!important;overflow-wrap:anywhere}
#guide .scrap-guide img,#guide .scrap-guide .guide-access-media,#guide .scrap-guide .guide-image,#guide .scrap-guide [data-oe-image]{grid-column:2!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:200px;aspect-ratio:16/9!important;object-fit:contain!important}
#activities .activity-detail-list{display:block!important;width:100%!important;min-width:0}
#activities .scrap-itinerary{display:grid!important;grid-template-columns:clamp(45px,8%,105px) clamp(105px,18%,230px) minmax(0,1fr)!important;gap:clamp(12px,2vw,38px)!important;align-items:start!important;min-width:0!important;border-bottom:1px solid #9098a3!important;padding:clamp(22px,3vw,44px) 0!important;background:transparent!important}
#activities .scrap-itinerary-no{font:900 clamp(28px,4vw,66px)/1 Arial,sans-serif!important;color:#d3ff69!important}
#activities .scrap-itinerary time{font:700 clamp(20px,2.2vw,34px)/1.3 monospace!important;min-width:0;overflow-wrap:anywhere}
#activities .scrap-itinerary>div{min-width:0}
#activities .scrap-itinerary>div>b{font:800 clamp(20px,2.3vw,36px)/1.35 "Microsoft YaHei",sans-serif!important;letter-spacing:0!important}
#activities .scrap-itinerary p{font:400 clamp(13px,1vw,16px)/1.85 "Microsoft YaHei",sans-serif!important;max-width:85ch!important}
@media(max-width:900px){
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-header{min-height:70px!important;padding:8px!important;gap:8px}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo{padding:6px 12px!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-nav{display:none!important}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-ticket{margin:0 8px 0 0!important}
.trip-site .trip-page-head{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important}
.trip-site .trip-page-head h2{font-size:clamp(31px,8vw,59px)!important;letter-spacing:-.04em!important}
#guide .scrap-guide{grid-template-columns:1fr!important;padding:23px 17px!important;gap:12px!important}
#guide .scrap-guide>span{grid-column:1}
#guide .scrap-guide>div{grid-column:1}
#guide .scrap-guide img,#guide .scrap-guide .guide-access-media,#guide .scrap-guide .guide-image,#guide .scrap-guide [data-oe-image]{grid-column:1!important;min-height:150px}
#activities .scrap-itinerary{grid-template-columns:62px minmax(0,1fr)!important}
#activities .scrap-itinerary>div{grid-column:1/-1}
}

/* Navigation visibility always wins against theme display declarations. */
.trip-site .oe-page-hidden,.trip-site [hidden]{display:none!important}

`;
