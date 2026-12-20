import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';

export function addressInspectorHtml(state,escapeHtml){
  const fields=fieldsBlock([
    fieldRow('活动开始时间','<input type="datetime-local" data-sync-path="eventStartDateTime" value="'+escapeHtml(state.eventStartDateTime||'')+'">'),
    fieldRow('活动结束时间','<input type="datetime-local" data-sync-path="eventEndDateTime" value="'+escapeHtml(state.eventEndDateTime||'')+'">'),
    fieldRow('活动日期','<input data-sync-path="date" value="'+escapeHtml(state.date||'')+'">'),
    fieldRow('举办城市','<input data-sync-path="location" value="'+escapeHtml(state.location||'')+'">'),
    fieldRow('场馆地址','<input data-sync-path="edition" value="'+escapeHtml(state.edition||'')+'">'),
    fieldRow('导航链接','<input type="url" data-sync-path="navigationUrl" value="'+escapeHtml(state.navigationUrl||'')+'" placeholder="https://">')
  ]);
  return fields+'<div class="nav-open-row"><button id="testNavigation" type="button">打开导航 ↗</button></div><p class="inspector-note">活动状态默认自动判断：开始前为未开始，活动时间内为进行中，超过结束时间后自动变为已结束。</p>';
}
