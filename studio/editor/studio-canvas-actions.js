import {customPageKey} from './studio-page-label.js';

export function createCanvasActions({
  $,inspector,getPage,setWorkspace,syncStudioPageUI,renderPageContentNav,showInspectorEmpty,
  syncCanvasSelection,checkpoint,setDeep,openFieldInspector,openBannerInspector,openImageInspector,
  bannerOnly,openCustomPageSettings,openCustomPageItemsManager,openCustomPageItemInspector,
  collectionStudioPage,openCollectionManager,openProductInspector,openProductCollection,clearSelection
}){
  let focused=false;
  function navigate(page){
    setWorkspace('pages');
    syncStudioPageUI(page,{openContent:false});
    renderPageContentNav(getPage(),{openDefault:false});
  }
  function selectPath(path){
    document.querySelectorAll('[data-content-manager]').forEach(x=>x.classList.remove('active'));
    syncCanvasSelection(path);
    clearSelection();
  }
  return {
    onPageNavigated(page){
      if(getPage()==='animation'||page===getPage())return;
      setWorkspace('pages');
      syncStudioPageUI(page,{openContent:true});
      showInspectorEmpty();
    },
    onSelectField(path){
      selectPath(path);
      focused=false;
      openFieldInspector(path);
      if($('#mNativeApp'))document.dispatchEvent(new CustomEvent('oe-mobile-open-fields'));
    },
    onFieldFocus(){
      if(!focused)checkpoint();
      focused=true;
    },
    onFieldChange(path,value){
      // projectStore.set already saves and sends the preview patch.
      setDeep(path,value);
      const field=$('#fieldInput');
      if(field?.dataset.path===path)field.value=value;
      const linked=inspector.querySelector('[data-sync-path="'+CSS.escape(path)+'"]');
      if(linked)linked.value=value;
    },
    onSelectImage(path){
      selectPath(path);
      if(bannerOnly&&/^(?:heroImage|mobileHeroImage)$/.test(path))openBannerInspector();
      else openImageInspector(path);
    },
    onCustomPage(id){
      navigate(customPageKey(id));
      openCustomPageSettings(id);
    },
    onCustomItem(id,index){
      navigate(customPageKey(id));
      $('#pageContentNav')?.querySelector('[data-custom-page-nav="items"]')?.classList.add('active');
      openCustomPageItemsManager(id,index);
      openCustomPageItemInspector(id,index);
    },
    onCollection(collection){
      navigate(collectionStudioPage(collection));
      openCollectionManager(collection);
      showInspectorEmpty();
    },
    onItem(collection,index){
      navigate(collectionStudioPage(collection));
      openCollectionManager(collection,index);
    },
    onProduct(booth,product,focusImage){
      if(!Number.isInteger(booth)||!Number.isInteger(product))return;
      navigate(collectionStudioPage('products'));
      openProductCollection(booth,product);
      openProductInspector(booth,product,{focusImage});
    }
  };
}
