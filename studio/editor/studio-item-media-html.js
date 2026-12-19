import {mediaFieldHtml} from './media-field-html.js';

export function itemMediaPanels(collection,index,item){
 const media=collection==='participation'
   ?mediaFieldHtml({label:'活动宣传图',src:item.image,upload:'data-media-path="participation.'+index+'.image"',remove:'data-remove-media="participation.'+index+'.image"'})
   :collection==='tickets'?mediaFieldHtml({label:'赠品图片',src:item.image,upload:'data-media-path="tickets.'+index+'.image"',remove:'data-remove-media="tickets.'+index+'.image"'})
   :collection==='socialLinks'?mediaFieldHtml({label:'二维码 / 图片',src:item.image,upload:'data-media-path="socialLinks.'+index+'.image"',remove:'data-remove-media="socialLinks.'+index+'.image"'})
   :collection==='sponsors'?mediaFieldHtml({label:'Logo',src:item.logo,upload:'data-media-path="sponsors.'+index+'.logo"',remove:'data-remove-media="sponsors.'+index+'.logo"'})
   :'';
 const guideMedia=collection==='guide'&&item.preset==='traffic'
   ?mediaFieldHtml({label:'路线图 / 入口示意图',src:item.image,upload:'data-media-path="guide.items.'+index+'.image"',remove:'data-remove-media="guide.items.'+index+'.image"'})
   :'';
 return {media,guideMedia};
}
