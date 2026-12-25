// The standalone site embeds this function. Supply its dependencies as arguments.
export function paintDirectory(box,wish,visiblePage,normalize){
  const data=box.dataset;
  const view=data.directoryView==='products'?'products':'booths';
  const products=view==='products';
  const input=box.querySelector('[data-directory-search]');
  const query=input?.value||'';
  const savedOnly=data.directorySaved==='1';
  const boothFilter=products?(data.directoryBoothFilter||''):'';
  const perPage=products?20:16;
  data.directoryView=view;
  data[products?'productQuery':'boothQuery']=query;
  box.querySelectorAll('[data-directory-grid]').forEach(grid=>{
    grid.hidden=grid.dataset.directoryGrid!==view;
  });
  box.querySelectorAll('[data-directory-view-btn]').forEach(button=>{
    const active=button.dataset.directoryViewBtn===view;
    button.classList.toggle('active',active);
    button.setAttribute('aria-selected',String(active));
  });

  const pageOnly=data.directoryPageOnly==='1';
  let source=box.__oeDirectorySource||null;
  // Exported documents are cloned after a temporary full render, so a reader
  // that starts from the serialized HTML can rebuild the same pure model.
  if(pageOnly&&!source){
    const grids={booths:box.querySelector('[data-directory-grid="booths"]'),products:box.querySelector('[data-directory-grid="products"]')};
    if(grids.booths&&grids.products){
      const records={booths:[],products:[]},markup={booths:[],products:[]};
      for(const name of ['booths','products']){
        const cards=[...grids[name].children].filter(node=>node.matches?.('[data-directory-card]'));
        records[name]=cards.map(card=>({...card.dataset}));
        markup[name]=cards.map(card=>card.outerHTML);
      }
      source={grids,model:records,render:(name,index)=>markup[name][index]||''};
      box.__oeDirectorySource=source;
    }
  }
  let cards=pageOnly?[]:[...box.querySelectorAll('[data-directory-grid="'+view+'"] [data-directory-card]')];
  const modelItems=source?.model?.[view]||cards.map(card=>card.dataset);
  const streetFilter=String(data.directoryStreetFilter||'');
  const {pages,page,total,visible}=visiblePage(
    modelItems,view,query,savedOnly,boothFilter,wish,data.directoryPage,perPage,streetFilter);
  data.directoryPage=String(page);
  if(streetFilter)data.streetShown=String(total);else delete data.streetShown;
  const shown=new Set(visible);
  if(pageOnly&&source){
    for(const name of ['booths','products']){
      const list=source.model?.[name]||[];
      source.grids[name].innerHTML=name===view?visible.map(index=>source.render(name,index,wish)).join(''):'';
    }
    // A serialized card starts without visitor wishlist chrome. Re-apply the
    // live wish state after every page render, including the fallback reader.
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
      const savedOnly=reset?false:data.directorySaved==='1',boothFilter=reset?'':(name==='products'?(data.directoryBoothFilter||''):'');
      const street=reset?'':String(data.directoryStreetFilter||'');
      let foundPage=0,pages=1;
      for(let candidate=1;candidate<=pages;candidate++){
        const result=visiblePage(allCards,name,q,savedOnly,boothFilter,wish,String(candidate),name==='products'?20:16,street);
        pages=result.pages;
        if(result.visible.includes(index)){foundPage=candidate;break}
      }
      if(!foundPage)return false;
      data.directoryView=name;data.directoryPage=String(foundPage);
      if(input)input.value=q;
      paintDirectory(box,wish,visiblePage,normalize);
      [...source.grids[name].children].find(card=>String(card.dataset[idKey])===String(id))?.scrollIntoView({behavior:'smooth',block:'center'});
      return true;
    };
    box.__oeDirectoryExpand=()=>{
      for(const name of ['booths','products'])source.grids[name].innerHTML=(source.model?.[name]||[]).map((record,index)=>source.render(name,index,wish)).join('');
    };
    box.__oeDirectoryRepaint=()=>paintDirectory(box,wish,visiblePage,normalize);
  }else{
    if(!pageOnly&&source?.grids?.[view]&&cards.length!==modelItems.length){
      source.grids[view].innerHTML=modelItems.map((record,index)=>source.render(view,index,wish)).join('');
      cards=[...box.querySelectorAll('[data-directory-grid="'+view+'"] [data-directory-card]')];
    }
    cards.forEach((card,index)=>{card.hidden=!shown.has(index)});
    delete box.__oeDirectoryReveal;delete box.__oeDirectoryExpand;delete box.__oeDirectoryRepaint;
  }
  const pager=box.querySelector('.directory-pagination');
  if(pager)pager.innerHTML=total>perPage?
    '<button type="button" data-directory-page="'+Math.max(1,page-1)+'" '+(page===1?'disabled':'')+'>←</button>'+
    '<span>'+page+' / '+pages+'</span>'+
    '<button type="button" data-directory-page="'+Math.min(pages,page+1)+'" '+(page===pages?'disabled':'')+'>→</button>':'';
  const empty=box.querySelector('.booth-no-result');
  if(empty)empty.hidden=total>0||(!normalize(query)&&!savedOnly&&!boothFilter&&!streetFilter);
  if(input)input.placeholder='搜索社团，或制品名称 / Tag';
  const clear=box.querySelector('[data-directory-search-clear]');
  if(clear)clear.hidden=!query;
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
