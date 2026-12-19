const guestNotes = `html[data-oe-template="06-band-live"] .guest-related-note{display:none}html[data-oe-template="06-band-live"] #map-home,html[data-oe-template="06-band-live"] .bl-map{border:0}`;

const ticketLayout = `html[data-oe-template="06-band-live"] .hero-art .kv{filter:none}html[data-oe-template="06-band-live"] .ticket{display:flex;align-items:center;gap:18px}html[data-oe-template="06-band-live"] .ticket .live-pass-copy,html[data-oe-template="06-band-live"] .ticket>div:first-child{order:1}html[data-oe-template="06-band-live"] .ticket .ticket-gift-image{order:8;margin-left:auto}`;

const stageGrid = `html[data-oe-template="06-band-live"] .bl-set{display:grid;grid-template-columns:120px minmax(0,1fr);gap:18px;padding:18px 0;border-bottom:1px solid #17171c}html[data-oe-template="06-band-live"] .bl-set-time strong{font-size:28px;font-weight:900}html[data-oe-template="06-band-live"] .bl-set-body b{font-size:22px}`;

const ticketDetails = `html[data-oe-template="06-band-live"] .bl-ticket{display:flex;align-items:center;gap:22px}html[data-oe-template="06-band-live"] .bl-ticket-tag{order:0;min-width:96px}html[data-oe-template="06-band-live"] .bl-ticket-main{order:1;flex:1 1 auto;min-width:0}html[data-oe-template="06-band-live"] .bl-ticket .ticket-gift-image{order:2;margin:0}html[data-oe-template="06-band-live"] .bl-ticket-price{order:3;margin-left:0;min-width:120px;text-align:right}html[data-oe-template="06-band-live"] .bl-map{grid-template-columns:1fr;border:0}html[data-oe-template="06-band-live"] .bl-map-frame{border:0;margin:0}html[data-oe-template="06-band-live"] .bl-map-links,html[data-oe-template="06-band-live"] .bl-map-routes,html[data-oe-template="06-band-live"] .bl-routes{display:none}`;

const activityLayout = `html[data-oe-template="06-band-live"] #activities{display:block;height:auto}html[data-oe-template="06-band-live"] #activities .section-back{display:none}`;

const setList = `html[data-oe-template="06-band-live"] .bl-setlist{display:grid;gap:4px;margin-top:8px}html[data-oe-template="06-band-live"] .bl-setlist span{display:block;font-size:13px;font-weight:700;color:#3a2b22;line-height:1.5}`;

const desktopHero = `@media(min-width:761px){html[data-oe-template="06-band-live"] .hero{padding-top:0;margin-top:0}html[data-oe-template="06-band-live"] .hero-grid{align-items:start}html[data-oe-template="06-band-live"] .hero-art{margin-top:0;align-self:start}html[data-oe-template="06-band-live"] .hero-art::before{display:none}}`;

const heroPortrait = `html[data-oe-template="06-band-live"] .hero-art,html[data-oe-template="06-band-live"] .hero-art .kv{aspect-ratio:4/5;height:auto;max-height:none}`;

const splitPane = `@media(min-width:1001px){html[data-oe-template="06-band-live"] body{overflow:hidden}html[data-oe-template="06-band-live"] .bl-split{height:100vh;overflow:hidden}html[data-oe-template="06-band-live"] .bl-bill{position:static;height:100vh;overflow:auto;align-self:start}html[data-oe-template="06-band-live"] .bl-sheet{height:100vh;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable}}`;

// Preserve the cascade independently of module export names.
export const runtimeFixes = [
  guestNotes,
  ticketLayout,
  stageGrid,
  ticketDetails,
  activityLayout,
  setList,
  desktopHero,
  heroPortrait,
  splitPane
].join('');
