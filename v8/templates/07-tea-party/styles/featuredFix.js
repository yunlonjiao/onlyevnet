/* 07 featuredFix styles. */
export const featuredFix=`
/* featured plans: image on top, text below, same height; an empty cover is a thin strip, not a placeholder laid over the text */
.tp-site .featured-activity-card{display:flex;flex-direction:column;align-items:stretch;height:100%}
.tp-site .featured-activity-media{position:relative;flex:none;width:100%;aspect-ratio:16/9}
.tp-site .featured-activity-media.is-empty{aspect-ratio:auto;height:46px}
.tp-site .featured-activity-media.is-empty span{position:static;font-size:11px;letter-spacing:.22em}
.tp-site .featured-activity-copy{position:static;display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px;text-align:left;align-self:stretch!important;width:100%!important;margin:0!important;grid-column:auto!important}
.tp-site .featured-all-link{display:flex!important;width:max-content!important;margin:24px auto 0!important;align-self:center!important;justify-self:center!important}
.tp-site .featured-activity-grid{align-items:stretch}
`;
