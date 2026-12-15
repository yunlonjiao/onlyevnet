/* 06 bandPalettes styles. */
export const bandPalettes=String.raw`

html[data-oe-template="05-live-poster"] #home-guide .guide-detail-grid,html[data-oe-template="06-band-live"] #home-guide .guide-detail-grid{grid-template-columns:1fr!important;display:grid!important;gap:14px!important}
html[data-oe-template="05-live-poster"] #home-guide .guide-card,html[data-oe-template="06-band-live"] #home-guide .guide-card{color:var(--ls-soft,#33251c);background:#fffdf7!important;border:1px solid var(--ls-line,#e3d1b8)!important;border-radius:14px;padding:16px 18px!important}
html[data-oe-template="05-live-poster"] #home-guide .guide-card *,html[data-oe-template="06-band-live"] #home-guide .guide-card *{color:inherit}
html[data-oe-template="05-live-poster"] #home-guide .guide-card h3,html[data-oe-template="06-band-live"] #home-guide .guide-card h3{color:#b23a22}
html[data-oe-template="05-live-poster"] .guest-related-links a,html[data-oe-template="06-band-live"] .guest-related-links a{pointer-events:none!important;color:#8a6a52;text-decoration:none;border-color:#e3d1b8!important}
html[data-oe-template="05-live-poster"] .guest-related-note,html[data-oe-template="06-band-live"] .guest-related-note{background:#f7eddc!important;color:#3a2b22}
html[data-oe-template="06-band-live"] #home-guide .section-back{display:none!important}
html[data-oe-template="06-band-live"] #home-guests .section-back{display:none!important}
/* The inline 入场须知 list mounts in .guide-detail-content; Template 01's 112px index rail column is
   not used here, so let the numbered rows span the full section width. */
html[data-oe-template="06-band-live"] #home-guide .guide-detail-grid{display:block!important}
html[data-oe-template="06-band-live"] #home-guide .guide-detail-content{display:block!important}


/* Guide cards: flex-column cards must stretch copy to the card width; short items must not center. */
html[data-oe-template="06-band-live"] #home-guide .guide-card{align-items:stretch!important}
html[data-oe-template="06-band-live"] #home-guide .guide-card .bl-note-no{align-self:center!important;width:100%!important;text-align:center!important}
html[data-oe-template="06-band-live"] #home-guide .guide-card .bl-note-body{width:100%!important;min-width:0!important;align-self:stretch!important}


/* Keep the 4:5 hero inside the first screen without changing its crop ratio. */
html[data-oe-template="06-band-live"] .bl-bill .hero-art{width:min(100%,max(240px,calc(80vh - 352px)))!important;max-height:calc(100vh - 440px)!important;height:auto!important;margin-left:auto!important;margin-right:auto!important}
`;
