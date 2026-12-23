import {communityKind} from '../../shared/community-links.js';
import {linkTargets} from '../../templates/editor-policy.js';
import {mediaFieldHtml} from '../media-field-html.js';

export function extraInspectorHtml(collection,index,item,state,{esc,guideLabelText,customPageKey,guestPlatformName}){
 if(collection==='socialLinks'){
   const options=[['general','通用链接'],['booth','摊主交流'],['cosplay','COS 自由行'],['signup','活动报名']];
   const kind=communityKind(item);
   return '<div class="item-fields"><label><span>链接用途</span><select data-key="kind">'+
     options.map(([value,text])=>'<option value="'+value+'"'+(value===kind?' selected':'')+'>'+text+'</option>').join('')+
     '</select></label></div><p class="inspector-note">舞台演出和小型活动模板只显示通用链接。</p>';
 }
 if(collection==='featuredActivities'){
   const options=(state.participation||[]).map(a=>'<option value="'+esc(a.id)+'" '+(a.id===item.participationId?'selected':'')+'>'+esc(a.title||'活动')+'</option>').join('');
   const linkedIndex=(state.participation||[]).findIndex(a=>a.id===item.participationId);
   return '<div class="item-fields featured-slot-fields">'+
     mediaFieldHtml({tag:'label',extraClass:'featured-image-field',label:'精选活动图片',src:item.image,upload:'data-media-path="featuredActivities.'+index+'.image"',remove:'data-remove-media="featuredActivities.'+index+'.image"'})+
     '<label><span>选择已有活动</span><select data-featured-activity-select><option value="">未选择</option>'+options+'</select></label></div><p class="inspector-note">这里只决定首页展示哪一个活动，活动内容仍在「活动」里统一维护。</p>';
 }
 if(collection==='schedule'){
   const guests=state.guests||[],plans=state.participation||[];
   return '<div class="item-fields"><label><span>关联活动企划</span><select data-schedule-plan><option value="">不关联</option>'+plans.map(p=>'<option value="'+esc(p.id)+'" '+(item.participationId===p.id?'selected':'')+'>'+esc(p.title||'活动')+'</option>').join('')+'</select></label></div>'+ 
     '<div class="reference-panel"><b>关联嘉宾</b><div class="reference-list">'+guests.map(g=>'<label class="check-row"><input type="checkbox" data-guest-ref="'+esc(g.id)+'" '+((item.guestIds||[]).includes(g.id)?'checked':'')+'><span>'+esc(g.name)+'</span></label>').join('')+'</div></div>';
 }
 if(collection==='guests'){
   const plans=state.participation||[];
   const schedule=state.schedule||[];
   const socialLinks=Array.isArray(item.socialLinks)?item.socialLinks:[];
    const socialPanel='<div class="reference-panel guest-social-editor"><div class="guest-social-editor-head"><b>个人平台</b><button type="button" data-guest-social-add>＋ 添加平台</button></div>'+
     '<div class="guest-social-editor-list">'+(socialLinks.length?socialLinks.map((link,j)=>'<div class="guest-social-editor-row"><span class="guest-platform-detected">'+esc(guestPlatformName(link.url))+'</span><input data-guest-social-url="'+j+'" value="'+esc(link.url||'')+'" placeholder="粘贴个人主页地址"><button type="button" class="ghost" data-guest-social-remove="'+j+'">×</button></div>').join(''):'')+'</div></div>';
   return mediaFieldHtml({label:'嘉宾宣传图',src:item.image,upload:'data-media-path="guests.'+index+'.image"',remove:'data-remove-media="guests.'+index+'.image"'})+
     socialPanel+
     (plans.length||schedule.length?'<div class="reference-panel guest-link-panel">'+('<div class="reference-list"><span class="reference-section-title">活动企划</span>'+(plans.length?plans.map(a=>'<label class="check-row"><input type="checkbox" data-guest-plan-ref="'+esc(a.id)+'" '+((a.guestIds||[]).includes(item.id)?'checked':'')+'><span>'+esc(a.title||'活动')+'</span></label>').join(''):'')+'</div>')+('<div class="reference-list"><span class="reference-section-title">当天日程</span>'+(schedule.length?schedule.map(a=>'<label class="check-row"><input type="checkbox" data-guest-schedule-ref="'+esc(a.id)+'" '+((a.guestIds||[]).includes(item.id)?'checked':'')+'><span>'+esc((a.time?a.time+' ':'')+(a.title||'日程'))+'</span></label>').join(''):'')+'</div>')+'</div>':'');
 }
 if(collection==='booths'){
   const products=item.products||[];
   return mediaFieldHtml({label:'社团 Logo（可选）',src:item.logo,upload:'data-media-path="booths.'+index+'.logo"',remove:'data-remove-media="booths.'+index+'.logo"'})+
     '<button type="button" class="sidebar-content-row product-manager-entry" data-booth-products-manage="'+index+'"><span class="sidebar-content-copy"><b>制品列表</b></span></button>';
 }
 if(collection==='explore'){
   const pages=[['booths','摊位'],['activities','活动'],['guests','嘉宾'],['guide',guideLabelText()],...(state.customPages||[]).map(p=>[customPageKey(p.id),p.title||'专题页面'])];
   return '<div class="item-fields explore-link-settings">'+
     '<label><span>跳转目标</span><select data-explore-page>'+pages.map(x=>'<option value="'+x[0]+'" '+(item.target===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></label></div>';
 }
 if(collection==='participation'){
   const guests=state.guests||[],linked=(state.schedule||[]).filter(x=>x.participationId===item.id),type=item.activityType||'general',preset=item.preset||'custom';
   const typeOptions=[['general','普通活动'],['interactive','互动活动'],['guest','嘉宾活动'],['live','乐队Live'],['signing','嘉宾签售'],['venue','场地活动']];
   const typePicker=preset==='custom'
     ?'<div class="item-fields"><label><span>活动类型</span><select data-activity-type>'+typeOptions.map(([k,label])=>'<option value="'+k+'" '+(type===k?'selected':'')+'>'+label+'</option>').join('')+'</select></label></div>'
     :'';
   const specialized=preset==='live'
     ?'<div class="item-fields"><label><span>歌单（每行一首）</span><textarea rows="5" data-activity-extra-key="setlist">'+esc(item.setlist||'')+'</textarea></label></div>'
     :preset==='signing'
     ?'<div class="item-fields"><label><span>签售规则</span><textarea rows="5" data-activity-extra-key="signingRules">'+esc(item.signingRules||'')+'</textarea></label></div>'
     :['stamp','cosplay','itasha','support'].includes(preset)
     ?'<div class="item-fields"><label><span>活动地点</span><input data-activity-extra-key="activityLocation" value="'+esc(item.activityLocation||'')+'"></label><label><span>开放说明</span><input data-activity-extra-key="availabilityNote" value="'+esc(item.availabilityNote||'开展期间开放')+'"></label></div>'
     :'';
   const guestPanel=guests.length?'<div class="reference-panel"><b>关联嘉宾</b><div class="reference-list">'+guests.map(g=>'<label class="check-row"><input type="checkbox" data-guest-ref="'+esc(g.id)+'" '+((item.guestIds||[]).includes(g.id)?'checked':'')+'><span>'+esc(g.name)+'</span></label>').join('')+'</div></div>':'';
   const needsSchedule=!['stamp','cosplay','itasha','support'].includes(preset);
   const schedulePanel=needsSchedule&&linked.length?'<div class="reference-panel"><b>关联日程</b><div class="linked-summary">'+linked.map(x=>'<span>'+esc((x.time?x.time+' ':'')+(x.title||'日程'))+'</span>').join('')+'</div></div>':'';
   return typePicker+specialized+guestPanel+schedulePanel;
 }
 if(collection==='updates'){
   const allTargets=[['top','首页顶部'],['tickets','票务'],['booths','摊位'],['activities','活动'],['map-home','场地图'],['schedule-home','当天日程'],['guests','嘉宾'],['guide',guideLabelText()],['community','社群']];const allowed=(linkTargets(state.templateId)||allTargets.map(x=>x[0]));const targets=allTargets.filter(x=>allowed.includes(x[0]));
   return '<div class="item-fields"><label><span>跳转位置</span><select data-ref="target">'+targets.map(x=>'<option value="'+x[0]+'" '+(item.target===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></label></div>';
 }
 return '';
}
