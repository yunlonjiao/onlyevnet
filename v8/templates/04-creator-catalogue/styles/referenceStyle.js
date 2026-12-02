/* 04 referenceStyle styles. */
export const referenceStyle=`
.cc-site .nav{position:sticky;top:0;height:54px;background:#17122e;border:0;border-bottom:3px solid var(--cc-pink)}
.cc-site .nav .wrap{max-width:1180px}
.cc-site .brand{font-size:18px}
.cc-site .hero{padding:18px 0 0;background:transparent}
.cc-site .hero:before,.cc-site .hero:after{display:none}
.cc-site .hero-grid{max-width:1180px;display:grid;grid-template-columns:minmax(0,1fr);justify-items:stretch;text-align:left;gap:0}
.cc-site .hero-art{order:0;width:100%;max-height:none;aspect-ratio:21/6;min-height:0!important;height:auto!important;border-radius:14px;overflow:hidden}
.cc-site .kv{border-radius:14px;border:0;box-shadow:none;background-size:cover;background-position:center 30%}
.cc-site .hero-art .cc-sticker{display:none}
.cc-kv-fallback{font-size:clamp(34px,5vw,84px);transform:none}
.cc-site .hero-copy{order:1;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 24px;align-items:center;padding:16px 4px 6px;text-align:left}
.cc-site .hero-copy .hero-kicker,.cc-site .hero-copy .event-status-badge{grid-column:1;justify-self:start}
.cc-site .hero-copy h1{grid-column:1;font-size:clamp(24px,3.2vw,40px);margin:0;-webkit-text-stroke:0;text-shadow:none}
.cc-site .hero-copy p{grid-column:1;margin:0;max-width:none}
.cc-site .hero-copy .meta{grid-column:1;justify-content:flex-start;margin:4px 0 0}
.cc-site .hero-copy .cc-cta{grid-column:2;grid-row:1 / span 4;align-self:center}
.cc-tabbar{border-bottom:1px solid #ffffff2e;margin-top:10px}
.cc-tabbar .wrap{max-width:1180px}
.cc-crumb{display:flex;gap:10px;align-items:center;padding:10px 0 4px;font-size:13px;color:#cfc4f0}
.cc-crumb a{color:var(--cc-cyan);text-decoration:none}.cc-crumb b{color:#fff;font-weight:800}.cc-crumb i{font-style:normal;opacity:.6}
.cc-tabs{display:flex;gap:6px;overflow:auto}
.cc-tabs a{padding:12px 16px 10px;color:#d9cff7;font-weight:800;font-size:14px;text-decoration:none;border-bottom:3px solid transparent;white-space:nowrap}
.cc-tabs a:hover{color:#fff}.cc-tabs a.active{color:#fff;border-bottom-color:var(--cc-pink)}
.cc-site .cc-catalogue{padding-top:22px}
@media(max-width:820px){.cc-site .hero-art{aspect-ratio:16/9}.cc-site .hero-copy{grid-template-columns:1fr}.cc-site .hero-copy .cc-cta{grid-column:1;grid-row:auto;justify-self:start}}

/* skeleton: a dashboard of titled panels in rows of three and two, like an event information board */

`;
