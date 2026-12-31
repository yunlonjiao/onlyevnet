export const editor = {hideStreets:false,guideLabel:"规则与须知",bannerOnly:true,removePageRows:['guests','activities'],imageSlots:{heroImage:({viewportWidth})=>viewportWidth<=820?{label:"首页横幅",ratio:16/9,ratioLabel:"首页横幅 · 与手机展示框比例一致",width:1600,height:900,fixed:true}:{label:"首页横幅",ratio:1132/240,ratioLabel:"首页横幅 · 与桌面展示框比例一致",width:1600,height:339,fixed:true},mobileHeroImage:{label:"横幅",ratio:1.5,ratioLabel:"横幅 · 比例 3:2",width:1200,height:800,fixed:true}},homeContent:[
  {tool:'basic',label:'基本信息'},
  {tool:'banner',label:'横幅'},
  {tool:'lifecycle',label:'活动状态'},
  {tool:'map',label:'场地图'},
  {tool:'traffic',label:'交通到达'},
  {collection:'updates',label:'最新公告'},
  {collection:'tickets',label:'票务'},
  {collection:'socialLinks',label:'社群'},
  {collection:'sponsors',label:'赞助'},
  {collection:'guide',label:'规则与须知'}
],excludeHomeContent:['hero','explore','basic','lifecycle','guide']};
