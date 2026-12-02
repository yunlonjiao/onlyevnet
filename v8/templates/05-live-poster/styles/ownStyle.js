/* 05 ownStyle styles. */
export const ownStyle=`

.ls-map-box{position:relative;min-height:220px;display:flex;align-items:center;justify-content:center}
.ls-map-box .map-image-view{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;position:relative}
.ls-map-box img{display:block;width:100%;height:auto}
.ls-map-box .map-image-view span{position:absolute;right:10px;bottom:10px;font-size:12px;padding:4px 10px;background:#000a;color:#fff;border-radius:999px}
.ls-map-box .map-static-placeholder{display:grid;gap:4px;text-align:center;padding:40px 16px;opacity:.7}
.ls-routes[hidden]{display:none}
.ls-routes h3{margin:0}
.ls-people .social-image,.ls-thanks .sponsor-logo{border:0;background:none;padding:0;cursor:pointer}
.ls-people img,.ls-thanks img{display:block;max-width:100%}
.ls-people .social-image.empty,.ls-thanks .sponsor-logo.empty{font-size:12px;opacity:.6;padding:10px}
.ls-people .social-action,.ls-thanks .sponsor-link{font-weight:800;font-size:13px;text-decoration:none;color:inherit}
.ls-people .social-action.muted{opacity:.5}

/* map: one wide screen with a row of numbered stops under it */
.ls-map{display:block}
.ls-map-frame{margin:0;border:1px solid var(--ls-line);background:#ffffff0c}
.ls-routes{margin-top:18px;text-align:center}
.ls-routes h3{font-size:12px;letter-spacing:.4em;opacity:.8;margin-bottom:12px}
.ls-route-list{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.ls-route-stop{display:inline-flex;align-items:center;gap:10px;padding:6px 18px 6px 6px;border-radius:999px;background:#ffffff14;color:#fff;text-decoration:none;font-weight:800}
.ls-route-stop>span{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--ls-pink),var(--ls-violet));font-size:12px}
.ls-people{display:flex;flex-wrap:wrap;justify-content:center;gap:16px}
.ls-people>*{width:min(300px,100%)}
.ls-site .lineup-strip,.ls-site .lineup{justify-content:center}
.ls-route-stop b{white-space:nowrap}
.ls-thanks{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:14px 34px}
.ls-sponsor{display:flex;align-items:center;gap:10px;background:none;border:0;box-shadow:none;padding:0;color:#fff}
.ls-sponsor b{font-size:15px;letter-spacing:.12em}
.ls-sponsor img{max-height:40px;width:auto}
`;
