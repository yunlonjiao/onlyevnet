export const DEFAULT_TEMPLATE_ID='01-ip-only';
export const historicalTemplateIds=Object.freeze([
  '03-school-festival','04-museum-editorial','06-expo-catalogue','07-immersive-character'
]);

// Gallery sections, in display order. A template names its own group; the first four predate the field.
export const TEMPLATE_GROUPS=Object.freeze([
  Object.freeze({id:'ip-only',label:'IP ONLY 同好活动',text:'围绕一部作品或一个角色办的综合作活动'}),
  Object.freeze({id:'creator',label:'创作者展',text:'同人创作展，社团和摊位很多的活动'}),
  Object.freeze({id:'stage',label:'舞台演出',text:'以出演和节目表为主的演出'}),
  Object.freeze({id:'small',label:'小型活动',text:'几十人的聚会，一个页面讲清楚'})
]);
export const GROUP_BY_ID={'01-ip-only':'ip-only','02-scrapbook':'ip-only','03-creator-market':'creator','04-creator-catalogue':'creator'};
