export const imageFailedStyle = `
.image-failed{
  position:relative!important;
  display:grid!important;
  place-items:center!important;
  min-height:72px!important;
  background:repeating-linear-gradient(135deg,#f1eef4 0 12px,#faf8fb 12px 24px)!important;
  color:#8a838d!important;
  overflow:hidden!important;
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
  display:none!important;
}
`;
