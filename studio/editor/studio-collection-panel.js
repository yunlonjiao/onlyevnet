import {replaceStateCommand} from '../shared/project-commands.js';
import {revealDirectoryCommand} from '../shared/editor-messages.js';
import {contentThumb} from './studio-content-thumb.js';
import {presetEntriesForState} from './studio-preset-entries.js';
import {renderStudioCollectionRows} from './studio-collections.js';
import {hidesGuideTraffic} from '../templates/editor-policy.js';
import {sidebarSearchHtml} from './studio-search-field.js';
import {editorContractFor} from './studio-template-editor.js';
import {parseCatalogCsv,confirmCsvPreview,templateCsv} from '../shared/csv-import.js';
import {boothProductRows} from './studio-collection.js';
import {boothProductsHtml,catalogCsvHtml} from './studio-booth-products-html.js';

export function createCollectionPanel({ $, getState, contentManagerMeta, collectionArray, setInspector, setPageContentActive, esc, openItemInspector, openProductInspector, checkpoint, uid, save, send, GUIDE_PRESETS, PARTICIPATION_PRESETS, setLast, syncContentCounts, syncModuleControls, mutateItem, moveBoothProduct, openNewItemDraft }){
let productBoothId='';
function addPresetItem(collection,key){
 checkpoint();
 const arr=collectionArray(collection);if(!Array.isArray(arr))return;
 const source=collection==='guide'?GUIDE_PRESETS[key]:PARTICIPATION_PRESETS[key];
 if(!source)return;
 const extra=collection==='participation'?(()=>{
  const rawMeta=String(source.meta||'').trim(),parts=rawMeta.split(/\s*·\s*/).filter(Boolean);
  return {
   detail:source.detail||source.text||'',
   rules:source.rules||'',
   requirements:source.requirements||'',
   signingRules:source.signingRules||'',
   setlist:source.setlist||'',
   participationMode:source.participationMode||'自由参加',
   activityType:source.activityType||'general',
   activityLocation:source.activityLocation||'',
   availabilityNote:source.availabilityNote||'',
   image:'',guestIds:[],
   category:source.category||({stage:'舞台',guest:'嘉宾互动',signing:'签售',live:'Live',randomDance:'随机舞蹈',cosplay:'COS',itasha:'痛车',stamp:'集章',photo:'合影',game:'互动游戏',support:'应援专区'}[source.preset]||'其他'),
   area:source.area||(parts.length>1?parts[0]:'活动区域'),
   meta:parts.length>1?parts.slice(1).join(' · '):rawMeta
  };
 })():{};
 arr.push({id:uid(collection==='guide'?'gd':'pa'),...structuredClone(source),...extra});
 save();send(replaceStateCommand(getState()));
 openCollectionManager(collection,arr.length-1);
}
function downloadCsvTemplate(kind){
 const names={booths:'onlyevent-摊位导入模板.csv',products:'onlyevent-制品导入模板.csv'};
 const url=URL.createObjectURL(new Blob([templateCsv(kind)],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=names[kind];a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function bindCsvTools(panel,kind,applyRows){
 const input=panel.querySelector('[data-csv-file="'+kind+'"]');
 panel.querySelector('[data-csv-template="'+kind+'"]')?.addEventListener('click',()=>downloadCsvTemplate(kind));
 panel.querySelector('[data-csv-import="'+kind+'"]')?.addEventListener('click',()=>input?.click());
 input?.addEventListener('change',async()=>{
  const file=input.files?.[0];if(!file)return;
  try{
   const parsed=parseCatalogCsv(kind,await file.text());
   if(!confirmCsvPreview(kind,parsed))return;
   applyRows(parsed.rows);
  }catch(err){alert('无法读取 CSV：'+err.message)}
  finally{input.value=''}
 });
}
function renderProductsPanel(selectedIndex,inspect,state){
 const panel=$('#contentListPanel'),editor=editorContractFor(state.templateId);
 if(!panel||(editor.hiddenCollections||[]).includes('booths'))return;
 const booths=state.booths||[],allRows=boothProductRows(state);
 if(selectedIndex>=0&&allRows[selectedIndex])productBoothId=allRows[selectedIndex].booth.id;
 if(!booths.some(booth=>booth.id===productBoothId))productBoothId=booths[0]?.id||'';
 const rows=allRows.filter(row=>row.booth.id===productBoothId);
 const selected=selectedIndex>=0?allRows[selectedIndex]:null;
 const selectedRow=selected&&selected.booth.id===productBoothId?rows.indexOf(selected):-1;
 setPageContentActive({collection:'products'});
 panel.innerHTML=boothProductsHtml({booths,rows,selectedIndex:selectedRow,boothId:productBoothId},esc);
 panel.querySelector('[data-product-booth-select]')?.addEventListener('change',event=>{
  if(booths.some(booth=>booth.id===event.target.value)){productBoothId=event.target.value;renderProductsPanel(-1,true,getState());}
 });
 panel.querySelectorAll('[data-product-open]').forEach(button=>button.addEventListener('click',()=>{
  const index=Number(button.dataset.productOpen),row=rows[index];if(!row)return;
  productBoothId=row.booth.id;
  const globalIndex=allRows.indexOf(row);if(globalIndex>=0)openCollectionManager('products',globalIndex,true);
 }));
 panel.querySelectorAll('[data-product-move]').forEach(button=>button.addEventListener('click',()=>{
  const [boothIndex,productIndex]=button.dataset.productMove.split(':').map(Number);
  moveBoothProduct(boothIndex,productIndex,Number(button.dataset.dir));
 }));
 panel.querySelector('[data-product-add]')?.addEventListener('click',()=>{
   Promise.resolve(openNewItemDraft('products')).then(draft=>{
     if(!draft){openCollectionManager('products',-1);return;}
     const current=getState(),target=(current.booths||[]).find(booth=>booth.id===productBoothId);if(!target)return;
     checkpoint();target.products??=[];const productId=uid('p');
     target.products.push({id:productId,name:draft.value,tag:'',price:'',note:'',image:''});
     save();send(replaceStateCommand(getState()));
     const index=boothProductRows(getState()).findIndex(row=>row.product.id===productId);
     if(index>=0)openCollectionManager('products',index,true);
   });
  });
 bindCsvTools(panel,'products',added=>{
  const current=getState(),target=(current.booths||[]).find(booth=>booth.id===productBoothId);if(!target)return;
  checkpoint();target.products??=[];
  const ids=added.map(row=>{const productId=uid('p');target.products.push({id:productId,name:row.name,tag:row.tag||'',price:row.price||'',note:row.note||'',image:''});return productId});
  save();send(replaceStateCommand(getState()));
  const rowsNow=boothProductRows(getState()),first=rowsNow.findIndex(row=>row.product.id===ids[0]);
  openCollectionManager('products',first>=0?first:-1,true);
 });
 if(inspect&&selectedIndex>=0&&allRows[selectedIndex])openProductInspector(allRows[selectedIndex].boothIndex,allRows[selectedIndex].productIndex);
 if(inspect&&selectedIndex<0)setInspector('内容','制品','<div class="inspector-note">选择左侧条目开始编辑</div>');
}
function openProductsManager(boothIndex=-1,productIndex=-1,inspect=false){
 const state=getState(),rows=boothProductRows(state),booth=boothIndex>=0?state.booths?.[boothIndex]:null;
 if(booth){
  productBoothId=booth.id;
  if(productIndex>=0){
   const index=rows.findIndex(row=>row.boothIndex===boothIndex&&row.productIndex===productIndex);
   if(index>=0){openCollectionManager('products',index,inspect);return}
  }
 }
 openCollectionManager('products',-1,inspect);
}
function openCollectionManager(collection,selectedIndex=-1,inspect=true){
 const state=getState();
  try{document.dispatchEvent(new CustomEvent('oe-mobile-nested-manager'))}catch(e){console.warn('[OnlyEvent]',e)}
  setLast(collection,selectedIndex);
  if(collection==='products'){renderProductsPanel(selectedIndex,inspect,state);return}
  if(selectedIndex<0){const m=contentManagerMeta[collection];if(m)try{setInspector('内容',m.title,'<div class="inspector-note">选择左侧条目开始编辑</div>')}catch(e){console.warn('[OnlyEvent]',e)}}
 const presetEntriesFor=key=>presetEntriesForState(key,state.templateId,GUIDE_PRESETS,PARTICIPATION_PRESETS);
 const editor=editorContractFor(state.templateId);
 if((editor.hiddenCollections||[]).includes(collection))return;
 const meta=contentManagerMeta[collection],arr=collectionArray(collection),panel=$('#contentListPanel');if(!meta||!Array.isArray(arr)||!panel)return;
 /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-content-manager]')).forEach(x=>x.classList.toggle('active',x.dataset.contentManager===collection));
 setPageContentActive({collection});
  const hideTraffic=collection==='guide'&&hidesGuideTraffic(state.templateId);
  const rows=renderStudioCollectionRows(arr,{escape:esc,selected:selectedIndex,item:meta.item,thumbnail:item=>contentThumb(collection,item,state.templateId)});
 const guideEntries=presetEntriesFor('guide').filter(([key])=>!(hideTraffic&&key==='traffic'));
 const guidePresets=collection==='guide'?'<div class="preset-add"><span>常用预设</span><div>'+guideEntries.map(([key,x])=>'<button type="button" data-add-preset="'+key+'">'+esc(x.title)+'</button>').join('')+'</div></div>':'';
 const activityPresets=collection==='participation'?'<div class="preset-add"><span>常用活动</span><div>'+presetEntriesFor('participation').map(([key,x])=>'<button type="button" data-add-preset="'+key+'">'+esc(x.title)+'</button>').join('')+'</div></div>':'';
 const addLabel=collection==='guide'?'＋ 添加自定义指南':collection==='participation'?'＋ 添加自定义活动':'＋ 添加'+meta.title;
 const addButton=(editor.hideAddCollections||[]).includes(collection)?'':'<button type="button" class="sidebar-content-add" data-sidebar-content-add>'+addLabel+'</button>';
 panel.innerHTML='<div class="sidebar-content-head"><div><b>'+esc(meta.title)+'</b><span>'+(hideTraffic?arr.filter(x=>x.preset!=='traffic').length:arr.length)+' 项</span></div>'+(arr.length>6?sidebarSearchHtml(collection==='booths'?'搜索社团，或制品名称 / Tag':'搜索'+meta.title,esc):'')+'</div>'+guidePresets+activityPresets+'<div class="sidebar-content-rows">'+(rows||'<div class="sidebar-content-empty">'+esc(meta.empty)+'</div>')+'</div>'+addButton;
 if(hideTraffic)panel.querySelectorAll('[data-open-item]').forEach(btn=>{const i=Number(btn.dataset.openItem);if(arr[i]?.preset==='traffic')btn.remove()});
 panel.querySelectorAll('[data-open-item]').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.openItem);panel.querySelectorAll('[data-open-item]').forEach(x=>x.classList.toggle('active',x===btn));if(collection==='booths'){const id=arr[i]?.id;if(id!==undefined)send(revealDirectoryCommand('booths',id));}openItemInspector(collection,i)});
 panel.querySelectorAll('[data-add-preset]').forEach(btn=>btn.onclick=()=>addPresetItem(collection,btn.dataset.addPreset));
 panel.querySelector('[data-sidebar-content-add]')?.addEventListener('click',()=>mutateItem(collection,arr.length-1,'add'));
 if(collection==='booths'){
  panel.insertAdjacentHTML('beforeend',catalogCsvHtml('booths'));
  bindCsvTools(panel,'booths',rows=>{
   checkpoint();
   const added=rows.map(r=>({id:uid('b'),no:r.no||'',name:r.name,logo:'',street:r.street||'',type:r.type||'',intro:r.intro||'',products:[]}));
   arr.push(...added);save();send(replaceStateCommand(getState()));openCollectionManager('booths',arr.length-added.length,true);
  });
 }
 panel.querySelector('[data-sidebar-content-search]')?.addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();panel.querySelectorAll('[data-open-item]').forEach(row=>row.hidden=!!q&&!String(row.dataset.search||'').includes(q))});if(inspect&&selectedIndex>=0)openItemInspector(collection,selectedIndex);
}

  return {openCollectionManager,openProductsManager,addPresetItem};
}
