/* 07 ownStyle styles. */
export const ownStyle=`

.tp-map-box{position:relative;min-height:220px;display:flex;align-items:center;justify-content:center}
.tp-map-box .map-image-view{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;position:relative}
.tp-map-box .map-image-view span{position:absolute;right:10px;bottom:10px;font-size:12px;padding:4px 10px;background:#000a;color:#fff;border-radius:999px}
.tp-map-box .map-static-placeholder{display:grid;gap:4px;text-align:center;padding:40px 16px;opacity:.7}
.tp-routes h3{margin:0}
.tp-people .social-image,.tp-thanks .sponsor-logo{border:0;background:none;padding:0;cursor:pointer}.tp-thanks img{display:block;max-width:100%}
.tp-people .social-image.empty,.tp-thanks .sponsor-logo.empty{font-size:12px;opacity:.6;padding:10px}
.tp-people .social-action,.tp-thanks .sponsor-link{font-weight:800;font-size:13px;text-decoration:none;color:inherit}
.tp-people .social-action.muted{opacity:.5}

/* map: a menu card in the middle, stops listed underneath with dotted leaders */
.tp-map{max-width:720px;margin:0 auto}
.tp-map-frame{margin:0;padding:12px;background:var(--tp-paper);border:3px solid var(--tp-brown);border-radius:24px;box-shadow:8px 8px 0 #ffffff99}
.tp-map-box{border-radius:14px;overflow:hidden}
.tp-routes{margin-top:26px;padding:6px 26px 14px;background:var(--tp-paper);border:3px solid var(--tp-brown);border-radius:24px}
.tp-routes h3{text-align:center;margin:12px 0;font-size:20px}
.tp-route{display:flex;align-items:flex-end;gap:10px;padding:10px 0;color:var(--tp-brown);text-decoration:none;font-weight:800}
.tp-route i{flex:1;border-bottom:3px dotted var(--tp-brown);opacity:.4;margin-bottom:6px}
.tp-route small{order:3;font-size:13px}
.tp-people{display:flex;flex-wrap:wrap;justify-content:center;gap:26px}
.tp-seat{display:grid;justify-items:center;gap:6px;text-align:center;width:200px;padding:0 0 20px;background:none;border:0;box-shadow:none}
.tp-seat-face{width:150px;height:150px;border-radius:50%;overflow:hidden;background:var(--tp-paper);border:4px solid var(--tp-brown);display:grid;place-items:center}
.tp-seat-face img{width:100%;height:100%;object-fit:cover}
.tp-thanks{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 26px}
.tp-sponsor{display:flex;align-items:center;gap:10px;background:none;border:0;box-shadow:none;padding:0;color:var(--tp-brown)}
.tp-sponsor>div{display:grid;gap:2px;min-width:0}
.tp-sponsor b,.tp-sponsor small{display:block}
.tp-sponsor-mark{color:var(--tp-pink);font-size:20px}
.tp-sponsor img{max-height:38px;width:auto}
.tp-rule{padding:16px 22px;border:0;border-left:6px solid var(--tp-pink);background:var(--tp-paper);border-radius:0 18px 18px 0;margin-bottom:12px}
.tp-menu-link{display:flex;justify-content:space-between;padding:10px 4px;border-bottom:3px dotted var(--tp-line);color:var(--tp-brown);text-decoration:none}
@media(max-width:700px){.tp-routes{padding:4px 16px 10px}}

/* Social avatar image fills the round face; no top gap from grid centering. */
.tp-site .tp-seat-face{position:relative!important}
.tp-site .tp-seat-face .social-image{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important}
.tp-site .tp-seat-face .social-image img{width:100%!important;height:100%!important;object-fit:cover!important}
`;
