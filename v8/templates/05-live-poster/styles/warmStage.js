/* 05 warmStage styles. */
export const warmStage=String.raw`
html[data-oe-template="05-live-poster"] #home-guide .guide-detail-grid,html[data-oe-template="06-band-live"] #home-guide .guide-detail-grid{grid-template-columns:1fr!important;display:grid!important;gap:14px!important}
html[data-oe-template="05-live-poster"] #home-guide .guide-card,html[data-oe-template="06-band-live"] #home-guide .guide-card{color:var(--ls-soft,#33251c)!important;background:#fffdf7!important;border:1px solid var(--ls-line,#e3d1b8)!important;border-radius:14px!important;padding:16px 18px!important}
html[data-oe-template="05-live-poster"] #home-guide .guide-card *,html[data-oe-template="06-band-live"] #home-guide .guide-card *{color:inherit!important}
html[data-oe-template="05-live-poster"] #home-guide .guide-card h3,html[data-oe-template="06-band-live"] #home-guide .guide-card h3{color:#b23a22!important}
html[data-oe-template="05-live-poster"] .guest-related-links a,html[data-oe-template="06-band-live"] .guest-related-links a{pointer-events:none!important;color:#8a6a52!important;text-decoration:none!important;border-color:#e3d1b8!important}
html[data-oe-template="05-live-poster"] .guest-related-note,html[data-oe-template="06-band-live"] .guest-related-note{background:#f7eddc!important;color:#3a2b22!important}
html[data-oe-template="05-live-poster"] #home-guide .section-back{display:none!important}
/* The inline 观演秩序 section mounts its cards in .guide-detail-content; the shared renderer keeps
   a 112px index rail column for Template 01's guide page, which this template does not use. */
html[data-oe-template="05-live-poster"] #home-guide .guide-detail-grid{display:block!important}
html[data-oe-template="05-live-poster"] #home-guide .guide-detail-content{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))!important;gap:16px!important}
.ls-site #updates{padding-top:72px!important}.ls-site .ls-news-head{margin-bottom:20px!important}
.ls-site .live-pass-band{background:var(--ls-pink)!important;color:#fff!important}
.ls-site .live-pass-price{color:var(--ls-cyan)!important}
.ls-site .live-pass{border-color:var(--ls-line)!important;background:#fffdf7!important}
.ls-site .ls-news-list .live-update{display:grid!important;grid-template-columns:44px 64px minmax(0,1fr) 20px!important;align-items:center!important;gap:12px!important;background:#fffdf7!important;border:1px solid var(--ls-line)!important;border-radius:14px!important;padding:14px 16px!important;margin-bottom:10px!important}
.ls-site .ls-news-list .live-update span{font-style:italic!important;font-weight:900!important;color:var(--ls-pink)!important}
.ls-site .ls-news-list .live-update time{color:#8a6a52!important}
.ls-site .ls-news-list .live-update b{color:var(--ls-soft)!important;font-size:15px!important}
html[data-oe-template="05-live-poster"] .footer{display:none!important}

html[data-oe-template="05-live-poster"] #home-guests .section-back{display:none!important}
/* 暖色浅背景舞台：嘉宾活动 / 舞台演出 / 乐队都能用，不做夜店霓虹 */
.ls-site{--ls-bg:#fbf3e6;--ls-bg2:#f6e9d6;--ls-pink:#c8402a;--ls-cyan:#b97a25;--ls-yellow:#e0a13c;--ls-violet:#8a4a33;--ls-line:#d9c6ae;--ls-soft:#3a2b22;background:#fbf3e6;color:#33251c}
.ls-site .ls-titlebar{background:linear-gradient(90deg,#b23a22,#d8452b 55%,#e8a33d)!important;color:#fff}
.ls-site .hero{background:radial-gradient(ellipse 70% 40% at 50% 0,#e8a33d33,transparent 72%),#fbf3e6!important}
.ls-site .hero-art .kv{background-image:var(--oe-hero-image-desktop,none),linear-gradient(150deg,#f3c68f,#e8a33d 55%,#d8452b)!important;background-size:cover!important;background-position:var(--oe-hero-focal-desktop,50% 50%)!important;background-repeat:no-repeat!important;box-shadow:0 22px 50px #b23a2233!important}
.ls-site .hero h1{color:#2b1d15!important;text-shadow:none!important}
.ls-site .hero-copy p{color:#5a4433!important}
.ls-site .nav{background:#fdf7ec!important;border-color:#e3d1b8!important}
.ls-site .nav .brand{color:#b23a22!important}
.ls-site .ls-btn{background:#fffaf0!important;color:#3a2b22!important;border-color:#d9c6ae!important;box-shadow:0 4px 0 #0001!important}
.ls-site .ls-btn.pink,.ls-site .ls-btn.yellow{background:#d8452b!important;color:#fff!important;box-shadow:0 4px 0 #0001!important}
.ls-site .pill{background:#fffaf0!important;color:#8a4a33!important;border-color:#d9c6ae!important}.ls-site .pill,.ls-site .pill *{color:#8a4a33!important}.ls-site .event-status-badge{background:#fffaf0!important;color:#8a4a33!important;border:1px solid #d9c6ae!important}
.ls-site .section{background:#fffdf7!important;border-color:#e3d1b8!important;box-shadow:0 10px 30px #b23a2210!important}
.ls-site .section h2,.ls-site .section .eyebrow{color:#b23a22!important}
.ls-site .timeline .row,.ls-site .timeline>*{border-color:#e3d1b8!important}
.ls-site .ls-routes{display:none!important}
html[data-oe-template="05-live-poster"] .mobile-dock{display:none!important}
/* 05 配色方案：暖阳（默认）/ 雾蓝 / 森绿 / 沙紫 */
`;
