/* 07 menuStyle styles. */
export const menuStyle=`
/* skeleton: one paper menu lying on the table. The courses (sections) are numbered and separated by dotted rules, never by full-width bands */
.tp-site main{display:block;padding:0 0 10px}
.tp-menu{outline:0!important;counter-reset:course;position:relative;width:min(960px,calc(100% - 8px));margin:54px auto 0;background:var(--tp-paper);border:3px solid var(--tp-brown);border-radius:30px;box-shadow:0 0 0 7px #fff,0 0 0 10px var(--tp-pink),0 30px 60px #5a3d3a26;overflow:hidden}
.tp-menu:before{content:"";position:absolute;inset:12px;border:2px dashed #f0bfcb;border-radius:20px;pointer-events:none;z-index:0}
.tp-menu>*{position:relative;z-index:1}
.tp-menu .hero{padding:44px 44px 30px}
.tp-menu .hero-grid{max-width:none;width:100%;padding:0}
.tp-menu .hero-art{width:100%;max-width:520px}
.tp-menu .tp-title{padding-top:22px!important;padding-bottom:22px!important}
.tp-menu .section,.tp-menu .updates-strip{margin:0;padding:40px 44px 10px;background:none;border:0;border-radius:0;border-top:3px dotted var(--tp-line)}
.tp-menu .section>.wrap,.tp-menu .updates-strip>.wrap{width:auto;max-width:none;margin:0;padding:0}
.tp-menu .section:not(.oe-page-view) .head .ey:before{counter-increment:course;content:"No." counter(course,decimal-leading-zero) "  ·  "}
.tp-menu .oe-page-view{border-top:0}
.tp-menu #tickets .ticket-grid{max-width:none;padding:6px 26px}
.tp-menu #community{padding-bottom:42px}
.tp-menu .timeline,.tp-menu .tp-map{max-width:none}
.tp-menu .featured-activity-grid{grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
.tp-menu #participation .featured-activity-copy{padding:14px 16px 18px}
.tp-menu #participation .featured-activity-copy h3,.tp-menu #participation .featured-activity-copy b{font-size:17px}
.tp-menu .tp-agenda-body,.tp-menu .tp-activity,.tp-menu .tp-guest{box-shadow:none}
.tp-site .footer{margin-top:40px}.tp-site.tp-tight-nav .nav .links{width:auto!important;gap:2px!important;justify-content:center!important}.tp-site.tp-tight-nav .nav .links>a,.tp-site.tp-tight-nav .nav .links>button{flex:0 0 auto!important;min-width:0!important;width:auto!important;padding:0 6px!important;margin:0 -7px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}.tp-site.tp-nav-tall .nav{padding-top:18px!important;padding-bottom:18px!important}.tp-site.tp-nav-tall .nav .wrap{min-height:56px!important;align-items:center!important}.tp-site.tp-nav-wide .nav .wrap{width:calc(100% - 24px)!important;max-width:none!important;margin:0 12px!important;padding:0 18px!important}.tp-site.tp-nav-wide .nav{padding-left:0!important;padding-right:0!important}.tp-site.tp-nav-final.tp-nav-clean.tp-inner-clean.tp-breathe.tp-nav-last.tp-nav-last2 .nav .wrap{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:0!important}.tp-site.tp-nav-last2 .nav .links{position:absolute!important;left:50%!important;transform:translateX(-50%)!important;display:flex!important;align-items:center!important;gap:6px!important;border:0!important}.tp-site.tp-nav-last2 .nav .links>*{flex:0 0 54px!important;min-width:54px!important;text-align:center!important;justify-content:center!important;display:inline-flex!important;align-items:center!important}.tp-site.tp-nav-last .nav .wrap{display:flex!important;align-items:center!important;justify-content:center!important;gap:64px!important;flex-wrap:nowrap!important}.tp-site.tp-nav-last .nav .links{border:0!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:28px!important;flex:0 1 auto!important}.tp-site.tp-nav-last .nav .links>*{flex:0 0 88px!important;min-width:88px!important;text-align:center!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}.tp-site.tp-nav-last .nav .brand{flex:0 0 auto!important}html[data-oe-template="07-tea-party"] #guide .guide-detail-content{display:block!important}html[data-oe-template="07-tea-party"] #guide .guide-access-media{display:block!important;order:-1!important;width:100%!important;aspect-ratio:16/9!important;overflow:hidden!important;margin:0 0 12px!important}html[data-oe-template="07-tea-party"] #guide .guide-access-media img{width:100%!important;height:100%!important;object-fit:cover!important;display:block!important}html[data-oe-template="07-tea-party"] #guide .guide-access-media:not(:has(img)){display:none!important}.tp-site .nav .links .tp-nav-jump{background:none;border:0;font:inherit;color:inherit;cursor:pointer;padding:0;font-weight:inherit;letter-spacing:inherit}.tp-site.tp-nav-final.tp-nav-clean.tp-inner-clean.tp-breathe .hero{padding-top:18px!important;padding-bottom:20px!important}.tp-site.tp-breathe .hero-grid{row-gap:16px!important}.tp-site.tp-breathe .hero-copy.tp-title{margin-bottom:14px!important}html[data-oe-template="07-tea-party"] body{min-width:min(320px,100%)!important}.tp-site.tp-inner-clean .hero-copy:before,.tp-site.tp-inner-clean .tp-menu:before{display:none!important}.tp-site.tp-inner-clean .guest-grid{display:block!important}.tp-site.tp-inner-clean .guest-grid>*{width:100%!important;max-width:none!important;margin-bottom:18px!important}.tp-site.tp-inner-clean .guest-poster,.tp-site.tp-inner-clean .guest-poster *{min-width:0!important;overflow-wrap:anywhere;word-break:normal!important;writing-mode:horizontal-tb!important}.tp-site.tp-nav-clean .nav{border-bottom:0!important;box-shadow:none}.tp-site.tp-nav-clean .nav:after{display:none!important}.tp-site.tp-nav-clean .nav .links{justify-content:center!important}.tp-site.tp-nav-final.tp-nav-clean .hero{padding-top:56px!important;padding-bottom:38px!important}.tp-site.tp-nav-clean .hero .meta{margin-bottom:6px!important}.tp-site #guide .guide-access-media:not(:has(img)){display:none!important}#guide .guide-access-media img:not([src]){display:none!important}.tp-site.tp-nav-final .nav .links{justify-content:center!important}.tp-site.tp-nav-final .nav .btn{margin-left:auto!important}.tp-site.tp-nav-final .hero{padding-top:42px!important}.tp-site.tp-nav-final .hero .kicker,.tp-site.tp-nav-final .hero .hero-kicker{margin-top:0!important}.tp-site .nav .wrap{flex-wrap:nowrap!important;align-items:center!important}.tp-site .nav .brand{flex:0 0 auto!important}.tp-site .nav .links{flex:1 1 auto!important;justify-content:flex-end!important;gap:22px!important;white-space:nowrap}.tp-site .tp-routes{display:none!important}.tp-site .hero{padding-top:26px!important;padding-bottom:34px!important}.tp-hero-tight .tp-site .hero{}.tp-site .hero{padding-top:12px!important}.tp-site .footer .footer-social{display:none!important}.tp-site .footer .footer-grid{grid-template-columns:1.4fr 1fr 1fr!important}
@media(max-width:820px){.tp-menu #community{padding-bottom:34px}.tp-menu .hero-art{width:calc(100% - 36px);max-width:calc(100% - 36px);margin-left:auto;margin-right:auto}.tp-menu{width:calc(100% - 16px);margin-top:34px;border-radius:22px}.tp-menu:before{inset:8px;border-radius:15px}.tp-menu .hero{padding:30px 20px 20px}.tp-menu .section,.tp-menu .updates-strip{padding:30px 20px 6px}.tp-menu #tickets .ticket-grid{padding:4px 14px}}

/* Keep the rounded border and inner dashed frame; remove only the outer shadow. */
.tp-site .tp-menu{background:var(--tp-paper)!important;border:3px solid var(--tp-brown)!important;border-radius:30px!important;box-shadow:none!important}
@media(max-width:820px){.tp-site .tp-menu{border-radius:22px!important}}


/* Give the thank-you sponsors room above the inner dashed frame. */
.tp-site #sponsors{padding-bottom:54px!important}
@media(max-width:820px){.tp-site #sponsors{padding-bottom:38px!important}}

/* Mobile dock: no black outline, shadow or vertical separators; keep the soft dotted top edge. */
.tp-site .mobile-dock{border:0!important;border-top:2px dotted var(--tp-line)!important;box-shadow:none!important}
.tp-site .mobile-dock a{border-right:0!important}

@media(max-width:820px){
  html[data-oe-template="07-tea-party"] .tp-site .nav{border-bottom:0!important}
  .tp-site .nav .links a,.tp-site .nav .links button{box-shadow:none!important}
}

/* Venue map image should touch the outer rounded border, not sit inside a white padding. */
.tp-site .tp-map-frame{padding:0!important;overflow:hidden!important}
.tp-site .tp-map-box{border-radius:0!important}
.tp-site .tp-map-box .map-image-view{width:100%!important;height:100%!important}
.tp-site .tp-map-box .map-image-view img{display:block;width:100%!important;height:100%!important;object-fit:cover!important}
`;
