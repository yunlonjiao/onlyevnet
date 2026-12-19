/**
 * One media upload field. Desktop renders .item-media, mobile renders .mn-media.
 * When an image exists, no replace/crop button is generated at all.
 */
export function mediaFieldHtml({label='',src='',upload='',remove='',extraClass='',tag='div',bare=false,alt='' }={}){
 const mobile=!!document.querySelector('#canvas')?.classList.contains('mobile');
 const card=mobile?'mn-media':'item-media';
 const row=mobile?'mn-media-row':'item-media-row';
 const cls=(bare?extraClass:[card,extraClass].filter(Boolean).join(' ')).trim();
 const img=String(src||'').trim();
 const labelHtml=label?'<span>'+label+'</span>':'';
 const action=img
   ?'<div><button type="button" class="media-action-remove" '+remove+'>移除</button></div>'
   :'<div><button type="button" class="media-action-upload" '+upload+'>＋ 上传</button></div>';
 return '<'+tag+(cls?' class="'+cls+'"':'')+'>'+labelHtml+'<div class="'+row+'">'+(img?'<img src="'+escapeHtml(img)+'" alt="'+escapeHtml(alt)+'">':'')+action+'</div></'+tag+'>';
}
function escapeHtml(value){
 return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
