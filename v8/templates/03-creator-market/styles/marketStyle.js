/* 03 marketStyle styles. Keep source order when editing. */
export const marketStyle=`
.cm-site{--primary:#00aeec;--secondary:#a4d9f4;--cm-accent:var(--primary);--cm-accent-ink:#008ac0;--cm-ink:#18191c;--cm-muted:#61666d;--cm-soft:#9499a0;--cm-line:#e3e5e7;--cm-bg:#f7f8fa;--cm-card:#fff;background:var(--cm-bg);color:var(--cm-ink);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;min-height:100vh}
.cm-site .wrap{max-width:1380px;padding:0 24px;margin:0 auto}
.cm-site .nav{position:sticky;top:0;z-index:40;height:70px;background:#fff;border:0;border-bottom:1px solid var(--cm-line);box-shadow:0 2px 10px #00000005;backdrop-filter:none}
.cm-site .nav .wrap{height:100%;display:flex;align-items:center;gap:20px}
.cm-site .brand{font-size:22px;font-weight:1000;letter-spacing:-.05em;color:var(--cm-ink);white-space:nowrap;border:0;background:none;padding:0;box-shadow:none}
.cm-site .nav .links{display:flex;gap:25px;margin-left:auto;align-items:center}
.cm-site .nav .links a{color:var(--cm-muted);font-size:14px;font-weight:700;border:0;background:none;padding:0}
.cm-site .nav .links a:hover{color:var(--cm-accent)}
.cm-site .nav .wrap>.btn{display:none}
.cm-site .btn{background:var(--cm-accent);color:#fff;border:0;border-radius:8px;box-shadow:none;font-weight:800}
.cm-site .hero{min-height:0;display:block;padding:24px 0;background:var(--cm-bg);overflow:visible}
.cm-site .hero:before,.cm-site .hero:after{display:none}
.cm-site .hero-grid{display:grid;grid-template-columns:62% minmax(0,1fr);gap:15px;align-items:stretch;min-height:0}
.cm-site .hero-art{position:relative;order:0;min-height:min(36vw,485px);height:auto}
.cm-site .kv{position:absolute;inset:0;border:0;border-radius:0;box-shadow:none;background-color:#ded4f4;background-image:var(--oe-hero-image-desktop),linear-gradient(130deg,var(--secondary) 0%,#ded4f4 45%,#fbc6df 100%);background-size:cover;background-position:var(--oe-hero-focal-desktop),center;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cm-site .kv:after{display:none}
.cm-site .kv:before{display:none}
.cm-site .kv.empty{background-image:linear-gradient(130deg,var(--secondary) 0%,#ded4f4 45%,#fbc6df 100%)!important}
.cm-site .event-status-badge{border:0;box-shadow:none;background:#e8f7ff;color:var(--cm-accent-ink);border-radius:6px;padding:5px 10px;font-size:12px;font-weight:800;align-self:flex-start}
.cm-kv-fallback{display:none;max-width:88%;text-align:center;overflow-wrap:anywhere;color:#fff;font-size:clamp(56px,7vw,132px);font-weight:1000;line-height:.92;letter-spacing:-.085em;text-shadow:5px 6px #806db0;transform:rotate(-8deg)}
.cm-site .kv.empty .cm-kv-fallback{display:block}
.cm-site .hero-copy{order:1;background:var(--cm-card);border:1px solid var(--cm-line);border-radius:14px;padding:clamp(20px,3vw,42px);display:flex;flex-direction:column;justify-content:center;box-shadow:none}
.cm-site .hero-kicker{font-size:11px;letter-spacing:.12em;color:#00a7de;font-weight:850}
.cm-site .hero-copy h1{font-size:clamp(28px,3vw,50px);letter-spacing:-.05em;line-height:1.16;color:var(--cm-ink);margin:10px 0 16px}
.cm-site .hero-copy p{font-size:14px;line-height:1.8;color:var(--cm-muted);max-width:none;margin:0 0 16px}
.cm-site .hero-copy .meta{display:flex;flex-direction:column;gap:7px;font-size:17px;font-weight:800;color:var(--cm-ink)}
.cm-site .hero-copy .meta .pill{border:0;background:none;padding:0;box-shadow:none;font:inherit;color:inherit}
.cm-site .hero-copy .meta .venue-nav{color:var(--cm-accent-ink);font-size:14px}
.cm-site .section{padding:58px 0 18px;background:transparent;border:0}
.cm-site .section.alt{background:transparent}
.cm-site .head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:21px;border:0}
.cm-site .head h2{font-weight:850;font-size:26px;letter-spacing:-.04em;margin:0;color:var(--cm-ink)}
.cm-site .head .ey{font-size:12px;color:var(--cm-soft);letter-spacing:.08em;font-weight:700;background:none;border:0;padding:0}

.cm-site .oe-page-view .head{border-bottom:1px solid var(--cm-line);padding-bottom:16px;margin-bottom:24px}
/* Shared runtime CSS sizes page headings by #id; 03 keeps portal-sized headings. */
.cm-site .oe-page-view>.wrap>.head h2{font-size:clamp(26px,3vw,36px);line-height:1.2;margin-top:4px!important}
.cm-site .head .ey{color:var(--cm-soft)!important}
.cm-site .section-back{color:var(--cm-accent-ink);font-weight:700;font-size:14px;border:0;background:none}
/* Shared product spotlight, 03 art: featured carousel beside a 2 x 3 product grid */
.cm-spotlight{padding:6px 0 14px}
.cm-site [data-oe-mount="product-spotlight"]{display:grid;grid-template-columns:minmax(0,2.08fr) minmax(0,3fr);gap:18px;align-items:stretch}
.cm-site .spotlight-feature{position:relative;border-radius:12px;overflow:hidden;background:#141414;min-height:420px;display:flex}
.cm-site .spotlight-feature-art{flex:1;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#b6d6ee,#ebb9d9);touch-action:pan-y;cursor:grab}
.cm-site .spotlight-feature-art img{width:100%;height:100%;object-fit:cover}
.cm-site .spotlight-feature-art .spotlight-placeholder{font-size:52px;font-weight:950;color:#fff;padding:24px;text-align:center}
.cm-site .spotlight-feature-info{position:absolute;left:0;right:0;bottom:0;padding:48px 25px 20px;background:linear-gradient(transparent,#15151cdb);color:#fff;pointer-events:none}
.cm-site .spotlight-feature-info h3{margin:5px 0;font-size:23px}
.cm-site .spotlight-feature-info p,.cm-site .spotlight-count{margin:0;font-size:13px;opacity:.8}
.cm-site .spotlight-controls{position:absolute;right:18px;bottom:18px;display:flex;gap:10px}
.cm-site .spotlight-controls button{border:0;border-radius:8px;padding:9px 16px;background:#ffffff30;color:#fff;cursor:pointer}
.cm-site .spotlight-six{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:14px}
.cm-site .spotlight-tile{display:flex;flex-direction:column;gap:6px;min-width:0;color:var(--cm-ink)}
.cm-site .spotlight-tile-art{aspect-ratio:16/9;border-radius:9px;overflow:hidden;background:#f0e8ff;display:flex;align-items:center;justify-content:center}
.cm-site .spotlight-tile-art img{width:100%;height:100%;object-fit:cover}
.cm-site .spotlight-tile-art .spotlight-placeholder{font-weight:900;color:#806db0;padding:10px;text-align:center}
.cm-site .spotlight-tile b{font-size:14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cm-site .spotlight-tile small{font-size:12px;color:var(--cm-soft)}
.cm-site .spotlight-empty{grid-column:1/-1;color:var(--cm-soft);padding:30px 0}
/* Shared components, 03 portal finish: flat white cards instead of sticker outlines */
.cm-site .updates-strip{background:#fff;border:0;border-bottom:1px solid var(--cm-line);padding:14px 0}
.cm-site .ticket,.cm-site .community article,.cm-site .map-static,.cm-site .cm-hot,.cm-site .booth-directory-card,.cm-site .directory-product-card,.cm-site .guide-grid article,.cm-site .sponsors>*{border:1px solid var(--cm-line);border-radius:12px;box-shadow:none!important;background:var(--cm-card)}
.cm-site .cut-ticket:before,.cm-site .cut-ticket:after{display:none}
.cm-site .ticket .price{color:var(--cm-accent-ink)}
.cm-site .ticket-actions .btn,.cm-site .ticket-purchase-link{background:#55ace8;color:#fff;border-radius:9px;padding:15px 26px}
.cm-site .footer{background:#fff;color:#777;border-top:1px solid var(--cm-line);margin-top:50px}
.cm-site .footer h2{color:var(--cm-ink)}
@media(max-width:1100px){.cm-site .hero-grid{grid-template-columns:57% minmax(0,1fr)}}
@media(max-width:800px){
.cm-site .nav .links{gap:10px}.cm-site .nav .links a{font-size:11px}.cm-site .brand{font-size:17px}
.cm-site .hero{padding:12px 0}.cm-site .hero-grid{display:flex;flex-direction:column;gap:10px}.cm-site .hero-art{min-height:245px}.cm-site .hero-copy{padding:18px}.cm-site .hero-copy h1{font-size:28px}
.cm-site .wrap{padding:0 13px}.cm-site .head h2{font-size:23px}
.cm-site [data-oe-mount="product-spotlight"]{grid-template-columns:1fr}.cm-site .spotlight-feature{min-height:260px}
.cm-site .spotlight-six{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto}
}
@media(max-width:800px){.cm-site .kv{background-image:var(--oe-hero-image-mobile),linear-gradient(130deg,var(--secondary) 0%,#ded4f4 45%,#fbc6df 100%);background-position:var(--oe-hero-focal-mobile),center}}

/* 03 entry: portal loading splash instead of a ticket */
.cm-site .loader.cm-entry{background:#f7f8fa!important;place-items:center}
.cm-entry .entry-ticket-label,.cm-entry .stub-barcode,.cm-entry .stub-code{display:none!important}
.cm-entry-gate{cursor:pointer;width:min(760px,92vw);background:none;border:0;padding:0;transform:none;box-shadow:none}
.cm-entry-card{display:grid;grid-template-columns:1.3fr 1fr;background:#fff;border:1px solid var(--cm-line);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px #0000001a}
.cm-site .cm-entry-photo{position:relative;inset:auto;transform:none!important;border:0;border-radius:0!important;width:auto!important;height:auto!important;aspect-ratio:16/10;background-color:#ded4f4;background-image:linear-gradient(130deg,var(--secondary),#ded4f4 45%,#fbc6df);background-size:cover;background-position:center}
.cm-entry-info{padding:28px;display:flex;flex-direction:column;gap:8px;justify-content:center;text-align:left}
.cm-entry-kicker{font-size:11px;letter-spacing:.14em;color:#00a7de;font-weight:850}
.cm-entry-info .entry-ticket-title{font-size:28px;line-height:1.15;color:var(--cm-ink);font-weight:900}
.cm-entry-info .entry-ticket-subtitle{font-size:13px;color:var(--cm-muted)}
.cm-entry-meta{display:flex;flex-direction:column;gap:2px;font-size:14px;color:var(--cm-ink)}
.cm-entry-meta b{font-weight:800}
.cm-entry-progress{height:4px;border-radius:4px;background:var(--cm-line);overflow:hidden;margin-top:10px}
.cm-entry-progress i{display:block;height:100%;width:18%;background:var(--cm-accent);border-radius:inherit;transition:width 1.5s ease}
.loader.entry-playing .cm-entry-progress i{width:100%}
.cm-entry-hint{font-size:12px;color:var(--cm-soft)}
.loader.entry-playing .cm-entry-card{animation:cmEntryOut .45s ease 1.55s forwards}
@keyframes cmEntryOut{to{transform:translateY(-12px) scale(.97);opacity:0}}
.cm-site .loader .skip{background:#fff;color:var(--cm-muted);border:1px solid var(--cm-line);border-radius:999px;box-shadow:none}
/* 03 booth directory: creator-portal toolbar, UP主-style circle cards and video-card works */
.cm-site .booth-directory-rich{background:none!important;border:0;box-shadow:none!important;padding:0!important}
.cm-site .booth-directory-tools{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--cm-line);border-radius:12px;padding:10px 12px;box-shadow:none!important}
.cm-site .directory-tabs{display:flex;gap:4px;background:#f1f2f3;border:0;border-radius:8px;padding:3px}
.cm-site .directory-tabs button{border:0;background:none;border-radius:6px;padding:7px 14px;font-weight:700;color:var(--cm-muted);box-shadow:none}
.cm-site .directory-tabs button.active{background:#fff;color:var(--cm-accent);box-shadow:0 1px 3px #0000001a}
.cm-site .booth-search{flex:1;display:flex;align-items:center;gap:8px;background:#f1f2f3;border:0;border-radius:8px;padding:0 12px;box-shadow:none}
.cm-site .booth-search input{border:0;background:none;height:38px;flex:1;outline:none;box-shadow:none}
.cm-site .booth-directory-tools>button{border:1px solid var(--cm-line);background:#fff;border-radius:8px;padding:8px 12px;font-weight:700;box-shadow:none;color:var(--cm-muted)}
.cm-site .directory-context{color:var(--cm-soft)}
.cm-site .booth-directory-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-top:16px}
.cm-booth{display:flex;gap:14px;align-items:flex-start;background:#fff;border:1px solid var(--cm-line);border-radius:12px;padding:16px;transition:box-shadow .2s}
.cm-booth:hover{box-shadow:0 6px 20px #00000012}
.cm-booth-face{flex:0 0 64px;height:64px;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,var(--secondary),#fbc6df);display:grid;place-items:center;box-shadow:0 0 0 1px var(--cm-line)}
.cm-booth-face img,.cm-booth-face .booth-logo{width:100%!important;height:100%!important;object-fit:cover;border:0;border-radius:50%!important;background:none!important;color:#fff!important;font-weight:900;display:grid;place-items:center;box-shadow:none!important;margin:0!important}
.cm-booth-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.cm-booth-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cm-booth-top h3{margin:0;font-size:16px;font-weight:800;color:var(--cm-ink)}
.cm-booth .booth-no{font-size:11px;font-weight:800;color:var(--cm-accent-ink);background:#e8f7ff;border-radius:4px;padding:2px 6px}
.cm-booth small{color:var(--cm-soft);font-size:12px}
.cm-booth p{margin:2px 0 6px;color:var(--cm-muted);font-size:13px;line-height:1.6}
.cm-booth footer{display:flex;gap:8px;margin-top:auto;flex-wrap:wrap}
.cm-booth .favorite-booth{border:0;border-radius:6px;background:var(--cm-accent);color:#fff;padding:6px 14px;font-weight:700;font-size:12px;box-shadow:none}
.cm-booth .favorite-booth.active{background:var(--cm-line);color:var(--cm-muted)}
.cm-booth .booth-products-link{border:1px solid var(--cm-line);background:#fff;border-radius:6px;padding:6px 12px;font-size:12px;color:var(--cm-muted);box-shadow:none}
.cm-site .product-directory-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;margin-top:16px}
.cm-product{display:flex;flex-direction:column;gap:8px;background:none;border:0}
.cm-product-thumb{position:relative;aspect-ratio:16/10;border-radius:9px;overflow:hidden;background:#f0e8ff}
.cm-product-thumb .directory-product-image{width:100%;height:100%;border:0;padding:0;background:none!important;display:grid;place-items:center;color:#806db0;font-weight:900;box-shadow:none!important;border-radius:0!important}
.cm-product-thumb img{width:100%;height:100%;object-fit:cover}
.cm-product-price{position:absolute;right:8px;bottom:8px;background:#000000a0;color:#fff;border-radius:4px;padding:2px 8px;font-size:12px;font-weight:700}
.cm-product-meta b{font-size:14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--cm-ink)}
.cm-product-meta small{display:block;color:var(--cm-soft);font-size:12px;margin-top:2px}
.cm-product-meta footer{display:flex;justify-content:space-between;align-items:center;margin-top:6px}
.cm-product .product-tag{font-style:normal;font-size:11px;color:var(--cm-accent-ink);background:#e8f7ff;border-radius:4px;padding:2px 6px}
.cm-product .wishlist-product{border:0;background:none;color:var(--cm-soft);font-size:12px;box-shadow:none;padding:0}
.cm-product .wishlist-product.active{color:#fb7299}
/* 03 guide: two-column help-centre list (no oversized first card) */
.cm-site .guide-detail-content{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.cm-guide{display:flex;gap:14px;background:#fff;border:1px solid var(--cm-line);border-radius:12px;padding:18px;grid-column:auto;min-height:0}
.cm-guide-icon{flex:0 0 40px;height:40px;border-radius:10px;background:#e8f7ff;color:var(--cm-accent-ink);display:grid;place-items:center;font-weight:900}
.cm-guide-body{flex:1;min-width:0}
.cm-guide-body small{color:var(--cm-soft);font-size:11px;letter-spacing:.1em;font-weight:700}
.cm-guide-body h3{margin:2px 0 8px;font-size:17px;color:var(--cm-ink)}
.cm-guide-body p{margin:0;color:var(--cm-muted);font-size:13px;line-height:1.8;white-space:pre-line}
.cm-guide .guide-venue-nav{display:inline-block;margin-top:10px;background:var(--cm-accent);color:#fff;border:0;border-radius:6px;box-shadow:none;font-size:12px;padding:7px 14px}
.cm-guide .guide-access-media-empty{display:none}
/* 03 tickets, announcements, community, sponsors, map */
.cm-site .ticket-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.cm-site .cm-ticket{position:relative;display:flex;align-items:center;gap:16px;background:#fff!important;border:1px solid var(--cm-line);border-left:4px solid var(--cm-accent);border-radius:10px;padding:18px 20px;box-shadow:none!important;min-height:0}
.cm-ticket-badge{flex:0 0 auto;font-size:11px;font-weight:800;color:#fff;background:var(--cm-accent);border-radius:4px;padding:3px 8px}
.cm-ticket-body{flex:1;display:flex;flex-direction:column;gap:4px}
.cm-ticket-body h3{margin:0;font-size:16px}
.cm-ticket-body .oe-ticket-gift{font-size:13px;color:var(--cm-muted);white-space:pre-line}
.cm-ticket-body .oe-ticket-note{font-size:12px;color:var(--cm-soft)}
.cm-ticket-price .oe-ticket-price{font-size:22px;font-weight:900;color:#fb7299}
.cm-site .updates-list{display:flex;flex-direction:column;background:#fff;border:1px solid var(--cm-line);border-radius:12px;overflow:hidden}
.cm-update{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--cm-line);color:var(--cm-ink)}
.cm-update:last-child{border-bottom:0}
.cm-update-tag{font-size:11px;font-weight:800;color:#fb7299;border:1px solid #fb7299;border-radius:4px;padding:1px 6px}
.cm-update b{flex:1;font-size:14px;font-weight:600}
.cm-update time{font-size:12px;color:var(--cm-soft)}
.cm-site .community{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.cm-site .cm-social{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--cm-line);border-radius:12px;padding:14px;box-shadow:none!important;min-height:0}
.cm-social-avatar{flex:0 0 44px;height:44px;border-radius:50%;overflow:hidden;background:#e8f7ff;display:grid;place-items:center}
.cm-social-avatar img,.cm-social-avatar>*{width:100%;height:100%;object-fit:cover;border:0;border-radius:50%;margin:0!important;min-height:0!important}
.cm-social-text{flex:1;min-width:0}.cm-social-text b{font-size:14px}.cm-social-text p{margin:2px 0 0;font-size:12px;color:var(--cm-soft)}
.cm-social .social-action{font-size:12px;color:var(--cm-accent-ink);white-space:nowrap;border:0;background:none;padding:0}
.cm-site .sponsors:empty{display:none}
.cm-site #sponsors:has(.sponsors:empty){display:none}
.cm-site .oe-page-view{padding-top:24px}
.cm-site .guide-detail-content{align-items:start}
.cm-site .sponsors{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.cm-site .cm-sponsor{display:flex;flex-direction:column;align-items:center;gap:8px;background:#fff;border:1px solid var(--cm-line);border-radius:12px;padding:16px;box-shadow:none!important;text-align:center}
.cm-site .cm-map-wrap{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:14px}
.cm-site .map-static{min-height:380px}
.cm-site .cm-hot{padding:16px}
.cm-site .map-link-list{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.cm-map-tag{display:inline-flex;gap:4px;align-items:center;background:#f1f2f3;border-radius:999px;padding:6px 12px;font-size:13px;color:var(--cm-ink)}
.cm-map-tag b{color:var(--cm-accent)}
/* 03 footer: one compact row */
.cm-site .footer{padding:28px 0}
.cm-site .footer-grid{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px}
.cm-site .footer-grid>div{display:flex;align-items:center;gap:10px}
.cm-site .footer-grid b{font-size:12px;color:var(--cm-soft);font-weight:700}
.cm-site .footer-grid nav{display:flex;gap:12px}.cm-site .footer-grid nav a{font-size:13px;color:var(--cm-muted)}
.cm-site .footer-brand h2{font-size:16px;margin:0}.cm-site .footer-brand p{margin:0;font-size:12px;color:var(--cm-soft)}
@media(max-width:800px){.cm-site .guide-detail-content{grid-template-columns:1fr}.cm-site .cm-map-wrap{grid-template-columns:1fr}.cm-entry-card{grid-template-columns:1fr}.cm-site .booth-directory-tools{flex-wrap:wrap}}

/* 03 overrides for shared runtime rules (gate filter, editorial guide styling) */
.cm-site .loader .cm-entry-gate{filter:none!important;display:block!important;width:min(780px,92vw)!important;height:auto!important;min-height:0!important;animation:none!important}
.cm-site .cm-entry-gate:before,.cm-site .cm-entry-gate:after{display:none!important}
.cm-site #guide .guide-detail-grid{display:block!important}
.cm-site #guide .cm-guide{background:#fff!important;border:1px solid var(--cm-line);border-radius:12px!important;box-shadow:none!important;padding:18px!important;margin:0!important;color:var(--cm-ink)!important}
.cm-site #guide .cm-guide:before,.cm-site #guide .cm-guide:after{display:none!important}
.cm-site #guide .cm-guide-body h3{color:var(--cm-ink)!important}.cm-site #guide .cm-guide-body p{color:var(--cm-muted)!important}

.cm-site #guide .cm-guide{display:flex!important;flex-direction:row;align-items:flex-start}
.cm-site #guide .cm-guide-icon{flex:0 0 40px;width:40px!important;height:40px!important;margin:0!important}
/* route image sits under the text across the whole card; the empty upload slot is a slim dashed strip */
.cm-site #guide .cm-guide{flex-wrap:wrap}
.cm-site #guide .cm-guide>.guide-access-media{flex:0 0 100%;width:100%!important;min-height:0!important;margin-top:6px!important;border:0;padding:0!important;background:none!important;display:block!important}
.cm-site #guide .cm-guide>.guide-access-media:before{display:none!important}
.cm-site #guide .cm-guide>.guide-access-media img{width:100%!important;height:auto!important;min-height:0!important;max-height:340px!important;object-fit:contain;border-radius:10px;border:1px solid var(--cm-line)}
.cm-site #guide .cm-guide>.guide-access-media-empty{height:64px;border:1px dashed var(--cm-line);border-radius:10px!important;display:grid!important;place-content:center;text-align:center;color:var(--cm-soft)}
.cm-site #guide .cm-guide>.guide-access-media-empty span{font-size:10px;letter-spacing:.14em;font-weight:800}.cm-site #guide .cm-guide>.guide-access-media-empty small{font-size:11px}
.cm-site #guide .guide-venue-nav{background:var(--cm-accent)!important;color:#fff!important;border:0;border-radius:6px!important;box-shadow:none!important;font-size:12px;padding:7px 14px!important}

/* 03 product detail modal */
.pd-detail{position:fixed;inset:0;z-index:150;display:grid;place-items:center;padding:20px;background:#120f20cc}
.pd-detail[hidden]{display:none}
.pd-detail-card{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);width:min(760px,92vw);max-height:84vh;overflow:auto;background:var(--cm-card,#fff);color:var(--cm-ink);border:2px solid var(--cm-line);border-radius:18px;box-shadow:0 24px 70px #0008}
.pd-detail-media{background:var(--cm-bg,#f7f8fa);min-height:220px;display:grid;place-items:center;overflow:hidden}
.pd-detail-media img{width:100%;height:100%;object-fit:cover}
.pd-detail-media em{font-style:normal;font-size:40px;font-weight:1000;color:var(--cm-accent);transform:rotate(-8deg)}
.pd-detail-body{padding:28px;display:flex;flex-direction:column;gap:8px;align-content:start}
.pd-detail-kicker{font-size:10px;letter-spacing:.2em;font-weight:900;color:var(--cm-accent)}
.pd-detail-body h3{margin:0;font-size:clamp(22px,2.4vw,30px);line-height:1.15}
.pd-detail-meta,.pd-detail-tag,.pd-detail-note{margin:0;font-size:13px;line-height:1.7}
.pd-detail-meta{font-weight:900;color:var(--cm-accent-ink)}
.pd-detail-tag{font-weight:800;color:var(--cm-accent-ink)}
.pd-detail-note{white-space:pre-line;color:var(--cm-muted)}
.pd-detail-close{position:absolute;top:10px;right:12px;z-index:2;width:32px;height:32px;border:0;border-radius:50%;background:var(--cm-card,#fff);color:var(--cm-ink);font-size:22px;line-height:1;cursor:pointer;box-shadow:0 2px 8px #0002}
@media(max-width:760px){.pd-detail-card{grid-template-columns:1fr}.pd-detail-media{min-height:180px;max-height:36vh}.pd-detail-body{padding:20px}}
/* 03 product detail uses a vertical product-card composition. */
.pd-detail-price{margin:0;font-size:16px;font-weight:900;color:var(--cm-accent-ink)}
.pd-detail-card{display:flex;flex-direction:column;width:min(520px,92vw)}
.pd-detail-media{aspect-ratio:16/9;min-height:0;max-height:none}
.pd-detail-body{padding:22px 24px 26px}
@media(max-width:760px){.pd-detail-card{display:flex}.pd-detail-media{max-height:none;min-height:0}}
`;

/* bilibili home page: white header with a pink action button, a slim banner strip, channel chips, a carousel beside a grid of random works with a refresh button */
