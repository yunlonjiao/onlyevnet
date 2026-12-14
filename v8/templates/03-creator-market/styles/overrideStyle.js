/* 03 overrideStyle styles. Keep source order when editing. */
export const overrideStyle=`

.cm-site .cm-market-left,.cm-site .cm-market-right{height:clamp(240px,21vw,340px)!important}
.cm-site .cm-market-right{aspect-ratio:auto!important;grid-template-rows:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)!important}
.cm-site .cm-street-card{aspect-ratio:auto!important;height:clamp(240px,21vw,340px)!important;box-sizing:border-box}
@media(max-width:900px){.cm-site .cm-market-left,.cm-site .cm-market-right{height:auto!important}}
/* 最终覆盖：开屏铺满、banner 无字、购票按钮、票内礼品图、制品格、街道卡比例 */
.cm-site .loader.cm-entry{padding:0!important}
.cm-site .loader .cm-entry-gate{position:fixed;inset:0;width:100vw!important;height:100vh!important;max-width:none!important;margin:0!important}
.cm-site .loader .entry-photo{aspect-ratio:auto!important;border:0;border-radius:0;background-size:cover!important;background-position:center!important;width:100%!important;height:100%!important;inset:0}
.cm-site .hero .cm-kv-fallback{display:none!important}
.cm-site .nav .wrap>.btn{display:inline-flex!important}
.cm-site .nav .wrap>.btn[href="#"]{display:none!important}
.cm-site #tickets .ticket-gift-image{border:0!important;box-shadow:none!important;border-radius:14px!important;overflow:hidden!important}
.cm-site #tickets .ticket-gift-image img{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;border-radius:10px}
.cm-site #tickets .gift,.cm-site #tickets .gift span{white-space:pre-line}
.cm-site .cm-tile-art{aspect-ratio:1/1;min-height:0;flex:0 0 auto}
.cm-site .cm-tile b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.cm-site .cm-street-card{aspect-ratio:4/3!important;height:auto!important;max-height:none!important}
.cm-site .cm-market-right{height:100%}
.cm-site .cm-booth-street{display:block;font-size:12px;font-weight:800;color:var(--cm-accent);margin:0 0 2px}

/* 首页街道卡：与街道海报同比例（竖版），右边的制品格跟着同一高度 */
.cm-site .cm-street-card{aspect-ratio:1/1.414!important;height:auto!important}
.cm-site .cm-market-left,.cm-site .cm-market-right{height:auto!important}
.cm-site .cm-market-right{grid-template-rows:repeat(2,minmax(0,1fr))}
/* 制品卡文字不被裁切 */
.cm-site .cm-tile b{max-height:none!important;height:1.4em;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cm-site .cm-tile small{max-height:none!important;height:1.3em;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* 手机端板块之间留白 */
@media(max-width:720px){.cm-site .section{padding-top:34px!important;padding-bottom:34px!important}.cm-site .head{margin-bottom:14px}.cm-site .cm-feed-head{margin-bottom:12px}}
/* 街道宣传图按竖版海报（A4 比例）展示 */
.cm-site .cm-street-banners{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
.cm-site .cm-street-banner-art{aspect-ratio:1/1.414!important}
/* 制品格：图区吃剩余空间，文字区固定两行高度，避免高低不齐 */
.cm-site .cm-tile{display:grid!important;grid-template-rows:minmax(0,1fr) auto;height:100%!important}
.cm-site .cm-tile-art{min-height:0!important}
.cm-site .cm-tile b{max-height:1.4em;overflow:hidden}
.cm-site .cm-tile small{max-height:1.3em;overflow:hidden}
/* 摊位列表：筛选后卡片保持原大小，不被拉宽 */
.cm-site #booths .booth-directory-grid{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));align-items:start}
.cm-site #booths .booth-directory-card{width:100%;height:auto!important}
/* 页脚去掉（导航已经覆盖全部入口） */
.cm-site footer,.cm-site .footer{display:none!important}
/* 街道宣传图（社团作品页） */
.cm-site .cm-street-banners{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 16px}
.cm-site .cm-street-banner{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:var(--cm-ink)}
.cm-site .cm-street-banner-art{display:block;aspect-ratio:4/3;border-radius:12px;background:linear-gradient(140deg,#bfe7ff,#e7dcf7);background-size:cover;background-position:center;border:1px solid var(--cm-line)}
.cm-site .cm-street-banner-art.empty{background-image:linear-gradient(140deg,#e8f4fb,#eee7fa)}
.cm-site .cm-street-banner b{font-size:15px;font-weight:800}
.cm-site .cm-street-banner small{font-size:12px;color:var(--cm-soft)}
.cm-site .cm-street-card.has-image{background-size:cover;background-position:center}
/* 合作伙伴：正方形 logo 墙（参考 B 站会员购的漫展宣传图） */
.cm-site #sponsors .sponsors{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:14px}
.cm-site #sponsors .sponsor-logo{display:block;width:100%;aspect-ratio:1/1;border:1px solid var(--cm-line);border-radius:12px;overflow:hidden;background:#fff;padding:0}
.cm-site #sponsors .sponsor-logo img{width:100%;height:100%;object-fit:cover}
@media(max-width:900px){.cm-site .cm-street-banners{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.cm-site .cm-street-banners{grid-template-columns:1fr}}
.cm-site .cm-market-grid{align-items:stretch}
.cm-site .cm-street-card{aspect-ratio:auto!important;height:clamp(240px,21vw,340px)!important;box-sizing:border-box;width:100%!important}
.cm-site .cm-market-right{aspect-ratio:auto!important;height:clamp(240px,21vw,340px)!important;grid-template-rows:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)!important}
.cm-site .cm-tile{min-height:0}
.cm-site .cm-tile-art{flex:1 1 auto;min-height:0;aspect-ratio:auto}
@media(max-width:900px){.cm-site .cm-street-card,.cm-site .cm-market-right{height:auto!important}}

.cm-site .cm-transit{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;align-items:start}
.cm-site .cm-transit-map{aspect-ratio:16/10;border:1px solid var(--cm-line);border-radius:12px;background:#f2f4f6 center/cover no-repeat}
.cm-site .cm-transit-text .guide-detail-content{display:grid;gap:12px}
.cm-site .cm-rules .guide-detail-content{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.cm-site .cm-street-card .cm-street-name{position:absolute;left:16px;bottom:14px;color:#fff;font-weight:800;text-shadow:0 2px 8px #0009}
@media(max-width:900px){.cm-site .cm-transit{grid-template-columns:1fr}.cm-site .cm-rules .guide-detail-content{grid-template-columns:1fr}}
@media(max-width:720px){
 .cm-site .cm-headline .wrap{padding-top:12px!important;padding-bottom:12px!important;gap:8px!important}
 .cm-site .cm-headline h1{font-size:22px}
 .cm-site .cm-headline p{display:none!important}
 .cm-site .cm-headline .meta{flex-wrap:nowrap;overflow-x:auto}
}
.cm-site .cm-tile b{padding:8px 10px 0!important}
.cm-site .cm-tile small{padding:2px 10px 10px!important}
.cm-site .cm-tile{padding:0 0 10px!important;box-sizing:border-box}
.cm-site .cm-market-grid{grid-template-columns:minmax(200px,0.85fr) minmax(0,2fr);align-items:stretch}
.cm-site .cm-market-right{height:auto!important;grid-template-rows:repeat(2,minmax(0,1fr))}
.cm-site .cm-tile{display:flex!important;flex-direction:column;grid-template-rows:none;height:100%!important;min-height:0}
.cm-site .cm-tile-art{flex:1 1 auto;min-height:0!important}
.cm-site .cm-tile b{flex:0 0 auto;height:1.4em;line-height:1.4}
.cm-site .cm-tile small{flex:0 0 auto;height:1.35em;line-height:1.35}
.cm-site #guide:not(.oe-page-hidden){display:block!important}
.cm-site .cm-market-grid{align-items:stretch}
.cm-site .cm-street-card{aspect-ratio:1/1.414!important;height:auto!important;width:100%!important}
.cm-site .cm-market-left{height:auto!important}
.cm-site .cm-market-right{height:auto!important;aspect-ratio:auto!important;grid-template-rows:repeat(2,minmax(0,1fr))}

/* 街道卡：图片就是全部内容；无图时只显示街道名与社团数 */
.cm-site .cm-street-card{position:relative;display:block!important;overflow:hidden!important}
.cm-site .cm-street-card .cm-street-name{position:absolute;left:16px;bottom:14px;right:16px;color:#fff;font-size:20px;line-height:1.25;font-weight:900;text-shadow:0 2px 10px #0007;margin:0!important}
.cm-site .cm-street-card:not(.has-image){background:linear-gradient(150deg,var(--primary),#63c2f0 55%,#bfe7ff)!important}
/* 制品卡：只留名字，文字不被压扁 */
.cm-site .cm-tile b{height:auto!important;max-height:none!important;line-height:1.4;padding:9px 10px 11px!important;display:block!important;white-space:nowrap;overflow:hidden!important;text-overflow:ellipsis!important}
.cm-site .cm-tile small{display:none!important}

/* 手机端制品名最多两行，别截成一个字 */
@media(max-width:720px){
 .cm-site .cm-tile b{white-space:normal;display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;overflow:hidden!important;height:auto!important;min-height:2.6em}
}
/* 手机端标题带：胶囊不换行、字号收小 */
@media(max-width:720px){
 .cm-site .cm-headline .meta{gap:6px!important}
 .cm-site .cm-headline .meta .pill{padding:6px 10px!important;font-size:12px;line-height:1.2;white-space:nowrap;min-width:0!important}
 .cm-site .cm-headline .meta .cm-status{padding:5px 9px!important}
}
/* 交通到达：文字列更宽，读起来是横排 */
.cm-site .cm-transit{grid-template-columns:minmax(0,0.9fr) minmax(0,1.1fr);gap:20px!important}
@media(max-width:900px){.cm-site .cm-transit{grid-template-columns:1fr}}
/* 旧的交通图片位（guide 卡片自带）去掉，交通路线图统一用「交通到达」里的上传 */
.cm-site .cm-guide .guide-access-media{display:none!important}
.cm-site #traffic .cm-guide .guide-access-media{display:none!important}
/* 入场与规则合并成一张卡：共用外框，内部用分隔线 */
.cm-site .cm-rules .guide-detail-content{display:block!important;background:#fff!important;border:1px solid var(--cm-line);border-radius:12px;overflow:hidden!important}
.cm-site .cm-rules .cm-guide{border:0;border-radius:0;border-top:1px solid var(--cm-line);padding:18px!important}
.cm-site .cm-rules .cm-guide:first-child{border-top:0}
/* 去掉卡片上的编号与英文标签 */
.cm-site .cm-guide-icon{display:none!important}
.cm-site .cm-guide-body small{display:none!important}
/* 推荐制品右上角：社团作品按钮 + 换一换 */
.cm-site .cm-feed-head{display:flex;align-items:center;gap:10px}
.cm-site .cm-feed-link{display:inline-flex!important;align-items:center;gap:6px;height:36px;padding:0 14px;border:1px solid var(--cm-line);border-radius:999px;background:#fff;color:var(--cm-accent);font-size:13px;font-weight:800;text-decoration:none;margin-left:auto}
.cm-site .cm-feed-link:hover{border-color:var(--cm-accent)}
.cm-site .cm-shuffle{margin-left:0!important}
@media(max-width:720px){.cm-site .cm-feed-link{height:32px;padding:0 10px;font-size:12px}}
/* 交通到达：左图右文，右侧卡片撑满列宽 */
.cm-site .cm-transit-text .guide-detail-content{display:grid!important;grid-template-columns:minmax(0,1fr);justify-items:stretch!important;gap:12px!important}
.cm-site .cm-transit-text .cm-guide{width:auto!important;max-width:none!important;min-width:0!important;height:auto!important}
.cm-site .cm-transit-text .cm-guide-body{min-width:0!important;flex:1 1 auto}
/* 手机端顺序 */
@media(max-width:900px){
 .cm-site #spotlight{order:1}
 .cm-site #updates{order:2}
 .cm-site #tickets{order:3}
 .cm-site #map-home{order:4}
 .cm-site #traffic{order:5}
 .cm-site #rules{order:6}
 .cm-site #community{order:7}
 .cm-site #sponsors{order:8}
}

/* 交通到达：文字在左、图片在右；卡片里重复的标题去掉 */
@media(min-width:901px){.cm-site .cm-transit{grid-template-columns:minmax(0,1.1fr) minmax(0,0.9fr);gap:20px!important}}
.cm-site .cm-transit-text{order:1}
.cm-site .cm-transit-map{order:2}
.cm-site .cm-transit-text .cm-guide-body h3{display:none!important}
/* 手机端：板块之间留白、标题带不横向溢出 */
@media(max-width:900px){
 .cm-site .cm-cols{display:flex!important;flex-direction:column;gap:16px!important}
 .cm-site .cm-headline .meta{max-width:100%!important;overflow-x:auto!important;padding:0 2px}
}
@media(max-width:720px){
 .cm-site .cm-headline p{display:block!important;font-size:13px;line-height:1.5}
 .cm-site .cm-headline .wrap{gap:6px!important}
 .cm-site .cm-market-grid.no-street{grid-template-columns:1fr}
}

/* 手机端：街道 2 张并排、制品 2 个一行 */

.cm-site{overflow-x:hidden}
.cm-site .cm-market-left{display:grid!important;gap:12px!important;align-content:start}
.cm-site .cm-market-left .cm-street-card.secondary{display:none!important}
@media(max-width:900px){
 .cm-site .cm-market-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px!important}
 .cm-site .cm-market-left{grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr))}
 .cm-site .cm-market-left .cm-street-card.secondary{display:block!important}
 .cm-site .cm-market-right{grid-column:1/-1;grid-template-columns:repeat(3,minmax(0,1fr))}
 .cm-site .cm-tile-art{aspect-ratio:1.1/1!important;flex:0 0 auto}
 .cm-site .cm-headline .meta .pill{font-size:11px;padding:5px 8px!important}
}

@media(max-width:720px){
.cm-site .cm-street-banners{grid-template-columns:repeat(2,minmax(0,1fr))}
.cm-site .cm-market-right{grid-template-columns:repeat(2,minmax(0,1fr))}
.cm-site .cm-market-right .cm-tile:nth-child(n+4){display:flex!important}
}

/* 手机端标题带：四颗胶囊同高同圆角，横向可滑 */
@media(max-width:720px){
 .cm-site .cm-headline .meta{align-items:center;gap:5px!important;flex-wrap:nowrap;overflow-x:auto!important;overflow-y:hidden;padding:2px 2px 4px!important}
 .cm-site .cm-headline .meta .pill,.cm-site .cm-headline .meta .cm-status{box-sizing:border-box;height:40px!important;min-height:40px!important;max-height:40px!important;display:inline-flex!important;align-items:center;justify-content:center;padding:0 10px!important;font-size:11px;line-height:1;border-radius:999px;white-space:nowrap;flex:0 0 auto}
 .cm-site .cm-headline .meta .cm-status{padding:0 10px!important}
 .cm-site .cm-headline .meta .venue-nav{height:40px!important;min-height:40px!important;max-height:40px!important;padding:0 11px!important;max-width:44vw!important;overflow:hidden!important}
 .cm-site .cm-headline .meta .venue-nav svg{width:14px!important;height:14px!important}
}

/* 03 opening: image only, no sweep bars, overlays or entrance animation. */
.cm-site .loader .cm-splash-bars,
.cm-site .loader .cm-entry-info,
.cm-site .loader .cm-entry-hint{display:none!important}
.cm-site .loader .cm-entry-gate,
.cm-site .loader .cm-entry-card,
.cm-site .loader .entry-photo{animation:none!important;transform:none!important;opacity:1!important}

/* Traffic: image optional; without it the copy takes the full row. */
.cm-site .cm-transit-map.empty{display:none!important}
.cm-site .cm-transit:has(.cm-transit-map.empty){grid-template-columns:1fr!important}

/* Empty community images: no placeholder at all. */
.cm-site .social-image.empty{display:none!important}


/* Desktop street banners: half of the old two-column size. */
@media(min-width:721px){.cm-site .cm-street-banners{grid-template-columns:repeat(4,minmax(0,1fr))!important}}

/* Keep the map lightbox label clear of the rounded image edge. */
.cm-site .map-image-view>span{bottom:18px!important;line-height:1.2;padding:6px 11px!important}

.cm-site .map-image-view>span{display:none!important}
`;
