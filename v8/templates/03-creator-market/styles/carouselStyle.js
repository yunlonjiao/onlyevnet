/* 03 carouselStyle styles. Keep source order when editing. */
export const carouselStyle=`
.cm-site .kv .cm-hero-slides{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
.cm-site .cm-hero-slide{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transform:scale(1.03);transition:opacity .8s ease,transform 1.2s ease}
.cm-site .cm-hero-slide.active{opacity:1;transform:scale(1)}
.cm-site .cm-hero-label{position:absolute;left:18px;bottom:16px;z-index:2;max-width:min(70%,520px);padding:7px 12px;border-radius:8px;background:#0b0a1ccc;color:#fff;font-size:12px;font-weight:800;line-height:1.35;backdrop-filter:blur(6px)}
.cm-site .cm-hero-nav{position:absolute;right:14px;bottom:12px;z-index:3;display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:999px;background:#0b0a1ccc;backdrop-filter:blur(6px)}
.cm-site .cm-hero-nav button{width:28px;height:28px;border:0;border-radius:50%;background:#ffffff1f;color:#fff;font-size:18px;line-height:1;cursor:pointer}
.cm-site .cm-hero-nav button:hover{background:#ffffff38}
.cm-site .cm-hero-nav span{min-width:44px;text-align:center;color:#fff;font-size:11px;font-weight:800}
@media(max-width:800px){.cm-site .cm-hero-label{left:12px;bottom:12px;font-size:10px;padding:5px 9px}.cm-site .cm-hero-nav{right:10px;bottom:10px}.cm-site .cm-hero-nav button{width:26px;height:26px}}
`;
