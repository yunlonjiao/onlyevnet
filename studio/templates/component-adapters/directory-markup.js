import {boothMarkupAdapterFor} from './booth-markup-registry.js';
import {productMarkupAdapterFor} from './product-markup-registry.js';

const BASE_MARKUP_TEMPLATES=new Set(['01-ip-only']);
const OWN_NO_DIRECTORY=new Set(['06-band-live','07-tea-party','08-birthday','05-live-poster']);
const tid=state=>{const id=String(state?.templateId||'01-ip-only');return BASE_MARKUP_TEMPLATES.has(id)?'01-ip-only':id};
const usesBase=id=>id==='01-ip-only';
const num=i=>String(i+1).padStart(2,'0');

// Shared by the editor directory, the export first-page renderer and the
// standalone visitor runtime. `visitor` emits the post-export markup without
// editor-only data-oe-* attributes.
export function boothMarkup({state,b,i,field,esc,logo,fav,search,productCount,visitor=false}){
  const id=tid(state);if(usesBase(id)||OWN_NO_DIRECTORY.has(id))return '';
  const common=' id="booth-'+esc(b.id)+'" data-directory-card data-kind="booth" data-booth-id="'+esc(b.id)+'" data-search="'+esc(search)+'"'+(visitor?'':' data-oe-item="booths" data-oe-index="'+i+'"');
  const name=field('booths.'+i+'.name',b.name||'','h3'),no=field('booths.'+i+'.no',b.no||'','span','booth-no'),type=field('booths.'+i+'.type',b.type||'','small'),intro=field('booths.'+i+'.intro',b.intro||'','p');
  const buttons='<button class="booth-products-link" type="button" data-view-booth-products="'+esc(b.id)+'" data-booth-label="'+esc((b.no?b.no+' · ':'')+(b.name||'摊位'))+'">'+(productCount?productCount+' 件制品 ↗':'暂无制品')+'</button><button class="favorite-booth'+(fav?' active':'')+'" type="button" data-favorite-booth="'+esc(b.id)+'" aria-pressed="'+fav+'">'+(fav?'♥ 已收藏':'♡ 收藏社团')+'</button>';
  const adapter=boothMarkupAdapterFor(id);
  if(adapter)return adapter({common,logo,name,no,type,intro,buttons});
  return '<article class="kimetsu-booth"'+common+'><span>'+no+'</span>'+logo+'<div>'+name+type+intro+'</div><footer>'+buttons+'</footer></article>';
}

export function productMarkup({state,b,p,i,j,field,esc,img,wished,search,note}){
  const id=tid(state);if(usesBase(id)||OWN_NO_DIRECTORY.has(id))return '';
  const common=' data-directory-card data-kind="product" data-product-id="'+esc(p.id)+'" data-booth-id="'+esc(b.id)+'" data-product-edit-booth="'+i+'" data-product-edit-index="'+j+'" data-search="'+esc(search)+'"';
  const name=field('booths.'+i+'.products.'+j+'.name',p.name||'','b'),tag=field('booths.'+i+'.products.'+j+'.tag',p.tag||'','em','product-tag'),price=field('booths.'+i+'.products.'+j+'.price',p.price||'','span');
  const wish='<button class="wishlist-product'+(wished?' active':'')+'" type="button" data-wishlist-product="'+esc(p.id)+'" data-booth-id="'+esc(b.id)+'" aria-pressed="'+wished+'">'+(wished?'★ 已加入':'☆ 心愿')+'</button>';
  const bNo=esc(b.no||''),bName=esc(b.name||'');
  const adapter=productMarkupAdapterFor(id);
  if(adapter)return adapter({common,img,name,bNo,bName,tag,price,wish,n:num(j),note});
  return '<article class="kimetsu-product"'+common+'>'+img+'<div>'+tag+name+'<small>'+bNo+' · '+bName+'</small>'+note+'</div><footer>'+price+wish+'</footer></article>';
}
