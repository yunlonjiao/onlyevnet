const ticketSlot = () => ({label:'开屏主图',ratio:1,ratioLabel:'纪念票照片 · 1:1（与照片框一致）',width:1200,height:1200,fixed:true});

export const editor = {hideStreets:true,updatesLimit:3,heroTitleMode:'three-line',
  imageSlots:{
    heroImage:({viewportWidth})=>({label:'首页主视觉',ratio:viewportWidth<=820?0.94:812/500,ratioLabel:'与首页主视觉框一致',width:viewportWidth<=820?940:1624,height:1000,fixed:true}),
    'entryAnimation.kvDesktop':ticketSlot(),
    'entryAnimation.kvMobile':ticketSlot()
  }
};
