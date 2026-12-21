import {TEMPLATE_INFO} from './template-catalogue.js';
export const DEFAULT_TEMPLATE_ID='01-ip-only';
export const historicalTemplateIds=Object.freeze([
  '03-school-festival','04-museum-editorial','06-expo-catalogue','07-immersive-character'
]);

// Gallery sections, in display order.
export const TEMPLATE_GROUPS=Object.freeze([
  Object.freeze({id:'ip-only',label:'IP ONLY 同好活动',text:'围绕一部作品或一个角色办的综合作活动'}),
  Object.freeze({id:'creator',label:'创作者展',text:'同人创作展，社团和摊位很多的活动'}),
  Object.freeze({id:'stage',label:'舞台演出',text:'以出演和节目表为主的演出'}),
  Object.freeze({id:'small',label:'小型活动',text:'几十人的聚会，一个页面讲清楚'})
]);
export const GROUP_BY_ID=Object.freeze(Object.fromEntries(
  Object.values(TEMPLATE_INFO).map(t=>[t.id,t.group])
));

export function decorateTemplate(template){
  return Object.freeze({
    ...template,
    group:template.group||GROUP_BY_ID[template.id]||'ip-only',
    category:template.category||'单 IP / 同好活动',
    description:template.description||'单 IP / ONLY 活动模板。',
    engine:template.engine||'onlyevent-studio-v8',
    renderer:template.renderer||template.id
  });
}
