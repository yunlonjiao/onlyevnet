/* 07 referenceStyle styles. */
export const referenceStyle=`
.tp-site .nav{height:auto;padding:14px 0 0;background:#fffdf8;border-bottom:3px solid var(--tp-brown)}
.tp-site .nav .wrap{display:grid!important;grid-template-columns:1fr auto 1fr;grid-template-areas:"side brand action" "links links links";align-items:center;gap:8px 18px}
.tp-site .brand{grid-area:brand;justify-self:center}
.tp-site .nav .links{grid-area:links;display:flex;justify-content:center;gap:0;margin:0;border-top:1px solid var(--tp-line)}
.tp-site .nav .wrap>.btn{grid-area:action;justify-self:end}
.tp-site .nav .links a{padding:12px 22px;font-weight:900;letter-spacing:.12em;font-size:12px;text-transform:uppercase;border-radius:0}
.tp-site .nav .links a:hover{background:none;box-shadow:inset 0 -3px 0 var(--tp-pink)}

.tp-site .hero-grid{max-width:900px;gap:0;justify-items:center}
.tp-site .oe-page-view,.tp-site #activities,.tp-site #guests,.tp-site #guide{padding-top:28px!important}.tp-site .oe-page-view .wrap>.head:first-child{margin-top:0!important}.tp-site .tp-brand-mark{font-size:22px;color:var(--tp-pink)}
.tp-title{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;text-align:center;width:100%}
.tp-title:before{display:none!important}
.tp-site .hero h1{font-size:clamp(34px,6.4vw,80px);letter-spacing:.02em;margin:6px 0 20px}
.tp-site .hero-art{order:0;width:min(640px,100%);max-width:640px;margin:0 auto 22px;aspect-ratio:16/10;position:relative;z-index:1}
.tp-site .hero-art:before,.tp-site .hero-art:after{display:none}
.tp-site .kv{border-radius:10px;box-shadow:0 0 0 8px #fff,0 0 0 11px var(--tp-brown)}
.tp-kv-fallback{padding:8%;font-size:clamp(30px,5vw,60px)}
.tp-detail{order:1;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;text-align:center;width:100%;max-width:640px}
.tp-detail:before{display:none!important}
.tp-rows{display:block!important;margin:0 0 20px;border:2px solid var(--tp-brown);border-radius:10px;overflow:hidden;background:#fff}
.tp-row{display:grid;grid-template-columns:92px minmax(0,1fr);text-align:left;border-top:1px solid var(--tp-line)}.tp-row:first-child{border-top:0}
.tp-row b{background:var(--tp-rose);padding:10px 14px;font-size:13px}
.tp-row .pill{border:0;background:none;border-radius:0;padding:10px 14px;font-weight:700}
.tp-site .tp-cta{justify-content:center}
.tp-reserve{position:fixed;right:18px;bottom:84px;z-index:60;width:104px;height:104px;border-radius:50%;background:var(--tp-brown);color:#fff;display:grid;place-content:center;text-align:center;text-decoration:none;box-shadow:0 0 0 4px var(--tp-brown),0 0 0 6px #fff inset,0 10px 22px #0003}
.tp-reserve:before{content:"";position:absolute;inset:6px;border-radius:50%;border:2px dotted #ffffffaa}
.tp-reserve b{font-size:13px;letter-spacing:.08em;color:#ffe27a;position:relative}.tp-reserve small{font-size:11px;position:relative}
.tp-site .tp-title{order:-1}
.tp-site .featured-activity-grid{grid-template-rows:none!important;grid-auto-rows:auto!important;align-items:start}
.tp-site #participation .featured-activity-card,.tp-site #participation .featured-activity-card:first-child{grid-row:auto!important;grid-column:auto!important;height:auto!important;min-height:0!important}
@media(max-width:820px){.tp-site .nav .links{overflow:auto;justify-content:flex-start}.tp-site .nav .links a{padding:10px 14px}.tp-reserve{width:68px;height:68px;right:8px;bottom:80px}.tp-reserve:before{inset:4px}.tp-reserve b{font-size:9px}.tp-reserve small{display:none}.tp-reserve b{font-size:11px}}

/* skeleton: a cafe menu. Narrow centred sheets, tickets as a priced menu with dotted leaders, the schedule as a dotted timeline, bands that alternate with rounded tops */
.tp-site #tickets .ticket-grid{display:block;background:var(--tp-paper);border:3px solid var(--tp-brown);border-radius:26px;padding:8px 30px;box-shadow:8px 8px 0 #ffffff99}
.tp-site #tickets .tp-ticket{display:flex;align-items:flex-end;gap:12px;padding:20px 0;margin:0;border:0;border-bottom:3px dotted var(--tp-line);border-radius:0;background:none;box-shadow:none}
.tp-site #tickets .tp-ticket:last-child{border-bottom:0}
.tp-site #tickets .tp-ticket:before{position:static;order:1;flex:1;border:0;border-bottom:3px dotted var(--tp-brown);height:0;margin-bottom:9px;opacity:.45}
.tp-site #tickets .tp-ticket-main{order:0;flex:0 1 auto}
.tp-site #tickets .tp-ticket-price{order:2;width:auto;text-align:right;font-size:28px}
.tp-site #tickets .ticket-actions{justify-content:center;margin-top:22px}
.tp-site .timeline{position:relative;max-width:640px;margin:0 auto}
.tp-site .timeline-day{background:none;border:0;box-shadow:none;padding:0}
.tp-site .timeline-day h3{text-align:center;margin:0 0 14px}
.tp-site .timeline-row{position:relative;display:grid;grid-template-columns:96px minmax(0,1fr);gap:6px 18px;margin:0 0 8px 18px;padding:12px 16px 12px 24px;background:var(--tp-paper);border:2px solid var(--tp-line);border-left:3px dotted var(--tp-pink);border-radius:0 18px 18px 0}
.tp-site .timeline-row:before{content:"";position:absolute;left:-12px;top:50%;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:var(--tp-pink);border:4px solid var(--tp-rose)}
.tp-site .lineup-strip{justify-content:center}
@media(max-width:700px){
 .tp-site #tickets .ticket-grid{padding:6px 18px}
 .tp-site #tickets .tp-ticket{display:grid!important;grid-template-columns:minmax(0,1fr) 88px!important;grid-template-areas:"main art" "price price"!important;align-items:start!important;gap:12px 14px!important}
 .tp-site #tickets .tp-ticket.has-art{grid-template-areas:"main art" "price price"!important}
 .tp-site #tickets .tp-ticket:not(.has-art){grid-template-columns:minmax(0,1fr)!important;grid-template-areas:"main" "price"!important}
 .tp-site #tickets .tp-ticket:before{display:none!important}
 .tp-site #tickets .tp-ticket-main{grid-area:main!important}
 .tp-site #tickets .tp-ticket-price{grid-area:price!important;display:flex!important;align-items:flex-end!important;justify-content:flex-end!important;gap:12px!important;width:100%!important;text-align:right!important;font-size:22px!important;padding:8px 10px 0 0!important;margin:0!important;border-top:0!important}
 .tp-site #tickets .tp-ticket-price:before{content:"";flex:1 1 auto;min-width:0;height:0;margin-bottom:9px;border-bottom:3px dotted var(--tp-brown);opacity:.45}
 .tp-site #tickets .tp-ticket .ticket-gift-image{grid-area:art!important;width:88px!important;height:88px!important;padding:0!important;border:2px solid var(--tp-line)!important;border-radius:12px!important;overflow:hidden!important;background:var(--tp-paper)!important;align-self:start!important}
 .tp-site #tickets .tp-ticket .ticket-gift-image img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:10px!important}
 .tp-site .timeline-row{grid-template-columns:70px minmax(0,1fr)}
}
`;
