export function participationInspectorFields(item,templateId=''){
 const common={
  title:['title','活动名称'],text:['text','一句话简介'],detail:['detail','活动内容'],
  mode:['participationMode','参与方式'],requirements:['requirements','参加要求'],
  rules:['rules','活动规则'],url:['url','报名链接'],setlist:['setlist','节目'],time:['time','时间'],
  location:['activityLocation','场地 / 区域'],availability:['availabilityNote','开放说明'],signingRules:['signingRules','签售规则']
 };
 if(templateId==='05-live-poster')return [common.title,common.text,common.time,common.url,common.setlist];
 const type=item?.activityType||'general';
 const fields=[common.title,common.text,common.detail,common.mode,common.requirements,common.rules,common.url];
 if(type==='live')fields.push(common.setlist);
 if(type==='signing')fields.push(common.signingRules);
 if(type==='venue')fields.push(common.location,common.availability);
 return fields;
}
