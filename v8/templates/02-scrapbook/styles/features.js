/* 02 features styles. Keep source order when editing. */
export const featuresStyle = `/* Feature v8.40.51: consistent full-width editorial rail + three overlapping
   activity posters. Keep all cards in document flow so variable copy is safe. */
@media(min-width:901px){
.trip-site .trip-feature.oe-editorial-section{
  display:grid!important;grid-template-columns:minmax(0,27%) minmax(0,73%)!important;
  padding:0!important;gap:0!important;align-items:stretch!important;
  background:#e6f0eb!important;
}
.trip-site .trip-feature.oe-editorial-section>header{
  grid-column:1!important;grid-row:1!important;position:relative!important;
  background:#c9fb62!important;color:#293946!important;
  border-right:1px solid #bdc9bd!important;
  padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)!important;
}
.trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
  grid-column:2!important;grid-row:1!important;display:grid!important;
  grid-template-columns:repeat(12,minmax(0,1fr))!important;
  grid-template-rows:none!important;grid-auto-rows:auto!important;
  gap:0!important;align-items:start!important;align-content:start!important;
  min-height:0!important;padding:clamp(30px,4vw,64px)!important;
  background:#e9f0ed!important;border:0!important;overflow:visible!important;
}
.trip-site .trip-feature .featured-activity-grid > :nth-child(1){grid-column:1 / 10!important;grid-row:1!important;z-index:1}
.trip-site .trip-feature .featured-activity-grid > :nth-child(2){grid-column:6 / 13!important;grid-row:2!important;margin-top:-42px!important;z-index:2}
.trip-site .trip-feature .featured-activity-grid > :nth-child(3){grid-column:2 / 11!important;grid-row:3!important;margin-top:-42px!important;z-index:3}
}
.trip-site .trip-feature .featured-activity-grid>.featured-activity-card,
.trip-site .trip-feature .featured-activity-grid>.scrap-activity{
  display:flex!important;flex-direction:column!important;width:100%!important;
  min-width:0!important;max-width:none!important;height:auto!important;
  padding:0!important;gap:0!important;overflow:hidden!important;
  background:#fff!important;border:1px solid #cad4cf!important;
  box-shadow:0 14px 34px rgba(34,55,51,.12)!important;
}
.trip-site .trip-feature .featured-activity-media,
.trip-site .trip-feature .scrap-activity-photo{
  display:block!important;position:relative!important;aspect-ratio:16/9!important;
  width:100%!important;height:auto!important;max-height:none!important;
  min-height:0!important;padding:0!important;margin:0!important;
  border:0!important;background:#dbe7e2!important;overflow:hidden!important;
}
.trip-site .trip-feature .featured-activity-media img,
.trip-site .trip-feature .scrap-activity-photo img{
  display:block!important;position:absolute!important;inset:0!important;
  width:100%!important;height:100%!important;max-width:none!important;
  object-fit:cover!important;object-position:center!important;
  background:transparent!important;padding:0!important;
}
.trip-site .trip-feature .featured-activity-copy,
.trip-site .trip-feature .scrap-activity-copy{
  background:#fff!important;color:#293946!important;padding:clamp(17px,2.2vw,30px)!important;
}
@media(max-width:900px){
.trip-site .trip-feature.oe-editorial-section{display:grid!important;grid-template-columns:1fr!important;padding:0!important;gap:0!important}
.trip-site .trip-feature.oe-editorial-section>header{grid-column:1!important;grid-row:1!important;background:#c9fb62!important}
.trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
  grid-column:1!important;grid-row:2!important;display:grid!important;
  grid-template-columns:minmax(0,1fr)!important;gap:18px!important;
  padding:clamp(18px,4vw,32px)!important;min-height:0!important;
  background:#e9f0ed!important;border:0!important;
}
.trip-site .trip-feature .featured-activity-grid>*{
  position:relative!important;grid-column:auto!important;grid-row:auto!important;
  margin:0!important;width:100%!important;transform:none!important;
}
}

/* v8.40.52: no overlapping copy — alternating poster cards with balanced text.
   Earlier negative margins collided with variable-length CMS activity descriptions. */
@media(min-width:901px){
.trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 row-gap:clamp(22px,3vw,42px)!important;
 padding:clamp(24px,3vw,48px)!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(1){
 grid-column:1 / 11!important;grid-row:1!important;margin:0!important;z-index:1;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:3 / 13!important;grid-row:2!important;margin:0!important;z-index:1;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:2 / 12!important;grid-row:3!important;margin:0!important;z-index:1;
}
}
.trip-site .trip-feature .featured-activity-grid>.featured-activity-card,
.trip-site .trip-feature .featured-activity-grid>.scrap-activity{
 overflow:visible!important;box-sizing:border-box!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 position:relative!important;inset:auto!important;transform:none!important;
 width:100%!important;max-width:100%!important;min-width:0!important;
 height:auto!important;max-height:none!important;overflow:visible!important;
 box-sizing:border-box!important;background:#fff!important;
 color:#293946!important;text-shadow:none!important;
 padding:clamp(20px,2.4vw,32px)!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy *,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy *{
 position:relative;max-width:100%;overflow-wrap:break-word;
 color:#293946!important;text-shadow:none!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy h2,
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy h3,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy h2,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy h3{
 font-size:clamp(24px,2.5vw,38px)!important;line-height:1.25!important;
 letter-spacing:-.025em!important;margin:8px 0 12px!important;
}
@media(max-width:900px){
.trip-site .trip-feature .featured-activity-grid>*{margin:0!important}
}

/* v8.40.53: compact overlapping editorial activities and shorter staggered tickets.
   Preserve content height and editing hooks; only visual surfaces overlap. */
@media(min-width:901px){
.trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 padding:clamp(16px,2vw,28px)!important;
 row-gap:0!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(1){
 grid-column:1 / 11!important;grid-row:1!important;margin:0!important;z-index:1;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:4 / 13!important;grid-row:2!important;margin-top:-58px!important;z-index:2;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:1 / 11!important;grid-row:3!important;margin-top:-58px!important;z-index:3;
}
.trip-site .trip-feature .featured-activity-grid>.featured-activity-card,
.trip-site .trip-feature .featured-activity-grid>.scrap-activity{
 display:grid!important;grid-template-columns:minmax(0,45%) minmax(0,55%)!important;
 align-items:stretch!important;min-height:0!important;
 overflow:hidden!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-media,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-photo{
 grid-column:1!important;grid-row:1!important;aspect-ratio:auto!important;
 height:100%!important;min-height:190px!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 grid-column:2!important;grid-row:1!important;align-self:center!important;
 padding:clamp(15px,1.6vw,25px)!important;
}
.trip-site .trip-feature .featured-activity-grid h2,
.trip-site .trip-feature .featured-activity-grid h3{
 font-size:clamp(21px,2vw,31px)!important;line-height:1.22!important;
 margin:5px 0 9px!important;
}
.trip-site .trip-feature .featured-activity-grid p{
 font-size:clamp(12px,.95vw,15px)!important;
 line-height:1.5!important;margin:5px 0 10px!important;
}
/* Ticket display: stacked offset passes with a compact horizontal silhouette. */
.trip-site .trip-ticket-list{padding:clamp(20px,2.6vw,36px)!important}
.trip-site .trip-ticket-list .ticket-grid{
 display:flex!important;flex-direction:column!important;align-items:stretch!important;
 gap:12px!important;padding:0 5%!important;
}
.trip-site .trip-ticket-list .ticket-grid>.scrap-pass{
 width:90%!important;min-height:112px!important;max-height:none!important;
 margin:0!important;grid-template-columns:minmax(0,1fr) 16% 22%!important;
 box-shadow:0 8px 22px #23382e14!important;
}
.trip-site .trip-ticket-list .ticket-grid>.scrap-pass:nth-child(odd){align-self:flex-start!important}
.trip-site .trip-ticket-list .ticket-grid>.scrap-pass:nth-child(even){align-self:flex-end!important}
.trip-site .trip-ticket-list .scrap-pass-main{padding:12px 18px!important;gap:4px!important}
.trip-site .trip-ticket-list .scrap-pass aside{padding:10px 13px!important}
.trip-site .trip-ticket-list .scrap-pass-art{max-height:140px!important}
.trip-site .trip-ticket-list .scrap-pass-watermark{width:86px!important;height:86px!important}
.trip-site .trip-ticket-list .ticket-grid h3{font-size:clamp(17px,1.5vw,23px)!important;line-height:1.25!important}
}
@media(max-width:900px){
.trip-site .trip-feature .featured-activity-grid>*{margin:0!important}
.trip-site .trip-ticket-list .ticket-grid{gap:12px!important}
.trip-site .trip-ticket-list .scrap-pass{min-height:112px!important}
.trip-site .trip-ticket-list .scrap-pass-main{padding:12px 15px!important}
}

/* v8.40.54: moderate size correction after compact v8.40.53.
   Keep stagger and content flow, restore readable card and ticket proportions. */
@media(min-width:901px){
.trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 padding:clamp(23px,2.9vw,43px)!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(2),
.trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 margin-top:-44px!important;
}
.trip-site .trip-feature .featured-activity-grid>.featured-activity-card,
.trip-site .trip-feature .featured-activity-grid>.scrap-activity{
 grid-template-columns:minmax(0,65%) minmax(0,35%)!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-media,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-photo{
 min-height:265px!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 padding:clamp(21px,2vw,31px)!important;
}
.trip-site .trip-feature .featured-activity-grid h2,
.trip-site .trip-feature .featured-activity-grid h3{
 font-size:clamp(25px,2.45vw,37px)!important;line-height:1.25!important;
 margin:8px 0 13px!important;
}
.trip-site .trip-feature .featured-activity-grid p{
 font-size:clamp(13px,1.12vw,17px)!important;line-height:1.65!important;
 margin:7px 0 12px!important;
}
.trip-site .trip-ticket-list{padding:clamp(24px,3vw,43px)!important}
.trip-site .trip-ticket-list .ticket-grid{gap:18px!important;padding:0 3%!important}
.trip-site .trip-ticket-list .ticket-grid>.scrap-pass{
 width:94%!important;min-height:155px!important;
 grid-template-columns:minmax(0,1fr) 19% 22%!important;
}
.trip-site .trip-ticket-list .scrap-pass-main{padding:19px 23px!important;gap:6px!important}
.trip-site .trip-ticket-list .scrap-pass aside{padding:16px 18px!important}
.trip-site .trip-ticket-list .scrap-pass-art{max-height:180px!important}
.trip-site .trip-ticket-list .scrap-pass-watermark{width:108px!important;height:108px!important}
.trip-site .trip-ticket-list .ticket-grid h3{font-size:clamp(19px,1.7vw,27px)!important}
}
/* Enlarge the venue map's actual display area without cropping uploaded plans. */
.trip-site .trip-map.oe-editorial-section>.trip-map-paper{
 padding:clamp(12px,1.6vw,24px)!important;
}
.trip-site .trip-map-paper .map-static{
 height:clamp(370px,42vw,640px)!important;
 max-height:640px!important;
}
.trip-site .trip-map-paper .map-static img{
 width:100%!important;height:100%!important;object-fit:contain!important;
}
@media(max-width:900px){
.trip-site .trip-feature .featured-activity-grid{gap:20px!important}
.trip-site .trip-ticket-list .scrap-pass{min-height:145px!important}
.trip-site .trip-ticket-list .scrap-pass-main{padding:17px 19px!important}
.trip-site .trip-map.oe-editorial-section>.trip-map-paper{padding:14px!important}
.trip-site .trip-map-paper .map-static{height:clamp(330px,60vw,540px)!important}
}

/* v8.40.55: taller feature cards with safe 3-line copy and top-right action.
   Direct-child anchors stay within each card's right-hand content column. */
@media(min-width:901px){
.trip-site .trip-feature .featured-activity-grid .featured-activity-media,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-photo{
 min-height:330px!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 position:relative!important;align-self:stretch!important;
 display:flex!important;flex-direction:column!important;
 justify-content:center!important;min-height:330px!important;
 padding:65px clamp(24px,2.5vw,38px) 26px!important;
 box-sizing:border-box!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy p,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy p{
 min-height:calc(1.65em * 3)!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy > a,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy > a,
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy .featured-activity-link,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy .featured-activity-link{
 position:absolute!important;top:22px!important;right:clamp(20px,2.4vw,36px)!important;
 bottom:auto!important;left:auto!important;z-index:5!important;
 margin:0!important;width:auto!important;max-width:55%!important;
 font-size:12px!important;white-space:nowrap!important;
 text-decoration:none!important;
}
}

/* v8.40.56: wider feature cards at the SAME height, souvenir-ticket ratio,
   and image-first venue map cover without the extra white letterbox. */
@media(min-width:901px){
.trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 padding:clamp(12px,1.8vw,25px)!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(1){
 grid-column:1 / 13!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:2 / 13!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:1 / 13!important;
}
/* Preserve the present visual length and three-line copy area. */
.trip-site .trip-feature .featured-activity-grid .featured-activity-media,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-photo,
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 min-height:330px!important;
}
/* Souvenir pass: less extreme width-to-height aspect, retaining editorial stagger. */
.trip-site .trip-ticket-list .ticket-grid>.scrap-pass{
 min-height:222px!important;width:94%!important;
 grid-template-columns:minmax(0,1fr) 23% 22%!important;
}
.trip-site .trip-ticket-list .scrap-pass-main{
 padding:24px 29px!important;gap:10px!important;
}
.trip-site .trip-ticket-list .scrap-pass aside{padding:20px!important}
.trip-site .trip-ticket-list .scrap-pass-art{max-height:none!important;min-height:0!important}
.trip-site .trip-ticket-list .scrap-pass-watermark{
 width:130px!important;height:130px!important;
}
.trip-site .trip-ticket-list .ticket-grid h3{font-size:clamp(23px,2.05vw,32px)!important}
}
/* Map poster uses the whole white stage. Cover is intentional: slight edge
   crop is preferable to empty horizontal/vertical bars. */
.trip-site .trip-map.oe-editorial-section>.trip-map-paper{
 padding:0!important;
}
.trip-site .trip-map-paper .map-static{
 width:100%!important;height:clamp(370px,42vw,640px)!important;
 max-height:640px!important;background:#e8eeec!important;
 overflow:hidden!important;
}
.trip-site .trip-map-paper .map-static img{
 display:block!important;width:100%!important;height:100%!important;
 object-fit:cover!important;object-position:center!important;
 padding:0!important;margin:0!important;max-width:none!important;
}
@media(max-width:900px){
.trip-site .trip-map.oe-editorial-section>.trip-map-paper{padding:0!important}
.trip-site .trip-map-paper .map-static{height:clamp(330px,60vw,540px)!important}
.trip-site .trip-ticket-list .scrap-pass{min-height:175px!important}
}

/* v8.40.57 — undo mistaken full-width feature cards.
   Restore three staggered magazine widths and increase only their height. */
@media(min-width:901px){
.trip-site .trip-feature .featured-activity-grid>:nth-child(1){
 grid-column:1 / 11!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:4 / 13!important;
}
.trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:1 / 11!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-media,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-photo,
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 min-height:395px!important;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy,
.trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 padding-top:72px!important;
}
/* Keep the admission layout in both editor and preview, including iframe. */
.trip-site .trip-ticket-section .trip-ticket-list .ticket-grid{
 display:flex!important;flex-direction:column!important;
 align-items:stretch!important;gap:20px!important;
}
.trip-site .trip-ticket-section .trip-ticket-list .ticket-grid>.ticket,
.trip-site .trip-ticket-section .trip-ticket-list .ticket-grid>.scrap-pass{
 display:grid!important;box-sizing:border-box!important;
 width:94%!important;min-height:222px!important;height:auto!important;
 grid-template-columns:minmax(0,1fr) 23% 22%!important;
 grid-auto-rows:minmax(222px,auto)!important;
 flex:none!important;align-self:flex-start!important;
}
.trip-site .trip-ticket-section .trip-ticket-list .ticket-grid>:nth-child(even){
 align-self:flex-end!important;
}
.trip-site .trip-ticket-list .scrap-pass-main,
.trip-site .trip-ticket-list .ticket-top{min-height:0!important;align-self:stretch!important}
}
/* Ticket height is independent of edit / preview mode and visible card state. */
.trip-site .trip-ticket-list .ticket-grid>.ticket{
 box-sizing:border-box!important;
 min-height:175px!important;
}
@media(max-width:900px){
.trip-site .trip-ticket-list .ticket-grid>.ticket{
 min-height:175px!important;height:auto!important;
}
}

/* v8.40.60: fully opaque, seam-free KV; do not tint artwork.
   02 uses full-bleed hero exclusively, regardless of stale mode attributes. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero{
 border:0!important;outline:0!important;margin:0!important;
 background:transparent!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual{
 inset:-1px!important;width:calc(100% + 2px)!important;
 height:calc(100% + 2px)!important;background:transparent!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv{
 inset:0!important;width:100%!important;height:100%!important;
 background-image:var(--oe-hero-image-desktop,none)!important;
 background-size:cover!important;background-repeat:no-repeat!important;
 background-position:var(--oe-hero-focal-desktop,center)!important;
 filter:none!important;opacity:1!important;
 border:0!important;outline:0!important;box-shadow:none!important;
 transform:none!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv.empty{
 background-image:none!important;background-color:#c7dedc!important;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv.empty .trip-kv-placeholder{
 display:flex!important;position:absolute;inset:0;
 align-items:center;justify-content:center;flex-direction:column;
}
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero:before,
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero:after{display:none!important}
.trip-site .trip-event-fact .venue-nav{
 display:inline-flex!important;align-items:center;gap:5px;
 color:inherit!important;text-decoration:none!important;
 cursor:pointer!important;min-width:0;
}
.trip-site .trip-event-fact .venue-nav:hover{text-decoration:underline!important;text-underline-offset:3px}
.trip-site .trip-event-fact .venue-nav strong{color:inherit;font:inherit;overflow-wrap:anywhere}
@media(max-width:900px){
body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv{
 background-image:var(--oe-hero-image-mobile,var(--oe-hero-image-desktop,none))!important;
 background-position:var(--oe-hero-focal-mobile,center)!important;
}
}

`;
