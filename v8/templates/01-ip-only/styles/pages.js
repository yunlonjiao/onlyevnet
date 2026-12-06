/* 01 pages styles. Keep source order when editing. */
export const pagesStyle = `
@media(max-width:900px){
  html[data-oe-template="01-ip-only"].oe-edit #booths [data-wishlist-count]{
    display:none;
  }
  html[data-oe-template="01-ip-only"] #updates .wrap{
    width:100%;
    max-width:none;
  }
  html[data-oe-template="01-ip-only"] #updates .update-item{
    border-right:0;
  }
  .links{
    display:none;
  }
  .hero-grid{
    grid-template-columns:1fr;
  }
  .hero-art{
    min-height:500px;
  }
  .quick-grid,.ticket-grid,.specials{
    grid-template-columns:1fr 1fr;
  }
  .booth-layout{
    grid-template-columns:1fr;
  }
  .community{
    grid-template-columns:1fr 1fr;
  }
  .sponsors{
    grid-template-columns:repeat(3,1fr);
  }
  .footer-grid{
    grid-template-columns:1fr 1fr;
  }
}
@media(max-width:560px){
  .kv{
    background-image:linear-gradient(180deg,transparent,rgba(0,0,0,.26)),var(--oe-hero-image-mobile);
    background-position:center,var(--oe-hero-focal-mobile);
  }
  .passport{
    grid-template-columns:1fr;
  }
  .passbook{
    position:relative;
    top:auto;
  }
  .pass-stamps{
    grid-template-columns:repeat(4,1fr);
  }
  :root{
    --section:62px;
  }
  .hero{
    min-height:680px;
  }
  .hero h1{
    font-size:58px;
  }
  .hero-art{
    min-height:420px;
  }
  .kv{
    inset:16px 6px 16px 18px;
  }
  .quick-grid,.ticket-grid,.specials,.booth-list,.community{
    grid-template-columns:1fr;
  }
  .event{
    grid-template-columns:86px 1fr;
  }
  .event span:nth-child(3),.event span:last-child{
    display:none;
  }
  .sponsors{
    grid-template-columns:1fr 1fr;
  }
}
@media(prefers-reduced-motion:reduce){
  *,*:before,*:after{
    animation:none;
    transition:none;
  }
  .reveal{
    opacity:1;
    transform:none;
  }
}
.hero-copy .ey{
  display:inline-block;
  animation:heroEy .7s .18s cubic-bezier(.2,.8,.2,1) both;
}
.hero-copy h1{
  animation:heroTitle .9s .28s cubic-bezier(.16,.84,.2,1) both;
}
.hero-copy p,.hero-copy .meta{
  animation:heroText .8s .44s cubic-bezier(.2,.8,.2,1) both;
}
.kv{
  animation:heroKv 1s .22s cubic-bezier(.16,.84,.2,1) both;
}
.quick-card,.ticket,.special,.booth,.event{
  will-change:transform;
}
.quick-card:hover,.ticket:hover,.special:hover,.booth:hover{
  transform:translate(-3px,-5px) rotate(-.35deg);
}
.event:hover{
  transform:translateX(7px);
  background:color-mix(in srgb,var(--accent) 20%,transparent);
}
@keyframes heroEy{
  from{
    opacity:0;
    transform:translateY(12px);
  }
  to{
    opacity:1;
    transform:none;
  }
}
@keyframes heroTitle{
  from{
    opacity:0;
    transform:translateY(28px) scale(.98);
  }
  to{
    opacity:1;
    transform:none;
  }
}
@keyframes heroText{
  from{
    opacity:0;
    transform:translateY(18px);
  }
  to{
    opacity:1;
    transform:none;
  }
}
@keyframes heroKv{
  from{
    opacity:0;
    transform:translateX(34px) rotate(1deg);
  }
  to{
    opacity:1;
    transform:none;
  }
}
@media(prefers-reduced-motion:reduce){
  .hero-copy .ey,.hero-copy h1,.hero-copy p,.hero-copy .meta,.kv{
    animation:none;
  }
}
.event-status-badge{
  display:inline-flex;
  align-items:center;
  gap:7px;
  margin:0 0 8px;
  padding:7px 10px;
  border:2px solid var(--ink);
  border-radius:999px;
  background:var(--panel);
  box-shadow:4px 4px 0 var(--ink);
  font-size:10px;
  font-weight:950;
  letter-spacing:.04em;
}
.event-status-badge:before{
  content:"";
  width:8px;
  height:8px;
  border-radius:50%;
  background:#90909a;
}
.event-status-live .event-status-badge{
  background:#ecfff5;
  color:#176b48;
}
.event-status-live .event-status-badge:before{
  background:#28ae73;
  box-shadow:0 0 0 4px rgba(40,174,115,.15);
}
.event-status-ended .event-status-badge{
  background:var(--soft);
  color:#73737c;
  box-shadow:none;
}
.event-status-ended .event-status-badge:before{
  background:#8d8d96;
}
.oe-preview.event-status-ended .ticket-purchase-link,.oe-preview.event-status-ended .nav>.wrap>.btn{
  display:none;
}
.event-status-live #schedule-home{
  outline:3px solid color-mix(in srgb,var(--primary) 38%,transparent);
  outline-offset:-3px;
}
.image-failed{
  position:relative;
  display:grid;
  place-items:center;
  min-height:72px;
  background:repeating-linear-gradient(135deg,#f1eef4 0 12px,var(--panel-soft) 12px 24px);
  color:#8a838d;
  overflow:hidden;
}
.image-failed:after{
  content:"图片加载失败";
  display:block;
  padding:8px;
  font-size:10px;
  font-weight:850;
  letter-spacing:.02em;
  text-align:center;
}
.image-failed img{
  display:none;
}
/* v8 direct-edit hero */
.nav .wrap{
  height:72px;
}
.brand{
  font-size:16px;
  letter-spacing:.02em;
}
.hero{
  min-height:720px;
}
.hero-copy{
  padding-top:58px;
}
.sticker{
  display:flex;
  align-items:center;
  gap:8px;
}
.editable-copy,.ribbon-edit{
  outline:none;
  user-select:text;
  cursor:text;
}
.editable-copy:focus,.ribbon-edit:focus{
  box-shadow:0 0 0 3px rgba(255,255,255,.92),0 0 0 5px var(--ink);
  border-radius:6px;
}
.ribbon{
  position:relative;
  z-index:6;
  transition:box-shadow .18s;
}
.ribbon-edit{
  min-width:1em;
}
@media(max-width:560px){
  .nav .wrap{
    height:64px;
  }
  .brand{
    font-size:13px;
  }
  .hero{
    min-height:640px;
  }
}
`;
