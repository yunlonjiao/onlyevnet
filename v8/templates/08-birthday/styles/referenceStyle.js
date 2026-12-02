/* 08 referenceStyle styles. */
export const referenceStyle=`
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
