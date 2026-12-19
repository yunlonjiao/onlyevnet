/* 06 splitStyle styles. */
export const splitStyle=`
/* skeleton: a split sheet. The bill (poster, date, buy button) stays pinned on the left while the running order, bands, tickets and info scroll past on the right */
.bl-split{display:grid;grid-template-columns:minmax(320px,35%) minmax(0,1fr);align-items:start}
.bl-bill{position:sticky;top:60px;height:calc(100vh - 60px);overflow:auto;border-right:8px solid #111;background:#fff}
.bl-bill .hero{padding:26px 26px 30px;background:transparent;min-height:100%;display:flex}
.bl-bill .hero-grid{width:100%;display:flex;flex-direction:column;gap:16px;align-items:stretch;padding:0}
.bl-bill .hero-art{order:-1;aspect-ratio:4/3;max-height:36vh;width:100%;transform:rotate(-1.4deg)}
.bl-bill .hero-art:after{top:-12px;bottom:auto;right:-16px;transform:rotate(24deg)}
.bl-bill .bl-rail{flex-direction:row;align-items:baseline;flex-wrap:wrap;gap:4px 14px;border-right:0;border-bottom:2px solid #111;padding:0 0 10px}
.bl-bill .bl-rail-label,.bl-bill .bl-rail b,.bl-bill .bl-rail small{writing-mode:horizontal-tb;margin:0}
.bl-bill .bl-rail b{font-size:26px}
.bl-bill .hero h1{font-size:clamp(36px,4.2vw,70px);margin:0 0 10px}
.bl-bill .hero-copy{padding-top:6px}
.bl-bill .hero p{max-width:none}
.bl-sheet{min-width:0}
.bl-sheet .ribbon{margin:0}
.bl-sheet .section>.wrap{width:auto;max-width:none;padding:0 34px;margin:0}
.bl-sheet .section:first-of-type{border-top:0}
@media(max-width:1000px){.bl-split{display:block}.bl-bill{position:static;height:auto;border-right:0;border-bottom:8px solid #111}.bl-bill .hero-art{max-height:none;aspect-ratio:16/10}.bl-sheet .section>.wrap{padding:0 18px}}
`;
