export const guestsChunk = `/* Guest lineup: one canonical card system.
   Desktop and mobile share the same 3:4 image; only the mobile arrangement changes. */
#guests .guest-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:20px;
  align-items:stretch;
}
#guests .guest-poster{
  display:flex;
  flex-direction:column;
  min-width:0;
  width:min(100%,320px);
  height:100%;
  justify-self:center;
  padding:0;
  overflow:hidden;
  border:2px solid var(--ink);
  border-radius:var(--page-radius,16px);
  background:#fff;
  box-shadow:6px 6px 0 color-mix(in srgb,var(--primary) 13%,transparent);
}
#guests .guest-poster-media{
  position:relative;
  width:100%;
  aspect-ratio:3/4;
  overflow:hidden;
  background:#f4eff2;
  border-bottom:2px solid var(--ink);
}
#guests .guest-poster .guest-image,
#guests .guest-poster .guest-image img{
  display:block;
  width:100%;
  height:100%;
}
#guests .guest-poster .guest-image{
  padding:0;
  border:0;
  border-radius:0;
  background:#f4eff2;
  cursor:zoom-in;
}
#guests .guest-poster .guest-image img{
  object-fit:cover;
  object-position:center;
}
#guests .guest-poster .guest-image.empty{
  display:grid;
  place-items:center;
  color:#9b9298;
  font-size:11px;
  cursor:pointer;
}
#guests .guest-poster .guest-copy{
  display:flex;
  flex:1;
  flex-direction:column;
  align-items:stretch;
  min-width:0;
  padding:16px 16px 18px;
}
#guests .guest-poster-kicker{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  padding-bottom:10px;
  border-bottom:1px solid var(--page-line,#ddd5da);
  font-size:8px;
  font-weight:950;
  letter-spacing:.16em;
}
#guests .guest-poster-kicker span{color:var(--ink)}
#guests .guest-poster-kicker small{
  color:var(--primary);
  font-size:8px;
  font-weight:950;
  letter-spacing:.14em;
  text-align:right;
}
#guests .guest-poster-name{
  display:block;
  margin-top:12px;
  font-size:28px;
  line-height:1;
  letter-spacing:-.045em;
}
#guests .guest-info-block{margin-top:12px}
#guests .guest-info-block b{
  display:block;
  margin-bottom:4px;
  font-size:9px;
  line-height:1.2;
  letter-spacing:.06em;
}
#guests .guest-info-block p,
#guests .guest-info-block span{
  display:block;
  margin:0;
  font-size:10px;
  line-height:1.7;
  color:#6b6368;
}
#guests .guest-related-note{
  margin-top:12px;
  padding:9px 10px;
  border-radius:9px;
  background:var(--oe-guest-note-bg,color-mix(in srgb,var(--accent) 35%,#fff));
}
#guests .guest-related-note b{
  display:block;
  margin-bottom:5px;
  font-size:8px;
  letter-spacing:.08em;
  color:#7b7077;
}
#guests .guest-related-links{
  display:flex;
  flex-wrap:wrap;
  gap:6px;
}
#guests .guest-related-links a{
  padding:6px 8px;
  border:1px solid var(--page-line,#ddd5da);
  border-radius:999px;
  background:#fff;
  font-size:9px;
  font-weight:900;
  color:var(--ink);
  text-decoration:none;
}
#guests .guest-platforms{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:6px;
  margin-top:10px;
  font-size:9px;
  color:var(--primary);
}
#guests .guest-platforms>b{font-size:8px;letter-spacing:.06em}
#guests .guest-platform-list{display:flex;flex-wrap:wrap;gap:6px}
#guests .guest-platform-list a{
  display:inline-flex;
  align-items:center;
  gap:4px;
  color:inherit;
  text-decoration:none;
}
.guest-platform-list a img.guest-platform-logo{
  display:inline-block;
  width:22px;
  height:22px;
  min-width:22px;
  min-height:22px;
  max-width:22px;
  max-height:22px;
  flex:0 0 22px;
  vertical-align:middle;
  object-fit:contain;
}
@media(max-width:980px){
  #guests .guest-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:620px){
  #guests .guest-grid{grid-template-columns:1fr}
  #guests .guest-poster{
    display:grid;
    grid-template-columns:clamp(150px,40vw,210px) minmax(0,1fr);
    align-items:center;
    width:100%;
    justify-self:stretch;
    height:auto;
  }
  #guests .guest-poster-media{
    width:100%;
    max-width:none;
    margin:0;
    aspect-ratio:3/4;
    border-right:0;
    border-bottom:0;
  }
  #guests .guest-poster .guest-copy{
    align-self:stretch;
    padding:14px;
  }
  #guests .guest-poster-name{font-size:23px}
}
`;
