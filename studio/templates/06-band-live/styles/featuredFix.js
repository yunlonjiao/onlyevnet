export const featuredFix=`
.bl-site .featured-activity-card{display:flex;flex-direction:column;align-items:stretch;height:100%}
.bl-site .featured-activity-media{position:relative;flex:none;width:100%;aspect-ratio:16/9}
.bl-site .featured-activity-copy{position:static;display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px;text-align:left;align-self:stretch;width:100%;margin:0;grid-column:auto}
.bl-site .featured-activity-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;grid-template-rows:none;grid-auto-rows:auto;align-items:stretch}
.bl-site #participation .featured-activity-card{grid-row:auto;grid-column:auto;min-height:0;height:auto;background:#fffdf5;color:var(--bl-ink);border:2px solid var(--bl-ink);border-radius:0;box-shadow:none;text-decoration:none;overflow:hidden}
.bl-site #participation .featured-activity-media{position:static;height:auto;background:repeating-linear-gradient(-45deg,#10101012 0 10px,transparent 10px 20px),#e4e0d2;color:var(--bl-gray);display:grid;place-items:center;font-size:12px;font-weight:900;letter-spacing:.2em;border:0}
.bl-site #participation .featured-activity-media img{width:100%;height:100%;object-fit:cover;display:block;filter:none}
.bl-site #participation .featured-activity-copy{transform:none;background:none;width:auto;padding:14px 18px 18px}
.bl-site #participation .featured-activity-copy h3,.bl-site #participation .featured-activity-copy b{color:var(--bl-ink);font-size:20px;font-weight:900;margin:0}
.bl-site #participation .featured-activity-copy p{color:#4a4a46;margin:0}
.bl-site #participation .featured-activity-kicker{color:var(--bl-red);font-weight:900;letter-spacing:.16em;font-size:12px}
.bl-site #participation .featured-activity-link{color:var(--bl-ink);font-weight:900;text-decoration:underline}
.bl-site #participation .featured-activity-media.is-empty{aspect-ratio:auto;height:46px;min-height:0}
.bl-site .featured-activity-media.is-empty span{position:static;font-size:11px;letter-spacing:.22em}
.bl-site .bl-set-meta{display:block;margin-top:6px;font-size:12px;font-weight:800;color:#c9971f}
.bl-site .featured-all-link{
  display:flex;width:max-content;margin:24px auto 0;align-self:center;justify-self:center;
  border-radius:0;background:#111;color:#fff;border:0;box-shadow:none
}
`;
