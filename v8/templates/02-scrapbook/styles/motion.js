/* 02 motion styles. Keep source order when editing. */
export const motionStyle = `/* Low-cost homepage motion: compositor-only transforms/opacity; no libraries,media requests,looping hero animations or loading gates. */
@media (hover:hover) and (prefers-reduced-motion:no-preference){
.trip-site .trip-feature .featured-activity-card,
.trip-site .trip-feature .scrap-activity{
  transition:transform .28s ease,box-shadow .28s ease!important;
  will-change:auto;
}
.trip-site .trip-feature .featured-activity-card:hover,
.trip-site .trip-feature .scrap-activity:hover{
  transform:translateY(-5px);
}
.trip-site .trip-feature .featured-activity-card img,
.trip-site .trip-feature .scrap-activity img{
  transition:transform .4s ease!important;
}
.trip-site .trip-feature .featured-activity-card:hover img,
.trip-site .trip-feature .scrap-activity:hover img{
  transform:scale(1.025);
}
.trip-site .trip-ticket-section .scrap-pass{
  transition:transform .28s ease!important;
}
.trip-site .trip-ticket-section .scrap-pass:hover{
  transform:translateY(-4px);
}
.trip-site .trip-map-copy .map-link-list a,
.trip-site .trip-news .scrap-update{
  transition:transform .22s ease!important;
}
.trip-site .trip-map-copy .map-link-list a:hover,
.trip-site .trip-news .scrap-update:hover{
  transform:translateX(4px);
}
}@media(prefers-reduced-motion:reduce){.trip-site .trip-feature .featured-activity-card,.trip-site .trip-feature .scrap-activity,.trip-site .trip-feature img,.trip-site .trip-ticket-section .scrap-pass,.trip-site .trip-map-copy .map-link-list a,.trip-site .trip-news .scrap-update{
  transition:none!important;
}
}/* Seamless typography: lower half of COMMUNITY at top,upper half at bottom.
   Matching font,size,letterspacing,and x coordinate forms one cyclic word. */
.trip-site .trip-social-wallpaper .trip-wallpaper-top,.trip-site .trip-social-wallpaper .trip-wallpaper-bottom{
  left:0;width:max-content;
  font:900 clamp(160px,24vw,385px)/1 Arial,Helvetica,sans-serif;
  letter-spacing:-.075em;white-space:nowrap;
}.trip-site .trip-social-wallpaper .trip-wallpaper-top{top:-.50em}.trip-site .trip-social-wallpaper .trip-wallpaper-bottom{bottom:-.50em}@media(max-width:760px){.trip-site .trip-social-wallpaper .trip-wallpaper-top,.trip-site .trip-social-wallpaper .trip-wallpaper-bottom{font-size:clamp(110px,33vw,195px)}
}@media(hover:hover) and (prefers-reduced-motion:no-preference){.trip-site .trip-index .quick-grid>*{transition:translate .26s ease,filter .26s ease!important}.trip-site .trip-index .quick-grid>*:hover{translate:0 -5px;filter:brightness(1.04)}.trip-site .trip-ticket-section .scrap-pass:hover{filter:brightness(1.035)}.trip-site .trip-map .map-static img{transition:scale .45s ease!important}.trip-site .trip-map .map-static:hover img{scale:1.012}
}@media(prefers-reduced-motion:reduce){.trip-site .trip-index .quick-grid>*,.trip-site .trip-map .map-static img{transition:none!important}
}/* Single deterministic entry motion; renderer marks elements when visible.
   Unlike CSS view-timelines,works in the editable iframe and preview mode. */
@media(prefers-reduced-motion:no-preference){
.trip-site .oe-motion-target{animation:none!important;transition:opacity .72s cubic-bezier(.2,.7,.2,1),translate .72s cubic-bezier(.2,.7,.2,1)!important;opacity:0;translate:0 48px}
.trip-site .oe-motion-target.oe-motion-visible{opacity:1;translate:0 0}
}@media(prefers-reduced-motion:reduce){.trip-site .oe-motion-target{animation:none!important;transition:none!important;opacity:1;translate:none}
}/* Complete the original no-extra-assets animation plan. All use GPU-friendly
   transform/opacity; editing / reduced-motion remain unaffected. */
@media(prefers-reduced-motion:no-preference){
/* Hero: once-only gentle settle, no loading gate or hidden content. */
body[data-oe-current-page="home"] .trip-site .trip-hero-visual .kv,
body:not([data-oe-current-page]) .trip-site .trip-hero-visual .kv{
 animation:oe-kv-settle .95s cubic-bezier(.18,.7,.3,1) both!important;
}
@keyframes oe-kv-settle{from{opacity:.82;scale:1.035}to{opacity:1;scale:1}}
/* Event facts: readable, staggered entrance without making them invisible. */
.trip-site .trip-event-fact{animation:oe-fact-arrive .55s ease-out both!important}
.trip-site .trip-event-fact:nth-child(2){animation-delay:.08s!important}
.trip-site .trip-event-fact:nth-child(3){animation-delay:.16s!important}
.trip-site .trip-event-fact:nth-child(4){animation-delay:.24s!important}
@keyframes oe-fact-arrive{from{opacity:.5;translate:0 16px}to{opacity:1;translate:0 0}}
/* Real card image zoom lives on the media container to avoid overwritten image transforms. */
.trip-site .trip-feature .featured-activity-media{overflow:hidden}
.trip-site .trip-feature .featured-activity-media img{transition:scale .4s ease!important}
.trip-site .trip-feature .featured-activity-card:hover .featured-activity-media img,
.trip-site .trip-feature .scrap-activity:hover .featured-activity-media img{scale:1.045}
/* Ticket watermark seal gently reacts to ticket interaction. */
.trip-site .trip-ticket-list .scrap-pass-watermark{transition:rotate .5s cubic-bezier(.2,.7,.2,1)!important}
.trip-site .trip-ticket-list .scrap-pass:hover .scrap-pass-watermark{rotate:12deg}
/* Link arrow / content response without layout reflow. */
.trip-site .trip-map .map-link-list a{transition:translate .23s ease!important}
.trip-site .trip-map .map-link-list a:hover{translate:6px 0}
.trip-site .trip-news .scrap-update{transition:translate .2s ease!important}
.trip-site .trip-news .scrap-update:hover{translate:4px 0}
}@media(prefers-reduced-motion:reduce){.trip-site .trip-hero-visual .kv,.trip-site .trip-event-fact{animation:none!important}.trip-site .trip-feature .featured-activity-media img,.trip-site .trip-ticket-list .scrap-pass-watermark,.trip-site .trip-map .map-link-list a,.trip-site .trip-news .scrap-update{transition:none!important}
}/* Two identically phased seamless marquees; top shows glyph lower half,bottom glyph upper half. No JS,media requests,or extra libraries. */
.trip-site .trip-social-wallpaper .trip-wallpaper-marquee{
 position:absolute;left:0;right:auto;
 display:flex;width:max-content;max-width:none;
 white-space:nowrap;gap:0;
 font:900 clamp(160px,24vw,385px)/1 Arial,Helvetica,sans-serif;
 letter-spacing:-.075em;color:#c8ff5a;
 animation:oe-community-marquee 36s linear infinite!important;
 will-change:transform;
}.trip-site .trip-social-wallpaper .trip-wallpaper-marquee b{
 display:block;flex:0 0 auto;font:inherit;
 letter-spacing:inherit;white-space:nowrap;
}.trip-site .trip-social-wallpaper .trip-wallpaper-top{top:-.50em;bottom:auto}.trip-site .trip-social-wallpaper .trip-wallpaper-bottom{bottom:-.50em;top:auto}
@keyframes oe-community-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}@media(max-width:760px){.trip-site .trip-social-wallpaper .trip-wallpaper-marquee{font-size:clamp(110px,33vw,195px)}
}@media(prefers-reduced-motion:reduce){.trip-site .trip-social-wallpaper .trip-wallpaper-marquee{animation:none!important;will-change:auto}
}/* Distinct homepage animation language — native CSS only,no download delay. */
@media(prefers-reduced-motion:no-preference){
/* KV opens like two translucent travel shutters, without blocking interaction. */
.trip-site .trip-hero:before,.trip-site .trip-hero:after{
 content:"";position:absolute;top:0;bottom:0;width:51%;z-index:8;
 background:#c5e0dd;pointer-events:none;transform:scaleX(0);
}
.trip-site .trip-hero:before{left:0;transform-origin:left;animation:oe-hero-curtain-left .85s cubic-bezier(.7,0,.2,1) both!important}
.trip-site .trip-hero:after{right:0;transform-origin:right;animation:oe-hero-curtain-right .85s cubic-bezier(.7,0,.2,1) both!important}
@keyframes oe-hero-curtain-left{0%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@keyframes oe-hero-curtain-right{0%{transform:scaleX(1)}100%{transform:scaleX(0)}}
/* Clear, content-safe editorial animations. The containers remain readable even
   if the observer never activates; only decorative elements animate. */
.trip-site .trip-intro-copy.oe-motion-target,
.trip-site .trip-intro-copy.oe-motion-visible,
.trip-site .trip-news>header.oe-motion-target,
.trip-site .trip-news>header.oe-motion-visible,
.trip-site .trip-news .updates-list.oe-motion-target,
.trip-site .trip-news .updates-list.oe-motion-visible,
.trip-site .trip-map-copy.oe-motion-target,
.trip-site .trip-map-copy.oe-motion-visible,
.trip-site .trip-map-paper.oe-motion-target,
.trip-site .trip-map-paper.oe-motion-visible{
 opacity:1;translate:none;clip-path:none;
}
.trip-site .trip-news>header:after,.trip-site .trip-map-copy:after{content:none}
@media(prefers-reduced-motion:no-preference){
/* Intro: a bold editorial headline slides upward, followed by the copy. */
.trip-site .trip-intro-copy.oe-motion-visible h2{
 animation:oe-editorial-rise 1.15s cubic-bezier(.18,.85,.22,1) both!important;
}
.trip-site .trip-intro-copy.oe-motion-visible p{
 animation:oe-editorial-rise 1s cubic-bezier(.18,.85,.22,1) .18s both!important;
}
@keyframes oe-editorial-rise{
 from{opacity:.15;transform:translateY(58px) skewY(3deg)}
 to{opacity:1;transform:translateY(0) skewY(0)}
}
/* News: each entry snaps into place like a magazine card. */
.trip-site .trip-news .updates-list.oe-motion-visible .scrap-update{
 animation:oe-news-arrive .9s cubic-bezier(.16,.8,.2,1) both!important;
}
.trip-site .trip-news .updates-list.oe-motion-visible .scrap-update:nth-child(2){animation-delay:.16s!important}
.trip-site .trip-news .updates-list.oe-motion-visible .scrap-update:nth-child(3){animation-delay:.32s!important}
.trip-site .trip-news .updates-list.oe-motion-visible .scrap-update:nth-child(4){animation-delay:.48s!important}
@keyframes oe-news-arrive{
 from{opacity:.18;transform:translateX(72px) rotate(1deg)}
 to{opacity:1;transform:translateX(0) rotate(0)}
}
/* Map: the media opens like a horizontal travel poster. */
.trip-site .trip-map-paper.oe-motion-visible .map-static{
 animation:oe-map-unfold 1.25s cubic-bezier(.2,.82,.22,1) both!important;
 transform-origin:left center;
}
@keyframes oe-map-unfold{
 from{opacity:.35;clip-path:inset(0 85% 0 0);filter:saturate(.65)}
 to{opacity:1;clip-path:inset(0 0 0 0);filter:saturate(1)}
}
}
/* Posters: paper-mask reveal, no alteration of event images themselves. */
/* Activity content must never depend on scroll-observer success to display.
   Animate cards, not the entire interactive/mount container. */
.trip-site .trip-feature .featured-activity-grid.oe-motion-target,
.trip-site .trip-feature .featured-activity-grid.oe-motion-visible{
  opacity:1;translate:none;clip-path:none;
}
.trip-site .trip-feature .featured-activity-grid .featured-activity-card,
.trip-site .trip-feature .featured-activity-grid .scrap-activity{
  transition:transform .35s ease,box-shadow .35s ease,filter .35s ease!important;
}
@media(prefers-reduced-motion:no-preference){
.trip-site .trip-feature .featured-activity-grid.oe-motion-visible .featured-activity-card,
.trip-site .trip-feature .featured-activity-grid.oe-motion-visible .scrap-activity{
  animation:oe-feature-card-reveal .8s cubic-bezier(.16,.8,.24,1) both!important;
}
.trip-site .trip-feature .featured-activity-grid.oe-motion-visible > :nth-child(2){animation-delay:.12s!important}
.trip-site .trip-feature .featured-activity-grid.oe-motion-visible > :nth-child(3){animation-delay:.24s!important}
@keyframes oe-feature-card-reveal{
from{opacity:.65;translate:0 20px;scale:.975}
to{opacity:1;translate:0 0;scale:1}
}
}
/* Ticket stamps stay static so every ticket card uses the identical seal. */
.trip-site .trip-ticket-list .scrap-pass-watermark{animation:none!important}
/* Collage: cards arrive with their existing quirky angle preserved. */
.trip-site .trip-community .scrap-social{animation:oe-collage-drop .72s backwards!important;animation-play-state:paused!important}
.trip-site .trip-community .community.oe-motion-visible .scrap-social{animation-play-state:running!important}
.trip-site .trip-community .scrap-social:nth-child(2){animation-delay:.10s!important}
.trip-site .trip-community .scrap-social:nth-child(3){animation-delay:.20s!important}
.trip-site .trip-community .scrap-social:nth-child(4){animation-delay:.30s!important}
@keyframes oe-collage-drop{from{opacity:0;translate:0 -28px}to{opacity:1;translate:0 0}}
/* Quick directory responds with a slight tilt, without pointer tracking or CPU loops. */
@media(hover:hover){.trip-site .trip-index .quick-grid>*:hover{rotate:-1.5deg}}
}@media(prefers-reduced-motion:reduce){.trip-site .trip-hero:before,.trip-site .trip-hero:after,.trip-site .trip-news>header:after,.trip-site .trip-map-copy:after{display:none}.trip-site .trip-intro-copy,.trip-site .trip-feature .featured-activity-grid{clip-path:none}.trip-site .trip-community .scrap-social,.trip-site .trip-ticket-list .scrap-pass-watermark{animation:none!important}
}/* Hero paint-order repair: keep the entry curtain below all labels/nav.
   The former z-index:8 overlay obscured the opening typography. */
.trip-site .trip-hero{isolation:isolate}.trip-site .trip-hero-visual{z-index:0}.trip-site .trip-hero:before,.trip-site .trip-hero:after{z-index:1}.trip-site .trip-hero-copy{z-index:3}body[data-oe-current-page="home"] .trip-site .trip-header,body:not([data-oe-current-page]) .trip-site .trip-header{z-index:90}.trip-site .trip-logo,.trip-site .trip-logo b{position:relative;isolation:isolate}@media(prefers-reduced-motion:reduce){.trip-site .trip-hero:before,.trip-site .trip-hero:after{animation:none!important;display:none}
}

`;
