import {buildDirectoryModel} from './directory-model.js';
import {boothMarkup,productMarkup} from '../templates/component-adapters/directory-markup.js';
import {productCardImage} from '../shared/image-use-contract.js';

const IMAGE_ERROR="this.hidden=true;var p=this.parentElement;if(p)p.classList.add('image-failed')";
const IMAGE_FALLBACK="if(this.dataset.fallbackSrc&&!this.dataset.fallbackTried){this.dataset.fallbackTried='1';this.src=this.dataset.fallbackSrc}else{"+IMAGE_ERROR+"}";

function plainField(esc){
  return (path,value,tag='span',cls='')=>'<'+(tag||'span')+(cls?' class="'+cls+'"':'')+'>'+esc(value??'')+'</'+(tag||'span')+'>';
}

/**
 * Pure card markup shared by the interactive editor directory, the export
 * first-page renderer and the standalone visitor runtime. The model carries no
 * markup; only requested page indexes are rendered here from the snapshot/data.
 * @param {{state:any,mode?:'edit'|'preview'|'visitor',normalizeSearch:(value:unknown)=>string,esc:(value:unknown)=>string,field?:(path:string,value:any,tag?:string,cls?:string)=>string}} options
 */
export function createDirectoryRenderer({state,mode='preview',normalizeSearch,esc,field}){
  const model=buildDirectoryModel(state,normalizeSearch);
  const visitor=mode==='visitor',editing=mode==='edit';
  const useField=field||plainField(esc);
  const imageError=visitor?' onerror="'+IMAGE_ERROR+'"':'';

  const boothCard=(booth,i,savedBooths,search)=>{
    const logo=booth.logo?'<img class="booth-logo" loading="lazy" decoding="async" src="'+esc(booth.logo)+'" alt="'+esc(booth.name||'摊位')+' logo"'+imageError+'>':'<div class="booth-logo booth-logo-empty" aria-hidden="true">'+esc((booth.no||'摊').slice(0,2))+'</div>';
    const fav=savedBooths.has(booth.id),productCount=(booth.products||[]).length;
    const adapted=boothMarkup({state,b:booth,i,field:useField,esc,logo,fav,search,productCount,visitor});
    if(adapted)return adapted;
    const editorAttrs=visitor?'':' data-oe-item="booths" data-oe-index="'+i+'"';
    return '<article class="booth-directory-card" id="booth-'+esc(booth.id)+'" data-directory-card data-kind="booth" data-booth-id="'+esc(booth.id)+'" data-street="'+esc(String(booth.street||''))+'" data-search="'+esc(search)+'"'+editorAttrs+'><div class="booth-card-head">'+logo+'<div>'+useField('booths.'+i+'.no',booth.no||'','span','booth-no')+useField('booths.'+i+'.name',booth.name||'','h3')+useField('booths.'+i+'.type',booth.type||'','small')+'</div></div>'+useField('booths.'+i+'.intro',booth.intro||'','p')+'<div class="booth-card-foot"><button class="booth-products-link" type="button" data-view-booth-products="'+esc(booth.id)+'" data-booth-label="'+esc((booth.no?booth.no+' · ':'')+(booth.name||'摊位'))+'">'+(productCount?productCount+' 件制品 ↗':'暂无制品')+'</button><button class="favorite-booth'+(fav?' active':'')+'" type="button" data-favorite-booth="'+esc(booth.id)+'" aria-pressed="'+fav+'">'+(fav?'♥ 已收藏':'♡ 收藏社团')+'</button></div></article>';
  };

  const productCard=(booth,product,i,j,savedProducts,search)=>{
    const wished=savedProducts.has(product.id);
    const cardImage=productCardImage(product),hasFallback=!!(product.image&&product.imageThumb&&cardImage!==product.image),imgError=hasFallback?' onerror="'+IMAGE_FALLBACK+'"':imageError,fallbackSrc=hasFallback?' data-fallback-src="'+esc(product.image)+'"':'';
    const imgTag='<img loading="lazy" decoding="async" src="'+esc(cardImage)+'" alt="'+esc(product.name||'制品')+'"'+fallbackSrc+imgError+'>';
    const img=product.image?(state.presentationProfile?.productDirectoryLightbox===false?
      '<div class="directory-product-image"'+(visitor?'':' data-oe-image="booths.'+i+'.products.'+j+'.image"')+'>'+imgTag+'</div>':
      '<button class="directory-product-image" data-product-lightbox="'+esc(product.image)+'"'+(visitor?'':' data-oe-image="booths.'+i+'.products.'+j+'.image"')+' type="button" aria-label="查看制品大图">'+imgTag+'<span class="product-image-zoom" data-product-zoom="'+esc(product.image)+'" role="button" tabindex="0" aria-label="放大查看制品图片">↗</span></button>'
    ):(editing?'<button class="directory-product-image empty" data-oe-image="booths.'+i+'.products.'+j+'.image" type="button">＋ 制品图片</button>':visitor?'<button class="directory-product-image empty" type="button" aria-hidden="true"></button>':'<div class="directory-product-image empty" aria-hidden="true"></div>');
    const note=useField('booths.'+i+'.products.'+j+'.note',product.note||'','p','product-note');
    const adapted=productMarkup({state,b:booth,p:product,i,j,field:useField,esc,img,wished,search,note});
    if(adapted)return adapted;
    return '<article class="directory-product-card" data-directory-card data-kind="product" data-product-id="'+esc(product.id)+'" data-booth-id="'+esc(booth.id)+'" data-product-edit-booth="'+i+'" data-product-edit-index="'+j+'" data-search="'+esc(search)+'">'+img+'<div class="directory-product-copy">'+useField('booths.'+i+'.products.'+j+'.name',product.name||'','b')+useField('booths.'+i+'.products.'+j+'.tag',product.tag||'','em','product-tag')+useField('booths.'+i+'.products.'+j+'.price',product.price||'','span')+note+'<small>'+esc((booth.no?booth.no+' · ':'')+(booth.name||''))+'</small></div><button class="wishlist-product'+(wished?' active':'')+'" type="button" data-wishlist-product="'+esc(product.id)+'" data-booth-id="'+esc(booth.id)+'" aria-pressed="'+wished+'">'+(wished?'★ 已加入':'☆ 心愿')+'</button></article>';
  };

  const render=(view,index,wish)=>{
    const record=model[view]?.[index];
    if(!record)return '';
    if(view==='products'){
      const booth=state.booths?.[record.boothIndex],product=booth?.products?.[record.productIndex];
      if(!product)return '';
      const savedProducts=wish?.products instanceof Set?wish.products:new Set(wish?.products||[]);
      return productCard(booth,product,record.boothIndex,record.productIndex,savedProducts,record.search);
    }
    const booth=state.booths?.[record.boothIndex];if(!booth)return '';
    const savedBooths=wish?.booths instanceof Set?wish.booths:new Set(wish?.booths||[]);
    return boothCard(booth,record.boothIndex,savedBooths,record.search);
  };
  return {model,render};
}
