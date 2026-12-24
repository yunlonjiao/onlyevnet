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
  let grid=null,store=null;
  if(pageOnly){
    grid=box.querySelector('[data-directory-grid="'+view+'"]');
    store=box.__oeDirectoryPagingStore||null;
    const grids={booths:box.querySelector('[data-directory-grid="booths"]'),products:box.querySelector('[data-directory-grid="products"]')};
    if(!store||grids.booths!==store.grids.booths||grids.products!==store.grids.products){
      const cards={booths:[...grids.booths.children].filter(node=>node.matches?.('[data-directory-card]')),products:[...grids.products.children].filter(node=>node.matches?.('[data-directory-card]'))};
      store={grids,cards,model:{booths:cards.booths.map(card=>card.dataset),products:cards.products.map(card=>card.dataset)}};
      box.__oeDirectoryPagingStore=store;
    }
  }else if(box.__oeDirectoryPagingStore){delete box.__oeDirectoryPagingStore}
  const cards=pageOnly?store.cards[view]:[...box.querySelectorAll('[data-directory-grid="'+view+'"] [data-directory-card]')];
  const modelItems=pageOnly?store.model[view]:cards.map(card=>card.dataset);
  const {pages,page,total,visible}=visiblePage(
    modelItems,view,query,savedOnly,boothFilter,wish,data.directoryPage,perPage);
  data.directoryPage=String(page);
  const shown=new Set(visible);
  if(pageOnly){
    for(const name of ['booths','products']){
      const list=store.cards[name],target=name===view?grid:null,shownIndexes=name===view?shown:new Set();
      list.forEach((card,index)=>{
        card.hidden=false;
        if(shownIndexes.has(index)){
          if(card.parentNode!==target)target.appendChild(card);
        }else if(card.parentNode)card.remove();
      });
    }
    /** @type {(target?:{view?:string,id?:string})=>boolean} */
    box.__oeDirectoryReveal=(target={})=>{
      const {view:targetView='booths',id}=target;
      const name=targetView==='products'?'products':'booths',idKey=name==='products'?'productId':'boothId';
      const allCards=store.cards[name],index=store.model[name].findIndex(item=>String(item[idKey])===String(id));
      if(index<0)return false;
      const q=String((name==='products'?data.productQuery:data.boothQuery)||'');
      const savedOnly=data.directorySaved==='1',boothFilter=name==='products'?(data.directoryBoothFilter||''):'';
      let foundPage=0,pages=1;
      for(let candidate=1;candidate<=pages;candidate++){
        const result=visiblePage(store.model[name],name,q,savedOnly,boothFilter,wish,String(candidate),name==='products'?20:16);
        pages=result.pages;
        if(result.visible.includes(index)){foundPage=candidate;break}
      }
      if(!foundPage)return false;
      data.directoryView=name;data.directoryPage=String(foundPage);
      if(input)input.value=q;
      paintDirectory(box,wish,visiblePage,normalize);
      allCards[index].scrollIntoView({behavior:'smooth',block:'center'});
      return true;
    };
    box.__oeDirectoryExpand=()=>{
      for(const name of ['booths','products'])store.cards[name].forEach(card=>{
        if(card.parentNode!==store.grids[name])store.grids[name].appendChild(card);
        card.hidden=false;
      });
    };
    box.__oeDirectoryRepaint=()=>paintDirectory(box,wish,visiblePage,normalize);
  }else{
    cards.forEach((card,index)=>{card.hidden=!shown.has(index)});
  }
  const pager=box.querySelector('.directory-pagination');
  if(pager)pager.innerHTML=total>perPage?
    '<button type="button" data-directory-page="'+Math.max(1,page-1)+'" '+(page===1?'disabled':'')+'>←</button>'+
    '<span>'+page+' / '+pages+'</span>'+
    '<button type="button" data-directory-page="'+Math.min(pages,page+1)+'" '+(page===pages?'disabled':'')+'>→</button>':'';
  const empty=box.querySelector('.booth-no-result');
  if(empty)empty.hidden=total>0||(!normalize(query)&&!savedOnly&&!boothFilter);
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
