/* 08 ownStyle styles. */
export const ownStyle=`

.bd-map-box{position:relative;min-height:220px;display:flex;align-items:center;justify-content:center}
.bd-map-box .map-image-view{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;position:relative}
.bd-map-box img{display:block;width:100%;height:auto}
.bd-map-box .map-image-view span{position:absolute;right:10px;bottom:10px;font-size:12px;padding:4px 10px;background:#000a;color:#fff;border-radius:999px}
.bd-map-box .map-static-placeholder{display:grid;gap:4px;text-align:center;padding:40px 16px;opacity:.7}
.bd-routes[hidden]{display:none}
.bd-routes h3{margin:0}
.bd-people .social-image,.bd-thanks .sponsor-logo{border:0;background:none;padding:0;cursor:pointer}
.bd-people img,.bd-thanks img{display:block;max-width:100%}
.bd-people .social-image.empty,.bd-thanks .sponsor-logo.empty{font-size:12px;opacity:.6;padding:10px}
.bd-people .social-action,.bd-thanks .sponsor-link{font-weight:800;font-size:13px;text-decoration:none;color:inherit}
.bd-people .social-action.muted{opacity:.5}

/* map: a taped photo, stops as loose stickers; community as chat bubbles */
.bd-map{display:block}
.bd-map-frame{position:relative;margin:0 auto;max-width:640px;padding:12px 12px 36px;background:#fff;border:3px dotted var(--bd-accent);border-radius:8px;transform:rotate(-1.2deg)}
.bd-map-frame:before{content:"";position:absolute;left:50%;top:-14px;width:96px;height:26px;margin-left:-48px;background:var(--bd-accent);opacity:.45;transform:rotate(3deg)}
.bd-routes{margin-top:24px;text-align:center}
.bd-routes h3{font-size:16px;margin-bottom:10px}
.bd-route-list{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.bd-route{padding:7px 18px;border-radius:999px;background:var(--bd-accent);color:#fff;text-decoration:none;font-weight:900;transform:rotate(-2deg)}
.bd-route:nth-child(even){background:var(--bd-paper);color:var(--bd-ink);border:2px dotted var(--bd-accent);transform:rotate(2deg)}
.bd-people{display:flex;flex-direction:column;gap:16px}
.bd-site #updates .updates-list{max-width:none;width:100%}
.bd-bubble{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 84px;gap:14px;align-items:center;max-width:540px;padding:16px 20px;background:#fff;border:3px dotted var(--bd-accent);border-radius:26px 26px 26px 4px;box-shadow:none}
.bd-bubble:nth-child(even){align-self:flex-end;border-radius:26px 26px 4px 26px}
.bd-bubble-face img,.bd-bubble-face .social-image{width:84px;height:84px;object-fit:cover;border-radius:16px}
.bd-bubble .social-action{grid-column:1/3}
.bd-thanks{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.bd-sponsor{display:grid;justify-items:center;gap:4px;padding:10px 16px;border:2px dotted var(--bd-accent);border-radius:14px;background:#fff;box-shadow:none}
.bd-sponsor-tag small{font-size:11px;opacity:.7}
.bd-sponsor img{max-height:36px;width:auto}
.bd-tip{padding:16px;border:2px dotted var(--bd-accent);border-radius:22px;background:#fff;box-shadow:none;display:grid;gap:8px;position:relative}
.bd-tip-pin{position:absolute;left:-10px;top:-10px;width:30px;height:30px;border-radius:50%;background:var(--bd-accent);color:#fff;display:grid;place-items:center;font-weight:900}
.bd-page-link{display:flex;gap:10px;padding:10px 14px;border:2px dotted var(--bd-accent);border-radius:999px;color:var(--bd-ink);text-decoration:none}
@media(max-width:560px){.bd-bubble{max-width:none}}
`;
