const guideGrid = `html[data-oe-template="05-live-poster"] #home-guide .guide-detail-grid,html[data-oe-template="06-band-live"] #home-guide .guide-detail-grid{display:grid;grid-template-columns:1fr;gap:14px}html[data-oe-template="05-live-poster"] .guest-related-note{display:block}html[data-oe-template="05-live-poster"] .guest-related-note,html[data-oe-template="06-band-live"] .guest-related-note,.guest-note.guest-related-note{background:#f7eddc;border:1px solid #e3d1b8;border-radius:10px;color:#3a2b22;margin-top:10px}html[data-oe-template="05-live-poster"] .guest-related-note *,html[data-oe-template="06-band-live"] .guest-related-note *{color:#3a2b22}`;

const guestNotes = `html[data-oe-template="05-live-poster"] .guest-related-note,html[data-oe-template="06-band-live"] .guest-related-note{padding:10px 12px;font-size:11px;line-height:1.45;max-width:none}html[data-oe-template="05-live-poster"] .guest-related-note b,html[data-oe-template="06-band-live"] .guest-related-note b{font-size:10px;letter-spacing:.06em;display:block;margin-bottom:6px;font-weight:800}html[data-oe-template="05-live-poster"] .guest-related-note a,html[data-oe-template="06-band-live"] .guest-related-note a{display:inline-flex;align-items:center;padding:4px 8px;margin:0 6px 6px 0;border:1px solid #e3d1b8;border-radius:999px;background:#fffaf0;font-size:10px;line-height:1;color:#3a2b22;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html[data-oe-template="05-live-poster"] .guest-related-links,html[data-oe-template="06-band-live"] .guest-related-links{display:flex;flex-wrap:wrap;gap:6px}`;

const guideContent = `html[data-oe-template="05-live-poster"] #home-guide .guide-detail-content,html[data-oe-template="06-band-live"] #home-guide .guide-detail-content{display:block;grid-template-columns:1fr}html[data-oe-template="05-live-poster"] #home-guide .guide-card,html[data-oe-template="06-band-live"] #home-guide .guide-card{width:100%;max-width:none;margin:0 0 14px}`;

const guideCard = `
html[data-oe-template="05-live-poster"] #home-guide .guide-card,
html[data-oe-template="06-band-live"] #home-guide .guide-card{display:flex;flex-direction:column;gap:10px}
html[data-oe-template="05-live-poster"] #home-guide .guide-access-media,
html[data-oe-template="06-band-live"] #home-guide .guide-access-media{order:-1;width:100%;margin:0}
html[data-oe-template="05-live-poster"] #home-guide .guide-access-media img,
html[data-oe-template="06-band-live"] #home-guide .guide-access-media img{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:12px;display:block}
html[data-oe-template="05-live-poster"] #home-guide .guide-access-media-empty,
html[data-oe-template="06-band-live"] .guide-access-media-empty{display:none}
html[data-oe-template="05-live-poster"] #home-guide .guide-venue-nav,
html[data-oe-template="06-band-live"] #home-guide .guide-venue-nav{align-self:flex-start;margin-top:2px}
`;

const ticketGift = `
html[data-oe-template="05-live-poster"] .live-pass .ticket-gift-image,
html[data-oe-template="06-band-live"] .live-pass .ticket-gift-image{width:120px;max-width:120px;align-self:center;margin:0 18px 0 0}
html[data-oe-template="05-live-poster"] .live-pass .ticket-gift-image img,
html[data-oe-template="06-band-live"] .live-pass .ticket-gift-image img{width:120px;height:90px;aspect-ratio:4/3;object-fit:cover;border-radius:8px}
html[data-oe-template="05-live-poster"] #tickets [data-ticket-settings],
html[data-oe-template="06-band-live"] #tickets [data-ticket-settings]{margin-top:20px}
html[data-oe-template="05-live-poster"] #home-guests .guest-image,
html[data-oe-template="06-band-live"] #home-guests .guest-image{width:100%;max-width:180px;aspect-ratio:3/4;overflow:hidden;border-radius:12px}
html[data-oe-template="05-live-poster"] #home-guests .guest-image img,
html[data-oe-template="06-band-live"] #home-guests .guest-image img{width:100%;height:100%;object-fit:cover}
`;

// Preserve the cascade independently of module export names.
export const runtimeFixes = [
  guideGrid,
  guestNotes,
  guideContent,
  guideCard,
  ticketGift,
].join('');
