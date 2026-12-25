import {paintDirectory} from './directory-view.js';

const controllers=new WeakMap();

/** @param {any} box */
export function getDirectoryController(box){
  return controllers.get(box)||null;
}

/**
 * Explicit, per-directory controller. It keeps business methods/data off the
 * DOM node; callers locate it through this module's WeakMap by their own box.
 * @param {{box:any,model:any,render:(view:string,index:number,wish:any)=>string,grids:{booths:any,products:any},getWish:()=>any,visiblePage:Function,normalize:Function,query:any,onRender?:Function,onDestroy?:Function}} options
 */
export function createDirectoryController({box,model,render,grids,getWish,visiblePage,normalize,query,onRender,onDestroy}){
  const source={model,render,grids,afterRender:onRender};
  let destroyed=false;
  const paint=(preselected)=>paintDirectory(box,getWish(),visiblePage,normalize,query,preselected,source);
  const controller={
    model,
    refresh(){
      if(destroyed)return;
      paint();
    },
    getViewState(){
      return {view:box.dataset.directoryView==='products'?'products':'booths',page:box.dataset.directoryPage||'1'};
    },
    /** @param {{view?:string,id?:string,reset?:boolean}} target */
    reveal(target={}){
      if(destroyed)return false;
      const data=box.dataset,input=box.querySelector('[data-directory-search]');
      const {view:targetView='booths',id,reset=false}=target;
      const name=targetView==='products'?'products':'booths',idKey=name==='products'?'productId':'boothId';
      const allCards=model[name]||[],index=allCards.findIndex(item=>String(item[idKey])===String(id));
      if(index<0)return false;
      if(reset){
        data.boothQuery='';data.productQuery='';data.directorySaved='0';data.directoryBoothFilter='';data.directoryBoothLabel='';data.directoryStreetFilter='';
        box.querySelector('button[data-directory-saved]')?.classList.remove('active');
        const streetBar=box.ownerDocument?.querySelector('[data-oe-mount="street-filter"]');
        if(streetBar){streetBar.dataset.street='';streetBar.querySelectorAll('[data-street-pick]').forEach(button=>button.classList.toggle('active',!button.dataset.streetPick))}
        if(input)input.value='';
      }
      const q=reset?'':String((name==='products'?data.productQuery:data.boothQuery)||'');
      const savedOnly=reset?false:data.directorySaved==='1',boothFilter=reset?'':(name==='products'?(data.directoryBoothFilter||''):'');
      const street=reset?'':String(data.directoryStreetFilter||''),perPage=name==='products'?20:16;
      let located=null;
      if(typeof query?.locateDirectoryPage==='function')located=query.locateDirectoryPage(allCards,name,q,savedOnly,boothFilter,getWish(),index,perPage,street);
      else{
        const matchesPage=visiblePage(allCards,name,q,savedOnly,boothFilter,getWish(),1,Math.max(1,allCards.length),street),position=matchesPage.visible.indexOf(index);
        if(position>=0){const pages=Math.max(1,Math.ceil(matchesPage.visible.length/perPage)),page=Math.floor(position/perPage)+1;located={found:true,pages,page,total:matchesPage.visible.length,visible:matchesPage.visible.slice((page-1)*perPage,page*perPage)}}
      }
      if(!located?.found)return false;
      data.directoryView=name;data.directoryPage=String(located.page);if(input)input.value=q;
      paint({view:name,result:located});
      [...grids[name].children].find(card=>String(card.dataset[idKey])===String(id))?.scrollIntoView({behavior:'smooth',block:'center'});
      return true;
    },
    destroy(){
      if(destroyed)return;
      destroyed=true;
      if(controllers.get(box)===controller)controllers.delete(box);
      model=null;source.model=null;source.render=null;source.grids=null;grids=null;controller.model=null;
      try{onDestroy?.()}catch(error){console.warn('[OnlyEvent]',error)}
    }
  };
  controllers.set(box,controller);
  return controller;
}
