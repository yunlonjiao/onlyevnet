// Display metadata only. Importing this module never loads a template implementation.
function info(number,label,group,tag,description){
  return {name:number+' · '+label,label,studioName:label,group,tag,description};
}
const catalogue={
  '01-ip-only':info('01','综合活动站','ip-only','综合 · 摊位 · 舞台 · 活动',
    '综合活动站：摊位、舞台、嘉宾、活动、票务、场地图都能放，相当于把 03–08 的内容装进一套模板，适合还没定形态或多块内容混办的活动。'),
  '02-scrapbook':info('02','同人 ONLY 会场','ip-only','同人 ONLY · 摊位 · COS · 活动',
    '同人 ONLY 会场：拼贴手账的排版，装完整的 ONLY 展——摊位、COS、现场活动和嘉宾都能放，适合围绕一部作品或角色办的同好活动。'),
  '03-creator-market':info('03','创作者集市','creator','社区 · 内容流 · 创作者集市',
    '首页像内容社区：一张轮换推荐图，加六件每次刷新都会变的制品，再加一条随机街道，适合社团和摊位很多的创作者集市。'),
  '04-creator-catalogue':info('04','创作者场刊','creator','二次元 · 电子场刊',
    '把活动做成一本能翻页的电子场刊：插画封面，社团按摊位号排好，适合同人展。'),
  '05-live-poster':info('05','舞台现场','stage','舞台 · 节目表 · 嘉宾',
    '夜场舞台风格：首页先放出演嘉宾和节目表，适合乐队 Live、声优活动、演出和见面会。'),
  '06-band-live':info('06','乐队演出','stage','乐队 · 现场 · 演出',
    '演出传单风格：黑白复印质感加一抹荧光黄，先看哪几组乐队、几点上场，适合 Live House 和乐队合演。'),
  '07-tea-party':info('07','茶会小聚','small','小型活动 · 茶会 · 邀请函',
    '邀请函风格：首页先讲清楚当天玩什么、几点做什么，适合茶会、小型 ONLY、生日会和线下交流会。'),
  '08-birthday':info('08','生日应援','small','小型活动 · 生日 · 应援',
    '生日贺卡风格：首页先讲应援内容、赠品和领取方式，适合角色生日、生咖应援和小型主题布置。')
};
export const TEMPLATE_INFO=Object.freeze(Object.fromEntries(
  Object.entries(catalogue).map(([id,details])=>[id,Object.freeze({id,...details})])
));
