/* 02 features styles. Keep source order when editing. */
const scope = 'html[data-oe-template="02-scrapbook"]';
export const featuresStyle = `/* Feature v8.40.51: consistent full-width editorial rail + three overlapping
   activity posters. Keep all cards in document flow so variable copy is safe. */
@media(min-width:901px){
${scope} .trip-site .trip-feature.oe-editorial-section{
  display:grid;grid-template-columns:minmax(0,27%) minmax(0,73%);
  padding:0;gap:0;align-items:stretch;
  background:#E8F0E2}
${scope} .trip-site .trip-feature.oe-editorial-section>header{
  grid-column:1;grid-row:1;position:relative;
  background:#c9fb62;color:#293946;
  border-right:1px solid #bdc9bd;
  padding:clamp(34px,4vw,66px) clamp(24px,3vw,48px)}
${scope} .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
  grid-column:2;grid-row:1;display:grid;
  grid-template-columns:repeat(12,minmax(0,1fr));
  grid-template-rows:none;grid-auto-rows:auto;
  gap:0;align-items:start;align-content:start;
  min-height:0;padding:clamp(30px,4vw,64px);
  background:transparent;border:0;overflow:visible}

${scope} .trip-site .trip-feature .featured-activity-grid > :nth-child(1){grid-column:1 / 10;grid-row:1}

${scope} .trip-site .trip-feature .featured-activity-grid > :nth-child(2){grid-column:6 / 13;grid-row:2;margin-top:-42px}

${scope} .trip-site .trip-feature .featured-activity-grid > :nth-child(3){grid-column:2 / 11;grid-row:3;margin-top:-42px}
}
${scope} .trip-site .trip-feature .featured-activity-grid>.featured-activity-card,${scope} .trip-site .trip-feature .featured-activity-grid>.scrap-activity{
  display:flex;flex-direction:column;width:100%;
  min-width:0;max-width:none;height:auto;
  padding:0;gap:0;overflow:hidden;
  background:#fff;border:1px solid #cad4cf;
  box-shadow:0 14px 34px rgba(34,55,51,.12)}
${scope} .trip-site .trip-feature .featured-activity-media,${scope} .trip-site .trip-feature .scrap-activity-photo{
  display:block;position:relative;aspect-ratio:16/9;
  width:100%;height:auto;max-height:none;
  min-height:0;padding:0;margin:0;
  border:0;background:#dbe7e2;overflow:hidden}
${scope} .trip-site .trip-feature .featured-activity-media img,${scope} .trip-site .trip-feature .scrap-activity-photo img{
  display:block;position:absolute;inset:0;
  width:100%;height:100%;max-width:none;
  object-fit:cover;object-position:center;
  background:transparent;padding:0}
${scope} .trip-site .trip-feature .featured-activity-copy{
  background:#fff;color:#293946;padding:clamp(17px,2.2vw,30px)}
@media(max-width:900px){
${scope} .trip-site .trip-feature.oe-editorial-section{background:#E8F0E2;display:grid;grid-template-columns:1fr;padding:0;gap:0}
${scope} .trip-site .trip-feature.oe-editorial-section>header{grid-column:1;grid-row:1;background:#c9fb62}
${scope} .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
  grid-column:1;grid-row:2;display:grid;
  grid-template-columns:minmax(0,1fr);gap:18px;
  padding:clamp(18px,4vw,32px);min-height:0;
  background:transparent;border:0}
${scope} .trip-site .trip-feature .featured-activity-grid>*{
  position:relative;grid-column:auto;grid-row:auto;
  margin:0;width:100%;transform:none}
}/* v8.40.52: no overlapping copy — alternating poster cards with balanced text.
   Earlier negative margins collided with variable-length CMS activity descriptions. */
@media(min-width:901px){
${scope} .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 row-gap:clamp(22px,3vw,42px);
 padding:clamp(24px,3vw,48px)}
.trip-site .trip-feature .featured-activity-grid>:nth-child(1){z-index:1}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(1){
 grid-column:1 / 11;grid-row:1;margin:0}
.trip-site .trip-feature .featured-activity-grid>:nth-child(2){z-index:1}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:3 / 13;grid-row:2;margin:0}
.trip-site .trip-feature .featured-activity-grid>:nth-child(3){z-index:1}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:2 / 12;grid-row:3;margin:0}
}
${scope} .trip-site .trip-feature .featured-activity-grid>.featured-activity-card,${scope} .trip-site .trip-feature .featured-activity-grid>.scrap-activity{
 overflow:visible;box-sizing:border-box}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy{
 position:relative;inset:auto;transform:none;
 width:100%;max-width:100%;min-width:0;
 height:auto;max-height:none;overflow:visible;
 box-sizing:border-box;background:#fff;
 color:#293946;text-shadow:none;
 padding:clamp(20px,2.4vw,32px)}
.trip-site .trip-feature .featured-activity-grid .featured-activity-copy *{
 position:relative;max-width:100%;overflow-wrap:break-word}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy *{
 color:#293946;text-shadow:none}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy h2,${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy h3{
 font-size:clamp(24px,2.5vw,38px);line-height:1.12;
 letter-spacing:-.025em;margin:8px 0 12px}
@media(max-width:900px){
${scope} .trip-site .trip-feature .featured-activity-grid>*{margin:0}
}/* v8.40.53: compact overlapping editorial activities and shorter staggered tickets.
   Preserve content height and editing hooks; only visual surfaces overlap. */
@media(min-width:901px){
${scope} .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 padding:clamp(16px,2vw,28px);
 row-gap:0}
.trip-site .trip-feature .featured-activity-grid>:nth-child(2){z-index:2}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:4 / 13;grid-row:2;margin-top:-58px}
.trip-site .trip-feature .featured-activity-grid>:nth-child(3){z-index:3}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:1 / 11;grid-row:3;margin-top:-58px}
${scope} .trip-site .trip-feature .featured-activity-grid>.featured-activity-card,${scope} .trip-site .trip-feature .featured-activity-grid>.scrap-activity{
 display:grid;grid-template-columns:minmax(0,45%) minmax(0,55%);
 align-items:stretch;min-height:0;
 overflow:hidden}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-media,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-photo{
 grid-column:1;grid-row:1;aspect-ratio:auto;
 height:100%;min-height:190px}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 grid-column:2;grid-row:1;align-self:center;
 padding:clamp(15px,1.6vw,25px)}
${scope} .trip-site .trip-feature .featured-activity-grid h2,${scope} .trip-site .trip-feature .featured-activity-grid h3{
 font-size:clamp(21px,2vw,31px);line-height:1.22;
 margin:5px 0 9px}
${scope} .trip-site .trip-feature .featured-activity-grid p{
 font-size:clamp(12px,.95vw,15px);
 line-height:1.5;margin:5px 0 10px}
/* Ticket display: stacked offset passes with a compact horizontal silhouette. */
${scope} .trip-site .trip-ticket-list{padding:clamp(20px,2.6vw,36px)}
${scope} .trip-site .trip-ticket-list .ticket-grid{
 display:flex;flex-direction:column;align-items:stretch;
 gap:12px;padding:0 5%}
${scope} .trip-site .trip-ticket-list .ticket-grid>.scrap-pass{
 width:90%;min-height:112px;max-height:none;
 margin:0;grid-template-columns:minmax(0,1fr) 16% 22%;
 box-shadow:0 8px 22px #23382e14}
${scope} .trip-site .trip-ticket-list .ticket-grid>.scrap-pass:nth-child(odd){align-self:flex-start}
${scope} .trip-site .trip-ticket-list .ticket-grid>.scrap-pass:nth-child(even){align-self:flex-end}
.trip-site .trip-ticket-list .scrap-pass-main{padding:12px 18px;gap:4px}
${scope} .trip-site .trip-ticket-list .scrap-pass aside{padding:10px 13px}
${scope} .trip-site .trip-ticket-list .scrap-pass-art{max-height:140px}
${scope} .trip-site .trip-ticket-list .scrap-pass-watermark{width:86px;height:86px}
${scope} .trip-site .trip-ticket-list .ticket-grid h3{font-size:clamp(17px,1.5vw,23px);line-height:1.25}
}@media(max-width:900px){
${scope} .trip-site .trip-ticket-list .ticket-grid{gap:12px}
${scope} .trip-site .trip-ticket-list .scrap-pass{min-height:112px}
.trip-site .trip-ticket-list .scrap-pass-main{padding:12px 15px}
}/* v8.40.54: moderate size correction after compact v8.40.53.
   Keep stagger and content flow,restore readable card and ticket proportions. */
@media(min-width:901px){
${scope} .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 padding:clamp(23px,2.9vw,43px)}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(2),${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 margin-top:-44px}
${scope} .trip-site .trip-feature .featured-activity-grid>.featured-activity-card,${scope} .trip-site .trip-feature .featured-activity-grid>.scrap-activity{
 grid-template-columns:minmax(0,65%) minmax(0,35%)}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-media,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-photo{
 min-height:265px}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 padding:clamp(21px,2vw,31px)}
${scope} .trip-site .trip-feature .featured-activity-grid h2,${scope} .trip-site .trip-feature .featured-activity-grid h3{
 font-size:clamp(25px,2.45vw,37px);line-height:1.12;
 margin:8px 0 13px}
${scope} .trip-site .trip-feature .featured-activity-grid p{
 font-size:clamp(13px,1.12vw,17px);line-height:1.65;
 margin:7px 0 12px}
${scope} .trip-site .trip-ticket-list{padding:clamp(24px,3vw,43px)}
${scope} .trip-site .trip-ticket-list .ticket-grid{gap:18px;padding:0 3%}
${scope} .trip-site .trip-ticket-list .ticket-grid>.scrap-pass{
 width:94%;min-height:155px;
 grid-template-columns:minmax(0,1fr) 19% 22%}
.trip-site .trip-ticket-list .scrap-pass-main{padding:19px 23px;gap:6px}
${scope} .trip-site .trip-ticket-list .scrap-pass aside{padding:16px 18px}
${scope} .trip-site .trip-ticket-list .scrap-pass-art{max-height:180px}
${scope} .trip-site .trip-ticket-list .scrap-pass-watermark{width:108px;height:108px}
${scope} .trip-site .trip-ticket-list .ticket-grid h3{font-size:clamp(19px,1.7vw,27px)}
}/* Enlarge the venue map's actual display area without cropping uploaded plans. */
${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-paper{
 padding:clamp(12px,1.6vw,24px)}
${scope} .trip-site .trip-map-paper .map-static{
 height:clamp(370px,42vw,640px);
 max-height:640px}
${scope} .trip-site .trip-map-paper .map-static img{
 width:100%;height:100%;object-fit:contain}
@media(max-width:900px){
${scope} .trip-site .trip-feature .featured-activity-grid{gap:20px}
${scope} .trip-site .trip-ticket-list .scrap-pass{min-height:145px}
${scope} .trip-site .trip-ticket-list .scrap-pass-main{padding:17px 19px}
${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-paper{padding:14px}
${scope} .trip-site .trip-map-paper .map-static{height:clamp(330px,60vw,540px)}
}/* v8.40.55: taller feature cards with safe 3-line copy and top-right action.
   Direct-child anchors stay within each card's right-hand content column. */
@media(min-width:901px){
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-media,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-photo{
 min-height:330px}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 position:relative;align-self:stretch;
 display:flex;flex-direction:column;
 justify-content:center;min-height:330px;
 padding:65px clamp(24px,2.5vw,38px) 26px;
 box-sizing:border-box}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy p,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy p{
 min-height:calc(1.65em * 3)}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy > a,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy > a,${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy .featured-activity-link,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy .featured-activity-link{
 position:absolute;top:22px;right:clamp(20px,2.4vw,36px);
 bottom:auto;left:auto;z-index:5;
 margin:0;width:auto;max-width:55%;
 font-size:12px;white-space:nowrap;
 text-decoration:none}
}/* v8.40.56: wider feature cards at the SAME height,souvenir-ticket ratio,and image-first venue map cover without the extra white letterbox. */
@media(min-width:901px){
${scope} .trip-site .trip-feature.oe-editorial-section>.featured-activity-grid{
 padding:clamp(12px,1.8vw,25px)}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(1){
 grid-column:1 / 13}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:2 / 13}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:1 / 13}
/* Preserve the present visual length and three-line copy area. */
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-media,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-photo,${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 min-height:330px}
/* Souvenir pass: less extreme width-to-height aspect, retaining editorial stagger. */
${scope} .trip-site .trip-ticket-list .ticket-grid>.scrap-pass{
 min-height:222px;width:94%;
 grid-template-columns:minmax(0,1fr) 23% 22%}
.trip-site .trip-ticket-list .scrap-pass-main{
 padding:24px 29px;gap:10px;
}
${scope} .trip-site .trip-ticket-list .scrap-pass aside{padding:20px}
${scope} .trip-site .trip-ticket-list .scrap-pass-art{max-height:none;min-height:0}
${scope} .trip-site .trip-ticket-list .scrap-pass-watermark{
 width:130px;height:130px}
${scope} .trip-site .trip-ticket-list .ticket-grid h3{font-size:clamp(23px,2.05vw,32px)}
}/* Map poster uses the whole white stage. Cover is intentional: slight edge
   crop is preferable to empty horizontal/vertical bars. */
${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-paper{
 padding:0}
${scope} .trip-site .trip-map-paper .map-static{
 width:100%;height:clamp(370px,42vw,640px);
 max-height:640px;background:#e8eeec;
 overflow:hidden}
${scope} .trip-site .trip-map-paper .map-static img{
 display:block;width:100%;height:100%;
 object-fit:cover;object-position:center;
 padding:0;margin:0;max-width:none}
@media(max-width:900px){
${scope} .trip-site .trip-map.oe-editorial-section>.trip-map-paper{padding:0}
${scope} .trip-site .trip-ticket-list .scrap-pass{min-height:175px}
}/* v8.40.57 — undo mistaken full-width feature cards.
   Restore three staggered magazine widths and increase only their height. */
@media(min-width:901px){
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(1){
 grid-column:1 / 11}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(2){
 grid-column:4 / 13}
${scope} .trip-site .trip-feature .featured-activity-grid>:nth-child(3){
 grid-column:1 / 11}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-media,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-photo,${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 min-height:395px}
${scope} .trip-site .trip-feature .featured-activity-grid .featured-activity-copy,${scope} .trip-site .trip-feature .featured-activity-grid .scrap-activity-copy{
 padding-top:72px}
/* Keep the admission layout in both editor and preview, including iframe. */
${scope} .trip-site .trip-ticket-section .trip-ticket-list .ticket-grid{
 display:flex;flex-direction:column;
 align-items:stretch;gap:20px}
${scope} .trip-site .trip-ticket-section .trip-ticket-list .ticket-grid>.ticket,${scope} .trip-site .trip-ticket-section .trip-ticket-list .ticket-grid>.scrap-pass{
 display:grid;box-sizing:border-box;
 width:94%;min-height:222px;height:auto;
 grid-template-columns:minmax(0,1fr) 23% 22%;
 grid-auto-rows:minmax(222px,auto);
 flex:none;align-self:flex-start}
${scope} .trip-site .trip-ticket-section .trip-ticket-list .ticket-grid>:nth-child(even){
 align-self:flex-end}
${scope} .trip-site .trip-ticket-list .scrap-pass-main,${scope} .trip-site .trip-ticket-list .ticket-top{min-height:0;align-self:stretch}
}/* Ticket height is independent of edit / preview mode and visible card state. */
${scope} .trip-site .trip-ticket-list .ticket-grid>.ticket{
 box-sizing:border-box;
 min-height:175px}
@media(max-width:900px){
${scope} .trip-site .trip-ticket-list .ticket-grid>.ticket{
 min-height:175px;height:auto}
}/* v8.40.60: fully opaque,seam-free KV; do not tint artwork.
   02 uses full-bleed hero exclusively,regardless of stale mode attributes. */
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero{
 border:0;outline:0;margin:0;
 background:transparent}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual{
 inset:-1px;width:calc(100% + 2px);
 height:calc(100% + 2px);background:transparent}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv{
 inset:0;width:100%;height:100%;
 background-image:var(--oe-hero-image-desktop,none);
 background-size:cover;background-repeat:no-repeat;
 background-position:var(--oe-hero-focal-desktop,center);
 filter:none;opacity:1;
 border:0;outline:0;box-shadow:none;
 transform:none}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv.empty{
 background-image:none;background-color:#c7dedc}
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero:before,${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero:after{display:none}
.trip-site .trip-event-fact .venue-nav{align-items:center;gap:5px;min-width:0}
${scope} .trip-site .trip-event-fact .venue-nav{
 display:inline-flex;
 color:inherit;text-decoration:none;
 cursor:pointer}
.trip-site .trip-event-fact .venue-nav:hover{text-underline-offset:3px}
${scope} .trip-site .trip-event-fact .venue-nav:hover{text-decoration:underline}
.trip-site .trip-event-fact .venue-nav strong{color:inherit;font:inherit;overflow-wrap:anywhere}@media(max-width:900px){
${scope} body[data-oe-template="02-scrapbook"] .trip-site .trip-hero-visual .kv{
 background-image:var(--oe-hero-image-mobile,var(--oe-hero-image-desktop,none));
 background-position:var(--oe-hero-focal-mobile,center)}
}
`;
