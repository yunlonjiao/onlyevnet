/* Template 08 · 生日应援: a birthday card for a character or an idol. Cream paper with confetti,
   bunting, balloons and a polaroid photo; the home page leads with what is set up, what can be
   taken home and when. The accent follows the template colour, so each character can have their
   own. Hooks follow Template 01; everything visual is scoped to .bd-site. */
import {coreStyle,coreSection,head,ownMapSection,ownCommunitySection,ownSponsorsSection} from '/v8/templates/shared-sections.js';

const style=`
@media(min-width:761px){html[data-oe-template="08-birthday"] #activities .bd-step{grid-template-columns:52px 110px minmax(0,1fr)!important}html[data-oe-template="08-birthday"] #activities .bd-step-no{grid-column:1!important}html[data-oe-template="08-birthday"] #activities .bd-step-time{grid-column:2!important;white-space:nowrap!important}html[data-oe-template="08-birthday"] #activities .bd-step-body{grid-column:3!important;width:auto!important;max-width:none!important;min-width:0!important}}
@media(max-width:760px){html[data-oe-template="08-birthday"] #activities article.bd-step{display:grid!important;grid-template-columns:56px minmax(0,1fr)!important;grid-template-areas:"no time" "body body"!important;gap:10px 12px!important;align-items:center!important}html[data-oe-template="08-birthday"] #activities .bd-step-no{grid-area:no!important;position:static!important}html[data-oe-template="08-birthday"] #activities .bd-step-time{grid-area:time!important;white-space:nowrap!important;justify-self:start!important}html[data-oe-template="08-birthday"] #activities .bd-step-body{grid-area:body!important;width:100%!important;max-width:none!important;min-width:0!important}}


html[data-oe-template="08-birthday"] #activities .bd-step{grid-template-columns:52px 110px minmax(0,1fr)!important;gap:16px!important;align-items:start!important}
html[data-oe-template="08-birthday"] #activities .bd-step-time{white-space:nowrap!important}
html[data-oe-template="08-birthday"] #activities .bd-step-body{width:auto!important;max-width:none!important;min-width:0!important}

@media(max-width:1279px){html[data-oe-template="08-birthday"] #guide .guide-detail-content .bd-tip{flex:0 0 100%!important;max-width:100%!important;width:100%!important}}
@media(max-width:760px){html[data-oe-template="08-birthday"] #guide .guide-detail-content .bd-tip{flex:0 0 100%!important;max-width:100%!important;width:100%!important}html[data-oe-template="08-birthday"] #guide .guide-detail-content{display:block!important}html[data-oe-template="08-birthday"] #guide .bd-tip{width:100%!important}}
@media(max-width:760px){html[data-oe-template="08-birthday"] .mobile-dock{display:flex!important;left:0!important;right:0!important;width:auto!important}html[data-oe-template="08-birthday"] .mobile-dock a{flex:1 1 0!important;min-width:0!important;text-align:center!important;justify-content:center!important;padding:11px 4px!important}}
html[data-oe-template="08-birthday"].oe-edit .mobile-dock{display:none!important}

html[data-oe-template="08-birthday"] #guide article.bd-tip{display:flex!important;flex-direction:column!important;height:auto!important;min-height:0!important}
html[data-oe-template="08-birthday"] #guide article.bd-tip>button.guide-access-media{order:-1!important;flex:0 0 auto!important}
html[data-oe-template="08-birthday"] #guide article.bd-tip>span.bd-tip-pin{order:-2!important;flex:0 0 auto!important}

html[data-oe-template="08-birthday"] #guide .bd-tip{display:flex!important;flex-direction:column!important;height:auto!important;min-height:0!important}
html[data-oe-template="08-birthday"] #guide .guide-access-media{order:-1!important}
html[data-oe-template="08-birthday"] #guide .bd-tip-pin{order:-2!important}
html[data-oe-template="08-birthday"] #activities .timetable-time strong,html[data-oe-template="08-birthday"] #activities .timetable-time,html[data-oe-template="08-birthday"] #activities .bd-step-time{white-space:nowrap!important}
html[data-oe-template="08-birthday"] #activities .timetable-time strong{font-variant-numeric:tabular-nums!important;min-width:4.4em!important;display:inline-block!important}

html[data-oe-template="08-birthday"] #guide .guide-grid{display:block!important;width:100%!important}
html[data-oe-template="08-birthday"] #guide .guide-detail-content{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:24px!important;width:100%!important;max-width:none!important;align-items:flex-start!important}
html[data-oe-template="08-birthday"] #guide .bd-tip{flex:0 0 calc(50% - 12px)!important;max-width:calc(50% - 12px)!important;display:block!important;position:relative!important;height:auto!important;margin:0!important;padding:20px 22px 22px!important}
html[data-oe-template="08-birthday"] #guide .bd-tip-pin{position:static!important;display:inline-grid!important;place-items:center!important;width:42px!important;height:42px!important;margin:0 0 10px!important}
html[data-oe-template="08-birthday"] #guide .guide-access-media{position:relative!important;display:block!important;width:100%!important;aspect-ratio:16/9!important;max-height:none!important;overflow:hidden!important;margin:0 0 12px!important;padding:0!important;border:0!important;border-radius:12px!important}
html[data-oe-template="08-birthday"] #guide .guide-access-media img{position:static!important;width:100%!important;height:100%!important;object-fit:cover!important;display:block!important}

.bd-site.bd-final08 .bd-guide-stack .guide-grid{display:block!important;width:100%!important}
.bd-site.bd-final08 .bd-guide-stack .guide-detail-content{width:100%!important;max-width:none!important;min-width:0!important}

.bd-site.bd-final08 .bd-guide-stack .guide-detail-content{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:24px!important;align-items:flex-start!important;columns:auto!important}
.bd-site.bd-final08 .bd-guide-stack .bd-tip{display:block!important;position:relative!important;height:auto!important;min-height:0!important;margin:0!important;flex:0 0 calc(50% - 16px)!important;max-width:calc(50% - 16px)!important;padding:20px 22px 22px!important;overflow:visible!important;break-inside:auto!important}
.bd-site.bd-final08 .bd-guide-stack .bd-tip-pin{position:static!important;display:inline-grid!important;place-items:center!important;width:42px!important;height:42px!important;margin:0 0 10px!important}
.bd-site.bd-final08 .bd-guide-stack .bd-tip .guide-access-media{position:relative!important;display:block!important;width:100%!important;aspect-ratio:16/9!important;max-height:none!important;overflow:hidden!important;margin:0 0 12px!important;padding:0!important;border:0!important;border-radius:12px!important;background:#f3f0f2!important}
.bd-site.bd-final08 .bd-guide-stack .bd-tip .guide-access-media img{position:static!important;width:100%!important;height:100%!important;object-fit:cover!important;display:block!important}

.bd-site.bd-final08 .bd-guide-stack .guide-detail-content{display:block!important;columns:auto!important}
.bd-site.bd-final08 .bd-guide-stack .bd-tip{display:block!important;position:relative!important;height:auto!important;min-height:0!important;margin:0 0 26px!important;padding:56px 22px 22px!important;overflow:visible!important;break-inside:avoid!important}
.bd-site.bd-final08 .bd-guide-stack .bd-tip .guide-access-media{position:relative!important;display:block!important;width:100%!important;aspect-ratio:16/9!important;max-height:none!important;overflow:hidden!important;margin:0 0 14px!important;padding:0!important;border:0!important;border-radius:12px!important;background:#f3f0f2!important}
.bd-site.bd-final08 .bd-guide-stack .bd-tip .guide-access-media img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;display:block!important}

.bd-site.bd-final08 .guide-detail-content{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:24px!important;align-items:start!important;grid-auto-rows:auto!important}.bd-site.bd-final08 .bd-tip{display:block!important;position:relative!important;height:auto!important;min-height:0!important;padding:54px 20px 20px!important;overflow:visible!important}.bd-site.bd-final08 .bd-tip-pin{position:absolute!important;left:16px!important;top:14px!important;width:40px!important;height:40px!important;display:grid!important;place-items:center!important}.bd-site.bd-final08 .bd-tip>div{display:block!important}.bd-site.bd-final08 .bd-tip .guide-access-media{position:relative!important;display:block!important;width:100%!important;max-width:100%!important;aspect-ratio:16/9!important;max-height:none!important;overflow:hidden!important;margin:0 0 14px!important;padding:0!important;border:0!important;border-radius:12px!important;background:#f3f0f2!important}.bd-site.bd-final08 .bd-tip .guide-access-media img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;display:block!important}

.bd-site.bd-final08 #map-home .map-static-placeholder{width:100%!important;height:100%!important;display:grid!important;place-content:center!important;aspect-ratio:auto!important}
.bd-site.bd-final08 #map-home .bd-map-box img{width:100%!important;height:100%!important;aspect-ratio:16/9!important;object-fit:cover!important}

.bd-site.bd-final08 .guide-detail-content{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:24px!important;align-items:stretch!important}
.bd-site.bd-final08 .bd-tip{position:relative!important;padding:18px 20px 18px 70px!important;height:100%!important;display:flex!important;flex-direction:column!important}
.bd-site.bd-final08 .bd-tip-pin{position:absolute!important;left:14px!important;top:18px!important;width:44px!important;height:44px!important;display:grid!important;place-items:center!important}
.bd-site.bd-final08 .bd-tip .guide-access-media{order:-1!important;display:block!important;width:100%!important;margin:0 0 14px!important;padding:0!important;border:0!important;aspect-ratio:16/9!important;overflow:hidden!important;border-radius:12px!important}
.bd-site.bd-final08 .bd-tip .guide-access-media-empty{display:none!important}
.bd-site.bd-final08 .bd-tip .guide-access-media img{width:100%!important;height:100%!important;aspect-ratio:16/9!important;object-fit:cover!important;display:block!important}

.bd-site.bd-final08 .bd-step{position:relative!important;padding-left:64px!important}
.bd-site.bd-final08 .bd-step .bd-step-no{position:absolute!important;left:0!important;top:2px!important;width:46px!important;text-align:center!important}
.bd-site.bd-final08 #guide [class*="media"]:not(:has(img)),.bd-site.bd-final08 .bd-step [class*="media"]:not(:has(img)){display:none!important}

.bd-site.bd-final08 .oe-page-view .head{text-align:center!important;padding:0 0 20px!important}
.bd-site.bd-final08 .oe-page-view .head>div{width:100%!important;text-align:center!important}
.bd-site.bd-final08 .oe-page-view .head h2,.bd-site.bd-final08 .oe-page-view .head .ey{text-align:center!important}

.bd-site.bd-final08 .nav .brand{display:inline-flex!important;align-items:center!important;gap:8px!important}
.bd-site.bd-final08 .nav .brand::before{margin-right:0!important;transform:none!important}

.bd-site.bd-final08 .oe-page-view .head{position:relative!important;padding:0 150px 18px 0!important;height:auto!important}
.bd-site.bd-final08 .oe-page-view .head h2{font-size:clamp(30px,3.4vw,52px)!important;line-height:1.05!important}
.bd-site.bd-final08 .oe-page-view .head .section-back{position:absolute!important;right:0!important;top:12px!important;left:auto!important;transform:none!important}
.bd-site.bd-final08 .bd-guide-stack .head h2{font-size:clamp(30px,6vw,48px)!important;line-height:1.1!important;white-space:nowrap!important;text-wrap:balance}
@media(max-width:620px){.bd-site.bd-final08 .bd-guide-stack .head h2{font-size:clamp(30px,8vw,38px)!important}}
.bd-site.bd-final08 #map-home .bd-map{display:block!important;width:100%!important}
.bd-site.bd-final08 #map-home .bd-map-box{order:-1!important;width:100%!important;min-height:0!important;aspect-ratio:16/9!important;display:grid!important;place-items:center!important}
.bd-site.bd-final08 #map-home .map-static-placeholder{display:grid!important}
.bd-site.bd-final08 #map-home .bd-map-box img{width:100%!important;aspect-ratio:16/9!important;object-fit:cover!important;display:block!important}

.bd-site.bd-final08 .nav .brand::before{content:"🎂"!important;font-size:.92em!important;display:inline-block!important;vertical-align:middle!important;line-height:1!important;margin-right:8px!important;transform:translateY(-1px)!important}

.bd-site.bd-final08 a.bd-route,.bd-site.bd-final08 .bd-route{display:none!important}

.bd-site.bd-final08 .bd-bubble{width:100%!important;max-width:none!important;align-self:stretch!important;margin:0 0 18px!important;min-height:200px!important}
.bd-site.bd-final08 .bd-contact-grid,.bd-site.bd-final08 [data-oe-mount="socialLinks"]{align-items:stretch!important}
.bd-site.bd-final08 .nav .brand .bd-cake{font-size:22px;margin-right:8px}

.bd-site.bd-final08 .bd-routes,.bd-site.bd-final08 .bd-route-list{display:none!important}
.bd-site.bd-final08 .activity-main-head{position:relative!important;padding:0 150px 16px 0!important;height:auto!important;border:0!important}
.bd-site.bd-final08 .activity-main-head h2{font-size:clamp(30px,3.4vw,52px)!important;line-height:1.05!important}
.bd-site.bd-final08 .activity-main-head .section-back{position:absolute!important;right:0!important;top:12px!important;left:auto!important;transform:none!important}
.bd-site.bd-final08 #activities .activity-page-subhead{display:none!important}
.bd-site.bd-final08 #guide ol{list-style:none!important;counter-reset:g!important;display:grid!important;gap:10px!important;padding-left:0!important}
.bd-site.bd-final08 #guide ol>li{counter-increment:g!important;position:relative!important;padding:4px 0 4px 2.2em!important}
.bd-site.bd-final08 #guide ol>li:before{content:counter(g)".";position:absolute;left:0;top:4px;font-weight:900;color:var(--bd-pink,#ff8fb8)}
.bd-site.bd-final08 #contact [data-oe-item="socialLinks"]{margin:0!important;transform:none!important;min-height:200px!important;height:100%!important}
.bd-site.bd-final08 #map-home .map-media{order:-1!important}
.bd-site.bd-final08 #map-home .map-media:not(:has(img)){display:grid!important}

.bd-site{overflow-x:clip;--primary:#ff8fb8;--secondary:#8fd3ff;--bd-cream:#fffaf0;--bd-paper:#fffefb;--bd-accent:var(--primary);--bd-sky:var(--secondary);--bd-yellow:#ffd86b;--bd-mint:#b9efd8;--bd-ink:#4a3358;--bd-soft:#85708f;--bd-line:#f0dfe6;
 position:relative;min-height:100vh;color:var(--bd-ink);font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
 background-color:var(--bd-cream);
 background-image:radial-gradient(circle,var(--primary)55 2.4px,transparent 2.8px),radial-gradient(circle,var(--secondary)66 2px,transparent 2.4px),radial-gradient(circle,var(--bd-yellow)88 2.6px,transparent 3px);background-size:97px 97px,131px 131px,79px 79px;background-position:0 0,40px 55px,20px 30px}
.bd-site .wrap{max-width:1120px;margin:0 auto;padding:0 22px}
.bd-site a{color:inherit}
.bd-site h1,.bd-site .head h2,.bd-site .bd-gift h3{font-family:"Noto Serif SC","Songti SC",serif}
/* header with bunting */
.bd-site .nav{position:sticky;top:0;z-index:40;height:64px;background:#fffefbf0;border:0;box-shadow:0 2px 0 var(--bd-line);backdrop-filter:blur(8px)}
.bd-site .nav:after{content:"";position:absolute;left:0;right:0;top:100%;height:18px;pointer-events:none;background:linear-gradient(90deg,var(--bd-accent) 0 33%,var(--bd-yellow) 33% 66%,var(--bd-sky) 66%);background-size:66px 100%;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/22px 100%;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/22px 100%}
.bd-site .nav .wrap{height:100%;display:flex;align-items:center;gap:20px}
.bd-site .brand{font-family:"Noto Serif SC",serif;font-size:19px;font-weight:900;color:var(--bd-ink);border:0;background:none;padding:0;box-shadow:none}
.bd-site .brand:before{content:"★ ";color:var(--bd-yellow);text-shadow:0 0 0 #e0b23a}
.bd-site .nav .links{display:flex;gap:4px;margin-left:auto}
.bd-site .nav .links a{padding:8px 13px;border-radius:999px;color:var(--bd-ink);font-size:13px;font-weight:700;border:0;background:none;white-space:nowrap}
.bd-site .nav .links a:hover{background:#ffe9f1}
.bd-site .nav .wrap>.btn{background:var(--bd-accent);color:#fff;border:0;border-radius:999px;padding:10px 20px;font-size:13px;font-weight:800;box-shadow:0 4px 0 color-mix(in srgb,var(--bd-accent) 70%,#000);white-space:nowrap}
/* hero */
.bd-site .hero{min-height:0;padding:70px 0 40px;background:none;display:block;overflow:visible;position:relative}
.bd-site .hero:before,.bd-site .hero:after{display:none}
.bd-site .hero-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:48px;align-items:center}
.bd-site .hero-copy{position:relative;text-align:center}
.bd-site .event-status-badge{display:inline-block;margin:0 6px 12px 0;padding:4px 14px;border-radius:999px;background:var(--bd-mint);color:#2c6a53;font-size:12px;font-weight:800}
.bd-site .hero-kicker{display:inline-block;margin-bottom:14px;padding:6px 20px;background:var(--bd-accent);color:#fff;font-size:13px;font-weight:900;letter-spacing:.3em;position:relative;clip-path:polygon(0 0,100% 0,calc(100% - 12px) 50%,100% 100%,0 100%,12px 50%)}
.bd-site .hero h1{margin:6px 0 14px;font-size:clamp(36px,min(10vw,5vw + 12px),72px);line-height:1.1;font-weight:900;color:var(--bd-ink);overflow-wrap:anywhere;text-transform:none;text-shadow:3px 3px 0 #fff,6px 6px 0 color-mix(in srgb,var(--bd-accent) 55%,#fff)}
.bd-site .hero p{margin:0 auto 20px;max-width:480px;padding:14px 20px;background:#fff;border:2px solid var(--bd-line);border-radius:22px;color:var(--bd-soft);font-size:16px;line-height:1.8;position:relative;box-shadow:0 5px 0 #fde4ec}
.bd-site .hero p:before{content:"";position:absolute;left:50%;top:-9px;width:16px;height:16px;background:#fff;border-left:2px solid var(--bd-line);border-top:2px solid var(--bd-line);transform:translateX(-50%) rotate(45deg)}
.bd-site .meta{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:22px;justify-content:center}
.bd-site .pill{border:2px solid var(--bd-line);background:#fff;color:var(--bd-ink);border-radius:999px;padding:7px 16px;font-size:13px;font-weight:700;box-shadow:none}
.bd-site .bd-cta{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
.bd-site .bd-btn{display:inline-block;padding:12px 26px;border-radius:999px;font-weight:800;font-size:15px;text-decoration:none;background:#fff;color:var(--bd-ink);border:2px solid var(--bd-line)}
.bd-site .bd-btn.accent{background:var(--bd-accent);border-color:var(--bd-accent);color:#fff;box-shadow:0 4px 0 color-mix(in srgb,var(--bd-accent) 70%,#000)}
.bd-site .hero-art{position:relative;width:100%;max-width:420px;margin:0 auto;aspect-ratio:4/5;min-height:0!important;height:auto!important;transform:rotate(3deg)}
.bd-site .kv{position:absolute;inset:0;border:0;border-radius:6px;background:#fff;padding:0;box-shadow:0 18px 40px #4a335830,0 0 0 14px #fff,0 0 0 16px var(--bd-line);background-image:var(--oe-hero-image-desktop),linear-gradient(160deg,color-mix(in srgb,var(--bd-accent) 50%,#fff),#cfe9ff 60%,#fff2c4);background-size:cover;background-position:center}
.bd-site .kv:before,.bd-site .kv:after{display:none}
.bd-site .kv.empty{background-image:radial-gradient(circle at 30% 25%,#ffffffbb 0 12%,transparent 13%),radial-gradient(circle at 72% 70%,#ffffff99 0 9%,transparent 10%),linear-gradient(160deg,color-mix(in srgb,var(--bd-accent) 50%,#fff),#cfe9ff 60%,#fff2c4)!important}
.bd-kv-fallback{display:none;position:absolute;inset:0;align-items:center;justify-content:center;padding:14%;text-align:center;font-family:"Noto Serif SC",serif;font-size:clamp(26px,5vw,46px);font-weight:900;line-height:1.2;color:var(--bd-ink);overflow-wrap:anywhere}
.bd-site .kv.empty .bd-kv-fallback{display:flex}
.bd-site .hero-art:before{content:"";position:absolute;left:50%;top:-26px;width:110px;height:34px;background:var(--bd-yellow)cc;transform:translateX(-50%) rotate(-3deg);z-index:2}
.bd-site .hero-art:after{content:"★";position:absolute;right:-28px;bottom:-14px;font-size:46px;color:var(--bd-yellow);text-shadow:2px 2px 0 #e0b23a;z-index:2}
.bd-balloon{position:absolute;width:64px;height:78px;border-radius:50% 50% 48% 48%;z-index:1;pointer-events:none}
.bd-balloon:after{content:"";position:absolute;left:50%;top:100%;width:2px;height:70px;background:#4a335855}
.bd-balloon.a{left:2%;top:30px;background:radial-gradient(circle at 32% 28%,#fff9,transparent 30%),var(--bd-accent);transform:rotate(-8deg)}
.bd-balloon.b{left:calc(2% + 52px);top:76px;background:radial-gradient(circle at 32% 28%,#fff9,transparent 30%),var(--bd-sky);transform:rotate(6deg)}
.bd-balloon.c{right:2%;top:40px;background:radial-gradient(circle at 32% 28%,#fff9,transparent 30%),var(--bd-yellow);transform:rotate(8deg)}
/* sections */
.bd-site .section{padding:58px 0 14px;background:none;border:0}
.bd-site .section.alt{background:none}
.bd-site .head{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;margin-bottom:28px;border:0!important;padding-bottom:0!important;position:relative}
.bd-site .head>div{width:100%}
.bd-site .head h2{margin:0;font-size:clamp(26px,3vw,36px);font-weight:900;color:var(--bd-ink);line-height:1.2}
.bd-site .head h2:after{content:"✦ ✦ ✦";display:block;margin-top:8px;font-size:12px;letter-spacing:.5em;color:var(--bd-accent)}
.bd-site .head .ey{display:block;margin:0;color:var(--bd-accent)!important;background:none;border:0;padding:0;font-size:12px;font-weight:800;letter-spacing:.3em}
.bd-site .head .section-back{position:absolute;right:0;top:0}
.bd-site .section-back,.bd-more{background:#fff!important;color:var(--bd-ink)!important;border:2px solid var(--bd-line)!important;border-radius:999px!important;padding:6px 16px;font-weight:800;font-size:13px;text-decoration:none;box-shadow:none!important}
.bd-more-row{display:flex;justify-content:center;margin-top:22px}
/* updates */
.bd-site .updates-strip{background:none;border:0;padding:46px 0 0}
.bd-site .updates-strip .wrap{width:100%}
.bd-site .updates-list{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.bd-site .bd-update{display:inline-flex;align-items:center;gap:10px;padding:9px 18px;border-radius:999px;background:#fff;border:2px solid var(--bd-line);text-decoration:none;font-size:14px}
.bd-site .bd-update-star{color:var(--bd-yellow);text-shadow:1px 1px 0 #e0b23a}.bd-site .bd-update time{color:var(--bd-soft);font-size:12px}.bd-site .bd-update b{font-weight:800}
/* support content: gift-tag cards */
.bd-site .featured-activity-grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))!important;grid-template-rows:none!important;grid-auto-rows:auto!important;gap:22px;align-items:start}
.bd-site #participation .featured-activity-card,.bd-site #participation .featured-activity-card.reveal,.bd-site #participation .featured-activity-card:first-child{position:relative;display:flex!important;flex-direction:column!important;grid-row:auto!important;grid-column:auto!important;min-height:0!important;height:auto!important;background:var(--bd-paper)!important;color:var(--bd-ink)!important;border:2px solid var(--bd-line)!important;border-top:10px solid var(--bd-accent)!important;border-radius:20px!important;box-shadow:0 8px 0 #fde4ec!important;text-decoration:none;overflow:hidden}
.bd-site #participation .featured-activity-card:nth-child(3n+2){border-top-color:var(--bd-sky)!important}.bd-site #participation .featured-activity-card:nth-child(3n+3){border-top-color:var(--bd-yellow)!important}
.bd-site #participation .featured-activity-media,.bd-site #participation .featured-activity-media.is-empty{position:static!important;width:100%!important;height:auto!important;aspect-ratio:16/10!important;background:linear-gradient(150deg,#ffe3ee,#dff1ff)!important;color:var(--bd-soft)!important;display:grid;place-items:center;font-size:12px;font-weight:800;letter-spacing:.2em;border:0!important}
.bd-site #participation .featured-activity-media img{width:100%;height:100%;object-fit:cover;display:block}
.bd-site #participation .featured-activity-copy{position:static!important;transform:none!important;background:none!important;width:auto!important;padding:16px 20px 20px;display:flex;flex-direction:column;gap:6px}
.bd-site #participation .featured-activity-copy h3,.bd-site #participation .featured-activity-copy b{font-family:"Noto Serif SC",serif;color:var(--bd-ink)!important;font-size:20px;font-weight:900;margin:0}
.bd-site #participation .featured-activity-copy p{color:var(--bd-soft)!important;margin:0;line-height:1.75}
.bd-site #participation .featured-activity-kicker{color:var(--bd-accent)!important;font-weight:800;letter-spacing:.14em;font-size:12px}
.bd-site #participation .featured-activity-link{color:var(--bd-ink)!important;font-weight:800}
/* gifts */
.bd-site .ticket-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px}
.bd-site .bd-gift{position:relative;padding:34px 24px 22px;background:var(--bd-paper);border:2px dashed #f2b8cf;border-radius:20px;color:var(--bd-ink);box-shadow:0 6px 0 #fde4ec;display:flex;flex-direction:column;gap:8px}
.bd-site .bd-gift-ribbon{position:absolute;left:18px;top:-12px;padding:4px 16px;background:var(--bd-accent);color:#fff;font-size:12px;font-weight:900;letter-spacing:.16em;border-radius:6px;box-shadow:0 3px 0 color-mix(in srgb,var(--bd-accent) 65%,#000)}
.bd-site .bd-gift h3{margin:0;font-size:21px;font-weight:900;color:var(--bd-ink)}
.bd-site .bd-gift span,.bd-site .bd-gift .oe-ticket-gift{display:block;color:var(--bd-soft);font-size:14px;line-height:1.7}
.bd-site .bd-gift-price{align-self:flex-start;margin-top:4px;padding:4px 14px;border-radius:999px;background:#fff2c4;color:#8a6200;font-weight:900;font-size:15px}
.bd-site .ticket-actions{text-align:center;margin-top:24px}
.bd-site .ticket-actions .btn{background:var(--bd-accent);color:#fff;border:0;border-radius:999px;padding:13px 30px;font-weight:800;box-shadow:0 4px 0 color-mix(in srgb,var(--bd-accent) 70%,#000)}
/* schedule mirror (home) and steps (page) */
.bd-site .timeline{max-width:760px;margin:0 auto}
.bd-site .timeline-day h3{display:inline-block;margin:0 0 14px;padding:5px 18px;border-radius:999px;background:var(--bd-yellow);color:#6a4a00;font-size:14px;font-weight:800;letter-spacing:.1em}
.bd-site .timeline-row{position:relative;display:grid;grid-template-columns:90px minmax(0,1fr);gap:4px 20px;align-items:center;padding:12px 0;text-decoration:none;color:var(--bd-ink)}
.bd-site .timeline-row:before{content:"";position:absolute;left:98px;top:0;bottom:0;border-left:2px dotted #e8b9cc}
.bd-site .timeline-row time{justify-self:start;padding:6px 12px;border-radius:999px;background:#ffe3ee;color:#b0405e;font-weight:900;font-size:16px;position:relative;z-index:1}
.bd-site .timeline-row time small,.bd-site .timeline-stage{display:none}
.bd-site .timeline-row b{grid-column:2;font-size:17px;font-weight:800;padding-left:22px;position:relative}
.bd-site .timeline-row b:before{content:"";position:absolute;left:-7px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:var(--bd-accent);box-shadow:0 0 0 4px var(--bd-cream)}
.bd-site .timeline-row:nth-child(3n+2) b:before{background:var(--bd-sky)}.bd-site .timeline-row:nth-child(3n+3) b:before{background:var(--bd-yellow)}
.bd-site .bd-step{display:grid;grid-template-columns:44px 120px minmax(0,1fr);gap:14px;align-items:start;padding:16px 20px;margin-bottom:14px;background:var(--bd-paper);border:2px solid var(--bd-line);border-radius:20px;box-shadow:0 5px 0 #fde4ec}
.bd-site .bd-step-no{width:40px;height:40px;border-radius:50%;background:var(--bd-accent);color:#fff;display:grid;place-items:center;font-weight:900}
.bd-site .bd-step-time strong{display:block;font-size:20px;font-weight:900;color:#b0405e}.bd-site .bd-step-time small{color:var(--bd-soft)}
.bd-site .bd-step-body>small{color:#2c6a53;font-weight:800;letter-spacing:.08em}
.bd-site .bd-step-body b{display:block;font-family:"Noto Serif SC",serif;font-size:19px;font-weight:900;margin:2px 0 4px}
.bd-site .bd-step-body p{margin:0;color:var(--bd-soft);line-height:1.75}
.bd-site .activity-switch-row{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center;margin-bottom:22px}
.bd-site .activity-view-tabs,.bd-site .activity-day-tabs{display:flex;gap:8px;flex-wrap:wrap}
.bd-site .activity-page-subhead{display:flex;align-items:baseline;justify-content:center;gap:12px;margin:0 0 18px}.bd-site .activity-page-subhead span{color:var(--bd-accent);font-weight:800;letter-spacing:.24em;font-size:12px}.bd-site .activity-page-subhead b{font-family:"Noto Serif SC",serif;font-size:20px}
.bd-site #activities .activity-view-tabs button,.bd-site #activities .activity-day-tabs button{background:#fff!important;color:var(--bd-ink)!important;border:2px solid var(--bd-line)!important;border-radius:999px!important;padding:8px 20px;font-weight:800;box-shadow:none!important}
.bd-site #activities .activity-view-tabs button.active,.bd-site #activities .activity-day-tabs button.active{background:var(--bd-accent)!important;border-color:var(--bd-accent)!important;color:#fff!important}
.bd-site #activities .activity-page-subhead{border-color:var(--bd-line)!important}
.bd-site .bd-activity{display:grid;grid-template-columns:240px minmax(0,1fr);gap:22px;padding:18px;margin-bottom:20px;background:var(--bd-paper);border:2px solid var(--bd-line);border-radius:22px;box-shadow:0 7px 0 #fde4ec}
.bd-site .bd-activity-visual:empty{display:none}.bd-site .bd-activity:has(.bd-activity-visual:empty){grid-template-columns:1fr}
.bd-site .bd-activity-visual img{width:100%;border-radius:14px;display:block}
.bd-site .bd-tag{display:inline-block;padding:3px 12px;border-radius:999px;background:var(--bd-mint);color:#2c6a53;font-size:12px;font-weight:800}
.bd-site .bd-activity h3{margin:8px 0;font-family:"Noto Serif SC",serif;font-size:22px;font-weight:900}.bd-site .bd-activity p{color:var(--bd-soft);line-height:1.8}
/* thanks (lineup mirror) and the guest page */
.bd-site .lineup-strip{display:flex;flex-wrap:wrap;justify-content:center;gap:26px}
.bd-site .lineup-card{display:flex;flex-direction:column;align-items:center;text-align:center;width:150px;text-decoration:none;color:var(--bd-ink)}
.bd-site .lineup-img{width:108px;height:108px;border-radius:50%;overflow:hidden;background:linear-gradient(150deg,#ffe3ee,#dff1ff);box-shadow:0 0 0 4px #fff,0 0 0 6px var(--bd-accent);display:grid;place-items:center}
.bd-site .lineup-card:nth-child(2n) .lineup-img{box-shadow:0 0 0 4px #fff,0 0 0 6px var(--bd-sky)}
.bd-site .lineup-img img{width:100%;height:100%;object-fit:cover}.bd-site .lineup-initial{font-family:"Noto Serif SC",serif;font-size:40px;font-weight:900;color:#ffffffdd}
.bd-site .lineup-card b{margin-top:14px;font-size:17px;font-weight:800}.bd-site .lineup-card small{margin-top:2px;color:#b0405e;font-weight:800;letter-spacing:.12em;font-size:11px}
.bd-site .guest-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px}
.bd-site .bd-guest{display:grid;grid-template-columns:104px minmax(0,1fr);gap:18px;padding:20px;background:var(--bd-paper);border:2px solid var(--bd-line);border-radius:22px;box-shadow:0 6px 0 #fde4ec;align-items:start}
.bd-site .bd-guest-photo{min-width:0}
.bd-site .bd-guest-photo .guest-image,.bd-site .bd-guest-photo .guest-image.empty,.bd-site .bd-guest-photo img{display:block;width:100%!important;max-width:100%!important;aspect-ratio:1/1;border-radius:50%!important;object-fit:cover;border:0!important;padding:0;background:linear-gradient(150deg,#ffe3ee,#dff1ff)!important;box-shadow:0 0 0 3px #fff,0 0 0 5px var(--bd-accent);min-height:0}
.bd-site .bd-guest-copy small{color:#b0405e;font-weight:800;letter-spacing:.14em;font-size:11px}
.bd-site .bd-guest-copy b.guest-poster-name,.bd-site #guests .bd-guest-copy b.guest-poster-name{display:block;font-family:"Noto Serif SC",serif;font-size:21px;font-weight:900;margin:2px 0 6px;color:var(--bd-ink)!important}
.bd-site .bd-guest-copy,.bd-site .bd-guest-copy p,.bd-site .bd-guest-copy .oe-secondary-copy{color:var(--bd-soft);font-size:14px;line-height:1.75}
.bd-site .bd-guest-copy .guest-note,.bd-site .bd-guest-copy .guest-related-note{background:#fff5f9!important;border:2px solid var(--bd-line)!important;border-radius:14px!important;box-shadow:none!important}
/* map, guide, community, footer */
.bd-site .guide-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px}
.bd-site .guide-grid article{background:var(--bd-paper);border:2px solid var(--bd-line);border-radius:22px;box-shadow:0 6px 0 #fde4ec;color:var(--bd-ink);padding:20px}
.bd-site .footer{margin-top:60px;padding:42px 0 96px;background:#fde4ec;color:var(--bd-ink);border-top:2px dotted #e8b9cc}
.bd-site .footer h2,.bd-site .footer b{color:var(--bd-ink)}.bd-site .footer a{color:#b0405e}
.bd-site .mobile-dock{background:#fffefbf2;border-top:2px dotted var(--bd-line);backdrop-filter:blur(8px)}.bd-site .mobile-dock a{color:var(--bd-ink);font-weight:800}
.bd-site .bd-gift:before,.bd-site .bd-gift:after{display:none!important}
.bd-site .bd-gift .oe-ticket-gift,.bd-site .bd-gift .gift,.bd-site .bd-gift-main *{border:0!important;background:none!important;padding:0!important;box-shadow:none!important;text-decoration:none!important}
.bd-site .bd-site #activities .activity-page-subhead,.bd-site #activities .activity-page-block{border:0!important}
.bd-site h1,.bd-site .head h2,.bd-site .bd-gift h3,.bd-site .bd-step-body b,.bd-site .bd-activity h3,.bd-site .bd-guest-copy b.guest-poster-name,.bd-site #participation .featured-activity-copy h3,.bd-site #participation .featured-activity-copy b,.bd-site .brand{font-family:"M PLUS Rounded 1c","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif}
.bd-site .hero{background:var(--bd-accent);color:#fff;padding:78px 0 84px;position:relative;overflow:hidden}
.bd-site .hero:before{display:block;content:"";position:absolute;inset:0;background:radial-gradient(circle,#ffffff55 3px,transparent 3.4px) 0 0/46px 46px;pointer-events:none}
.bd-site .hero:after{display:block;content:"";position:absolute;left:0;right:0;bottom:-1px;height:30px;background:radial-gradient(circle at 20px 0,transparent 19px,var(--bd-cream) 20px) 0 0/40px 30px repeat-x;pointer-events:none}
.bd-site .hero-copy{text-align:left}
.bd-site .hero h1{color:#fff;font-weight:900;text-shadow:4px 4px 0 color-mix(in srgb,var(--bd-accent) 55%,#000)}
.bd-site .hero-kicker{background:#fff;color:var(--bd-accent);clip-path:none;border-radius:999px;letter-spacing:.2em}
.bd-site .hero p{background:#ffffff26;border:2px solid #ffffff88;color:#fff;box-shadow:none;margin-left:0}
.bd-site .hero p:before{display:none}
.bd-site .meta,.bd-site .bd-cta{justify-content:flex-start}
.bd-site .pill{background:#fff;border-color:#fff}
.bd-site .bd-btn{background:transparent;color:#fff;border-color:#fff}.bd-site .bd-btn.accent{background:#fff;color:var(--bd-accent);box-shadow:none}
.bd-balloon{display:none}
.bd-site .head{flex-direction:row;flex-wrap:wrap;align-items:flex-end;text-align:left}.bd-site .head>div{width:auto;flex:1}
.bd-site .head h2{background:linear-gradient(transparent 62%,var(--bd-yellow) 62%);padding:0 6px;display:inline-block;font-weight:700;letter-spacing:.02em}
.bd-site .head h2:after{display:none}
.bd-site .head .ey{display:inline-block;padding:3px 12px;border-radius:999px;background:color-mix(in srgb,var(--bd-accent) 14%,#fff);color:var(--bd-accent)!important;margin-bottom:6px}
.bd-site .head .section-back{position:static;margin-left:auto}
.bd-site #participation .featured-activity-card,.bd-site #participation .featured-activity-card.reveal,.bd-site #participation .featured-activity-card:first-child{border:0!important;border-radius:28px!important;box-shadow:none!important;background:color-mix(in srgb,var(--bd-accent) 12%,#fff)!important}
.bd-site #participation .featured-activity-card:nth-child(3n+2){background:#e8f5ff!important}.bd-site #participation .featured-activity-card:nth-child(3n+3){background:#fff5d6!important}
.bd-site #participation .featured-activity-media,.bd-site #participation .featured-activity-media.is-empty{background:#ffffffaa!important;margin:12px 12px 0;width:auto!important;border-radius:20px!important}
.bd-site .bd-gift{border:0;border-radius:28px;box-shadow:none;background:color-mix(in srgb,var(--bd-accent) 14%,#fff)}
.bd-site .bd-gift:nth-child(3n+2){background:#e8f5ff}.bd-site .bd-gift:nth-child(3n+3){background:#fff5d6}
.bd-site .bd-gift-price{background:#fff;color:var(--bd-ink)}
.bd-site .timeline{max-width:none}
.bd-site .timeline-row{grid-template-columns:96px minmax(0,1fr);padding:12px 18px;margin-bottom:10px;border-radius:999px;background:color-mix(in srgb,var(--bd-accent) 11%,#fff)}
.bd-site .timeline-row:nth-child(3n+2){background:#e8f5ff}.bd-site .timeline-row:nth-child(3n+3){background:#fff5d6}
.bd-site .timeline-row:before{display:none}.bd-site .timeline-row b:before{display:none}.bd-site .timeline-row b{padding-left:0}
.bd-site .timeline-row time{background:#fff;color:var(--bd-ink)}
.bd-site .bd-step,.bd-site .bd-activity,.bd-site .bd-guest,.bd-site .guide-grid article{border:0;box-shadow:none;border-radius:28px;background:color-mix(in srgb,var(--bd-accent) 9%,#fff)}
.bd-site .bd-update{border:0;background:color-mix(in srgb,var(--bd-accent) 14%,#fff)}
.bd-site .footer{background:var(--bd-accent);color:#fff;border-top:0}.bd-site .footer h2,.bd-site .footer b,.bd-site .footer a{color:#fff}
.bd-site .ticket:before,.bd-site .ticket:after,.bd-site .ticket *:before,.bd-site .ticket *:after{pointer-events:none}
.bd-site .nav{height:72px}
.bd-site .nav .wrap>.btn{border-radius:14px}
.bd-site .head h2{font-size:clamp(30px,3.6vw,46px)}
.bd-site .kv{border-radius:24px}
@media(max-width:820px){
 .bd-site .hero{padding-top:56px}.bd-site .hero-grid{grid-template-columns:minmax(0,1fr);gap:34px}.bd-site .hero-art{order:-1;max-width:250px}
 .bd-balloon{display:none}
 .bd-site .nav .links{display:none}.bd-site .nav .wrap>.btn{margin-left:auto;padding:9px 16px}
 .bd-site .bd-activity{grid-template-columns:1fr}
 .bd-site .bd-step{grid-template-columns:40px minmax(0,1fr);gap:4px 12px}.bd-site .bd-step-time{grid-column:2}.bd-site .bd-step-body{grid-column:2}
 .bd-site .timeline-row{grid-template-columns:72px minmax(0,1fr);gap:4px 12px}.bd-site .timeline-row:before{left:80px}.bd-site .timeline-row time{font-size:14px;padding:5px 9px}
 .bd-site .bd-guest{grid-template-columns:84px minmax(0,1fr)}.bd-site .head .section-back{position:static;margin-top:6px}
}`;

