/* 03 mobileAuditStyle styles. Keep source order when editing. */
export const mobileAuditStyle = `
.cm-site .cm-headline .meta .pill,.cm-site .cm-headline .meta .cm-status{box-sizing:border-box;height:40px;min-height:40px;max-height:40px;display:inline-flex;align-items:center;justify-content:center;padding:0 10px;border-radius:999px;white-space:nowrap}

@media(max-width:720px){
 .cm-site .cm-social-avatar:not(:has(img)){font-size:0}
 .cm-site .cm-social-avatar:not(:has(img))::after{content:"＋";font-size:20px;line-height:1}
 .cm-site .cm-street-row{min-height:44px}
}

@media(max-width:720px){
  .cm-site .cm-feed-link{height:auto;min-height:44px}
  .cm-site .cm-social-avatar{font-size:9px;line-height:1.1;white-space:normal;text-align:center;padding:2px}
}
`;
