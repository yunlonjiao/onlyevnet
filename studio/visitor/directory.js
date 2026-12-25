import {paintDirectory} from '../renderer/directory-view.js';
import * as directoryQuery from '../renderer/directory-query.js';
import {createDirectoryRenderer} from '../renderer/directory-cards.js';
import {createDirectoryController,getDirectoryController} from '../renderer/directory-controller.js';

// 24A: visitor booth/product directory view and action handlers.
export function createVisitorDirectory({$,readWish,visibleDirectory,searchText,state,esc}){
  const box=()=>$('#booths .booth-directory-rich');
  let ownedController=null;
  function ensureController(target){
    if(target.dataset.directoryPageOnly!=='1'||!state)return getDirectoryController(target);
    const existing=getDirectoryController(target);if(existing)return existing;
    const renderer=createDirectoryRenderer({state,mode:'visitor',normalizeSearch:searchText,esc});
    ownedController=createDirectoryController({box:target,model:renderer.model,render:renderer.render,grids:{booths:target.querySelector('[data-directory-grid="booths"]'),products:target.querySelector('[data-directory-grid="products"]')},getWish:readWish,visiblePage:visibleDirectory,normalize:searchText,query:directoryQuery});
    return ownedController;
  }
  function apply(){
    const target=box();
    if(!target)return;
    const controller=ensureController(target);
    if(controller)controller.refresh();
    else paintDirectory(target,readWish(),visibleDirectory,searchText,directoryQuery);
  }
  function handleClick(event){
    const v=event.target.closest('[data-directory-view-btn]');
    if(v){
      event.preventDefault();const target=box();
      if(target){
        const next=v.dataset.directoryViewBtn==='products'?'products':'booths';
        target.dataset.directoryView=next;target.dataset.directoryPage='1';target.dataset.directorySaved='0';target.dataset.directoryBoothFilter='';target.dataset.directoryBoothLabel='';
        const input=target.querySelector('[data-directory-search]');
        if(input)input.value=next==='products'?(target.dataset.productQuery||''):(target.dataset.boothQuery||'');
        target.querySelector('[data-directory-saved]')?.classList.remove('active');apply();
      }
      return true;
    }
    const viewProducts=event.target.closest('[data-view-booth-products]');
    if(viewProducts){
      event.preventDefault();const target=box();
      if(target){
        target.dataset.directoryView='products';target.dataset.directoryPage='1';target.dataset.directorySaved='0';target.dataset.directoryBoothFilter=viewProducts.dataset.viewBoothProducts||'';target.dataset.directoryBoothLabel=viewProducts.dataset.boothLabel||'';target.dataset.productQuery='';
        const input=target.querySelector('[data-directory-search]');if(input)input.value='';
        target.querySelector('[data-directory-saved]')?.classList.remove('active');apply();
      }
      return true;
    }
    if(event.target.closest('[data-clear-booth-filter]')){
      event.preventDefault();const target=box();
      if(target){target.dataset.directoryBoothFilter='';target.dataset.directoryBoothLabel='';target.dataset.directoryPage='1';apply()}
      return true;
    }
    if(event.target.closest('[data-directory-reset]')){
      event.preventDefault();const target=box();
      if(target){
        target.dataset.directorySaved='0';target.dataset.directoryBoothFilter='';target.dataset.directoryBoothLabel='';target.dataset.directoryPage='1';
        if(target.dataset.directoryView==='products')target.dataset.productQuery='';else target.dataset.boothQuery='';
        const input=target.querySelector('[data-directory-search]');if(input)input.value='';
        target.querySelector('[data-directory-saved]')?.classList.remove('active');apply();
      }
      return true;
    }
    if(event.target.closest('[data-directory-search-clear]')){
      event.preventDefault();const target=box(),input=target?.querySelector('[data-directory-search]');
      if(input){input.value='';target.dataset.directoryPage='1';apply();input.focus({preventScroll:true})}
      return true;
    }
    const saved=event.target.closest('button[data-directory-saved]');
    if(saved){
      event.preventDefault();const target=box();
      if(target){
        target.dataset.directorySaved=target.dataset.directorySaved==='1'?'0':'1';target.dataset.directoryPage='1';
        saved.classList.toggle('active',target.dataset.directorySaved==='1');apply();
      }
      return true;
    }
    const page=event.target.closest('button[data-directory-page]');
    if(page&&!page.disabled){
      event.preventDefault();const target=box();
      if(target){target.dataset.directoryPage=page.dataset.directoryPage;apply();target.scrollIntoView({behavior:'smooth',block:'start'})}
      return true;
    }
    return false;
  }
  function destroy(){ownedController?.destroy();ownedController=null}
  return {apply,handleClick,destroy};
}
