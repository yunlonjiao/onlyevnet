/* 03 orderStyle styles. Keep source order when editing. */
export const orderStyle=`
/* ===== 标题带对齐 / 状态胶囊 / 手机端顺序 ===== */
.cm-site .cm-headline .cm-title{align-items:flex-start;text-align:left}
.cm-site .cm-headline .hero-kicker{display:block}
.cm-site .cm-status{font-weight:800;border-color:var(--cm-line);background:#f2f5f7;color:var(--cm-muted)}
/* 社团作品：街道筛选条 */
.cm-street-filter{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.cm-street-pick{border:1px solid var(--cm-line);background:#fff;color:var(--cm-ink);border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer}
.cm-street-pick b{margin-left:6px;font-weight:800;color:var(--cm-soft);font-size:12px}
.cm-street-pick.active{border-color:var(--cm-accent);color:var(--cm-accent);background:#eaf7fd}
.cm-street-pick.active b{color:var(--cm-accent)}
.cm-jump-hit{outline:2px solid var(--cm-accent);outline-offset:4px;border-radius:10px}
/* 观展指南：与 01/02 区分——左竖线 + 两列编号卡 */
.cm-site #guide .guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.cm-site #guide .guide-grid article{position:relative;background:#fff;border:1px solid var(--cm-line);border-radius:10px;padding:16px 16px 16px 20px}
.cm-site #guide .guide-grid article::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:4px;border-radius:0 4px 4px 0;background:var(--cm-accent)}
.cm-site #guide .guide-grid article h3{font-size:16px;margin:0 0 8px}
@media(max-width:720px){.cm-site #guide .guide-grid{grid-template-columns:1fr}}
/* 开屏：bilibili 式纯图，无任何文字；跳过固定在右上 */
.cm-site .loader .cm-entry-info{display:none!important}
.cm-site .loader .skip{top:14px;right:14px;bottom:auto;left:auto;padding:8px 14px;font-size:12px;border:0;background:#00000059;color:#fff;backdrop-filter:blur(6px)}
.event-status-live .cm-site .cm-status{background:#e7f7ee;border-color:#b7e6c9;color:#0f7a44}
.event-status-ended .cm-site .cm-status{background:#f2f3f5;border-color:var(--cm-line);color:#7a828a}

@media(max-width:900px){
 /* 手机端把「公告 / 票务 / 社群」插到推荐与场地图之间 */
 .cm-site .cm-cols{display:flex;flex-direction:column;gap:0}
 .cm-site .cm-feed,.cm-site .cm-rail{display:contents}
 .cm-site #spotlight{order:1}
 .cm-site #updates{order:2}
 .cm-site #tickets{order:3}
 .cm-site #community{order:4}
 .cm-site #map-home{order:5}
 .cm-site #sponsors{order:6}
 .cm-site #spotlight,.cm-site #updates,.cm-site #tickets,.cm-site #community,.cm-site #map-home,.cm-site #sponsors{width:100%}
}
`;
