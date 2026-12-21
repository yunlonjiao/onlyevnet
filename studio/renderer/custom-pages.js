import {CUSTOM_PAGE_LAYOUTS} from '../shared/custom-page-layouts.js';

export function createCustomPageRenderer({getState,getMode,$,qa,esc,field,externalHref}){
  function customPageLayout(page){
    return page?.layout||CUSTOM_PAGE_LAYOUTS[page?.preset]||'gallery';
  }
  function customPageMeta(meta,layout){
    const parts=String(meta||'').split(/\s*·\s*/).map(x=>x.trim()).filter(Boolean);
    if(!parts.length)return '';
    return '<div class="custom-page-meta custom-page-meta-'+esc(layout)+'">'+parts.map((part,index)=>{
      const price=layout==='product'&&index===0&&/(?:¥|￥|元|免费|交换|领取)/.test(part);
      return '<span'+(price?' class="is-price"':'')+'>'+esc(part)+'</span>';
    }).join('')+'</div>';
  }
  function renderCustomPages(){
    const state=getState(),footer=$('.footer'),host=footer?.parentNode||$('.trip-site')||$('main')||document.body;if(!host)return;
    qa('[data-custom-page-root]').forEach(x=>x.remove());
    (state.customPages||[]).forEach((page,pi)=>{
      const key='custom-'+page.id,preset=page.preset||'custom',layout=customPageLayout(page);
      const section=document.createElement('section');
      section.className='section oe-page-view custom-page-view custom-page-'+preset+' custom-page-layout-'+layout;
      section.id=key;section.dataset.customPageRoot=page.id;section.dataset.customPageLayout=layout;
      const items=(page.items||[]).map((item,ii)=>{
        const image=item.image?'<button class="custom-page-image" type="button" data-product-lightbox="'+esc(item.image)+'"><img src="'+esc(item.image)+'" alt="'+esc(item.title||page.title||'展示内容')+'"></button>':(getMode()==='edit'?'<div class="custom-page-image empty">＋ 图片</div>':'');
        const href=externalHref(item.url),action=href?'<a class="custom-page-action" href="'+esc(href)+'" target="_blank" rel="noopener">查看详情 ↗</a>':'';
        const meta=customPageMeta(item.meta,layout);
        return '<article class="custom-page-card custom-page-card-'+esc(layout)+'" id="customitem-'+esc(item.id||String(ii))+'" data-oe-custom-page="'+esc(page.id)+'" data-oe-custom-index="'+ii+'">'+image+'<div class="custom-page-card-copy"><b>'+esc(item.title||'未命名内容')+'</b>'+meta+(item.text?'<p>'+esc(item.text)+'</p>':'')+action+'</div></article>';
      }).join('');
      section.innerHTML='<div class="wrap"><div class="head" data-oe-custom-page-settings="'+esc(page.id)+'"><div><span class="ey">'+esc(page.eyebrow||'SPECIAL')+'</span><h2>'+esc(page.title||'专题页面')+'</h2></div><a class="section-back" href="#home" data-page-link="home">← 返回首页</a></div>'+
        (page.intro?'<p class="custom-page-intro" data-oe-custom-page-settings="'+esc(page.id)+'">'+esc(page.intro)+'</p>':'')+
        '<div class="custom-page-grid custom-page-grid-'+esc(preset)+' custom-page-grid-layout-'+esc(layout)+'" style="--custom-image-ratio:'+esc(Number(page.ratio)||1.333333)+'">'+(items||(getMode()==='edit'?'<div class="custom-page-empty" data-oe-custom-page-settings="'+esc(page.id)+'">还没有展示内容，点击这里开始编辑。</div>':''))+'</div></div>';
      if(footer?.parentNode===host)host.insertBefore(section,footer);else host.appendChild(section);
    });
  }

  function renderOptionalPages(){
    const state=getState();
    [['freewalk','COS自由行'],['itasha','痛车展示']].forEach(([key,fallback])=>{
      const root=$('[data-optional-page="'+key+'"]');if(!root)return;
      const item=state[key]||{},image=item.image?'<button class="optional-page-image" type="button" data-product-lightbox="'+esc(item.image)+'" data-oe-image="'+key+'.image"><img src="'+esc(item.image)+'" alt="'+esc(item.title||fallback)+'"></button>':(getMode()==='edit'?'<button class="optional-page-image empty" type="button" data-oe-image="'+key+'.image">＋ 上传活动图片</button>':'');
      root.innerHTML='<div class="optional-page-copy">'+field(key+'.title',item.title||fallback,'h3')+field(key+'.text',item.text||'','p')+'</div>'+image;
    });
  }
  return {renderCustomPages,renderOptionalPages};
}
