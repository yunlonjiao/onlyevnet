/* 06 referenceStyle styles. */
export const referenceStyle=`
.bl-site{background-color:#fff}
.bl-site .nav{height:62px;background:#000;border:0}
.bl-site .nav .links a{text-transform:uppercase;letter-spacing:.14em;font-size:11px;font-weight:700}
.bl-site .brand{font-style:italic;letter-spacing:.02em}
.bl-site .hero{background:transparent;color:#111;padding:34px 0 40px}
.bl-site .hero:before,.bl-site .hero:after{display:none}
.bl-site .hero-grid{grid-template-columns:96px minmax(0,1fr) minmax(0,.72fr);gap:34px;align-items:stretch}
.bl-rail{display:flex;flex-direction:column;align-items:center;gap:14px;border-right:2px solid #111;padding-right:20px}
.bl-rail-label{writing-mode:vertical-rl;font-size:11px;font-weight:900;letter-spacing:.34em}
.bl-rail b{writing-mode:vertical-rl;font-family:Impact,"Arial Black",sans-serif;font-size:30px;font-weight:400;letter-spacing:.06em;line-height:1.1}
.bl-rail small{writing-mode:vertical-rl;font-size:10px;letter-spacing:.3em;color:#555;margin-top:auto}
.bl-site .hero-copy{align-self:center}
.bl-site .hero h1{color:#111;text-shadow:none;font-size:clamp(40px,6.4vw,100px);margin:0 0 14px}
.bl-site .hero p{color:#333;margin:0 0 16px}
.bl-site .hero-kicker{background:#111;color:#fff;transform:none}
.bl-site .event-status-badge{background:#111;color:#fff}
.bl-site .pill{border-color:#111;color:#111;background:none}
.bl-site .bl-btn{color:#111;border-color:#111}.bl-site .bl-btn.yellow{background:#111;color:#fff;transform:none}
.bl-site .hero-art{order:0;aspect-ratio:3/4;max-height:560px;width:100%;transform:rotate(1.6deg);align-self:center}
.bl-site .kv{border:0;box-shadow:none;background-size:cover}
.bl-site .hero-art{filter:drop-shadow(0 14px 22px #0006)}
.bl-kv-fallback{font-size:clamp(30px,4.4vw,64px)}
.bl-site .ribbon{margin:0}
@media(max-width:820px){.bl-site .hero-grid{grid-template-columns:64px minmax(0,1fr);gap:18px}.bl-site .hero-art{grid-column:1 / -1;order:3;aspect-ratio:4/5;max-height:none;transform:none}.bl-rail{padding-right:12px}.bl-rail b{font-size:22px}}

/* skeleton: a printed schedule. Thick rules between sections, a poster-size heading, and list rows with big index numbers instead of cards */
.bl-site .section{padding:0 0 44px;margin:0;border:0;border-top:10px solid #111;background:transparent}
.bl-site .section>.wrap{width:min(1180px,calc(100% - 48px));max-width:none;padding:0;margin:0 auto}
.bl-site .section .head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 0 6px;padding:26px 0 10px;border:0;border-bottom:4px solid #111}
.bl-site .section .head>div{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap}
.bl-site .section .head h2{font-family:Impact,"Arial Black","PingFang SC","Microsoft YaHei",sans-serif;font-weight:400;font-size:clamp(36px,5.4vw,72px);line-height:.95;letter-spacing:.02em;text-transform:uppercase;margin:0;color:#111;text-shadow:none;transform:none}
.bl-site .section .head .ey{order:2;background:#111;color:#fff;padding:3px 10px;font-size:11px;letter-spacing:.2em;transform:rotate(-2deg);margin-bottom:8px}
.bl-site .section-orbit,.bl-site .section-no{display:none}
.bl-site .lineup,.bl-site .guest-grid{display:block;counter-reset:band}
.bl-site .lineup-card,.bl-site .guest-card{counter-increment:band;display:grid;grid-template-columns:72px minmax(0,1fr) auto;align-items:center;gap:18px;padding:16px 0;border:0;border-bottom:2px solid #111;border-radius:0;background:none;box-shadow:none;transform:none}
.bl-site .lineup-card:before,.bl-site .guest-card:before{content:counter(band,decimal-leading-zero);font:400 38px Impact,"Arial Black",sans-serif;color:#111;opacity:.28}
.bl-site .lineup-card .lineup-img{display:none}
.bl-site .lineup-card b{font-size:clamp(22px,3vw,38px);line-height:1.1}
.bl-site .lineup-card small{font-size:12px;letter-spacing:.14em;text-transform:uppercase}
.bl-site #tickets .ticket-grid{display:block}
.bl-site #tickets .ticket{margin:0;border-radius:0;border:0;border-bottom:2px solid #111;background:none;box-shadow:none;transform:none}
.bl-site #tickets .ticket:before,.bl-site #tickets .ticket:after{display:none}
@media(max-width:620px){
 html[data-oe-template="06-band-live"] .bl-site .bl-ticket{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;grid-template-areas:"tag tag" "main price"!important;gap:6px 14px!important;align-items:start!important;padding:16px 16px 16px 24px!important}
 html[data-oe-template="06-band-live"] .bl-site .bl-ticket-tag{grid-area:tag;min-width:0!important;font-size:10px!important}
 html[data-oe-template="06-band-live"] .bl-site .bl-ticket-main{grid-area:main;min-width:0!important;flex:none!important}
 html[data-oe-template="06-band-live"] .bl-site .bl-ticket h3{font-size:24px!important;line-height:1.2!important;word-break:normal!important;overflow-wrap:anywhere}
 html[data-oe-template="06-band-live"] .bl-site .bl-ticket-price{grid-area:price;min-width:88px!important;margin:0!important;padding:4px 8px!important;font-size:34px!important;text-align:right!important}
}
`;
