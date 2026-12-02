import {mediaFieldHtml} from './media-field-html.js';
import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';

export function productInspectorHtml(booth,product,escapeHtml){
  const head='<div class="product-direct-head"><div class="product-direct-context"><span>'+escapeHtml((booth.no?booth.no+' · ':'')+(booth.name||'所属摊位'))+'</span><b>'+escapeHtml(product.name||'未命名制品')+'</b></div><button type="button" class="ghost" data-direct-product-back>← 返回制品列表</button></div>';
  const fields=fieldsBlock([
    fieldRow('制品名称','<input data-direct-product-key="name" value="'+escapeHtml(product.name||'')+'">'),
    fieldRow('Tag（选填）','<input data-direct-product-key="tag" value="'+escapeHtml(product.tag||'')+'" placeholder="如：亚克力 立牌">'),
    fieldRow('价格','<input data-direct-product-key="price" value="'+escapeHtml(product.price||'')+'">'),
    fieldRow('说明','<textarea data-direct-product-key="note" rows="1">'+escapeHtml(product.note||'')+'</textarea>')
  ],'item-fields product-direct-fields');
  return head+
    mediaFieldHtml({label:'制品图片',src:product.image,extraClass:'product-direct-media',upload:'data-direct-product-image',remove:'data-direct-product-remove-image'})+
    fields+
    '<p class="inspector-note">制品搜索只匹配“名称 + Tag”。</p>'+
    '<div class="item-actions"><button type="button" data-direct-product-delete class="danger">删除制品</button></div>';
}
