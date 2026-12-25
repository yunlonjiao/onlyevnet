// The standalone site embeds this function. Supply its dependencies as arguments.
export function paintDirectory(box,wish,visiblePage,normalize,query,preselected){
  const data=box.dataset;
  const view=data.directoryView==='products'?'products':'booths';
  const products=view==='products';
  const input=box.querySelector('[data-directory-search]');
  const queryText=input?.value||'';
  const savedOnly=data.directorySaved==='1';
  const boothFilter=products?(data.directoryBoothFilter||''):'';
  const perPage=products?20:16;
  data.directoryView=view;
  data[products?'productQuery':'boothQuery']=queryText;
  box.querySelectorAll('[data-directory-grid]').forEach(grid=>{
    grid.hidden=grid.dataset.directoryGrid!==view;
  });
  box.querySelectorAll('[data-directory-view-btn]').forEach(button=>{
    const active=button.dataset.directoryViewBtn===view;
    button.classList.toggle('active',active);
    button.setAttribute('aria-selected',String(active));
  });

  const pageOnly=data.directoryPageOnly==='1';
  const source=box.__oeDirectorySource||null;
  let cards=pageOnly?[]:[...box.querySelectorAll('[data-directory-grid="'+view+'"] [data-directory-card]')];
  const modelItems=source?.model?.[view]||cards.map(card=>card.dataset);
  const streetFilter=String(data.directoryStreetFilter||'');
  const selected=preselected&&preselected.view===view?preselected.result:visiblePage(
    modelItems,view,queryText,savedOnly,boothFilter,wish,data.directoryPage,perPage,streetFilter);
  const {pages,page,total,visible}=selected;
  data.directoryPage=String(page);
  if(streetFilter)data.streetShown=String(total);else delete data.streetShown;
  const shown=new Set(visible);
  if(pageOnly&&source){
    for(const name of ['booths','products']){
      const list=source.model?.[name]||[];
      source.grids[name].innerHTML=name===view?visible.map(index=>source.render(name,index,wish)).join(''):'';
    }
    // Runtime-rendered cards are created with the current wish state; re-apply
    // it here as the single authority after every page render.
    const savedBooths=new Set(wish?.booths||[]),savedProducts=new Set(wish?.products||[]);
    box.querySelectorAll('[data-favorite-booth]').forEach(button=>{
      const active=savedBooths.has(button.dataset.favoriteBooth);
      button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));button.textContent=active?'♥ 已收藏':'♡ 收藏社团';
    });
    box.querySelectorAll('[data-wishlist-product]').forEach(button=>{
      const active=savedProducts.has(button.dataset.wishlistProduct);
      button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));button.textContent=active?'★ 已加入':'☆ 心愿';
    });
    try{source.afterRender?.()}catch(error){console.warn('[OnlyEvent]',error)}
    /** @type {(target?:{view?:string,id?:string,reset?:boolean})=>boolean} */
    box.__oeDirectoryReveal=(target={})=>{
      const {view:targetView='booths',id,reset=false}=target;
      const name=targetView==='products'?'products':'booths',idKey=name==='products'?'productId':'boothId';
      const allCards=source.model?.[name]||[],index=allCards.findIndex(item=>String(item[idKey])===String(id));
      if(index<0)return false;
      if(reset){
        data.boothQuery='';data.productQuery='';data.directorySaved='0';data.directoryBoothFilter='';data.directoryBoothLabel='';data.directoryStreetFilter='';
        box.querySelector('[data-directory-saved]')?.classList.remove('active');
        const streetBar=box.ownerDocument?.querySelector('[data-oe-mount="street-filter"]');
        if(streetBar){streetBar.dataset.street='';streetBar.querySelectorAll('[data-street-pick]').forEach(button=>button.classList.toggle('active',!button.dataset.streetPick))}
        if(input)input.value='';
      }
      const q=reset?'':String((name==='products'?data.productQuery:data.boothQuery)||'');
      const targetSavedOnly=reset?false:data.directorySaved==='1',targetBoothFilter=reset?'':(name==='products'?(data.directoryBoothFilter||''):'');
      const street=reset?'':String(data.directoryStreetFilter||''),targetPerPage=name==='products'?20:16;
      let located=null;
      if(typeof query?.locateDirectoryPage==='function'){
        located=query.locateDirectoryPage(allCards,name,q,targetSavedOnly,targetBoothFilter,wish,index,targetPerPage,street);
      }else{
        // Serialized/no-module callers use the same visiblePage calculation with
        // one large page: one filter pass yields all matches, then compute page.
        const matchesPage=visiblePage(allCards,name,q,targetSavedOnly,targetBoothFilter,wish,1,Math.max(1,allCards.length),street);
        const position=matchesPage.visible.indexOf(index);
        if(position>=0){
          const targetPages=Math.max(1,Math.ceil(matchesPage.visible.length/targetPerPage));
          located={found:true,pages:targetPages,page:Math.floor(position/targetPerPage)+1,total:matchesPage.visible.length,visible:matchesPage.visible.slice(Math.floor(position/targetPerPage)*targetPerPage,(Math.floor(position/targetPerPage)+1)*targetPerPage)};
        }
      }
      if(!located?.found)return false;
      data.directoryView=name;data.directoryPage=String(located.page);
      if(input)input.value=q;
      paintDirectory(box,wish,visiblePage,normalize,query,{view:name,result:located});
      [...source.grids[name].children].find(card=>String(card.dataset[idKey])===String(id))?.scrollIntoView({behavior:'smooth',block:'center'});
      return true;
    };
  }else{
    if(!pageOnly&&source?.grids?.[view]&&cards.length!==modelItems.length){
      source.grids[view].innerHTML=modelItems.map((record,index)=>source.render(view,index,wish)).join('');
      cards=[...box.querySelectorAll('[data-directory-grid="'+view+'"] [data-directory-card]')];
    }
    cards.forEach((card,index)=>{card.hidden=!shown.has(index)});
    delete box.__oeDirectoryReveal;
  }
  const pager=box.querySelector('.directory-pagination');
  if(pager)pager.innerHTML=total>perPage?
    '<button type="button" data-directory-page="'+Math.max(1,page-1)+'" '+(page===1?'disabled':'')+'>←</button>'+
    '<span>'+page+' / '+pages+'</span>'+
    '<button type="button" data-directory-page="'+Math.min(pages,page+1)+'" '+(page===pages?'disabled':'')+'>→</button>':'';
  const empty=box.querySelector('.booth-no-result');
  if(empty)empty.hidden=total>0||(!normalize(queryText)&&!savedOnly&&!boothFilter&&!streetFilter);
  if(input)input.placeholder='搜索社团，或制品名称 / Tag';
  const clear=box.querySelector('[data-directory-search-clear]');
  if(clear)clear.hidden=!queryText;
  const saved=box.querySelector('[data-directory-saved]');
  if(saved)saved.firstChild.nodeValue=products?'心愿制品 ':'收藏社团 ';
  const count=box.querySelector('[data-wishlist-count]');
  if(count)count.textContent=String(wish[view].length);
  const context=box.querySelector('[data-directory-context]');
  if(context){
    context.hidden=!boothFilter;
    const label=context.querySelector('span');
    if(label)label.textContent=boothFilter?(data.directoryBoothLabel||'当前摊位')+' · 制品':'';
  }
}
