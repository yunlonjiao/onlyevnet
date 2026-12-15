/* 07 style styles. */
export const style=`
.tp-site{overflow-x:clip;--primary:#f08fa8;--secondary:#8fd3bb;--tp-cream:#fff6ec;--tp-paper:#fffdf8;--tp-pink:var(--primary);--tp-rose:#fadbe3;--tp-mint:#bfe6d6;--tp-lav:#dccffa;--tp-brown:#5a3d3a;--tp-soft:#8c6f6a;--tp-gold:#d9a441;--tp-line:#ecd5cc;
 position:relative;min-height:100vh;color:var(--tp-brown);font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
 background-color:var(--tp-cream);background-image:radial-gradient(circle,#f9d3dc99 1.6px,transparent 1.8px);background-size:30px 30px}
.tp-site .wrap{max-width:1120px;margin:0 auto;padding:0 22px}
.tp-site a{color:inherit}
.tp-site .tp-serif,.tp-site h1,.tp-site .head h2,.tp-site .tp-ticket h3{font-family:"Noto Serif SC","Songti SC",serif}
/* header */
.tp-site .nav{position:sticky;top:0;z-index:40;height:64px;background:#fff6ece6;border:0;border-bottom:2px dotted var(--tp-line);box-shadow:none;backdrop-filter:none}
.tp-site .nav .wrap{height:100%;display:flex;align-items:center;gap:20px}
.tp-site .brand{margin:0}.tp-site .brand a{color:inherit;text-decoration:none}.tp-site .brand{font-family:"Noto Serif SC",serif;font-size:19px;font-weight:900;color:var(--tp-brown);border:0;background:none;padding:0;box-shadow:none}
.tp-site .brand:before{content:"✿ ";color:var(--tp-pink)}
.tp-site .nav .links{display:flex;gap:4px;margin-left:auto}
.tp-site .nav .links a{padding:8px 13px;border-radius:999px;color:var(--tp-brown);font-size:13px;font-weight:700;border:0;background:none;white-space:nowrap}
.tp-site .nav .links a:hover{background:var(--tp-rose)}
.tp-site .nav .wrap>.btn{background:var(--tp-pink);color:#fff;border:0;border-radius:999px;padding:10px 20px;font-size:13px;font-weight:800;box-shadow:0 4px 0 #d9728d;white-space:nowrap}
/* hero: an invitation card beside a round photo */
.tp-site .hero{min-height:0;padding:54px 0 36px;background:none;display:block;overflow:visible}
.tp-site .hero:before,.tp-site .hero:after{display:none}
.tp-site .hero-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:46px;align-items:center}
.tp-site .hero-copy{position:relative;background:var(--tp-paper);border:2px solid var(--tp-line);border-radius:26px;padding:38px 36px 34px;box-shadow:0 18px 40px #5a3d3a1c}
.tp-site .hero-copy:before{content:"";position:absolute;inset:9px;border:2px dashed #f0bfcb;border-radius:19px;pointer-events:none}
.tp-site .hero-copy>*{position:relative}
.tp-site .event-status-badge{display:inline-block;margin:0 8px 14px 0;padding:4px 14px;border-radius:999px;background:var(--tp-mint);color:#2f5f4d;font-size:12px;font-weight:800}
.tp-site .hero-kicker{display:inline-block;margin-bottom:14px;padding:4px 14px;border-radius:999px;background:var(--tp-rose);color:#b0405e;font-size:12px;font-weight:800;letter-spacing:.14em}
.tp-site .hero h1{margin:0 0 14px;font-size:clamp(34px,min(10vw,4.4vw + 12px),64px);line-height:1.12;font-weight:900;color:var(--tp-brown);overflow-wrap:anywhere;text-transform:none}
.tp-site .hero p{margin:0 0 20px;max-width:520px;color:var(--tp-soft);font-size:16px;line-height:1.85}
.tp-site .meta{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:22px}
.tp-site .pill{border:2px solid var(--tp-line);background:#fff;color:var(--tp-brown);border-radius:999px;padding:7px 16px;font-size:13px;font-weight:700;box-shadow:none}
.tp-site .tp-cta{display:flex;flex-wrap:wrap;gap:12px}
.tp-site .tp-btn{display:inline-block;padding:12px 26px;border-radius:999px;font-weight:800;font-size:15px;text-decoration:none;background:#fff;color:var(--tp-brown);border:2px solid var(--tp-line)}
.tp-site .tp-btn.pink{background:var(--tp-pink);border-color:var(--tp-pink);color:#fff;box-shadow:0 4px 0 #d9728d}
.tp-site .hero-art{position:relative;width:100%;max-width:440px;margin:0 auto;aspect-ratio:1/1}
.tp-site .kv{position:absolute;inset:0;border:0;border-radius:50%;background-color:#f6c7d3;background-image:var(--oe-hero-image-desktop),linear-gradient(150deg,#f9d3dc,var(--tp-lav) 60%,var(--tp-mint));background-size:cover;background-position:center;box-shadow:0 0 0 10px var(--tp-paper),0 0 0 13px var(--tp-pink),0 0 0 24px #f9d3dc,0 20px 40px #5a3d3a22}
.tp-site .kv:before,.tp-site .kv:after{display:none}
.tp-site .kv.empty{background-image:radial-gradient(circle at 30% 30%,#ffffffaa 0 14%,transparent 15%),radial-gradient(circle at 70% 65%,#ffffff88 0 10%,transparent 11%),linear-gradient(150deg,#f9d3dc,var(--tp-lav) 60%,var(--tp-mint))!important}
.tp-site .hero-art:before{content:"♡";position:absolute;right:-6px;top:6%;font-size:34px;color:var(--tp-pink);z-index:2}
.tp-site .hero-art:after{content:"✿";position:absolute;left:-4px;bottom:8%;font-size:30px;color:var(--tp-gold);z-index:2}
/* sections */
.tp-site .section{padding:58px 0 14px;background:none;border:0}
.tp-site .section.alt{background:none}
.tp-site .head{display:flex;align-items:flex-end;justify-content:center;text-align:center;flex-direction:column;gap:6px;margin-bottom:28px;border:0!important;padding-bottom:0!important;position:relative}
.tp-site .head h2{margin:0;font-size:clamp(26px,3vw,36px);font-weight:700;color:var(--tp-brown);line-height:1.2}
.tp-site .head .ey{display:block;margin:0;color:var(--tp-pink);background:none;border:0;padding:0;font-size:12px;font-weight:800;letter-spacing:.3em}
.tp-site .head h2:after{content:"";display:block;width:64px;height:8px;margin:10px auto 0;background:radial-gradient(circle,var(--tp-pink) 3px,transparent 3.5px) 0 50%/16px 8px repeat-x}
.tp-site .head>div{width:100%}
.tp-site .head .section-back{position:absolute;right:0;top:0}
.tp-site .section-back{background:#fff!important;color:var(--tp-brown);border:2px solid var(--tp-line)!important;border-radius:999px;padding:6px 16px;font-weight:800;font-size:13px;text-decoration:none;box-shadow:none}
/* updates */
.tp-site .updates-strip{background:none;border:0;padding:40px 0 0}
.tp-site .updates-list{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.tp-site .tp-update{display:inline-flex;align-items:center;gap:10px;padding:9px 18px;border-radius:999px;background:#fff;border:2px solid var(--tp-line);text-decoration:none;color:var(--tp-brown);font-size:14px}
.tp-site .tp-update-heart{color:var(--tp-pink)}.tp-site .tp-update time{color:var(--tp-soft);font-size:12px}.tp-site .tp-update b{font-weight:800}
/* featured activities: the heart of the home page */
.tp-site .featured-activity-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px}
.tp-site #participation .featured-activity-card,.tp-site #participation .featured-activity-card.reveal{position:relative;display:flex;flex-direction:column;background:var(--tp-paper)!important;color:var(--tp-brown);border:2px solid var(--tp-line)!important;border-radius:24px;box-shadow:0 12px 26px #5a3d3a14;overflow:hidden;text-decoration:none}
.tp-site #participation .featured-activity-media,.tp-site #participation .featured-activity-media.is-empty{aspect-ratio:16/10;background:linear-gradient(150deg,#f9d3dc,var(--tp-lav))!important;color:#8c6f6a;display:grid;place-items:center;font-size:12px;font-weight:800;letter-spacing:.2em;border:0!important}
.tp-site #participation .featured-activity-media img{width:100%;height:100%;object-fit:cover;display:block}
.tp-site #participation .featured-activity-copy{padding:18px 22px 22px;display:flex;flex-direction:column;gap:6px}
.tp-site #participation .featured-activity-copy h3,.tp-site #participation .featured-activity-copy b{font-family:"Noto Serif SC",serif;color:var(--tp-brown);font-size:20px;font-weight:900;margin:0}
.tp-site #participation .featured-activity-copy p{color:var(--tp-soft);margin:0;line-height:1.75}
.tp-site #participation .featured-activity-kicker{color:var(--tp-pink);font-weight:800;letter-spacing:.14em;font-size:12px}
.tp-site #participation .featured-activity-link{color:#b0405e;font-weight:800}
.tp-site #participation .section-more,.tp-site #participation .ticket-actions a{border-radius:999px}
/* agenda mirror (home) and agenda page */
.tp-site .timeline{max-width:760px;margin:0 auto}
.tp-site .timeline-day h3{display:inline-block;margin:0 0 14px;padding:5px 18px;border-radius:999px;background:var(--tp-mint);color:#2f5f4d;font-size:14px;font-weight:800;letter-spacing:.1em}
.tp-site .timeline-day{position:relative;margin-bottom:18px}
.tp-site .timeline-row{position:relative;display:grid;grid-template-columns:92px minmax(0,1fr);gap:4px 18px;align-items:center;padding:12px 20px 12px 0;text-decoration:none;color:var(--tp-brown)}
.tp-site .timeline-row:before{content:"";position:absolute;left:100px;top:0;bottom:0;border-left:2px dotted #e3b9c4}
.tp-site .timeline-row time{display:block;justify-self:start;padding:6px 12px;border-radius:999px;background:var(--tp-rose);color:#b0405e;font-weight:900;font-size:16px;text-align:center;position:relative;z-index:1}
.tp-site .timeline-row time small{display:none}
.tp-site .timeline-stage{display:none}
.tp-site .timeline-row b{grid-column:2;font-size:17px;font-weight:800;padding-left:22px;position:relative}
.tp-site .timeline-row b:before{content:"";position:absolute;left:-7px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:var(--tp-pink);box-shadow:0 0 0 4px var(--tp-cream)}
.tp-site .timeline-row:hover b{color:#b0405e}
.tp-site .tp-agenda{display:grid;grid-template-columns:120px minmax(0,1fr);gap:20px;padding:6px 0 22px;position:relative}
.tp-site .tp-agenda:before{content:"";position:absolute;left:128px;top:34px;bottom:-6px;border-left:2px dotted #e3b9c4}
.tp-site .tp-agenda time{align-self:start;padding:8px 12px;border-radius:999px;background:var(--tp-rose);color:#b0405e;text-align:center;position:relative;z-index:1}
.tp-site .tp-agenda time strong{font-size:18px;font-weight:900}.tp-site .tp-agenda time small{display:block;font-size:12px}
.tp-site .tp-agenda-body{background:var(--tp-paper);border:2px solid var(--tp-line);border-radius:20px;padding:16px 20px;margin-left:12px}
.tp-site .tp-agenda-body>span{color:#2f8a6b;font-size:12px;font-weight:800;letter-spacing:.1em}
.tp-site .tp-agenda-body b{display:block;font-family:"Noto Serif SC",serif;font-size:19px;font-weight:900;margin:2px 0 4px}
.tp-site .tp-agenda-body p{margin:0;color:var(--tp-soft);line-height:1.75}
.tp-site .activity-switch-row{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center;margin-bottom:22px}
.tp-site .activity-view-tabs,.tp-site .activity-day-tabs{display:flex;gap:8px;flex-wrap:wrap}
.tp-site .activity-view-tabs button,.tp-site .activity-day-tabs button{border:2px solid var(--tp-line)!important;background:#fff!important;color:var(--tp-brown);border-radius:999px;padding:8px 20px;font-weight:800;font-size:14px;cursor:pointer;box-shadow:none}
.tp-site .activity-view-tabs button.active,.tp-site .activity-day-tabs button.active{background:var(--tp-pink)!important;border-color:var(--tp-pink)!important;color:#fff}
.tp-site .activity-page-subhead{display:flex;align-items:baseline;justify-content:center;gap:12px;margin:0 0 18px}.tp-site .activity-page-subhead span{color:var(--tp-pink);font-weight:800;letter-spacing:.24em;font-size:12px}.tp-site .activity-page-subhead b{font-family:"Noto Serif SC",serif;font-size:20px}
.tp-site .tp-activity{display:grid;grid-template-columns:240px minmax(0,1fr);gap:22px;padding:18px;margin-bottom:20px;background:var(--tp-paper);border:2px solid var(--tp-line);border-radius:24px;box-shadow:0 12px 26px #5a3d3a14}
.tp-site .tp-activity-visual{position:relative;align-self:start!important;width:240px!important;max-width:100%!important;height:240px!important;aspect-ratio:1!important;margin:0 auto;border-radius:50%;overflow:hidden}
.tp-site .tp-activity-visual img{position:absolute;inset:0;display:block;width:100%!important;height:240px!important;aspect-ratio:1!important;object-fit:cover!important;border-radius:50%!important}
.tp-site .tp-activity-visual:empty{display:none}.tp-site .tp-activity:has(.tp-activity-visual:empty){grid-template-columns:1fr}
.tp-site .tp-activity-tag{display:inline-block;padding:3px 12px;border-radius:999px;background:var(--tp-mint);color:#2f5f4d;font-size:12px;font-weight:800}
.tp-site .tp-activity h3{margin:8px 0;font-family:"Noto Serif SC",serif;font-size:22px;font-weight:900}
.tp-site .tp-activity p{color:var(--tp-soft);line-height:1.8}
/* lineup mirror: who is there */
.tp-site .lineup-strip{display:flex;flex-wrap:wrap;justify-content:center;gap:26px}
.tp-site .lineup-card{display:flex;flex-direction:column;align-items:center;text-align:center;width:150px;text-decoration:none;color:var(--tp-brown)}
.tp-site .lineup-img{width:112px;height:112px;border-radius:50%;overflow:hidden;background:linear-gradient(150deg,#f9d3dc,var(--tp-lav));box-shadow:0 0 0 4px var(--tp-paper),0 0 0 6px var(--tp-pink);display:grid;place-items:center;position:relative}
.tp-site .lineup-img img{width:100%;height:100%;object-fit:cover}
.tp-site .lineup-initial{font-family:"Noto Serif SC",serif;font-size:42px;font-weight:900;color:#ffffffcc}
.tp-site .lineup-card b{margin-top:14px;font-size:17px;font-weight:800}
.tp-site .lineup-card small{margin-top:2px;color:#b0405e;font-weight:800;letter-spacing:.12em;font-size:11px}
.mirror-empty{color:var(--tp-soft);font-size:13px;text-align:center}
.tp-site .ls-more-row,.tp-site .tp-more-row{display:flex;justify-content:center;margin-top:22px}
.tp-site .tp-more{padding:9px 22px;border-radius:999px;background:#fff;border:2px solid var(--tp-line);color:var(--tp-brown);font-weight:800;font-size:14px;text-decoration:none}
/* tickets */
.tp-site .ticket-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px;max-width:860px;margin:0 auto}
.tp-site .tp-ticket{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:14px;padding:22px 26px;background:var(--tp-paper);border:2px solid var(--tp-line);border-radius:22px;box-shadow:0 10px 22px #5a3d3a12;color:var(--tp-brown)}
.tp-site .tp-ticket:before{content:"";position:absolute;right:112px;top:12px;bottom:12px;border-left:2px dashed var(--tp-line)}
.tp-site .tp-ticket-main small{display:block;color:var(--tp-pink);font-weight:800;letter-spacing:.14em;font-size:11px}
.tp-site .tp-ticket h3{margin:4px 0 6px;font-size:22px;font-weight:900;color:var(--tp-brown)}
.tp-site .tp-ticket span,.tp-site .tp-ticket .oe-ticket-gift{display:block;color:var(--tp-soft);font-size:14px;line-height:1.7}
.tp-site .tp-ticket-price{width:92px;text-align:center;font-family:"Noto Serif SC",serif;font-size:26px;font-weight:900;color:#b0405e}
.tp-site .ticket-actions{text-align:center;margin-top:22px}
.tp-site .ticket-actions .btn{background:var(--tp-pink);color:#fff;border:0;border-radius:999px;padding:12px 28px;font-weight:800;box-shadow:0 4px 0 #d9728d}
/* map / guests / guide / community / footer */
.tp-site .guest-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px}
.tp-site .tp-guest{display:grid;grid-template-columns:110px minmax(0,1fr);gap:18px;padding:20px;background:var(--tp-paper);border:2px solid var(--tp-line);border-radius:24px;box-shadow:0 10px 22px #5a3d3a12;align-items:start}
.tp-site .tp-guest-photo .guest-image,.tp-site .tp-guest-photo img{display:block;width:100%;aspect-ratio:1/1;border-radius:50%;object-fit:cover;border:0;padding:0;background:linear-gradient(150deg,#f9d3dc,var(--tp-lav));box-shadow:0 0 0 3px var(--tp-paper),0 0 0 5px var(--tp-pink)}
.tp-site .tp-guest-copy small{color:#b0405e;font-weight:800;letter-spacing:.14em;font-size:11px}
.tp-site .tp-guest-copy b.guest-poster-name{display:block;font-family:"Noto Serif SC",serif;font-size:21px;font-weight:900;margin:2px 0 6px;color:var(--tp-brown)}
.tp-site .tp-guest-copy,.tp-site .tp-guest-copy p,.tp-site .tp-guest-copy .oe-secondary-copy{color:var(--tp-soft);font-size:14px;line-height:1.75}
.tp-site .guide-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px}
.tp-site .guide-grid article{background:var(--tp-paper);border:2px solid var(--tp-line);border-radius:22px;box-shadow:0 10px 22px #5a3d3a12;color:var(--tp-brown);padding:20px}
.tp-site .footer{margin-top:60px;padding:42px 0 96px;background:#fbe4e9;color:var(--tp-brown);border-top:2px dotted #e3b9c4}
.tp-site .footer h2,.tp-site .footer b{color:var(--tp-brown)}.tp-site .footer a{color:#b0405e}
.tp-site .mobile-dock{background:#fff6ecf2;border-top:2px dotted var(--tp-line);backdrop-filter:none}.tp-site .mobile-dock a{color:var(--tp-brown);font-weight:800}
.tp-site .hero-art{min-height:0!important;height:auto!important}
.tp-site #participation .featured-activity-card,.tp-site #participation .featured-activity-card.reveal,.tp-site #participation .featured-activity-card:first-child{display:flex!important;flex-direction:column!important;grid-row:auto!important;grid-column:auto!important;min-height:0!important;height:auto!important}
.tp-site #participation .featured-activity-copy{position:static!important;inset:auto!important;transform:none!important;background:none!important;width:auto!important}
.tp-site #participation .featured-activity-media{position:static!important;width:100%!important;height:auto!important;aspect-ratio:16/10!important}
.tp-site #activities .activity-view-tabs button.active,.tp-site #activities .activity-day-tabs button.active{background:var(--tp-pink)!important;border-color:var(--tp-pink)!important;color:#fff}
.tp-site #activities .activity-view-tabs button:not(.active),.tp-site #activities .activity-day-tabs button:not(.active){background:transparent!important}
.tp-site #activities .activity-page-subhead{border-color:var(--tp-line)!important}
.tp-site .tp-site #activities .activity-page-subhead,.tp-site #activities .activity-page-block{border:0!important}
.tp-site .tp-guest-photo{min-width:0}
.tp-site .tp-guest-photo .guest-image,.tp-site .tp-guest-photo .guest-image.empty,.tp-site .tp-guest-photo img{display:block;width:100%!important;max-width:100%!important;aspect-ratio:1/1;border-radius:50%;object-fit:cover;border:0!important;padding:0;background:linear-gradient(150deg,#f9d3dc,var(--tp-lav))!important;box-shadow:0 0 0 3px var(--tp-paper),0 0 0 5px var(--tp-pink);min-height:0}
.tp-site #guests .tp-guest-copy b.guest-poster-name{color:var(--tp-brown)}
.tp-site .tp-guest-copy .guest-note,.tp-site .tp-guest-copy .guest-related-note{background:#fff5f2!important;border:2px solid var(--tp-line)!important;border-radius:14px;box-shadow:none}
.tp-site .ticket:before,.tp-site .ticket:after,.tp-site .ticket *:before,.tp-site .ticket *:after{pointer-events:none}
@media(max-width:820px){
 .tp-site .hero-grid{grid-template-columns:minmax(0,1fr);gap:30px}.tp-site .hero-art{order:-1;max-width:260px}
 .tp-site .hero-copy{padding:30px 22px 26px}
 .tp-site .nav .links{display:none}.tp-site .nav .wrap>.btn{margin-left:auto;padding:9px 16px}
 .tp-site .tp-activity{grid-template-columns:1fr}
 .tp-site .tp-agenda{grid-template-columns:78px minmax(0,1fr);gap:10px}.tp-site .tp-agenda:before{left:84px}.tp-site .tp-agenda time strong{font-size:15px}
 .tp-site .timeline-row{grid-template-columns:70px minmax(0,1fr);gap:4px 12px}.tp-site .timeline-row:before{left:76px}.tp-site .timeline-row time{font-size:14px;padding:5px 9px}
 .tp-site .tp-guest{grid-template-columns:88px minmax(0,1fr)}
 .tp-site .tp-ticket{grid-template-columns:minmax(0,1fr)}.tp-site .tp-ticket:before{display:none}.tp-site .tp-ticket-price{width:auto;text-align:left}
 .tp-site .head .section-back{position:static;margin-top:6px}
}
.tp-site .tp-guest-photo .guest-image img,.tp-site .tp-guest-photo img{border-radius:0!important}

/* Desktop members: two wide cards per row; mobile keeps auto/single column. */
@media(min-width:821px){.tp-site .guest-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}

/* 07 activity detail: make the inner media button and the image itself share the circular square. */
.tp-site .tp-activity-visual .activity-feature-media{position:absolute!important;inset:0!important;display:block!important;width:240px!important;height:240px!important;aspect-ratio:1!important;border-radius:50%!important;overflow:hidden!important;clip-path:circle(50% at 50% 50%)!important}
.tp-site .tp-activity-visual .activity-feature-media img{position:absolute!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;aspect-ratio:1!important;object-fit:cover!important;border-radius:50%!important;clip-path:circle(50% at 50% 50%)!important}

/* The activity media button itself must be a 240px square, not a 300px-tall ellipse. */
.tp-site .activity-feature-media{position:relative!important;display:block!important;width:240px!important;height:240px!important;max-width:100%!important;aspect-ratio:1!important;border-radius:50%!important;overflow:hidden!important;clip-path:circle(50% at 50% 50%)!important}
.tp-site .activity-feature-media img{position:absolute!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;border-radius:50%!important;clip-path:circle(50% at 50% 50%)!important}
`;
