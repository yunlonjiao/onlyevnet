/* 03 carouselStyle styles. Keep source order when editing. */
export const carouselStyle=`
.cm-site .kv .cm-hero-slides{position:absolute;inset:0;overflow:hidden;border-radius:0}
.cm-site .cm-hero-slide{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transform:scale(1.03);transition:opacity .8s ease,transform 1.2s ease}
.cm-site .cm-hero-slide.active{opacity:1;transform:scale(1)}
.cm-site .cm-hero-controls{position:absolute;right:12px;bottom:12px;z-index:3;display:flex;align-items:center;gap:6px;background:#151a24bf;color:white;border-radius:24px;font:600 13px system-ui}
.cm-site .cm-hero-controls button{width:36px;height:36px;border:0;background:none;color:inherit;cursor:pointer;font-size:22px}
`;
