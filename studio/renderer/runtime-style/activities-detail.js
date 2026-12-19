export const activitiesDetailChunk=`/* v8.33.91 — practical activity detail information design */
/* v8.33.92 — activity page hierarchy + schedule editing */
#activities .activity-switch-row{
  padding:0;
  margin:0 0 28px;
  border-top:0;
  border-bottom:0;
}#activities .activity-view-tabs{
  gap:8px;
}#activities .activity-view-tabs button{background:#fff}
#activities .activity-view-tabs button.active{background:var(--ink)}
#activities .activity-view-tabs button[data-activity-view]{
  padding:8px 14px;
  border:var(--oe-tab-border,1px solid var(--activity-line));
  border-radius:999px;
  color:#7d747a;
}#activities .activity-view-tabs button[data-activity-view].active{
  border-color:var(--oe-active-tab-border,var(--ink));
  color:#fff;
}#activities .activity-view-tabs button.active:after{display:none}#activities .activity-page-subhead{
  display:grid;
  gap:3px;
  margin:0 0 16px;
  padding:0;
  border:0;
}#activities .activity-page-subhead span{
  display:block;
  font-size:9px;
  line-height:1.2;
  font-weight:950;
  letter-spacing:.18em;
  color:var(--primary);
}#activities .activity-page-subhead b{
  display:block;
  font-size:24px;
  line-height:1.2;
  letter-spacing:-.025em;
}#activities .activity-page-block[data-activity-panel="programs"]>.activity-page-subhead{
  margin-bottom:16px;
  padding:0;
  border:0;
}#activities .activity-detail-list{
  border-top:2px solid var(--ink);
}html:not(.oe-preview) #activities .timetable-row[data-oe-item="schedule"]{
  cursor:pointer;
  position:relative;
}html:not(.oe-preview) #activities .timetable-row[data-oe-item="schedule"]:hover{
  outline:3px solid rgba(123,97,255,.34);
  outline-offset:-3px;
  background:color-mix(in srgb,var(--primary) 3%,#fff);
}html:not(.oe-preview) #activities .timetable-row [data-oe-field]{
  cursor:text;
}html:not(.oe-preview) #activities .timetable-row [data-oe-field]:hover{
  outline:2px solid rgba(123,97,255,.55);
  outline-offset:3px;
  border-radius:3px;
}/* v8.33.93 — typed activity details */
#activities .activity-setlist ol{
  margin:9px 0 0;
  padding:0;
  list-style:none;
  counter-reset:setlist;
  display:grid;
  gap:0;
  border-top:1px solid var(--activity-line);
}#activities .activity-setlist li{
  counter-increment:setlist;
  display:grid;
  grid-template-columns:34px minmax(0,1fr);
  gap:10px;
  padding:9px 0;
  border-bottom:1px solid var(--activity-line);
  font-size:11px;
  font-weight:850;
}#activities .activity-setlist li:before{
  content:counter(setlist,decimal-leading-zero);
  color:var(--primary);
  font-size:9px;
  font-weight:950;
}/* v8.33.95 — explicit schedule edit surface */
#activities .timetable-row{position:relative}#activities .schedule-card-select{
  position:absolute;
  inset:0;
  z-index:0;
  display:block;
  width:100%;
  height:100%;
  border:0;
  padding:0;
  margin:0;
  background:transparent;
  cursor:pointer;
}#activities .timetable-row>*:not(.schedule-card-select){
  position:relative;
  z-index:1;
}.oe-preview #activities .schedule-card-select{display:none}html:not(.oe-preview) #activities .schedule-card-select:hover{
  outline:3px solid rgba(123,97,255,.34);
  outline-offset:-3px;
}/* v8.33.96 — schedule guest label */
#activities .timetable-guests{
  align-items:center;
}#activities .timetable-guests-label{
  font-size:9px;
  font-weight:900;
  color:#7d747a;
  margin-right:1px;
}`;
