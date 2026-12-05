/* 01 typography styles. Keep source order when editing. */
export const typographyStyle = `
/* Responsive editorial type: small text and pills follow the viewport instead of staying fixed. */
.hero p{
  font-size:clamp(19px,1.5vw,22px);
}
.pill{
  font-size:clamp(15px,1.3vw,17px);
  padding:clamp(9px,.8vw,11px) clamp(13px,1.1vw,16px);
}
.event-status-badge{
  font-size:clamp(12px,1vw,14px);
  padding:clamp(8px,.7vw,10px) clamp(11px,1vw,14px);
}
.ey{
  font-size:clamp(12px,1vw,14px);
}
.section-no{
  font-size:clamp(12px,1.05vw,15px);
}
.ribbon-track{
  font-size:clamp(14px,1.2vw,16px);
}
#updates .update-item{
  font-size:clamp(15px,1.2vw,17px);
}
.quick-card small,.ticket small,.booth small,.zone small,.footer p{
  font-size:clamp(13px,1vw,15px);
}
`;
