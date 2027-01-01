import {createStudioHistory} from './studio-history.js';
import {createHistoryUi} from './studio-history-ui.js';

// Record selection when the panel opens, before a mutation can reorder its rows.
export function bindHistoryRestore({
  undo,redo,getState,replace,renderCustomPageRows,getPage,customPageByKey,
  setStudioPage,renderPageContentNav,collectionArray,openCollectionManager,openFieldInspector,openImageInspector,currentImageInspectorPath
}){
  const history=createStudioHistory({limit:80,onChange:()=>ui.sync()});
  const ui=createHistoryUi(history,undo,redo);
  ui.sync();
  let selection;
  function select(collection,index){
    const id=index>=0?collectionArray(collection)?.[index]?.id:null;
    selection={page:getPage(),collection,index,id};
  }
  function restore(next){
    if(!next)return;
    const previous=selection;
    const fieldPath=document.querySelector('#fieldInput')?.dataset.path;
    replace(next);
    const state=getState();
    document.querySelectorAll('#inspector [data-sync-path]').forEach(el=>{
      if(!('value' in el))return;
      const value=String(el.dataset.syncPath||'').split('.').reduce((o,k)=>o?.[/^\d+$/.test(k)?Number(k):k],state);
      if(el.type==='checkbox')el.checked=!!value;
      else el.value=value==null?'':String(value);
    });
    renderCustomPageRows();
    if(fieldPath){openFieldInspector(fieldPath);return;}
    if(document.querySelector('#inspector [data-hero-image]')){openFieldInspector('heroImage');return;}
    if(document.querySelector('#inspector #replaceImage')&&currentImageInspectorPath?.()){
      openImageInspector(currentImageInspectorPath());
      return;
    }
    const page=getPage();
    if(page.startsWith('custom-')){
      if(!customPageByKey(page))setStudioPage('home');
      else renderPageContentNav(page,{openDefault:false});
      return;
    }
    if(!previous||previous.page!==page)return;
    const {collection,index,id}=previous;
    const rows=collectionArray(collection);
    if(!Array.isArray(rows))return;
    const target=id==null||id===''?index:rows.findIndex(row=>row?.id===id);
    // Opening a selected row already opens its inspector.
    openCollectionManager(collection,target>=0&&target<rows.length?target:-1);
  }
  undo.onclick=()=>restore(history.undo(getState()));
  redo.onclick=()=>restore(history.redo(getState()));
  return {select,checkpoint:()=>ui.checkpoint(getState()),clear(){selection=undefined}};
}
