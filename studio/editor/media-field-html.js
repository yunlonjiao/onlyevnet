/** One media upload field with the same semantic markup on desktop and mobile. */
export function mediaFieldHtml({label='',src='',upload='',remove='',extraClass='',tag='div',bare=false,alt='' }={}){
 const card='item-media';
 const row='item-media-row';
 const cls=(bare?extraClass:[card,extraClass].filter(Boolean).join(' ')).trim();
 const img=String(src||'').trim();
 const labelHtml=label?'<span>'+label+'</span>':'';
 const action=img
   ?'<div>'+(upload?'<button type="button" class="media-action-replace" '+upload+'>更换图片</button>':'')+'<button type="button" class="media-action-remove" '+remove+'>移除</button></div>'
   :'<div><button type="button" class="media-action-upload" '+upload+'>＋ 上传</button></div>';
 return '<'+tag+(cls?' class="'+cls+'"':'')+'>'+labelHtml+'<div class="'+row+'">'+(img?'<img src="'+escapeHtml(img)+'" alt="'+escapeHtml(alt)+'">':'')+action+'</div></'+tag+'>';
}
function escapeHtml(value){
 return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
