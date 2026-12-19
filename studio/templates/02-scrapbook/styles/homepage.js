/* 02 homepage styles. Keep source order when editing. */
const scope = 'html[data-oe-template="02-scrapbook"]';
export const homepageStyle = `/* Template 02 homepage final composition pass — 18TRIP reference structure,with organizer poster support. No reused scrapbook/polaroid styling. */
.trip-site .trip-intro{position:relative;display:grid;grid-template-columns:minmax(130px,18%) minmax(0,1fr);gap:clamp(20px,4vw,70px);align-items:start;overflow:hidden;min-height:460px}
${scope} .trip-site .trip-intro{background:#f7f8f2;padding:clamp(80px,10vw,170px) max(6vw,24px)}
.trip-intro>aside{display:flex;flex-direction:column;gap:16px;align-items:start}.trip-intro>aside span{color:#353c4a;font:850 11px/1.5 "Courier New",monospace;letter-spacing:.22em}.trip-intro>aside b{font:900 clamp(45px,7vw,120px)/1 Arial,sans-serif;color:#d7ff60;margin:0}.trip-intro-copy{max-width:850px}.trip-intro-copy h2{text-transform:uppercase;color:#303845}
${scope} .trip-intro-copy h2{font:900 clamp(42px,7vw,110px)/.95 Arial,"Noto Sans SC",sans-serif;letter-spacing:-.085em}
.trip-intro-copy h2 small{display:block;margin-top:clamp(10px,1.2vw,18px);color:#5d7177;text-transform:uppercase}
${scope} .trip-intro-copy h2 small{font:800 clamp(14px,1.2vw,20px)/1.35 "Courier New",monospace;letter-spacing:.14em}
.trip-intro-copy p{margin:28px 0 0;font-size:clamp(14px,1.45vw,20px);line-height:1.8;max-width:100%;color:#444e59}
${scope} .trip-intro .trip-collage{display:none}
.trip-transition{display:grid;min-height:220px}
${scope} .trip-transition{grid-template-columns:22% 1fr auto;background:#cafd60;border:0;padding:clamp(36px,5vw,78px) max(6vw,24px);color:#303845}
${scope} .trip-transition>span{font:850 11px/1.5 monospace;letter-spacing:.12em;color:#303845}
${scope} .trip-transition>b{font:900 clamp(32px,4.8vw,76px)/.96 Arial,sans-serif;letter-spacing:-.075em}
${scope} .trip-transition>i{color:#303845}
${scope} .trip-index{background:#2d3543;grid-template-columns:minmax(190px,22%) 1fr}
${scope} .trip-index>header{border-color:#606777;padding:50px clamp(18px,3vw,48px)}
${scope} .trip-index>header span{color:#d9ff61}
.trip-index>header b{letter-spacing:-.055em}
${scope} .trip-index>header b{font:900 clamp(26px,3vw,48px)/.95 Arial,"Noto Sans SC",sans-serif}
${scope} .trip-index .quick-grid{grid-template-columns:repeat(5,minmax(0,1fr))}
${scope} .trip-index .scrap-index-card{border-color:#636e7c;transition:background .2s,transform .2s}
${scope} .trip-index .scrap-index-card:hover{background:#3d4658;transform:none}
${scope} .trip-index .scrap-index-card small{color:#c9fa60}
${scope} .trip-index .scrap-index-card b{font:800 clamp(17px,1.8vw,28px)/1.15 Arial,"Noto Sans SC",sans-serif}
.trip-feature{position:relative;gap:clamp(30px,5vw,100px)}
${scope} .trip-feature{background:#e5f1f1;grid-template-columns:minmax(190px,25%) minmax(0,1fr);padding:clamp(85px,10vw,155px) max(6vw,24px)}
.trip-feature>header{top:40px}.trip-feature>header h2{letter-spacing:-.075em}
${scope} .trip-feature>header h2{font:900 clamp(38px,5.4vw,86px)/.92 Arial,"Noto Sans SC",sans-serif}
${scope} .trip-feature>header>span{color:#34636e;font-size:11px}
.trip-feature .featured-activity-grid{min-width:0}
${scope} .trip-feature .scrap-activity{border:0;box-shadow:0 18px 34px #2748511c;transform:none}
${scope} .trip-ticket-section{background:#f9f7f0}
.trip-ticket-list{background:#f9f7f0}
${scope} .trip-map{background:#d8eaf0}
${scope} .trip-map-copy{background:#d8eaf0;border:0}
.trip-map-copy h2{letter-spacing:-.075em}
${scope} .trip-map-copy h2{font:900 clamp(43px,5vw,84px)/.95 Arial,sans-serif}
.trip-map-paper{background:#eaf1f2}.trip-news .scrap-update b{white-space:normal}.trip-community{border-top:0}@media(max-width:900px){.trip-site .trip-intro{grid-template-columns:1fr;gap:20px;min-height:0}.trip-intro>aside{flex-direction:row;justify-content:space-between;align-items:center}.trip-intro>aside b{font-size:58px}
${scope} .trip-intro-copy h2{font-size:clamp(42px,11vw,90px)}
${scope} .trip-transition{grid-template-columns:1fr;gap:22px}
${scope} .trip-transition>b{font-size:clamp(33px,8vw,65px)}
${scope} .trip-index{grid-template-columns:1fr}
.trip-index>header{border-bottom:1px solid #606777}
${scope} .trip-index>header{border-right:0}
${scope} .trip-index .quick-grid{display:flex;overflow-x:auto}
.trip-index .scrap-index-card{flex:0 0 65%;min-width:210px}
${scope} .trip-feature{grid-template-columns:1fr;gap:25px}
${scope} .trip-feature>header{position:static}
${scope} .trip-ticket-section,${scope} .trip-map{grid-template-columns:1fr}
${scope} .trip-map-copy{padding:46px 22px}
${scope} .trip-map-paper{padding:20px}
}@media(max-width:520px){
${scope} .trip-intro-copy h2{font-size:41px}
${scope} .trip-transition>b{font-size:38px}
${scope} .trip-feature>header h2{font-size:47px}
${scope} .trip-feature .scrap-activity{grid-template-columns:1fr}
.trip-index .scrap-index-card{flex-basis:79%}
}/* Poster-mode layout audit: exact 3:4 artwork,readable empty state{display:none}@media(min-width:901px){
${scope} body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual .kv{inset:auto;left:25%;top:50%;width:min(34vw,calc(75vh * .75));height:auto;max-height:75vh;aspect-ratio:3/4;transform:translateY(-50%);background-position:center;box-shadow:15px 22px 50px #20373e38}
${scope} body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual:hover .kv{transform:translateY(-50%)}
}@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero{min-height:0;padding-top:85px;display:flex;flex-direction:column;background:#d7e7e4}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual{justify-content:center;align-items:center}
${scope} body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual{position:relative;inset:auto;display:flex;min-height:0;height:auto;padding:12px 16px 22px;background:#d7e7e4}
${scope} body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual .kv{position:relative;inset:auto;width:min(80vw,380px);height:auto;aspect-ratio:3/4;max-height:none;transform:none;background-size:contain;box-shadow:0 10px 30px #17384428}
}/* Template 02 visual QA — layout typography and editable ticker. */
.trip-route-ticker.ribbon{overflow:hidden;min-height:65px}
${scope} .trip-route-ticker.ribbon{display:block;background:#c9fb62;color:#26333c;padding:0;border:0}
.trip-route-ticker .ribbon-track{align-items:center;min-width:max-content;width:max-content;gap:0;animation:tripTicker 26s linear infinite}
${scope} .trip-route-ticker .ribbon-track{display:flex}
.trip-route-ticker .ribbon-sequence{align-items:center;gap:0;flex-shrink:0}
${scope} .trip-route-ticker .ribbon-sequence{display:flex}
.trip-route-ticker .ribbon-edit{min-width:0;white-space:nowrap}
${scope} .trip-route-ticker .ribbon-edit{display:inline-block;font:900 clamp(17px,2.2vw,34px)/1 Arial,sans-serif;letter-spacing:-.06em;padding:17px 38px;background:none;color:#25333c}
.trip-route-ticker .ribbon-edit::after{content:" ↗";font-weight:900;padding-left:25px}.trip-route-ticker .ribbon-sequence[aria-hidden="true"]{pointer-events:none}.trip-route-ticker .ribbon-sequence[aria-hidden="true"] [data-oe-field]{user-select:none;pointer-events:none}.trip-route-ticker:hover .ribbon-track,.trip-route-ticker:focus-within .ribbon-track{animation-play-state:paused}.trip-route-ticker [contenteditable="true"]{outline-offset:2px}.trip-site .trip-page{min-height:calc(100vh - 78px)}
${scope} .trip-site .trip-page{background:#f8f8f1;padding:clamp(70px,7vw,120px) clamp(24px,5vw,88px) 130px;max-width:none}
${scope} .trip-site .trip-page-head{display:grid;grid-template-columns:minmax(150px,21%) 1fr auto;align-items:end;gap:25px;max-width:none;margin:0 0 clamp(40px,5vw,90px);padding:0 0 34px;border-bottom:2px solid #293342}
${scope} .trip-site .trip-page-head>span{grid-column:1;font:800 clamp(10px,.8vw,13px)/1.4 "Courier New",monospace;letter-spacing:.15em;color:#e46b73}
.trip-site .trip-page-head h2{text-transform:uppercase;overflow-wrap:anywhere}
${scope} .trip-site .trip-page-head h2{grid-column:2;font:900 clamp(45px,6vw,110px)/.88 Arial,"Noto Sans SC",sans-serif;letter-spacing:-.075em;color:#293342}
.trip-site .trip-page-head .section-back{align-self:end}
${scope} .trip-site .trip-page-head .section-back{grid-column:3;font-size:12px;color:#293342}
${scope} .trip-page-head:after{display:none}
#guests .trip-guest-carousel{width:100%;overflow:hidden}#guests .guest-grid{align-items:stretch;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-padding-inline:2px;overscroll-behavior-inline:contain}
${scope} #guests .guest-grid{display:flex;flex-wrap:nowrap;gap:clamp(15px,2.7vw,42px);overflow-x:auto;padding:8px 6px 42px}
#guests .scrap-guest{scroll-snap-align:start}
${scope} #guests .scrap-guest{display:flex;flex:0 0 min(70vw,560px);min-width:0;align-items:stretch;gap:0;background:#eaf0ed;border:1px solid #8da6a9}
#guests .scrap-polaroid{width:47%;flex-shrink:0}
${scope} #guests .scrap-polaroid{transform:none;box-shadow:none;background:#d7e5e3;padding:12px}
#guests .scrap-polaroid .guest-image{width:100%;overflow:hidden}
${scope} #guests .scrap-polaroid .guest-image{aspect-ratio:3/4}
${scope} #guests .scrap-polaroid>span{letter-spacing:.17em}
#guests .scrap-guest-note{flex:1;min-width:0}
${scope} #guests .scrap-guest-note{padding:clamp(18px,2vw,34px)}
#guests .scrap-guest-note>.guest-poster-name{overflow-wrap:anywhere}
${scope} #guests .scrap-guest-note>.guest-poster-name{font-family:Arial,"Noto Sans SC",sans-serif;font-size:clamp(26px,2.8vw,50px);font-weight:900;letter-spacing:-.06em}
${scope} #guests .scrap-tape-meta{border-block:1px solid #b9c9c7}
#guests .guest-grid:focus-visible{outline:2px solid #263847;outline-offset:3px}@media(max-width:760px){
${scope} .trip-site .trip-page{padding:72px 16px 85px}
${scope} .trip-site .trip-page-head{grid-template-columns:1fr auto;gap:14px;padding-bottom:22px}
${scope} .trip-site .trip-page-head>span{grid-column:1/-1}
${scope} .trip-site .trip-page-head h2{grid-column:1;font-size:clamp(35px,10vw,64px)}
${scope} .trip-site .trip-page-head .section-back{grid-column:2;font-size:10px}
${scope} #guests .scrap-guest{flex:0 0 min(88vw,370px);flex-direction:column}
${scope} #guests .scrap-polaroid{width:100%}
${scope} #guests .scrap-polaroid .guest-image{aspect-ratio:4/3}
${scope} #guests .scrap-guest-note{padding:21px}
${scope} .trip-route-ticker .ribbon-edit{padding:13px 22px;font-size:20px}
}@media(prefers-reduced-motion:reduce){
${scope} .trip-route-ticker .ribbon-track{animation:none}
}/* Chinese typography and collision regression fixes — desktop/mobile. */
${scope} .trip-site{font-family:Arial,"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif}
.trip-site [data-oe-field],.trip-site [data-oe-item]{overflow-wrap:anywhere;word-break:normal;min-width:0}.trip-site h1,.trip-site h2,.trip-site h3{overflow-wrap:anywhere;word-break:normal}
${scope} .trip-site h1,${scope} .trip-site h2:not(:where(.trip-intro-copy h2,.trip-feature>header>h2,.trip-map-copy h2,#home-guests>.oe-editorial-rail h2)),${scope} .trip-site h3{line-height:1.12}
.trip-route-ticker .ribbon-track{position:relative;z-index:1;min-height:72px}.trip-route-ticker .ribbon-sequence{gap:0}.trip-route-ticker .ribbon-edit{white-space:nowrap}
${scope} .trip-route-ticker .ribbon-edit{line-height:1.2;letter-spacing:.005em}
body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-header{flex-wrap:wrap;align-items:center;gap:22px;justify-content:space-between;pointer-events:auto}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-header{position:relative;inset:auto;background:#27323e;min-height:88px;display:flex}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo{padding:12px 22px;color:#fff;text-shadow:none}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo b{font-size:clamp(20px,2.1vw,33px);letter-spacing:-.035em;line-height:1.12}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo small{font-size:9px}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-page{min-height:calc(100vh - 88px)}
${scope} .trip-page-head{grid-template-columns:minmax(130px,19%) minmax(0,1fr) auto;gap:clamp(14px,3vw,45px)}
.trip-page-head h2{min-width:0}
${scope} .trip-page-head h2{font-size:clamp(36px,5vw,82px);line-height:1.07;letter-spacing:-.055em}
${scope} #guide .guide-detail-grid{grid-template-columns:minmax(0,1fr);gap:28px;width:100%;max-width:none}
${scope} #guide .scrap-guide{display:grid;grid-template-columns:minmax(62px,12%) minmax(0,1fr);column-gap:clamp(20px,3vw,50px);row-gap:25px;padding:clamp(24px,4vw,62px);background:#f9f9f5;min-width:0;border:1px solid #d0d2cb}
${scope} #guide .scrap-guide>span{font:800 12px/1.5 monospace;letter-spacing:.12em}
${scope} #guide .scrap-guide>div{min-width:0;width:100%}
${scope} #guide .scrap-guide h3{font:600 clamp(28px,3.1vw,48px)/1.3 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:0}
#guide .scrap-guide p{color:#48515a;overflow-wrap:anywhere}
${scope} #guide .scrap-guide p{font:400 clamp(13px,1.1vw,17px)/1.95 "Microsoft YaHei","PingFang SC",sans-serif;white-space:normal}
#guide .scrap-guide img,#guide .scrap-guide .guide-access-media,#guide .scrap-guide .guide-image,#guide .scrap-guide [data-oe-image]{min-height:200px}
${scope} #guide .scrap-guide img,${scope} #guide .scrap-guide .guide-access-media,${scope} #guide .scrap-guide .guide-image,${scope} #guide .scrap-guide [data-oe-image]{grid-column:2;width:100%;min-width:0;max-width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}
#activities .activity-detail-list{min-width:0}
${scope} #activities .activity-detail-list{display:block;width:100%}
${scope} #activities .scrap-itinerary{display:grid;grid-template-columns:clamp(45px,8%,105px) clamp(105px,18%,230px) minmax(0,1fr);gap:clamp(12px,2vw,38px);align-items:start;min-width:0;border-bottom:1px solid #9098a3;padding:clamp(22px,3vw,44px) 0;background:transparent}
${scope} #activities .scrap-itinerary-no{font:900 clamp(28px,4vw,66px)/1 Arial,sans-serif;color:#d3ff69}
#activities .scrap-itinerary time{min-width:0;overflow-wrap:anywhere}
${scope} #activities .scrap-itinerary time{font:700 clamp(20px,2.2vw,34px)/1.3 monospace}
#activities .scrap-itinerary>div{min-width:0}
${scope} #activities .scrap-itinerary>div>b{font:800 clamp(20px,2.3vw,36px)/1.35 "Microsoft YaHei",sans-serif;letter-spacing:0}
${scope} #activities .scrap-itinerary p{font:400 clamp(13px,1vw,16px)/1.85 "Microsoft YaHei",sans-serif;max-width:85ch}
@media(max-width:900px){body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-header{gap:8px}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-header{min-height:70px;padding:8px}
${scope} body[data-oe-current-page]:not([data-oe-current-page="home"]) .trip-logo{padding:6px 12px}
${scope} .trip-site .trip-page-head{display:grid;grid-template-columns:minmax(0,1fr) auto}
${scope} .trip-site .trip-page-head h2{font-size:clamp(31px,8vw,59px);letter-spacing:-.04em}
${scope} #guide .scrap-guide{grid-template-columns:1fr;padding:23px 17px;gap:12px}
#guide .scrap-guide>span{grid-column:1}#guide .scrap-guide>div{grid-column:1}#guide .scrap-guide img,#guide .scrap-guide .guide-access-media,#guide .scrap-guide .guide-image,#guide .scrap-guide [data-oe-image]{min-height:150px}
${scope} #guide .scrap-guide img,${scope} #guide .scrap-guide .guide-access-media,${scope} #guide .scrap-guide .guide-image,${scope} #guide .scrap-guide [data-oe-image]{grid-column:1}
${scope} #activities .scrap-itinerary{grid-template-columns:62px minmax(0,1fr)}
#activities .scrap-itinerary>div{grid-column:1/-1}
}/* Navigation visibility always wins against theme display declarations. */
${scope} .trip-site .oe-page-hidden,${scope} .trip-site [hidden]{display:none}
@media(max-width:760px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-intro{display:block;min-height:0;height:auto;padding:28px 18px 30px}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #event-introduction>.oe-editorial-rail{padding:0;margin:0 0 16px}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #event-introduction .trip-intro-copy{padding:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-intro-copy p{margin-top:0}
}
`;
