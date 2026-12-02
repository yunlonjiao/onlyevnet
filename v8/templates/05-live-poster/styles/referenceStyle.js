/* 05 referenceStyle styles. */
export const referenceStyle=`
.ls-site .nav{position:relative;height:auto;padding:22px 0 18px;background:linear-gradient(180deg,#0b0a1c,#15103a)}
.ls-site .nav .wrap{justify-content:center;position:relative;display:flex}
.ls-site .brand{font-size:clamp(28px,4vw,52px);text-align:center;line-height:1}
.ls-site .brand:before{display:none}
.ls-site .nav .wrap>.btn{position:absolute;right:22px;top:50%;transform:translateY(-50%)}
.ls-titlebar{background:linear-gradient(90deg,var(--ls-pink),var(--ls-violet));color:#fff;font-weight:900;letter-spacing:.3em;font-size:13px}
.ls-titlebar .wrap{padding-top:7px;padding-bottom:7px}
.ls-site .hero{min-height:0;padding:30px 0 10px}
.ls-site .hero-grid{grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr);gap:44px;padding:20px 0;align-items:start}
.ls-site .hero-art{order:0;aspect-ratio:3/4;max-height:540px;width:100%}
.ls-site .kv{clip-path:none;border-radius:4px}
.ls-site .hero-art:after{display:none}
.ls-site .hero-copy{align-self:center}
.ls-site .hero h1{font-size:clamp(34px,4.6vw,76px);margin:0 0 12px}
.ls-info{display:block;margin:0 0 22px;border-top:1px dotted #ffffff44}
.ls-site .hero .meta.ls-info .pill{display:flex!important;justify-content:flex-start!important;gap:14px;align-items:baseline!important;clip-path:none;border:0;border-bottom:1px dotted #ffffff44;background:none;padding:9px 0;font-size:15px;font-weight:700}
.ls-info .pill:before{flex:0 0 3.6em;white-space:nowrap}
.ls-info .pill:nth-child(1):before{content:"日程";color:var(--ls-soft);font-weight:400}.ls-info .pill:nth-child(2):before{content:"会场";color:var(--ls-soft);font-weight:400}.ls-info .pill:nth-child(3):before{content:"详情";color:var(--ls-soft);font-weight:400}
.ls-pills{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:6px 22px 22px;max-width:1100px;margin:0 auto}
.ls-pills a{padding:9px 20px;background:linear-gradient(180deg,var(--ls-violet),#6a46d8);color:#fff;font-weight:800;font-size:14px;text-decoration:none;border-radius:4px;border:1px solid #ffffff33}
.ls-pills a:hover{background:var(--ls-pink)}
.ls-site .timeline-day{background:#ffffff10;border:1px solid #ffffff26;border-radius:4px;padding:18px 22px 10px;margin-bottom:18px}
.ls-site .timeline-day h3{display:block;background:none;color:#fff;transform:none;padding:0;margin:0 0 8px;font-size:20px;letter-spacing:.1em}
.ls-site .timeline-day h3:before{content:"＜ "}.ls-site .timeline-day h3:after{content:" ＞"}
.ls-site .timeline-row{grid-template-columns:130px 150px minmax(0,1fr);background:none;border:0;border-bottom:1px dotted #ffffff33;border-left:0;padding:10px 0;margin:0}
.ls-site .timeline-row:hover{background:#ffffff0d;transform:none}
.ls-site .timeline-row time{font-size:17px;font-style:normal;font-weight:800}
.ls-site .timeline-stage{font-size:12px}
@media(max-width:820px){.ls-site .nav .wrap>.btn{position:static;transform:none;margin-left:10px}.ls-site .nav .wrap{flex-wrap:wrap;gap:10px}.ls-site .hero-grid{grid-template-columns:1fr}.ls-site .hero-art{max-height:380px;aspect-ratio:4/3}.ls-site .timeline-row{grid-template-columns:90px minmax(0,1fr)}.ls-site .timeline-row time{grid-row:auto}}

/* skeleton: every section is a numbered scene. The title column stays pinned on the left while the content scrolls on the right, with a thin rule between scenes */
.ls-site main{counter-reset:scene}
.ls-site .section{margin:0;padding:56px 0;background:transparent;border:0;border-top:1px solid #ffffff24}
.ls-site .section>.wrap{width:min(1240px,calc(100% - 48px));max-width:none;margin:0 auto;padding:0;display:grid;grid-template-columns:230px minmax(0,1fr);column-gap:48px;align-items:start}
.ls-site .section .head{grid-column:1;grid-row:1 / span 8;position:sticky;top:84px;display:block;margin:0;padding:0;min-height:0;text-align:left;background:none;border:0}
.ls-site .section .head>div{display:block;text-align:left}
.ls-site .section:not(.oe-page-view) .head:before{counter-increment:scene;content:counter(scene,decimal-leading-zero);display:block;margin-bottom:8px;font:italic 1000 84px/1 "Noto Sans SC",system-ui,sans-serif;color:transparent;-webkit-text-stroke:2px var(--ls-pink)}
.ls-site .section .head .ey{display:block;font-size:11px;letter-spacing:.3em;color:var(--ls-cyan)!important;opacity:1}
.ls-site .section .head h2{font-size:30px;letter-spacing:0;margin:6px 0 0;text-shadow:3px 3px 0 #ff3d8b66;transform:none;-webkit-text-stroke:0}
.ls-site .section .head h2:before,.ls-site .section .head h2:after{content:none}
.ls-site .section .head .section-back{position:static;display:inline-block;margin-top:16px;transform:none;font-size:12px}
.ls-site .section>.wrap>:not(.head){grid-column:2;width:auto;margin:0}
.ls-site .section-orbit,.ls-site .section-no{display:none}
@media(max-width:900px){.ls-site .section{padding:36px 0}.ls-site .section>.wrap{display:block;width:calc(100% - 32px)}.ls-site .section .head{position:static;margin-bottom:20px}.ls-site .section:not(.oe-page-view) .head:before{font-size:52px}.ls-site .section .head h2{font-size:26px}}
.ls-site .lineup{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
`;
