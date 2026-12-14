/* 03 referenceStyle styles. Keep source order when editing. */
export const referenceStyle=`
.cm-site .nav{height:64px}
.cm-site .brand{color:var(--cm-accent);font-size:21px}
.cm-site .nav .links{margin-left:28px;margin-right:auto;gap:6px}
.cm-site .nav .links a{padding:8px 14px;border-radius:8px;font-size:15px}
.cm-site .nav .links a:hover{background:#f1f2f3;color:var(--cm-ink)}
.cm-site .nav .wrap>.btn{display:inline-flex;background:#fb7299;border-radius:8px;padding:9px 20px;font-size:14px}
.cm-site .hero{padding:16px 0 0}
.cm-site .hero-grid{display:block;position:relative}
.cm-site .hero-art{width:100%;min-height:0;height:auto;aspect-ratio:7/1;max-height:190px}
.cm-site .kv{border-radius:0;background-position:var(--oe-hero-focal-desktop),center}
.cm-kv-fallback{font-size:clamp(28px,4vw,56px);transform:none;text-shadow:3px 3px #806db0;letter-spacing:-.04em}
.cm-site .kv.empty .cm-kv-fallback{display:none}
.cm-site .hero-copy{position:absolute;inset:0 24px;border-radius:12px!important;background:linear-gradient(90deg,#0c1a2ecc,#0c1a2e40 60%,transparent);border:0;border-radius:0;padding:0 24px;color:#fff;flex-direction:row;align-items:center;justify-content:space-between;gap:10px 28px}
.cm-title{display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap}
.cm-site .hero-copy h1{font-size:clamp(20px,2.4vw,32px);margin:0;letter-spacing:-.03em;color:#fff}
.cm-site .hero-copy p{margin:0;font-size:13px;color:#ffffffd0}
.cm-site .hero-copy .hero-kicker{background:#fb7299;color:#fff;border-radius:4px;padding:2px 7px;letter-spacing:.06em}
.cm-site .hero-copy .meta{flex-direction:row;flex-wrap:wrap;gap:6px 22px;font-size:14px;font-weight:700;color:#fff}
.cm-site .hero-copy .meta .venue-nav{font-size:14px;color:#fff;text-decoration:underline}
.cm-channels .wrap{display:flex;gap:8px;overflow:auto;padding-top:10px;padding-bottom:10px}
.cm-spotlight{padding:20px 0 6px}
.cm-feed-head{display:flex;align-items:baseline;gap:12px;margin-bottom:14px}
.cm-feed-head h2{margin:0;font-size:22px;font-weight:850;letter-spacing:-.03em}
.cm-feed-head span{color:var(--cm-soft);font-size:13px}
.cm-shuffle{margin-left:auto;border:1px solid var(--cm-line);background:#fff;color:var(--cm-ink);border-radius:8px;padding:7px 16px;font-size:13px;font-weight:700;cursor:pointer}
.cm-shuffle:hover{color:var(--cm-accent-ink);border-color:var(--cm-accent)}
@media(max-width:800px){.cm-site .nav .wrap>.btn{padding:7px 12px;font-size:12px}.cm-site .nav .links{display:none}.cm-site .hero-art{aspect-ratio:16/9;max-height:none}.cm-site .hero-copy{inset:0;flex-direction:column;align-items:flex-start;justify-content:flex-end;padding:0 14px 12px;background:linear-gradient(transparent,#0c1a2ecc)}.cm-site .hero-copy .meta{display:none}.cm-feed-head span{display:none}.cm-site .event-status-badge{white-space:nowrap;left:12px;top:10px;writing-mode:horizontal-tb}}

/* skeleton: a feed column with a side rail, like the home page of a video portal */
.cm-site main{display:block}
.cm-cols{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start;max-width:1380px;margin:0 auto;padding:0 24px}
.cm-cols .wrap{max-width:none;padding:0;margin:0}
.cm-cols .section,.cm-cols .updates-strip,.cm-cols .cm-spotlight{padding:0;margin:0 0 22px;background:transparent;border:0}
.cm-feed{min-width:0}
.cm-rail{position:sticky;top:78px;display:grid;gap:16px;min-width:0}
.cm-rail .section,.cm-rail .updates-strip{background:#fff;border:1px solid var(--cm-line);border-radius:12px;padding:16px;margin:0}
@media(max-width:1000px){.cm-cols{gap:0}}
.cm-cols .head{margin-bottom:12px}
.cm-cols .head h2{font-size:17px;letter-spacing:0;display:flex;align-items:center;gap:8px}
.cm-cols .head h2:before{content:"";width:4px;height:16px;border-radius:2px;background:var(--cm-accent)}
.cm-cols .head .ey{display:none}
.cm-feed .section{background:#fff;border:1px solid var(--cm-line);border-radius:12px;padding:16px}
.cm-feed .cm-spotlight{background:none;border:0;padding:0}
.cm-rail .updates-list{border:0;border-radius:0;counter-reset:rank;background:none}
.cm-rail .cm-update{counter-increment:rank;padding:9px 0;gap:10px;align-items:flex-start;flex-wrap:wrap}
.cm-rail .cm-update:before{content:counter(rank);flex:0 0 20px;height:20px;border-radius:4px;background:var(--cm-line);color:#61666d;font-size:12px;font-weight:800;display:grid;place-items:center}
.cm-rail .cm-update:nth-child(-n+3):before{background:#fb7299;color:#fff}
.cm-rail .cm-update-tag{display:none}
.cm-rail .cm-update b{flex:1 1 0;min-width:0;font-size:14px;line-height:1.5}
.cm-rail .cm-update time{flex:1 0 100%;padding-left:30px;font-size:12px;margin-top:-4px}
.cm-rail .ticket-grid{grid-template-columns:1fr;gap:10px}
.cm-rail .cm-ticket{flex-wrap:wrap;gap:6px 12px;padding:12px 14px}
.cm-rail .cm-ticket-body{flex:1 1 60%}
.cm-rail .ticket-actions{margin-top:12px}
.cm-rail .ticket-actions .btn,.cm-rail .ticket-purchase-link{width:100%;text-align:center;padding:11px 16px}
.cm-rail .cm-map-wrap{grid-template-columns:1fr}
.cm-rail .map-static{min-height:190px}
.cm-rail .cm-hot{padding:12px}
.cm-feed .community{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
@media(max-width:1000px){.cm-cols{grid-template-columns:1fr;padding:0 13px}.cm-rail{position:static}}

.cm-site .wrap{width:min(1380px,calc(100% - 48px));max-width:none;padding:0;margin-left:auto;margin-right:auto}
.cm-cols{width:min(1380px,calc(100% - 48px));max-width:none;padding:0;margin:0 auto}
.cm-site .spotlight-six{grid-template-rows:none;grid-auto-rows:min-content;align-content:space-between}
.cm-ticket .oe-ticket-note:before,.cm-ticket .oe-ticket-note:after,.cm-ticket .oe-ticket-gift:before,.cm-ticket .oe-ticket-gift:after{display:none!important}
.cm-rail .cm-ticket{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 12px}
.cm-rail .cm-ticket-badge{display:none}
.cm-rail .cm-ticket-price{grid-column:2;grid-row:1}
@media(max-width:1000px){.cm-cols,.cm-site .wrap{width:calc(100% - 26px)}}

.cm-cols .wrap{width:auto;margin:0}
.cm-site .hero-copy{inset:0}
.cm-site .cm-ticket:before,.cm-site .cm-ticket:after{display:none!important}

.cm-site .kv{box-shadow:0 3px 14px #0c1a2e40}

/* 03 banner is a single uploaded image: never show old carousel counters or slide overlays. */
.cm-site .kv .cm-hero-nav,
.cm-site .kv [data-hero-count],
.cm-site .kv [class*="hero-index"],
.cm-site .kv [class*="slide-index"],
.cm-site .kv [class*="hero-count"]{display:none!important}
.cm-site .kv .cm-hero-slide:before,
.cm-site .kv .cm-hero-slide:after{content:none!important;display:none!important}
.cm-site .kv .cm-hero-slide>*{display:none!important}

/* 03 banner has one uploaded image; no slide label overlay. */
.cm-site .kv .cm-hero-label{display:none!important}
`;
