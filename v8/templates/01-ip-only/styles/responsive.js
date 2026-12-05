/* 01 responsive styles. Keep source order when editing. */
export const responsiveStyle = `
/* Desktop readable type floor: one token for every auxiliary label. */
@media(min-width:821px){
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"]{
    --oe-type-small:clamp(14px,1.15vw,16px);
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] small,
 html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] :is(
   .ey,.section-back,.featured-activity-kicker,.featured-activity-link,.featured-activity-copy p,
   .map-static-placeholder span,.map-jump-tag,
   .social-image.empty,.social-action,
   .guest-poster-kicker span,.guest-poster-kicker small,
   .guest-unified-meta b,.guest-unified-meta span,
   .guest-intro-block p,.guest-works-block span,.guest-poster-summary,
   .booth-card-foot>span,.directory-product-card small,
   .quick-card small,.ticket small,.booth small,.zone small,
   .sponsor-card small,.footer p
 ){
    font-size:var(--oe-type-small);
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #guests :is(
   .guest-unified-meta span,.guest-works-block span,.guest-intro-block p,
   .guest-image.empty,.guest-poster-kicker span,.guest-poster-kicker small,
   .guest-poster-summary
 ){
    font-size:var(--oe-type-small);
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #booths :is(span,small,p,.booth-directory-tools button,.booth-directory-tools b),
 html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #activities :is(span,em,small,p,.activity-view-tabs button,.activity-day-tabs button),
 html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #guide :is(span,small,p){
    font-size:var(--oe-type-small);
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] :is(
   #booths .booth-logo-empty,#booths .booth-products-link,#booths .favorite-booth,
   #activities .timetable-no,
   #guide .guide-chapter-no,#guide .guide-access-label,#guide .guide-chapter-head small
 ){
    font-size:var(--oe-type-small);
  }
  /* favorites filter: a quiet count, not a pink badge */
html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #booths .booth-directory-tools>button[data-directory-saved]{
    display:inline-flex;
    align-items:center;
    justify-content:center;
    gap:6px;
    min-height:30px;
    padding:0 12px;
    border:1px solid #e4e4e9;
    border-radius:999px;
    background:var(--panel);
    color:#55525f;
    font-size:12px;
    font-weight:700;
    line-height:1;
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #booths .booth-directory-tools>button[data-directory-saved]>b[data-wishlist-count]{
    display:inline-grid;
    place-items:center;
    min-width:18px;
    height:18px;
    padding:0 5px;
    border-radius:6px;
    background:var(--soft);
    color:var(--soft-text);
    font-size:11px;
    font-weight:800;
    line-height:1;
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #booths .booth-directory-tools>button[data-directory-saved].active{
    border-color:var(--ink);
    background:var(--ink);
    color:var(--panel);
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #booths .booth-directory-tools>button[data-directory-saved].active>b[data-wishlist-count]{
    background:rgba(255,255,255,.16);
    color:var(--panel);
  }
}
/* P0 usability: mobile tap targets ≥44px (WCAG 2.5.5). Scoped to navigation and CTAs only. */
@media(max-width:720px){
  nav a,nav button,[role="tab"],.tabs a,.tabs button,.cm-tabs a,.cm-tabs button,a.btn,a.pill,.ticket-purchase-link,.skip,.section-back{
    min-height:44px;
    min-width:44px;
    display:inline-flex;
    align-items:center;
    justify-content:center;
    padding-top:10px;
    padding-bottom:10px;
  }
  @media(max-width:720px){
    .brand,.ls-more,.bl-more,.tp-more,.bd-more,.tp-update,.bd-update,.update-item,.map-jump-tag{
      min-height:44px;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      padding-top:10px;
      padding-bottom:10px;
    }
    @media(max-width:720px){
      .trip-logo,.venue-nav,.scrap-map-tag,.cm-shuffle,.cm-map-tag{
        min-height:44px;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        padding-top:8px;
        padding-bottom:8px;
      }
      button{
        min-width:44px;
        min-height:44px;
      }
    }
  }
}
html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #updates .updates-list{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
  width:100%;
}
html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #updates .update-item{
  display:grid;
  grid-template-columns:max-content minmax(0,1fr) auto;
  align-items:center;
  gap:12px;
  width:auto;
  min-width:0;
  padding:18px 20px;
  white-space:normal;
}
html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #updates .update-item time{
  white-space:nowrap;
}
html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #updates .update-item b{
  min-width:0;
  overflow-wrap:anywhere;
}
@media(max-width:700px){
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] #updates .updates-list{
    grid-template-columns:1fr;
  }
}
@media(max-width:900px){
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] .hero{
    padding-bottom:32px;
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] .hero-copy{
    padding-top:48px;
    padding-bottom:28px;
  }
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] .hero-grid{
    gap:22px;
  }
}
/* Mobile navigation: keep the existing nav links, as a second scrollable row. */
@media(max-width:900px){
  .nav .wrap{
    height:auto;
    min-height:58px;
    flex-wrap:wrap;
    gap:8px;
    padding:10px 0 8px;
  }
  .nav .links{
    display:flex;
    order:3;
    flex:0 0 100%;
    justify-content:flex-start;
    gap:8px;
    overflow-x:auto;
    font-size:12px;
    padding:0 0 2px;
  }
  .nav .links a{
    flex:0 0 auto;
    min-height:38px;
    padding:8px 11px;
    border:1.5px solid var(--ink);
    border-radius:999px;
    background:var(--panel);
    box-shadow:2px 2px 0 var(--ink);
    font-size:12px;
    white-space:nowrap;
  }
  .nav .links a[data-custom-nav]{
    max-width:none;
  }
}
@media(max-width:900px){
  html.oe-edit[data-oe-template="01-ip-only"] .nav .links{
    display:none;
  }
}
@media(max-width:720px){
  html[data-oe-template="01-ip-only"][data-oe-template="01-ip-only"] .nav .links a{
    min-height:44px;
    min-width:44px;
    display:inline-flex;
    align-items:center;
    justify-content:center;
  }
}
`;