import {pageHead} from '../sections.js';
/* 01 pages markup. */
export const pagesBody = `<section class="section oe-page-view" id="booths"><div class="wrap">${pageHead("BOOTH DIRECTORY", "摊位详情")}<div class="booth-directory-rich"></div></div></section>

<section class="section oe-page-view" id="activities"><div class="wrap">${pageHead("PROGRAM", "活动", "activity-main-head")}<div class="activity-switch-row"><div class="activity-view-tabs"><button type="button" class="active" data-activity-view="timeline">日程</button><button type="button" data-activity-view="programs">活动详情</button></div><div class="activity-day-tabs"></div></div><div class="activity-page-block" data-activity-panel="timeline"><div class="activity-page-subhead"><span>SCHEDULE</span><b>当天日程</b></div><div class="activity-detail-list"></div></div><div class="activity-page-block" data-activity-panel="programs" hidden><div class="activity-page-subhead"><span>PROGRAMS</span><b>活动详情</b></div><div class="activity-project-list participation-list"></div></div></div></section>
<section class="section oe-page-view" id="guests"><div class="wrap">${pageHead("GUESTS", "嘉宾")}<div class="guest-grid"></div></div></section>
<section class="section oe-page-view" id="guide"><div class="wrap">${pageHead("GUIDE", "观展指南")}<div class="guide-grid guide-detail-grid"></div></div></section>
`;
