import {fieldRow, fieldsBlock} from './primitives.js';
import {splitHeroTitleLines} from '../../shared/hero-title-lines.js';

export function addressInspectorHtml(state,escapeHtml,template){
  const tpl=template?.id||state.templateId||'';
  const threeLine=template?.editor?.heroTitleMode==='three-line';
  const hasHeroTitle=true;
  const titleRows=[fieldRow('活动名称','<input data-sync-path="eventName" value="'+escapeHtml(state.eventName||'')+'">')];
  if(threeLine){
    const lines=splitHeroTitleLines(state.eventName,3);
    [1,2,3].forEach(i=>titleRows.push(fieldRow('主视觉标题 · 第'+['一','二','三'][i-1]+'行','<input data-sync-path="heroTitle'+i+'" value="'+escapeHtml(state['heroTitle'+i]||'')+'" placeholder="'+escapeHtml(lines[i-1])+'">')));
  }else if(hasHeroTitle){
    titleRows.push(fieldRow('主视觉标题','<input data-sync-path="heroTitle" value="'+escapeHtml(state.heroTitle||'')+'" placeholder="留空使用活动名称">'));
  }
  titleRows.push(fieldRow('项目名称','<input data-sync-path="projectName" value="'+escapeHtml(state.projectName||'')+'" placeholder="项目名称">'));
  titleRows.push(fieldRow('品牌名称','<input data-sync-path="brandName" value="'+escapeHtml(state.brandName||'')+'" placeholder="留空使用活动名称">'));
  const fields=fieldsBlock([
    fieldRow('活动开始时间','<input type="datetime-local" data-sync-path="eventStartDateTime" value="'+escapeHtml(state.eventStartDateTime||'')+'">'),
    fieldRow('活动结束时间','<input type="datetime-local" data-sync-path="eventEndDateTime" value="'+escapeHtml(state.eventEndDateTime||'')+'">'),
    fieldRow('活动日期','<input data-sync-path="date" value="'+escapeHtml(state.date||'')+'">'),
    fieldRow('举办城市','<input data-sync-path="location" value="'+escapeHtml(state.location||'')+'">'),
    fieldRow('场馆地址','<input data-sync-path="edition" value="'+escapeHtml(state.edition||'')+'">'),
    fieldRow('导航链接','<input type="url" data-sync-path="navigationUrl" value="'+escapeHtml(state.navigationUrl||'')+'" placeholder="https://">')
  ]);
  const reset=hasHeroTitle?'<div class="nav-open-row"><button type="button" data-reset-hero-title>恢复使用活动名称</button></div>':'';
  return reset+fieldsBlock(titleRows)+fields+'<div class="nav-open-row"><button id="testNavigation" type="button">打开导航 ↗</button></div><p class="inspector-note">活动状态默认自动判断：开始前为未开始，活动时间内为进行中，超过结束时间后自动变为已结束。</p>';
}
