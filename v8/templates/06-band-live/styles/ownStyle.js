/* 06 ownStyle styles. */
export const ownStyle=`

.bl-map-box{position:relative;min-height:220px;display:flex;align-items:center;justify-content:center}
.bl-map-box .map-image-view{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;position:relative}
.bl-map-box img{display:block;width:100%;height:auto}
.bl-map-box .map-image-view span{position:absolute;right:10px;bottom:10px;font-size:12px;padding:4px 10px;background:#000a;color:#fff;border-radius:999px}
.bl-map-box .map-static-placeholder{display:grid;gap:4px;text-align:center;padding:40px 16px;opacity:.7}
.bl-routes[hidden]{display:none}
.bl-routes h3{margin:0}
.bl-people .social-image,.bl-thanks .sponsor-logo{border:0;background:none;padding:0;cursor:pointer}
.bl-people img,.bl-thanks img{display:block;max-width:100%}
.bl-people .social-image.empty,.bl-thanks .sponsor-logo.empty{font-size:12px;opacity:.6;padding:10px}
.bl-people .social-action,.bl-thanks .sponsor-link{font-weight:800;font-size:13px;text-decoration:none;color:inherit}
.bl-people .social-action.muted{opacity:.5}

/* map: a printed plate with the stop list as a numbered index in the right column */
.bl-map{display:grid;grid-template-columns:minmax(0,1fr) 290px;border:4px solid #111;background:#fffdf5}
.bl-map-frame{margin:0;border-right:4px solid #111}
.bl-routes{display:flex;flex-direction:column}
.bl-routes h3{background:#111;color:#fff;font:400 20px Impact,"Arial Black",sans-serif;letter-spacing:.18em;padding:10px 14px;text-transform:uppercase}
.bl-route{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:8px;padding:12px 14px;border-bottom:2px solid #111;color:#111;text-decoration:none}
.bl-route>span{font:400 28px Impact,"Arial Black",sans-serif;opacity:.3}
.bl-route b{font-size:17px;color:#111;opacity:1}
.bl-route i{font-style:normal;font-size:11px;font-weight:900;letter-spacing:.14em;border:2px solid #111;padding:1px 6px}
.bl-people{display:block}
.bl-site #updates .updates-list{max-width:none;width:100%}
.bl-follow{display:grid;grid-template-columns:48px minmax(0,1fr) 84px auto;align-items:center;gap:16px;padding:14px 18px 14px 0;border-bottom:2px solid #111}
.bl-follow-no{font:400 30px Impact,"Arial Black",sans-serif;opacity:.3}
.bl-follow-qr img,.bl-follow-qr .social-image{width:76px;height:76px;object-fit:cover}
.bl-thanks{display:flex;flex-wrap:wrap;gap:0}
.bl-site #sponsors:has(.bl-thanks:empty){display:none}
.bl-sponsor{display:flex;align-items:center;gap:10px;padding:8px 18px;border:0;border-right:2px solid #111;border-radius:0;background:none;box-shadow:none}
.bl-sponsor small{font-size:10px;letter-spacing:.16em;text-transform:uppercase;opacity:.6}
.bl-sponsor img{max-height:34px;width:auto}
.bl-note{display:grid;gap:14px;align-items:center;padding:14px 0;border:0;border-bottom:2px solid #111;border-radius:0;background:none;box-shadow:none;grid-template-columns:56px minmax(0,1fr)}
.bl-note-no{font:400 34px Impact,"Arial Black",sans-serif;opacity:.3}
.bl-index{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;padding:10px 0;border-bottom:2px solid #111;color:#111;text-decoration:none}
@media(max-width:760px){.bl-map{grid-template-columns:1fr}.bl-map-frame{border-right:0;border-bottom:4px solid #111}.bl-follow{grid-template-columns:36px minmax(0,1fr) 60px}.bl-follow .social-action{grid-column:2/4}}
@media(max-width:820px){.bl-site .social-image.empty{min-height:44px;display:inline-flex;align-items:center;justify-content:center}}`;

