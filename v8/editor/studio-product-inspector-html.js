import {mediaFieldHtml} from './media-field-html.js';

export function productInspectorHtml(booth,product,escapeHtml){
  return '<div class="product-direct-head"><div class="product-direct-context"><span>'+escapeHtml((booth.no?booth.no+' · ':'')+(booth.name||'所属摊位'))+'</span><b>'+escapeHtml(product.name||'未命名制品')+'</b></div><button type="button" class="ghost" data-direct-product-back>← 返回制品列表</button></div>'+
   mediaFieldHtml({label:'制品图片',src:product.image,extraClass:'product-direct-media',upload:'data-direct-product-image',remove:'data-direct-product-remove-image'})+
   '<div class="item-fields product-direct-fields">'+
     '<label><span>制品名称</span><input data-direct-product-key="name" value="'+escapeHtml(product.name||'')+'"></label>'+
     '<label><span>Tag（选填）</span><input data-direct-product-key="tag" value="'+escapeHtml(product.tag||'')+'" placeholder="如：亚克力 立牌"></label>'+
     '<label><span>价格</span><input data-direct-product-key="price" value="'+escapeHtml(product.price||'')+'"></label>'+
     '<label><span>说明</span><textarea data-direct-product-key="note" rows="1">'+escapeHtml(product.note||'')+'</textarea></label>'+
   '</div>'+
   '<p class="inspector-note">制品搜索只匹配“名称 + Tag”。</p>'+
   '<div class="item-actions"><button type="button" data-direct-product-delete class="danger">删除制品</button></div>'
 ;
}
