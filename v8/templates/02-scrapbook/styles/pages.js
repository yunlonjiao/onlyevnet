/* 02 pages styles. Keep source order when editing. */
export const pagesStyle = `/* v8.40.61: Router visibility must win over legacy full-screen home styling.
   Without this,the 100svh hero survives page switches and covers inner pages. */
body[data-oe-template="02-scrapbook"] .trip-site .oe-page-hidden,body[data-oe-template="02-scrapbook"] .trip-site .oe-module-off,body[data-oe-template="02-scrapbook"] .trip-site .trip-hero.oe-page-hidden,body[data-oe-template="02-scrapbook"] .trip-site .trip-page.oe-page-hidden,body[data-oe-template="02-scrapbook"] .trip-site .oe-home-only.oe-page-hidden{
 display:none!important;visibility:hidden!important;
}body[data-oe-template="02-scrapbook"][data-oe-current-page="booths"] .trip-site #booths,body[data-oe-template="02-scrapbook"][data-oe-current-page="activities"] .trip-site #activities,body[data-oe-template="02-scrapbook"][data-oe-current-page="guests"] .trip-site #guests,body[data-oe-template="02-scrapbook"][data-oe-current-page="guide"] .trip-site #guide{
 display:block!important;visibility:visible!important;
}/* v8.40.62: ID selectors on editorial homepage sections previously beat
   .oe-page-hidden even with !important. Enforce router state at ID specificity. */
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #event-introduction,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #updates,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #participation,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #tickets,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #map-home,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-index,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-route-ticker,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-hero{
 display:none!important;visibility:hidden!important;
}/* Never let dormant page descendants bleed into the active route. */
body[data-oe-template="02-scrapbook"] .trip-site #booths.oe-page-hidden,body[data-oe-template="02-scrapbook"] .trip-site #activities.oe-page-hidden,body[data-oe-template="02-scrapbook"] .trip-site #guests.oe-page-hidden,body[data-oe-template="02-scrapbook"] .trip-site #guide.oe-page-hidden{
 display:none!important;
}/* v8.40.63: horizontal inner-page navigation and readable product cards.
   Scoped to Template 02 inner pages; homepage hero/navigation remain unchanged. */
@media(min-width:901px){
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-header{
 position:relative!important;inset:auto!important;width:100%!important;
 height:auto!important;min-height:84px!important;
 display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;
 align-items:center!important;justify-content:space-between!important;
 padding:12px clamp(22px,3vw,52px)!important;gap:20px!important;
 background:#293341!important;box-sizing:border-box!important;
}
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-logo{
 position:static!important;inset:auto!important;display:flex!important;
 flex-direction:column!important;align-items:flex-start!important;
 margin:0!important;padding:0!important;max-width:42%!important;
 color:#fff!important;white-space:normal!important;
}
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-nav{
 position:static!important;inset:auto!important;z-index:auto!important;
 display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;
 width:auto!important;max-width:none!important;height:auto!important;
 align-items:center!important;justify-content:flex-end!important;
 gap:clamp(15px,2vw,35px)!important;margin:0!important;padding:0!important;
 overflow:visible!important;background:transparent!important;
}
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-nav a{
 display:flex!important;flex-direction:column!important;align-items:flex-start!important;
 min-width:0!important;width:auto!important;padding:6px 0!important;
 margin:0!important;color:#fff!important;white-space:nowrap!important;
}
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-page,
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .custom-page-view{
 margin-left:0!important;max-width:100%!important;width:100%!important;
 box-sizing:border-box!important;
}
}/* Cards need real room for information,not four squeezed columns. */
body[data-oe-template="02-scrapbook"] #booths .product-directory-grid{
 display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))!important;
 gap:20px!important;align-items:stretch!important;
}body[data-oe-template="02-scrapbook"] #booths .scrap-product{
 display:grid!important;grid-template-columns:clamp(115px,12vw,160px) minmax(0,1fr)!important;
 column-gap:20px!important;align-items:start!important;
 width:100%!important;min-width:0!important;height:auto!important;
 box-sizing:border-box!important;padding:20px 22px 20px 28px!important;
 background:#fffdf8!important;
}body[data-oe-template="02-scrapbook"] #booths .scrap-product .directory-product-image{
 width:100%!important;max-width:160px!important;min-width:0!important;
 aspect-ratio:1!important;
}body[data-oe-template="02-scrapbook"] #booths .scrap-product>div,body[data-oe-template="02-scrapbook"] #booths .scrap-product>section{
 min-width:0!important;max-width:100%!important;
}body[data-oe-template="02-scrapbook"] #booths .scrap-product b,body[data-oe-template="02-scrapbook"] #booths .scrap-product h3{
 overflow-wrap:break-word!important;word-break:normal!important;
 line-height:1.3!important;
}body[data-oe-template="02-scrapbook"] #booths .scrap-product footer{
 display:flex!important;flex-wrap:wrap!important;justify-content:flex-start!important;
 align-items:center!important;gap:12px!important;
}body[data-oe-template="02-scrapbook"] #booths .scrap-product footer button{
 flex-shrink:0!important;white-space:nowrap!important;
}@media(max-width:700px){body[data-oe-template="02-scrapbook"] #booths .product-directory-grid{grid-template-columns:1fr!important}body[data-oe-template="02-scrapbook"] #booths .scrap-product{
 grid-template-columns:minmax(92px,32%) minmax(0,1fr)!important;
 padding:14px 14px 14px 21px!important;gap:12px!important;
}
}/* v8.40.64: guest carousel immediately after homepage venue map. */
.trip-site #home-guests{display:grid!important;grid-template-columns:minmax(250px,27%) minmax(0,1fr)!important;gap:0!important;background:#e9f1ef!important;min-height:0!important}.trip-site #home-guests>.oe-editorial-rail{padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)!important;background:#c9fb62!important;min-width:0!important}.trip-site #home-guests>.oe-editorial-rail h2{font:850 clamp(36px,3.3vw,58px)/1.12 "Microsoft YaHei",sans-serif!important;margin:14px 0!important}.trip-site #home-guests>.oe-editorial-rail h2 small{display:block;font:800 17px/1.5 Arial,sans-serif!important;margin-top:12px}.trip-site #home-guests>.trip-guest-carousel{min-width:0!important;padding:clamp(20px,3vw,42px)!important;box-sizing:border-box!important}.trip-site #home-guests .guest-grid{display:flex!important;gap:24px!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;padding-bottom:15px!important}.trip-site #home-guests .scrap-guest{flex:0 0 min(75vw,470px)!important;scroll-snap-align:start!important;display:flex!important;gap:0!important;background:#fff!important;min-width:0!important}.trip-site #home-guests .scrap-polaroid{width:44%!important;flex-shrink:0!important;transform:none!important;padding:12px!important}.trip-site #home-guests .scrap-guest-note{flex:1!important;min-width:0!important;padding:22px!important}body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site #home-guests{display:none!important}body[data-oe-template="02-scrapbook"] .trip-site #home-guests.oe-page-hidden{display:none!important}body[data-oe-template="02-scrapbook"] #booths [data-directory-grid][hidden],body[data-oe-template="02-scrapbook"] #booths [data-directory-context][hidden],body[data-oe-template="02-scrapbook"] #booths .booth-no-result[hidden]{display:none!important}@media(max-width:900px){.trip-site #home-guests{grid-template-columns:1fr!important}.trip-site #home-guests .scrap-guest{flex-basis:min(86vw,380px)!important;flex-direction:column!important}.trip-site #home-guests .scrap-polaroid{width:100%!important}}/* v8.40.65: close editorial rail top gap,hide guest track scrollbar. */
@media(min-width:901px){
.trip-site .trip-feature.oe-editorial-section{align-items:stretch!important}
.trip-site .trip-feature.oe-editorial-section>header{
 align-self:stretch!important;min-height:100%!important;
 margin:0!important;top:0!important;bottom:0!important;
 box-sizing:border-box!important;background:#c9fb62!important;
}
}.trip-site #home-guests .trip-guest-carousel,.trip-site #home-guests .guest-grid{;
}.trip-site #home-guests .guest-grid{padding-bottom:0!important}/* v8.40.66: consistent inner-page return,no duplicated masthead or giant route banners. */
body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-header,body[data-oe-template="02-scrapbook"][data-oe-current-page]:not([data-oe-current-page="home"]) .trip-site .trip-mobile-nav{display:none!important}body[data-oe-template="02-scrapbook"] .trip-site .trip-page:not(.oe-page-hidden),body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view:not(.oe-page-hidden){
 margin:0!important;max-width:100%!important;width:100%!important;
 min-height:70vh!important;padding:clamp(20px,2.6vw,38px) clamp(20px,3.8vw,60px) 80px!important;
}body[data-oe-template="02-scrapbook"] .trip-site .trip-page:not(.oe-page-hidden)>.trip-page-head{
 display:flex!important;justify-content:flex-end!important;align-items:center!important;
 margin:0 0 24px!important;padding:0!important;min-height:38px!important;
 border:0!important;max-width:none!important;
}body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>span,body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>h2,body[data-oe-template="02-scrapbook"] .trip-site .trip-page:before{display:none!important;content:none!important}body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head .section-back{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 position:static!important;margin:0!important;padding:10px 16px!important;
 border:1px solid #9aa9a9!important;border-radius:0!important;
 background:#fff!important;color:#293946!important;
 font:750 13px/1.4 "Microsoft YaHei",sans-serif!important;text-decoration:none!important;
}/* No large unused space below sparse booth details. */
body[data-oe-template="02-scrapbook"] #booths .scrap-booth{
 min-height:0!important;height:auto!important;
 padding-top:clamp(14px,2vw,22px)!important;
 padding-bottom:clamp(14px,2vw,22px)!important;
 align-content:start!important;
}body[data-oe-template="02-scrapbook"] #booths .scrap-booth footer{margin-top:12px!important}body[data-oe-template="02-scrapbook"] #booths .booth-directory-grid{align-items:start!important}/* Guests inherit venue-map title rail typography and placement. */
body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{
 background:#dcebf1!important;padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)!important;
 display:flex!important;flex-direction:column!important;align-items:flex-start!important;
 justify-content:flex-start!important;box-sizing:border-box!important;
}body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail>span{
 font:800 clamp(11px,.85vw,14px)/1.5 "Courier New",monospace!important;
 letter-spacing:.08em!important;margin:0 0 clamp(21px,2.8vw,44px)!important;
}body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2{
 font:850 clamp(37px,3.3vw,58px)/1.13 "Microsoft YaHei","PingFang SC",sans-serif!important;
 margin:0!important;letter-spacing:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail h2 small{
 display:block!important;font:850 clamp(17px,1.4vw,24px)/1.25 Arial,sans-serif!important;
 letter-spacing:0!important;margin-top:13px!important;
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{padding:32px 22px!important}
}/* v8.40.67: keep full-size inner page headings,only remove dark masthead. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-page:not(.oe-page-hidden)>.trip-page-head{
 display:grid!important;
 grid-template-columns:minmax(0,1fr) auto!important;
 align-items:end!important;justify-content:stretch!important;
 gap:12px 24px!important;
 padding:0 0 24px!important;margin:0 0 30px!important;
 min-height:0!important;border-bottom:1px solid #aebfc0!important;
}body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>span{
 display:block!important;content:normal!important;
 grid-column:1 / -1!important;
 font:800 12px/1.5 "Courier New",monospace!important;
}body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>h2{
 display:block!important;content:normal!important;
 grid-column:1!important;
 font:900 clamp(45px,6vw,100px)/.95 Arial,"Microsoft YaHei",sans-serif!important;
 margin:0!important;letter-spacing:-.065em!important;
}body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head .section-back{
 grid-column:2!important;align-self:end!important;
}/* Media/cards must size to actual poster,not preserve stale stretched tracks. */
body[data-oe-template="02-scrapbook"] #activities .activity-project-list{
 align-items:start!important;grid-auto-rows:auto!important;
}body[data-oe-template="02-scrapbook"] #activities .activity-project-list .scrap-activity,body[data-oe-template="02-scrapbook"] #activities .activity-project-list .activity-feature{
 min-height:0!important;height:auto!important;
 align-self:start!important;align-content:start!important;
}body[data-oe-template="02-scrapbook"] #activities .activity-project-list .scrap-activity-photo,body[data-oe-template="02-scrapbook"] #activities .activity-project-list .activity-feature-media{
 max-height:440px!important;
}body[data-oe-template="02-scrapbook"] #activities .activity-project-list .scrap-activity-note,body[data-oe-template="02-scrapbook"] #activities .activity-project-list .activity-feature-copy{
 min-height:0!important;height:auto!important;flex:0 1 auto!important;
 padding-bottom:0!important;
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] .trip-site .trip-page-head>h2{font-size:clamp(34px,9vw,62px)!important}
}/* v8.40.68: separate guest event links,center guest portraits,2-column activity details. */
body[data-oe-template="02-scrapbook"] #home-guests .guest-related-note{
 display:block!important;margin-top:18px!important;
 padding-top:15px!important;border-top:1px solid #c6d4d1!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links{
 display:grid!important;grid-template-columns:minmax(0,1fr)!important;
 gap:12px!important;margin-top:12px!important;min-width:0!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links>a{
 display:block!important;width:100%!important;min-width:0!important;
 box-sizing:border-box!important;padding:14px 16px!important;
 margin:0!important;border:1px solid #ccd6d5!important;border-radius:12px!important;
 background:#f7f9f7!important;color:#293946!important;
 text-decoration:none!important;line-height:1.5!important;
 overflow-wrap:anywhere!important;white-space:normal!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links>a:hover{
 background:#ebf5f1!important;border-color:#869f9b!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 display:flex!important;flex-direction:column!important;justify-content:center!important;
 align-items:center!important;position:relative!important;
 padding:22px 16px!important;box-sizing:border-box!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 width:100%!important;min-width:0!important;max-width:100%!important;
 margin:auto!important;aspect-ratio:4/5!important;
 flex:0 0 auto!important;overflow:hidden!important;border-radius:18px!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid>span{
 position:absolute!important;bottom:5px!important;left:16px!important;
 margin:0!important;font-size:9px!important;
}@media(min-width:901px){body[data-oe-template="02-scrapbook"] #activities .activity-project-list{
 display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
 gap:22px!important;align-items:start!important;
 border:0!important;
}body[data-oe-template="02-scrapbook"] #activities .activity-project-list>.activity-feature,body[data-oe-template="02-scrapbook"] #activities .activity-project-list>.scrap-activity{
 min-width:0!important;width:100%!important;height:auto!important;
 box-sizing:border-box!important;border:1px solid #c2c8c8!important;
 align-self:start!important;
}
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] #activities .activity-project-list{
 grid-template-columns:minmax(0,1fr)!important;gap:16px!important;
}
}/* v8.40.69: the legacy ::before label was a real CSS grid item and
   shifted the first two activity cards into staggered positions. */
body[data-oe-template="02-scrapbook"] #activities .activity-project-list::before{
 content:none!important;display:none!important;
}@media(min-width:901px){body[data-oe-template="02-scrapbook"] #activities .activity-project-list{
 grid-template-columns:repeat(2,minmax(0,1fr))!important;
 grid-auto-flow:row!important;align-items:start!important;
}body[data-oe-template="02-scrapbook"] #activities .activity-project-list>.activity-feature{
 grid-column:auto!important;grid-row:auto!important;
 margin-top:0!important;transform:none!important;
}
}/* v8.40.70: compact related-event pills and restrained guest KV proportions. */
body[data-oe-template="02-scrapbook"] #home-guests .guest-related-note{
 margin-top:15px!important;padding-top:12px!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links{
 display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;
 align-items:center!important;justify-content:flex-start!important;
 gap:9px!important;margin-top:10px!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-related-links>a{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 width:auto!important;max-width:100%!important;min-width:0!important;
 padding:8px 14px!important;margin:0!important;
 border:1px solid #d3d7d6!important;border-radius:999px!important;
 background:#fff!important;box-shadow:none!important;
 color:#293946!important;font:750 12px/1.4 "Microsoft YaHei",sans-serif!important;
 text-decoration:none!important;white-space:normal!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 justify-content:center!important;align-items:center!important;
 padding:16px!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 width:100%!important;max-width:100%!important;max-height:310px!important;
 aspect-ratio:3/4!important;margin:auto!important;
 border-radius:12px!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image img{
 width:100%!important;height:100%!important;object-fit:cover!important;
}/* v8.40.71: restore pre-move guest polaroid proportions and frame.
   Widen the whole editorial card rather than shrinking the portrait. */
@media(min-width:901px){
body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest{
 flex:0 0 min(94%,840px)!important;min-height:0!important;
 align-items:stretch!important;background:#eaf0ed!important;
 border:1px solid #90aaa9!important;box-sizing:border-box!important;
}
body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 width:43%!important;flex:0 0 43%!important;
}
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 background:#dbe8e5!important;box-shadow:none!important;
 padding:24px 18px 42px!important;position:relative!important;
 display:flex!important;flex-direction:column!important;
 justify-content:center!important;align-items:center!important;
 box-sizing:border-box!important;transform:none!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 width:100%!important;max-width:none!important;max-height:none!important;
 height:auto!important;aspect-ratio:3/4!important;
 flex:none!important;margin:0!important;border-radius:18px!important;
 background:#f4f1f3!important;overflow:hidden!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid>span{
 position:absolute!important;left:18px!important;bottom:13px!important;
 margin:0!important;font:800 10px/1.4 Georgia,serif!important;
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest{
 flex-basis:min(88vw,560px)!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 width:100%!important;flex-basis:auto!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid .guest-image{
 max-width:360px!important;
}
}/* v8.40.74: constrain guest personal-platform logos and remove leftover floating ornament. */
body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-list{
 display:flex!important;flex-wrap:wrap!important;gap:8px 12px!important;
 align-items:center!important;min-width:0!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-list>a{
 display:inline-flex!important;align-items:center!important;gap:7px!important;
 width:auto!important;max-width:100%!important;min-width:0!important;
 padding:7px 10px!important;text-decoration:none!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-logo{
 display:block!important;width:22px!important;height:22px!important;
 min-width:22px!important;max-width:22px!important;
 min-height:22px!important;max-height:22px!important;
 object-fit:contain!important;flex:0 0 22px!important;
 border-radius:0!important;position:static!important;
}body[data-oe-template="02-scrapbook"] #home-guests .guest-platform-list>a span{
 font-size:13px!important;line-height:1.4!important;
}body[data-oe-template="02-scrapbook"] .trip-site .trip-page::after{
 content:none!important;display:none!important;
}/* v8.40.77: guests section uses a warm editorial palette,visibly distinct
   from the cool blue venue map. Guest cards keep their own framing. */
body[data-oe-template="02-scrapbook"] .trip-site #home-guests{
 background:#f2f0ff!important;
 border-top:1px solid #d4cdec!important;
}body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{
 background:#ddd5ff!important;color:#293946!important;
 border-right:1px solid #c5b9f2!important;
}body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.trip-guest-carousel{
 background:#f2f0ff!important;
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] .trip-site #home-guests>.oe-editorial-rail{
 border-right:0!important;border-bottom:1px solid #c5b9f2!important;
}
}/* v8.40.79: lavender admission-ticket inspired two-tone guest card.
   Keep the established geometry and portrait crop unchanged. */
body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest{
 background:#f9f7ff!important;border:1px solid #bcb1df!important;
 box-shadow:0 8px 22px rgba(94,79,146,.075)!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 background:#e3dcf8!important;
 border-right:1px solid #c8bde5!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-guest-note{
 background:#f9f7ff!important;color:#293946!important;
}body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid>span{
 color:#514973!important;
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] #home-guests .scrap-polaroid{
 border-right:0!important;border-bottom:1px solid #c8bde5!important;
}
}/* v8.40.80: custom first-level pages share the regular BOOTH/EVENT/GUIDE masthead.
   Scope strictly to Template 02; preserve custom content layout choices. */
body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view:not(.oe-page-hidden){
 background:var(--trip-bg,#f7f7f2)!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view:not(.oe-page-hidden)>.wrap{
 width:100%!important;max-width:none!important;
 margin:0!important;padding:0!important;box-sizing:border-box!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head{
 display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;
 align-items:end!important;gap:12px 24px!important;
 padding:0 0 24px!important;margin:0 0 30px!important;
 min-height:0!important;max-width:none!important;
 border:0!important;border-bottom:1px solid #aebfc0!important;
 background:transparent!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head>div{
 min-width:0!important;display:contents!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head .ey{
 display:block!important;grid-column:1 / -1!important;
 font:800 12px/1.5 "Courier New",monospace!important;
 color:#e46b73!important;letter-spacing:.15em!important;
 margin:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head h2{
 display:block!important;grid-column:1!important;
 font:900 clamp(45px,6vw,100px)/.95 Arial,"Microsoft YaHei",sans-serif!important;
 color:#293342!important;letter-spacing:-.065em!important;
 margin:0!important;padding:0!important;text-transform:uppercase!important;
 overflow-wrap:anywhere!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head .section-back{
 display:inline-flex!important;grid-column:2!important;
 align-self:end!important;align-items:center!important;justify-content:center!important;
 position:static!important;margin:0!important;padding:10px 16px!important;
 border:1px solid #9aa9a9!important;border-radius:0!important;
 background:#fff!important;color:#293946!important;
 text-decoration:none!important;
 font:750 13px/1.4 "Microsoft YaHei",sans-serif!important;
 white-space:nowrap!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-intro{
 margin:0 0 30px!important;max-width:1100px!important;
 color:#4b5960!important;line-height:1.8!important;
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head h2{
 font-size:clamp(34px,9vw,62px)!important;
}
}/* v8.40.81: one visual system for all Template 02 first-level pages.
   Override older page-specific and generic custom-page backgrounds. */
body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden){
 --oe-page-surface:#f8f8f1;
 --oe-page-ink:#293342;
 --oe-page-divider:#aebfc0;
 background:var(--oe-page-surface)!important;color:var(--oe-page-ink)!important;
 box-shadow:none!important;border:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) :is(.trip-page-head,.head){
 border-bottom:1px solid #aebfc0!important;background:transparent!important;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) :is(.trip-page-head h2,.head h2){
 color:#293342!important;text-transform:none!important;
 font-family:Arial,"Microsoft YaHei","PingFang SC",sans-serif!important;
 font-weight:900!important;line-height:1.1!important;
 letter-spacing:-.04em!important;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) :is(.trip-page-head>span,.head .ey){
 color:#e46b73!important;
}body[data-oe-template="02-scrapbook"] .trip-site :is(#booths,#activities,#guide,.custom-page-view).oe-page-view:not(.oe-page-hidden) .section-back{
 border:1px solid #9aa9a9!important;background:#fff!important;
 color:#293946!important;border-radius:0!important;
}/* v8.40.83: activity tabs are controls,not a second framed page header.
   Remove both redundant separator lines; preserve the single title divider. */
body[data-oe-template="02-scrapbook"] .trip-site #activities .trip-activity-switch{
 border:0!important;border-top:0!important;border-bottom:0!important;
 box-shadow:none!important;
 padding:0!important;margin:0 0 28px!important;min-height:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site #activities .activity-view-tabs{
 border:0!important;box-shadow:none!important;
}/* Custom templates keep their individual content layouts,but share precisely
   the same section canvas,title-divider spacing and return control as inner pages. */
body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view.oe-page-view:not(.oe-page-hidden){
 background:#f8f8f1!important;color:#293342!important;
 padding:clamp(20px,2.6vw,38px) clamp(20px,3.8vw,60px) 80px!important;
 width:100%!important;max-width:100%!important;margin:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head{
 margin-bottom:30px!important;padding-bottom:24px!important;
 border-bottom:1px solid #aebfc0!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid,body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-intro{
 max-width:none!important;width:100%!important;box-sizing:border-box!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head .section-back{
 border:1px solid #9aa9a9!important;border-radius:0!important;
 background:#fff!important;color:#293946!important;
}/* v8.40.84 — single Template 02 first-level page visual language.
   Hide duplicate prose and legacy pseudo-headings without deleting editable data. */
body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-intro,body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-grid::before,body[data-oe-template="02-scrapbook"] .trip-site #booths .booth-directory-rich::before,body[data-oe-template="02-scrapbook"] .trip-site #activities .activity-detail-list::before,body[data-oe-template="02-scrapbook"] .trip-site #activities .activity-project-list::before{
 content:none!important;display:none!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head::before,body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .head::after,body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid::before,body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid::after{
 content:none!important;display:none!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view.oe-page-view:not(.oe-page-hidden)>.wrap{
 background:transparent!important;border:0!important;box-shadow:none!important;
}/* All custom content presets share the neutral page's card surfaces.
   Grid layout variants (gallery/product/reading/activity/etc.) stay intact. */
body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-grid{
 background:transparent!important;color:#293342!important;
 border:0!important;box-shadow:none!important;
 gap:clamp(16px,2vw,26px)!important;
 padding:0!important;margin:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card{
 background:#fffefa!important;color:#293342!important;
 border:1px solid #c9d2cf!important;border-radius:0!important;
 box-shadow:none!important;transform:none!important;
 min-width:0!important;box-sizing:border-box!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card::before,body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card::after{
 content:none!important;display:none!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card-copy{
 background:transparent!important;color:#293342!important;
 padding:clamp(16px,2vw,26px)!important;min-width:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card-copy>b{
 color:#293342!important;font-family:Arial,"Microsoft YaHei","PingFang SC",sans-serif!important;
 font-weight:800!important;line-height:1.25!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-card-copy p,body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-meta{
 color:#56636a!important;line-height:1.65!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-image{
 background:#e6eeeb!important;border:0!important;border-radius:0!important;
 overflow:hidden!important;box-shadow:none!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-image img{
 width:100%!important;height:100%!important;object-fit:cover!important;
}body[data-oe-template="02-scrapbook"] .trip-site .custom-page-view .custom-page-action{
 color:#293342!important;background:transparent!important;
 border:0!important;border-bottom:1px solid currentColor!important;border-radius:0!important;
 box-shadow:none!important;
}/* v8.40.85: guide page follows the same clean inner-page visual system.
   Detail mount has an extra .guide-detail-content wrapper; constrain that
   wrapper,not only its parent. Remove old decorative pseudo-labels. */
body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-grid,body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-content{
 display:grid!important;grid-template-columns:minmax(0,1fr)!important;
 gap:22px!important;width:100%!important;max-width:none!important;
 margin:0!important;padding:0!important;min-width:0!important;
 border:0!important;background:transparent!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-content::before,body[data-oe-template="02-scrapbook"] .trip-site #guide .guide-detail-grid::before,body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide::before,body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide::after{
 display:none!important;content:none!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide{
 display:grid!important;grid-template-columns:84px minmax(0,1fr)!important;
 column-gap:clamp(18px,2.5vw,40px)!important;row-gap:20px!important;
 align-items:start!important;min-width:0!important;
 padding:clamp(20px,3vw,42px)!important;
 background:#fffefa!important;border:1px solid #c9d2cf!important;
 border-radius:0!important;box-shadow:none!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>span{
 grid-column:1!important;color:#73868b!important;
 font:800 12px/1.5 monospace!important;letter-spacing:.09em!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>div{
 grid-column:2!important;min-width:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide h3{
 margin:8px 0 18px!important;color:#293342!important;
 font:800 clamp(26px,2.6vw,42px)/1.3 "Microsoft YaHei","PingFang SC",sans-serif!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide p{
 margin:0 0 16px!important;color:#48515a!important;
 font:400 clamp(14px,1.05vw,17px)/1.85 "Microsoft YaHei","PingFang SC",sans-serif!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>.guide-access-media{
 grid-column:2!important;display:block!important;box-sizing:border-box!important;
 width:100%!important;min-width:0!important;max-width:100%!important;
 height:auto!important;min-height:220px!important;
 padding:0!important;margin:0!important;overflow:hidden!important;
 aspect-ratio:16/9!important;background:#e6eeeb!important;
 border:0!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>.guide-access-media img{
 display:block!important;width:100%!important;height:100%!important;
 max-width:none!important;min-height:0!important;aspect-ratio:auto!important;
 object-fit:contain!important;
}@media(max-width:900px){body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide{
 grid-template-columns:minmax(0,1fr)!important;padding:20px 17px!important;gap:12px!important;
}body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>span,body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>div,body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide>.guide-access-media{
 grid-column:1!important;
}
}/* v8.40.86: preserve organizer-authored line breaks in visitor guide text. */
body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide p[data-oe-field],body[data-oe-template="02-scrapbook"] .trip-site #guide .scrap-guide p{
 white-space:pre-wrap!important;
 overflow-wrap:anywhere!important;
 word-break:normal!important;
}

@media(min-width:821px){
  body[data-oe-template="02-scrapbook"] #activities .scrap-activity-photo,
  body[data-oe-template="02-scrapbook"] #activities .activity-feature-media{aspect-ratio:auto!important;height:auto!important;min-height:0!important;max-height:none!important;display:block!important;position:relative!important}
  body[data-oe-template="02-scrapbook"] #activities .scrap-activity-photo img,
  body[data-oe-template="02-scrapbook"] #activities .activity-feature-media img{position:static!important;inset:auto!important;display:block!important;width:100%!important;height:auto!important;max-height:none!important;object-fit:cover!important;object-position:center!important}
}

/* C: guest identity band + detail, mobile only. */
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity>small{display:block;font:800 10px/1.2 "Courier New",monospace;letter-spacing:.16em;color:var(--trip-pink);margin-bottom:8px}
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity>.guest-poster-name{display:block;margin:8px 0 16px;font-family:Arial,"Noto Sans SC",sans-serif;font-weight:900;font-size:clamp(26px,2.8vw,50px);line-height:1.08;letter-spacing:-.06em}
@media(min-width:901px){
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity,
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-detail{display:contents!important}
}
@media(max-width:900px){
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest{display:grid!important;grid-template-columns:minmax(170px,52%) minmax(0,1fr)!important;grid-template-areas:"photo identity" "detail detail"!important;grid-template-rows:min(369px,calc(62vw + 37px)) auto!important;flex:0 0 100%!important;width:100%!important;max-width:480px!important;margin:0 auto!important;padding:0!important;gap:0!important;background:#f9f7ff!important;border:1px solid #d8cff0!important;border-radius:18px!important;overflow:hidden!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid{grid-area:photo!important;width:100%!important;max-width:none!important;height:auto!important;min-height:0!important;padding:12px 10px 30px!important;border:0!important;background:#e3dcf8!important;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;align-items:center!important;transform:none!important;box-shadow:none!important;align-self:stretch!important;height:100%!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid .guest-image{width:100%!important;max-width:none!important;aspect-ratio:3/4!important;border:7px solid #fff!important;border-radius:2px!important;background:#fff!important;box-shadow:0 12px 24px #372a5e2b!important;overflow:hidden!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid .guest-image img{width:100%!important;height:100%!important;object-fit:cover!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid .guest-image.empty{width:100%!important;max-width:none!important;height:auto!important;min-height:0!important;aspect-ratio:3/4!important;display:grid!important;place-items:center!important;flex:none!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-polaroid>span{position:static!important;margin-top:10px!important;font:800 9px/1.2 "Courier New",monospace!important;letter-spacing:.16em!important;color:#514973!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-note{display:contents!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity{grid-area:identity!important;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;align-self:stretch!important;height:100%!important;padding:24px 14px 18px!important;background:#e3dcf8!important;min-width:0!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-identity>.guest-poster-name{font-size:32px!important;margin:6px 0 10px!important}
  body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest-detail{grid-area:detail!important;padding:20px 18px 24px!important;background:#f9f7ff!important;border-top:1px solid #e2dcf1!important;min-width:0!important}
}

/* Guest card type scale: labels 12, body 14, platform 14, related 13. */
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block>b,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-platforms>b,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-related-note>b{font-size:12px!important;font-weight:800!important;line-height:1.35!important;letter-spacing:.02em!important;color:#293946!important;margin:0 0 6px!important}
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block .oe-secondary-copy,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block p,
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-info-block span{font-size:14px!important;line-height:1.7!important;font-weight:400!important;color:#5b5364!important}
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-platform-list a span{font-size:14px!important;font-weight:600!important}
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .guest-related-links a{font-size:13px!important;font-weight:700!important}
body[data-oe-template="02-scrapbook"] .trip-site #home-guests#home-guests .scrap-guest .scrap-guest-identity>small{font-size:11px!important;letter-spacing:.14em!important}

body[data-oe-template="02-scrapbook"] .scrap-guest .guest-info-block b,
body[data-oe-template="02-scrapbook"] .scrap-guest .guest-platforms b,
body[data-oe-template="02-scrapbook"] .scrap-guest .guest-related-note b{font-size:12px!important;font-weight:800!important;line-height:1.35!important;letter-spacing:.02em!important;color:#293946!important}
`;