const more=(page,text)=>'<div class="bd-more-row"><a class="bd-more" href="#'+page+'" data-target-mode="page" data-page-link="'+page+'">'+text+' →</a></div>';
const stepsSection=coreSection('activities',{ey:'SCHEDULE',title:'当天安排'})
  .replace('>日程<','>当天安排<').replace('<b>当天日程</b>','<b>当天安排</b>').replace('<span>SCHEDULE</span>','<span>TODAY</span>')
  .replace('>活动详情<','>应援内容<').replace('<b>活动详情</b>','<b>每一项怎么参加</b>');

/* hero composition: what the first screen is built from differs from every other template */
const heroStyle=`
.bd-site .hero{background:none;padding:30px 0 36px;overflow:visible}
.bd-site .hero:before,.bd-site .hero:after{display:none}
.bd-site .hero-grid{position:relative;display:block;max-width:1120px;margin:0 auto;min-height:460px;border-radius:36px;overflow:hidden;background:var(--bd-accent)}
.bd-site .hero-grid:before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(circle,#ffffff44 3px,transparent 3.4px) 0 0/46px 46px}
.bd-site .hero-art{position:absolute;inset:0 0 0 27%;width:auto;max-width:none;height:auto!important;aspect-ratio:auto!important;margin:0;transform:none;min-height:0!important}
.bd-site .hero-art:before,.bd-site .hero-art:after{display:none}
.bd-site .kv{border-radius:0;box-shadow:none;inset:0;clip-path:ellipse(100% 100% at 100% 50%)}
.bd-site .hero-copy{position:relative;z-index:2;max-width:500px;padding:64px 48px}
@media(max-width:820px){.bd-site .hero-grid{min-height:0}.bd-site .hero-art{position:relative;inset:auto;width:100%;max-width:none;aspect-ratio:16/10!important;order:-1}.bd-site .kv{clip-path:none}.bd-site .hero-copy{padding:28px 22px 34px;max-width:none}}
`;
/* Sanrio / animate cafe birthday pages: arched header, round picture on the arch, pill buttons, dotted dividers, page-top bump */
const referenceStyle=`
.bd-site{background:linear-gradient(180deg,#fff,#fff4f8 40%,#fff)}
.bd-site .nav{height:auto;padding:16px 0 12px;background:#fffefb;box-shadow:none}
.bd-site .nav .wrap{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 22px}
.bd-site .brand{font-size:clamp(20px,3vw,30px)}
.bd-site .nav .links{order:3;flex:1 1 100%;justify-content:center;margin:0}
.bd-site .nav .wrap>.btn{position:absolute;right:22px;top:14px;border-radius:999px}
.bd-site .nav:after{display:none}
.bd-site .hero{position:relative;background:none;padding:0 0 30px;overflow:visible}
.bd-site .hero:before{content:"";display:block;position:absolute;left:-6%;right:-6%;top:0;height:410px;background:var(--bd-accent);border-radius:0 0 50% 50% / 0 0 150px 150px;z-index:0;pointer-events:none}
.bd-site .hero:after{display:none}
.bd-site .hero-grid{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;max-width:760px;min-height:0;background:none;border-radius:0;overflow:visible;padding:0;margin:0 auto}
.bd-site .hero-grid:before{display:none}
.bd-title{max-width:640px;text-align:center;padding:34px 0 0!important}
.bd-site .hero h1{font-size:clamp(34px,6vw,70px);color:#fff}
.bd-site .hero p{margin:0 auto;max-width:520px}
.bd-site .hero-art{position:relative;inset:auto;order:0;width:250px;max-width:250px;aspect-ratio:1/1!important;height:auto!important;margin:22px auto 0;transform:none}
.bd-site .kv{inset:0;clip-path:none;border-radius:50%;border:8px solid #fff;box-shadow:0 14px 30px #4a335833;background-size:cover}
.bd-kv-fallback{padding:12%;font-size:clamp(20px,3vw,34px)}
.bd-detail{max-width:640px;text-align:center;padding:26px 0 0!important}
.bd-site .meta,.bd-site .bd-cta{justify-content:center}
.bd-site .pill{background:#fff;border:2px dotted var(--bd-accent);color:var(--bd-ink)}
.bd-site .bd-btn{background:#fff;color:var(--bd-accent);border:2px solid var(--bd-accent);box-shadow:none}.bd-site .bd-btn.accent{background:var(--bd-accent);color:#fff}
.bd-site .section{border-top:0}
.bd-site .head{border-bottom:2px dotted #f0b6cb!important;padding-bottom:12px!important}
.bd-top{display:grid;place-items:center;width:110px;height:56px;margin:56px auto -1px;border-radius:56px 56px 0 0;background:var(--bd-accent);color:#fff;font-size:11px;font-weight:900;letter-spacing:.14em;text-decoration:none}
.bd-site .footer{margin-top:0}
.bd-site .bd-title{max-width:640px;text-align:center;margin:0 auto}.bd-site .bd-detail{max-width:640px;text-align:center;margin:0 auto}
.bd-site .hero .hero-kicker{margin-bottom:10px}
.bd-site .featured-activity-grid{grid-template-rows:none!important;grid-auto-rows:auto!important;align-items:start}
.bd-site #participation .featured-activity-card,.bd-site #participation .featured-activity-card:first-child{grid-row:auto!important;grid-column:auto!important;height:auto!important;min-height:0!important}
@media(max-width:820px){.bd-site .hero:before{height:380px;border-radius:0 0 50% 50% / 0 0 90px 90px}.bd-site .nav .wrap>.btn{position:static}.bd-site .hero-art{width:210px;max-width:210px}}

/* skeleton: one narrow column like a phone page. Every section is its own sticker panel with a tab label, stacked with wide gaps */
.bd-site .section{margin:34px 0 0;padding:34px 22px 26px;background:var(--bd-paper);border:3px dotted var(--bd-accent);border-radius:34px;position:relative}
.bd-site .section>.wrap{width:auto;max-width:none;padding:0;margin:0}
.bd-site .section .head{display:block;margin:0 0 20px;padding:0;border:0!important;text-align:center}
.bd-site .section .head>div{display:block}
.bd-site .section .head .ey{position:absolute;left:26px;top:-16px;background:var(--bd-accent);color:#fff;padding:5px 16px;border-radius:999px;font-size:11px;letter-spacing:.16em;transform:rotate(-2deg);margin:0;border:0}
.bd-site .section .head h2{font-size:clamp(22px,4vw,30px);margin:0;color:var(--bd-ink);text-shadow:none;transform:none}
.bd-site .section-orbit,.bd-site .section-no{display:none}
.bd-site .updates-strip{margin:34px 0 0}
.bd-site .featured-activity-grid,.bd-site .ticket-grid,.bd-site .guest-grid,.bd-site .lineup{grid-template-columns:1fr}
.bd-site .lineup-strip,.bd-site .lineup{display:flex;flex-wrap:wrap;justify-content:center;gap:16px}
.bd-site .timeline-day{background:none;border:0;padding:0}
.bd-site .timeline-row{position:relative;border:0;border-left:3px dotted var(--bd-accent);border-radius:0;margin:0 0 6px 10px;padding:10px 12px 10px 24px;background:none}
.bd-site .timeline-row:before{content:"♥";position:absolute;left:-11px;top:10px;color:var(--bd-accent);font-size:18px;background:var(--bd-paper);line-height:1}
@media(max-width:560px){.bd-site .section{padding:30px 14px 22px;border-radius:26px}}
.bd-site .section .head .ey{display:inline-block!important;font-size:11px!important;line-height:1.3!important;color:#fff!important;text-indent:0!important;width:auto!important;height:auto!important}
`;
const boardStyle=`
/* skeleton: a pinboard. Home sections are stickers taped to a two-column board and tilted a little; full pages span the whole board */
.bd-board{columns:2 440px;column-gap:36px;width:min(1120px,calc(100% - 40px));margin:26px auto 0}
.bd-board>.section,.bd-board>.updates-strip{display:block;break-inside:avoid;width:auto!important;margin:0 0 40px!important;box-sizing:border-box}
.bd-board>.oe-page-view{column-span:all;margin:34px 0!important;transform:none!important}
.bd-board>.section:nth-of-type(3n+1){transform:rotate(-.7deg)}
.bd-board>.section:nth-of-type(3n+2){transform:rotate(.6deg)}
.bd-board>.section:nth-of-type(3n){transform:rotate(-.3deg)}
.bd-board>.section:not(.oe-page-view){background:linear-gradient(90deg,transparent calc(50% - 46px),color-mix(in srgb,var(--bd-accent) 34%,transparent) calc(50% - 46px),color-mix(in srgb,var(--bd-accent) 34%,transparent) calc(50% + 46px),transparent calc(50% + 46px)) top/100% 18px no-repeat,var(--bd-paper)}
.bd-board .featured-activity-grid,.bd-board .ticket-grid{grid-template-columns:1fr}
.bd-board .lineup-strip{justify-content:center}
@media(max-width:820px){.bd-board{columns:1;width:calc(100% - 22px)}.bd-board>.section{transform:none!important}}
`;
const ownStyle=`

.bd-map-box{position:relative;min-height:220px;display:flex;align-items:center;justify-content:center}
.bd-map-box .map-image-view{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;position:relative}
.bd-map-box img{display:block;width:100%;height:auto}
.bd-map-box .map-image-view span{position:absolute;right:10px;bottom:10px;font-size:12px;padding:4px 10px;background:#000a;color:#fff;border-radius:999px}
.bd-map-box .map-static-placeholder{display:grid;gap:4px;text-align:center;padding:40px 16px;opacity:.7}
.bd-routes[hidden]{display:none}
.bd-routes h3{margin:0}
.bd-people .social-image,.bd-thanks .sponsor-logo{border:0;background:none;padding:0;cursor:pointer}
.bd-people img,.bd-thanks img{display:block;max-width:100%}
.bd-people .social-image.empty,.bd-thanks .sponsor-logo.empty{font-size:12px;opacity:.6;padding:10px}
.bd-people .social-action,.bd-thanks .sponsor-link{font-weight:800;font-size:13px;text-decoration:none;color:inherit}
.bd-people .social-action.muted{opacity:.5}

/* map: a taped photo, stops as loose stickers; community as chat bubbles */
.bd-map{display:block}
.bd-map-frame{position:relative;margin:0 auto;max-width:640px;padding:12px 12px 36px;background:#fff;border:3px dotted var(--bd-accent);border-radius:8px;transform:rotate(-1.2deg)}
.bd-map-frame:before{content:"";position:absolute;left:50%;top:-14px;width:96px;height:26px;margin-left:-48px;background:var(--bd-accent);opacity:.45;transform:rotate(3deg)}
.bd-routes{margin-top:24px;text-align:center}
.bd-routes h3{font-size:16px;margin-bottom:10px}
.bd-route-list{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.bd-route{padding:7px 18px;border-radius:999px;background:var(--bd-accent);color:#fff;text-decoration:none;font-weight:900;transform:rotate(-2deg)}
.bd-route:nth-child(even){background:var(--bd-paper);color:var(--bd-ink);border:2px dotted var(--bd-accent);transform:rotate(2deg)}
.bd-people{display:flex;flex-direction:column;gap:16px}
.bd-site #updates .updates-list{max-width:none;width:100%}
.bd-bubble{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 84px;gap:14px;align-items:center;max-width:540px;padding:16px 20px;background:#fff;border:3px dotted var(--bd-accent);border-radius:26px 26px 26px 4px;box-shadow:none}
.bd-bubble:nth-child(even){align-self:flex-end;border-radius:26px 26px 4px 26px}
.bd-bubble-face img,.bd-bubble-face .social-image{width:84px;height:84px;object-fit:cover;border-radius:16px}
.bd-bubble .social-action{grid-column:1/3}
.bd-thanks{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.bd-sponsor{display:grid;justify-items:center;gap:4px;padding:10px 16px;border:2px dotted var(--bd-accent);border-radius:14px;background:#fff;box-shadow:none}
.bd-sponsor-tag small{font-size:11px;opacity:.7}
.bd-sponsor img{max-height:36px;width:auto}
.bd-tip{padding:16px;border:2px dotted var(--bd-accent);border-radius:22px;background:#fff;box-shadow:none;display:grid;gap:8px;position:relative}
.bd-tip-pin{position:absolute;left:-10px;top:-10px;width:30px;height:30px;border-radius:50%;background:var(--bd-accent);color:#fff;display:grid;place-items:center;font-weight:900}
.bd-page-link{display:flex;gap:10px;padding:10px 14px;border:2px dotted var(--bd-accent);border-radius:999px;color:var(--bd-ink);text-decoration:none}
@media(max-width:560px){.bd-bubble{max-width:none}}
`;
const featuredFix=`
/* featured plans: image on top, text below, same height; an empty cover is a thin strip, not a placeholder laid over the text */
.bd-site .featured-activity-card{display:flex;flex-direction:column;align-items:stretch;height:100%}
.bd-site .featured-activity-media{position:relative;flex:none;width:100%;aspect-ratio:16/9}
.bd-site .featured-activity-media.is-empty{aspect-ratio:auto;height:46px}
.bd-site .featured-activity-media.is-empty span{position:static;font-size:11px;letter-spacing:.22em}
.bd-site .featured-activity-copy{position:static;display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px;text-align:left;align-self:stretch!important;width:100%!important;margin:0!important;grid-column:auto!important}
.bd-site .featured-all-link{display:flex!important;width:max-content!important;margin:24px auto 0!important;align-self:center!important;justify-self:center!important}
.bd-site .featured-activity-grid{align-items:stretch}
`;
const featuredShape=`
/* featured plans: polaroids pinned to the board, tilted a little */
.bd-site #participation .featured-activity-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:22px 18px}
.bd-site #participation .featured-activity-card{background:#fff!important;border:0!important;border-radius:6px!important;padding:12px 12px 16px!important;box-shadow:0 8px 18px #5a3d3a26!important;transform:rotate(-1.6deg)}
.bd-site #participation .featured-activity-card:nth-child(even){transform:rotate(1.4deg)}
.bd-site #participation .featured-activity-card .featured-activity-media,.bd-site #participation .featured-activity-card .featured-activity-media.is-empty{aspect-ratio:1!important;height:auto!important;min-height:0!important;border-radius:3px!important}
.bd-site #participation .featured-activity-copy{padding:12px 4px 0!important}
@media(max-width:560px){.bd-site #participation .featured-activity-grid{grid-template-columns:1fr!important}}
`;
export const previewStyle=coreStyle+style+heroStyle+referenceStyle+ownStyle+featuredFix+boardStyle+featuredShape;
export const previewBody=`<div class="bd-site bd-clean08 bd-final08">
<header class="nav"><div class="wrap"><a class="brand" href="#top" data-oe-field="eventName"><span class="bd-cake" aria-hidden="true">🎂</span>BILIBILI ONLY</a><nav class="links" data-oe-mount="nav-links"><a href="#top" data-page-link="home">首页</a><a href="#activities" data-target-mode="page" data-page-link="activities">当天安排</a><a href="#guests" data-target-mode="page" data-page-link="guests">协力的人</a><a href="#guide" data-target-mode="page" data-page-link="guide">须知</a></nav></div></header>
<main id="top">
<section class="hero"><div class="wrap hero-grid"><div class="hero-copy bd-title"><span class="hero-kicker">HAPPY BIRTHDAY</span><h1 data-oe-field="eventName">BILIBILI ONLY</h1><p data-oe-field="tagline"></p></div><div class="hero-art"><div class="kv"><strong class="bd-kv-fallback" data-oe-field="eventName">BILIBILI ONLY</strong></div></div><div class="hero-copy bd-detail"><div class="meta"><span class="pill" data-oe-field="date"></span><span class="pill" data-oe-field="location"></span><a class="pill venue-nav" href="#map-home" data-oe-field="edition"></a></div></div></div></section>
<div class="bd-board">
${coreSection('updates').replace('class="updates-strip"','class="updates-strip section oe-home-only"').replace('<div class="wrap">','<div class="wrap">'+head('NEWS','最新消息'))}
${coreSection('participation',{ey:'SUPPORT',title:'应援内容'})}
${coreSection('tickets',{ey:'GIFTS',title:'赠品与领取'})}
<section class="section oe-home-only" id="timetable"><div class="wrap">${head('SCHEDULE','当天安排')}<div class="timeline" data-oe-mirror="timetable"></div>${more('activities','查看完整安排')}</div></section>
<section class="section oe-home-only" id="lineup"><div class="wrap">${head('THANKS','协力的人')}<div class="lineup-strip" data-oe-mirror="lineup"></div>${more('guests','全部介绍')}</div></section>
${ownMapSection('bd',{ey:'PLACE',title:'场地',routeTitle:'去哪里'})}
${stepsSection}
${coreSection('guests',{ey:'MEMBERS',title:'协力的人'})}
${coreSection('guide',{ey:'NOTICE',title:'入场须知'}).replace('class="section oe-page-view" id="guide"','class="section oe-page-view bd-guide-stack" id="guide"')}
${ownCommunitySection('bd',{ey:'CONTACT',title:'联系与交流'})}
${ownSponsorsSection('bd',{ey:'PARTNERS',title:'赞助支持'})}
</div></main>
<nav class="mobile-dock"><a href="#top" data-page-link="home">首页</a><a href="#activities" data-target-mode="page" data-page-link="activities">安排</a><a href="#guests" data-target-mode="page" data-page-link="guests">协力</a><a href="#guide" data-target-mode="page" data-page-link="guide">须知</a></nav>
<a class="bd-top" href="#top">PAGE TOP</a>

</div>`;
