/* 06 heroStyle styles. */
export const heroStyle=`
.bl-site .hero{padding:44px 0 58px}
.bl-site .hero-grid{grid-template-columns:minmax(0,1fr);gap:26px;align-items:start}
.bl-site .hero h1{font-size:clamp(52px,12.4vw,176px);line-height:.86;margin:0}
.bl-site .hero-art{order:0;aspect-ratio:21/8;max-height:none;width:100%;transform:rotate(-1.2deg)}
.bl-site .hero-info{display:grid;grid-template-columns:minmax(0,1.2fr) auto;gap:16px 40px;align-items:center}
.bl-site .hero-info p{margin:0;grid-column:1}.bl-site .hero-info .meta{margin:0;grid-column:1}.bl-site .hero-info .bl-cta{grid-column:2;grid-row:1 / span 2;justify-content:flex-end}
@media(max-width:820px){.bl-site .hero-art{order:0;aspect-ratio:16/10}.bl-site .hero-info{grid-template-columns:minmax(0,1fr)}.bl-site .hero-info .bl-cta{grid-column:1;grid-row:auto;justify-content:flex-start}}
`;
/* Shinjuku LOFT schedule pages: black bar, ink-spattered paper, vertical date rail, flyer as the picture */
