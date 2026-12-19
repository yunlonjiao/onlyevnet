// Desktop activity cards and product zoom controls.
export const activityLayoutFixStyle=`
@media(min-width:850px){
  #activities .activity-feature{
    display:grid;
    grid-template-columns:minmax(0,1.16fr) minmax(300px,.84fr);
    gap:28px;
    align-items:start;
    height:auto;
    min-height:0;
  }
  #activities .activity-feature-copy,
  #activities .activity-feature-head{
    display:block;
    height:auto;
    min-height:0;
    margin:0;
    padding:0;
  }
  #activities .activity-feature-body{
    display:block;
    height:auto;
    min-height:0;
    margin:14px 0 0;
    padding:0;
    border-top:1px solid #d8d0d6;
    overflow:visible;
  }
  html:not([data-oe-template="07-tea-party"]) #activities .activity-feature-media{
    align-self:start;
  }
}


/* v8.34.22 — product zoom affordance */
.directory-product-image{
  position:relative;
}
.directory-product-image .product-image-zoom{
  position:absolute;
  right:9px;
  bottom:9px;
  z-index:2;
  display:grid;
  place-items:center;
  width:28px;
  height:28px;
  border:1px solid rgba(23,21,27,.18);
  border-radius:999px;
  background:rgba(255,255,255,.92);
  color:var(--ink);
  font-size:12px;
  font-weight:950;
  pointer-events:none;
  box-shadow:0 2px 8px rgba(23,21,27,.08);
}
.oe-preview .directory-product-image[data-product-lightbox]{
  cursor:zoom-in;
}

`;
