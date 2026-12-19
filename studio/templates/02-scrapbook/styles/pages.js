/* 02 pages styles. Keep source order when editing. */
const scope = 'html[data-oe-template="02-scrapbook"]';
export const pagesStyle = `/* v8.40.61: Router visibility must win over legacy full-screen home styling.
   Without this,the 100svh hero survives page switches and covers inner pages. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site .oe-page-hidden,${scope} body[data-oe-template="02-scrapbook"] .trip-site .oe-module-off,${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero.oe-page-hidden,${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page.oe-page-hidden,${scope} body[data-oe-template="02-scrapbook"] .trip-site .oe-home-only.oe-page-hidden{
 display:none;visibility:hidden}
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page="booths"] .trip-site #booths,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page="activities"] .trip-site #activities,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page="guests"] .trip-site #guests,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page="guide"] .trip-site #guide{
 display:block;visibility:visible}
/* Match section IDs so the router can hide editorial homepage sections. */
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #event-introduction,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #updates,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #participation,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #tickets,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #map-home,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-index,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-route-ticker,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-hero{
 display:none;visibility:hidden}
/* Never let dormant page descendants bleed into the active route. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site #booths.oe-page-hidden,${scope} body[data-oe-template="02-scrapbook"] .trip-site #activities.oe-page-hidden,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guests.oe-page-hidden,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide.oe-page-hidden{
 display:none}
/* v8.40.63: horizontal inner-page navigation and readable product cards.
   Scoped to Template 02 inner pages; homepage hero/navigation remain unchanged. */
@media(min-width:901px){
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-header{
 position:relative;inset:auto;width:100%;
 height:auto;min-height:84px;
 display:flex;flex-direction:row;flex-wrap:wrap;
 align-items:center;justify-content:space-between;
 padding:12px clamp(22px,3vw,52px);gap:20px;
 background:#293341;box-sizing:border-box}
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-logo{
 position:static;inset:auto;display:flex;
 flex-direction:column;align-items:flex-start;
 margin:0;padding:0;max-width:42%;
 color:#fff;white-space:normal}
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-nav{
 position:static;inset:auto;z-index:auto;
 display:flex;flex-direction:row;flex-wrap:wrap;
 width:auto;max-width:none;height:auto;
 align-items:center;justify-content:flex-end;
 gap:clamp(15px,2vw,35px);margin:0;padding:0;
 overflow:visible;background:transparent}
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-nav a{
 display:flex;flex-direction:column;align-items:flex-start;
 min-width:0;width:auto;padding:6px 0;
 margin:0;color:#fff;white-space:nowrap}
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-page,${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .custom-page-view{
 margin-left:0;max-width:100%;width:100%;
 box-sizing:border-box}
}/* Cards need real room for information,not four squeezed columns. */
${scope} body[data-oe-template="02-scrapbook"] #booths .product-directory-grid{
 display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));
 gap:20px;align-items:stretch}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product{
 display:grid;grid-template-columns:clamp(115px,12vw,160px) minmax(0,1fr);
 column-gap:20px;align-items:start;
 width:100%;min-width:0;height:auto;
 box-sizing:border-box;padding:20px 22px 20px 28px;
 background:#fffdf8}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product .directory-product-image{
 width:100%;max-width:160px;min-width:0;
 aspect-ratio:1}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product>div,${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product>section{
 min-width:0;max-width:100%}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product b,${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product h3{
 overflow-wrap:break-word;word-break:normal;
 line-height:1.3}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product footer{
 display:flex;flex-wrap:wrap;justify-content:flex-start;
 align-items:center;gap:12px}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product footer button{
 flex-shrink:0;white-space:nowrap}
@media(max-width:700px){
${scope} body[data-oe-template="02-scrapbook"] #booths .product-directory-grid{grid-template-columns:1fr}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-product{
 grid-template-columns:minmax(92px,32%) minmax(0,1fr);
 padding:14px 14px 14px 21px;gap:12px}
}/* v8.40.64: guest carousel immediately after homepage venue map. */
${scope} .trip-site #home-guests{display:grid;grid-template-columns:minmax(250px,27%) minmax(0,1fr);gap:0;background:#e9f1ef;min-height:0}
${scope} .trip-site #home-guests>.oe-editorial-rail{padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px);background:#c9fb62;min-width:0}
${scope} .trip-site #home-guests>.oe-editorial-rail h2{font:850 clamp(36px,3.3vw,58px)/1.12 "Microsoft YaHei",sans-serif;margin:14px 0}
.trip-site #home-guests>.oe-editorial-rail h2 small{display:block;margin-top:12px}
${scope} .trip-site #home-guests>.oe-editorial-rail h2 small{font:800 17px/1.5 Arial,sans-serif}
${scope} .trip-site #home-guests>.trip-guest-carousel{min-width:0;padding:clamp(20px,3vw,42px);box-sizing:border-box}
${scope} .trip-site #home-guests .guest-grid{display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:15px}
${scope} .trip-site #home-guests .scrap-guest{flex:0 0 min(75vw,470px);scroll-snap-align:start;display:flex;gap:0;background:#fff;min-width:0}
${scope} .trip-site #home-guests .scrap-polaroid{width:44%;flex-shrink:0;transform:none;padding:12px}
${scope} .trip-site #home-guests .scrap-guest-note{flex:1;min-width:0;padding:22px}
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #home-guests{display:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests.oe-page-hidden{display:none}
${scope} body[data-oe-template="02-scrapbook"] #booths [data-directory-grid][hidden],${scope} body[data-oe-template="02-scrapbook"] #booths [data-directory-context][hidden],${scope} body[data-oe-template="02-scrapbook"] #booths .booth-no-result[hidden]{display:none}
@media(max-width:900px){
${scope} .trip-site #home-guests{grid-template-columns:1fr}
${scope} .trip-site #home-guests .scrap-guest{flex-basis:min(86vw,380px);flex-direction:column}
${scope} .trip-site #home-guests .scrap-polaroid{width:100%}
}/* v8.40.65: close editorial rail top gap,hide guest track scrollbar. */
@media(min-width:901px){
${scope} .trip-site .trip-feature.oe-editorial-section{align-items:stretch}
${scope} .trip-site .trip-feature.oe-editorial-section>header{
 align-self:stretch;min-height:100%;
 margin:0;top:0;bottom:0;
 box-sizing:border-box;background:#c9fb62}
}.trip-site #home-guests .trip-guest-carousel,.trip-site #home-guests .guest-grid{;
}
${scope} .trip-site #home-guests .guest-grid{padding-bottom:0}
/* v8.40.66: consistent inner-page return,no duplicated masthead or giant route banners. */
${scope} body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-header{display:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page:not(.oe-page-hidden),${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view:not(.oe-page-hidden){
 margin:0;max-width:100%;width:100%;
 min-height:70vh;padding:clamp(20px,2.6vw,38px) clamp(20px,3.8vw,60px) 80px}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page:not(.oe-page-hidden)>.trip-page-head{
 display:flex;justify-content:flex-end;align-items:center;
 margin:0 0 24px;padding:0;min-height:38px;
 border:0;max-width:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>span,${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>h2,${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page:before{display:none;content:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head .section-back{
 display:inline-flex;align-items:center;justify-content:center;
 position:static;margin:0;padding:10px 16px;
 border:1px solid #9aa9a9;border-radius:0;
 background:#fff;color:#293946;
 text-decoration:none}
.trip-site :is(#booths,#activities,#guide,.custom-page-view) .trip-page-head .section-back{font:750 13px/1.4 "Microsoft YaHei",sans-serif}
/* No large unused space below sparse booth details. */
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-booth{
 min-height:0;height:auto;
 align-content:start}
@media(min-width:901px){
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-booth{padding-block:clamp(14px,2vw,22px)}
}
${scope} body[data-oe-template="02-scrapbook"] #booths .scrap-booth footer{margin-top:12px}
${scope} body[data-oe-template="02-scrapbook"] #booths .booth-directory-grid{align-items:start}
/* Guests inherit venue-map title rail typography and placement. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{
 background:#dcebf1;padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px);
 display:flex;flex-direction:column;align-items:flex-start;
 justify-content:flex-start;box-sizing:border-box}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail>span{
 line-height:1.5;
 margin:0 0 clamp(21px,2.8vw,44px)}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2{
 font:850 clamp(37px,3.3vw,58px)/1.13 "Microsoft YaHei","PingFang SC",sans-serif;
 margin:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2 small{
 display:block;font-weight:850;font-family:Arial,sans-serif;
}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{padding:32px 22px}
}/* v8.40.67: keep full-size inner page headings,only remove dark masthead. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page:not(.oe-page-hidden)>.trip-page-head{
 display:grid;
 grid-template-columns:minmax(0,1fr) auto;
 align-items:end;justify-content:stretch;
 gap:12px 24px;
 padding:0 0 24px;margin:0 0 30px;
 min-height:0;border-bottom:1px solid #aebfc0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>span{
 display:block;content:normal;
 grid-column:1 / -1;
 font:800 12px/1.5 "Courier New",monospace}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>h2{
 display:block;content:normal;
 grid-column:1;
 font:900 clamp(45px,6vw,100px)/.95 Arial,"Microsoft YaHei",sans-serif;
 margin:0;letter-spacing:-.065em}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head .section-back{
 grid-column:2;align-self:end}
/* Media/cards must size to actual poster,not preserve stale stretched tracks. */
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list{
 --activity-project-gap:22px;align-items:start;grid-auto-rows:auto}
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list .scrap-activity,${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list .activity-feature{
 min-height:0;height:auto;
 align-self:start;align-content:start}
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list .scrap-activity-photo,${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list .activity-feature-media{
 max-height:var(--activity-media-height,440px)}
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list .scrap-activity-note,${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list .activity-feature-copy{
 min-height:0;height:auto;flex:0 1 auto;
 padding-bottom:0}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>h2{font-size:clamp(34px,9vw,62px)}
}/* v8.40.68: separate guest event links,center guest portraits,2-column activity details. */
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-related-note{
 display:block;margin-top:18px;
 padding-top:15px;border-top:1px solid #c6d4d1}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links{
 display:grid;grid-template-columns:minmax(0,1fr);
 gap:12px;margin-top:12px;min-width:0}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links>a{
 display:block;width:100%;min-width:0;
 box-sizing:border-box;padding:14px 16px;
 margin:0;border:1px solid #ccd6d5;border-radius:12px;
 background:#f7f9f7;color:#293946;
 text-decoration:none;line-height:1.5;
 overflow-wrap:anywhere;white-space:normal}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links>a:hover{
 background:#ebf5f1;border-color:#869f9b}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 display:flex;flex-direction:column;justify-content:center;
 align-items:center;position:relative;
 padding:22px 16px;box-sizing:border-box}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 width:100%;min-width:0;max-width:100%;
 margin:auto;aspect-ratio:4/5;
 flex:0 0 auto;overflow:hidden;border-radius:18px}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid>span{
 position:absolute;bottom:5px;left:16px;
 margin:0;font-size:9px}
@media(min-width:901px){
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list{
 grid-auto-flow:row;border:0}
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list>.activity-feature,${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list>.scrap-activity{
 min-width:0;width:100%;height:auto;
 box-sizing:border-box;border:1px solid #c2c8c8;
 align-self:start}
}
/* v8.40.69: the legacy ::before label was a real CSS grid item and
   shifted the first two activity cards into staggered positions. */
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list::before{
 content:none;display:none}
@media(min-width:901px){
${scope} body[data-oe-template="02-scrapbook"] #activities .activity-project-list>.activity-feature{
 grid-column:auto;grid-row:auto;
 margin-top:0;transform:none}
}/* v8.40.70: compact related-event pills and restrained guest KV proportions. */
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-related-note{
 margin-top:15px;padding-top:12px}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links{
 display:flex;flex-direction:row;flex-wrap:wrap;
 align-items:center;justify-content:flex-start;
 gap:9px;margin-top:10px}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links>a{
 display:inline-flex;align-items:center;justify-content:center;
 width:auto;max-width:100%;min-width:0;
 padding:8px 14px;margin:0;
 border:1px solid #d3d7d6;border-radius:999px;
 background:#fff;box-shadow:none;
 color:#293946;font:750 12px/1.4 "Microsoft YaHei",sans-serif;
 text-decoration:none;white-space:normal}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 justify-content:center;align-items:center;
 padding:16px}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 width:100%;max-width:100%;max-height:310px;
 aspect-ratio:3/4;margin:auto;
 border-radius:12px}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image img{
 width:100%;height:100%;object-fit:cover}
/* v8.40.71: restore pre-move guest polaroid proportions and frame.
   Widen the whole editorial card rather than shrinking the portrait. */
@media(min-width:901px){
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest{
 flex:0 0 min(94%,840px);min-height:0;
 align-items:stretch;background:#eaf0ed;
 border:1px solid #90aaa9;box-sizing:border-box}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 width:43%;flex:0 0 43%}
}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 background:#dbe8e5;box-shadow:none;
 padding:24px 18px 42px;position:relative;
 display:flex;flex-direction:column;
 justify-content:center;align-items:center;
 box-sizing:border-box;transform:none}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 width:100%;max-width:none;max-height:none;
 height:auto;aspect-ratio:3/4;
 flex:none;margin:0;border-radius:18px;
 background:#f4f1f3;overflow:hidden}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid>span{
 position:absolute;left:18px;bottom:13px;
 margin:0;font:800 10px/1.4 Georgia,serif}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest{
 flex-basis:min(88vw,560px)}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 width:100%;flex-basis:auto}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 max-width:360px}
}/* v8.40.74: constrain guest personal-platform logos and remove leftover floating ornament. */
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-list{
 display:flex;flex-wrap:wrap;gap:8px 12px;
 align-items:center;min-width:0}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-list>a{
 display:inline-flex;align-items:center;gap:7px;
 width:auto;max-width:100%;min-width:0;
 padding:7px 10px;text-decoration:none}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-logo{border-radius:0;position:static}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-list>a span{
 font-size:13px;line-height:1.4}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-page::after{
 content:none;display:none}
/* v8.40.77: guests section uses a warm editorial palette,visibly distinct
   from the cool blue venue map. Guest cards keep their own framing. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests{
 background:#f2f0ff;
 border-top:1px solid #d4cdec}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{
 background:#ddd5ff;color:#293946;
 border-right:1px solid #c5b9f2}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.trip-guest-carousel{
 background:#f2f0ff}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{
 border-right:0;border-bottom:1px solid #c5b9f2}
}/* v8.40.79: lavender admission-ticket inspired two-tone guest card.
   Keep the established geometry and portrait crop unchanged. */
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest{
 background:#f9f7ff;border:1px solid #bcb1df;
 box-shadow:0 8px 22px rgba(94,79,146,.075)}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 background:#e3dcf8;
 border-right:1px solid #c8bde5}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest-note{
 background:#f9f7ff;color:#293946}
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid>span{
 color:#514973}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 border-right:0;border-bottom:1px solid #c8bde5}
}/* v8.40.80: custom first-level pages share the regular BOOTH/EVENT/GUIDE masthead.
   Scope strictly to Template 02; preserve custom content layout choices. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view:not(.oe-page-hidden){
 background:var(--trip-bg,#f7f7f2)}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view:not(.oe-page-hidden)>.wrap{
 width:100%;max-width:none;
 margin:0;padding:0;box-sizing:border-box}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head{
 display:grid;grid-template-columns:minmax(0,1fr) auto;
 align-items:end;gap:12px 24px;
 padding:0 0 24px;margin:0 0 30px;
 min-height:0;max-width:none;
 border:0;border-bottom:1px solid #aebfc0;
 background:transparent}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head>div{
 min-width:0;display:contents}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head .ey{
 display:block;grid-column:1 / -1;
 font:800 12px/1.5 "Courier New",monospace;
 color:#e46b73;letter-spacing:.15em;
 margin:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head h2{
 display:block;grid-column:1;
 font:900 clamp(45px,6vw,100px)/.95 Arial,"Microsoft YaHei",sans-serif;
 color:#293342;letter-spacing:-.065em;
 margin:0;padding:0;text-transform:uppercase;
 overflow-wrap:anywhere}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head .section-back{
 display:inline-flex;grid-column:2;
 align-self:end;align-items:center;justify-content:center;
 position:static;margin:0;padding:10px 16px;
 border:1px solid #9aa9a9;border-radius:0;
 background:#fff;color:#293946;
 text-decoration:none;
 font:750 13px/1.4 "Microsoft YaHei",sans-serif;
 white-space:nowrap}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-intro{
 margin:0 0 30px;max-width:1100px;
 color:#4b5960;line-height:1.8}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head h2{
 font-size:clamp(34px,9vw,62px)}
}/* v8.40.81: one visual system for all Template 02 first-level pages.
   Override older page-specific and generic custom-page backgrounds. */
body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden){
 --oe-page-surface:#f8f8f1;
 --oe-page-ink:#293342;
 --oe-page-divider:#aebfc0;
 background:var(--oe-page-surface);color:var(--oe-page-ink);
 box-shadow:none;border:0;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) :is(.trip-page-head,.head){
 border-bottom:1px solid #aebfc0;background:transparent;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) :is(.trip-page-head h2,.head h2){
 color:#293342;text-transform:none;
 font-family:Arial,"Microsoft YaHei","PingFang SC",sans-serif;
 font-weight:900;line-height:1.1;
 letter-spacing:-.04em;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) :is(.trip-page-head>span,.head .ey){
 color:#e46b73;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) .section-back{
 border:1px solid #9aa9a9;background:#fff;
 color:#293946;border-radius:0;
}/* v8.40.83: activity tabs are controls,not a second framed page header.
   Remove both redundant separator lines; preserve the single title divider. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site #activities .trip-activity-switch{
 border:0;border-top:0;border-bottom:0;
 box-shadow:none;
 padding:0;margin:0 0 28px;min-height:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #activities .activity-view-tabs{
 border:0;box-shadow:none}
/* Custom templates keep their individual content layouts,but share precisely
   the same section canvas,title-divider spacing and return control as inner pages. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view.oe-page-view:not(.oe-page-hidden){
 background:#f8f8f1;color:#293342;
 padding:clamp(20px,2.6vw,38px) clamp(20px,3.8vw,60px) 80px;
 width:100%;max-width:100%;margin:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head{
 margin-bottom:30px;padding-bottom:24px;
 border-bottom:1px solid #aebfc0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid,${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-intro{
 max-width:none;width:100%;box-sizing:border-box}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head .section-back{
 border:1px solid #9aa9a9;border-radius:0;
 background:#fff;color:#293946}
/* v8.40.84 — single Template 02 first-level page visual language.
   Hide duplicate prose and legacy pseudo-headings without deleting editable data. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-intro,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-grid::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site #booths .booth-directory-rich::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site #activities .activity-detail-list::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site #activities .activity-project-list::before{
 content:none;display:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head::after,${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid::after{
 content:none;display:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view.oe-page-view:not(.oe-page-hidden)>.wrap{
 background:transparent;border:0;box-shadow:none}
/* All custom content presets share the neutral page's card surfaces.
   Grid layout variants (gallery/product/reading/activity/etc.) stay intact. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid{
 background:transparent;color:#293342;
 border:0;box-shadow:none;
 gap:clamp(16px,2vw,26px);
 padding:0;margin:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card{
 background:#fffefa;color:#293342;
 border:1px solid #c9d2cf;border-radius:0;
 box-shadow:none;transform:none;
 min-width:0;box-sizing:border-box}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card::after{
 content:none;display:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card-copy{
 background:transparent;color:#293342;
 padding:clamp(16px,2vw,26px);min-width:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card-copy>b{
 color:#293342;font-family:Arial,"Microsoft YaHei","PingFang SC",sans-serif;
 font-weight:800;line-height:1.25}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card-copy p,${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-meta{
 color:#56636a;line-height:1.65}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-image{
 background:#e6eeeb;border:0;border-radius:0;
 overflow:hidden;box-shadow:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-image img{
 width:100%;height:100%;object-fit:cover}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-action{
 color:#293342;background:transparent;
 border:0;border-bottom:1px solid currentColor;border-radius:0;
 box-shadow:none}
/* v8.40.85: guide page follows the same clean inner-page visual system.
   Detail mount has an extra .guide-detail-content wrapper; constrain that
   wrapper,not only its parent. Remove old decorative pseudo-labels. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-grid,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-content{
 display:grid;grid-template-columns:minmax(0,1fr);
 gap:22px;width:100%;max-width:none;
 margin:0;padding:0;min-width:0;
 border:0;background:transparent}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-content::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-grid::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide::before,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide::after{
 display:none;content:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide{
 display:grid;grid-template-columns:84px minmax(0,1fr);
 column-gap:clamp(18px,2.5vw,40px);row-gap:20px;
 align-items:start;min-width:0;
 padding:clamp(20px,3vw,42px);
 background:#fffefa;border:1px solid #c9d2cf;
 border-radius:0;box-shadow:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>span{
 grid-column:1;color:#73868b;
 font:800 12px/1.5 monospace;letter-spacing:.09em}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>div{
 grid-column:2;min-width:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide h3{
 margin:8px 0 18px;color:#293342;
 font:800 clamp(26px,2.6vw,42px)/1.12 "Microsoft YaHei","PingFang SC",sans-serif}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide p{
 margin:0 0 16px;color:#48515a;
 font:400 clamp(14px,1.05vw,17px)/1.85 "Microsoft YaHei","PingFang SC",sans-serif}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>.guide-access-media{
 grid-column:2;display:block;box-sizing:border-box;
 width:100%;min-width:0;max-width:100%;
 height:auto;min-height:var(--oe-guide-media-height,100%);
 padding:0;margin:0;overflow:hidden;
 aspect-ratio:auto;background:#f7f5f6;
 border:1px solid var(--page-line,#ddd5da)}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>.guide-access-media img{
 display:block;width:100%;height:100%;
 max-width:none;min-height:100%;aspect-ratio:auto;
 object-fit:contain}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide{
 grid-template-columns:minmax(0,1fr);padding:20px 17px;gap:12px}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>span,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>div,${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>.guide-access-media{
 grid-column:1}
}/* v8.40.86: preserve organizer-authored line breaks in visitor guide text. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide p[data-oe-field],${scope} body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide p{
 white-space:pre-wrap;
 overflow-wrap:anywhere;
 word-break:normal}
@media(min-width:821px){
${scope} body[data-oe-template="02-scrapbook"] #activities .scrap-activity-photo,${scope} body[data-oe-template="02-scrapbook"] #activities .activity-feature-media{aspect-ratio:auto;height:var(--activity-media-height,auto);min-height:var(--activity-media-height,0);max-height:var(--activity-media-height,none);display:block;position:relative}
${scope} body[data-oe-template="02-scrapbook"] #activities .scrap-activity-photo img,${scope} body[data-oe-template="02-scrapbook"] #activities .activity-feature-media img{position:static;inset:auto;display:block;width:100%;height:var(--activity-media-height,auto);max-height:var(--activity-media-height,none);object-fit:cover;object-position:center}
}
/* C: guest identity band + detail, mobile only. */
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity>small{display:block;font:800 10px/1.2 "Courier New",monospace;letter-spacing:.16em;color:var(--trip-pink);margin-bottom:8px}
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity>.guest-poster-name{display:block;margin:8px 0 16px;font-family:Arial,"Noto Sans SC",sans-serif;font-weight:900;font-size:clamp(26px,2.8vw,50px);line-height:1.08;letter-spacing:-.06em}
@media(min-width:901px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity,${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-detail{display:contents}
}
@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest{display:grid;grid-template-columns:minmax(170px,52%) minmax(0,1fr);grid-template-areas:"photo identity" "detail detail";grid-template-rows:min(369px,calc(62vw + 37px)) auto;flex:0 0 100%;width:100%;max-width:480px;margin:0 auto;padding:0;gap:0;background:#f9f7ff;border:1px solid #d8cff0;border-radius:18px;overflow:hidden}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid{grid-area:photo;width:100%;max-width:none;height:auto;min-height:0;padding:12px 10px 30px;border:0;background:#e3dcf8;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;transform:none;box-shadow:none;align-self:stretch;height:100%}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid .guest-image{width:50%;max-width:260px;margin:0 auto;aspect-ratio:3/4;border:7px solid #fff;border-radius:0;background:#fff;box-shadow:0 12px 24px #372a5e2b;overflow:hidden}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid .guest-image img{width:100%;height:100%;object-fit:cover}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid .guest-image.empty{height:auto;min-height:0;aspect-ratio:3/4;display:grid;place-items:center;flex:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid>span{position:static;left:12px;bottom:9px;margin-top:10px;font:800 9px/1.2 "Courier New",monospace;letter-spacing:.16em;color:#514973}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-note{display:contents}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity{grid-area:identity;display:flex;flex-direction:column;justify-content:flex-start;align-self:stretch;height:100%;padding:24px 14px 18px;background:#e3dcf8;min-width:0}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity>.guest-poster-name{font-size:32px;margin:6px 0 10px}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-detail{grid-area:detail;padding:20px 18px 24px;background:#f9f7ff;border-top:1px solid #e2dcf1;min-width:0}
}
/* Guest card type scale: labels 12, body 14, platform 14, related 13. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block>b,${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-platforms>b,${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-related-note>b{font-size:12px;font-weight:800;line-height:1.35;letter-spacing:.02em;color:#293946;margin:0 0 6px}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block .oe-secondary-copy,${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block p,${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block span{font-size:14px;line-height:1.7;font-weight:400;color:#5b5364}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-platform-list a span{font-size:14px;font-weight:600}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-related-links a{font-size:13px;font-weight:700}
${scope} body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .scrap-guest-identity>small{font-size:11px;letter-spacing:.14em}
${scope} body[data-oe-template="02-scrapbook"] .scrap-guest .guest-info-block b,${scope} body[data-oe-template="02-scrapbook"] .scrap-guest .guest-platforms b,${scope} body[data-oe-template="02-scrapbook"] .scrap-guest .guest-related-note b{font-size:12px;font-weight:800;line-height:1.35;letter-spacing:.02em;color:#293946}
.trip-site :is(#booths,#activities,#guide) .trip-page-head>h2,
.trip-site :is(#booths,#activities,#guide) h3,
.trip-site :is(#tickets,#participation) h3,
${scope} body[data-oe-template="02-scrapbook"] .trip-site :is(#community,#sponsors)>header h2{line-height:1.12}
`;