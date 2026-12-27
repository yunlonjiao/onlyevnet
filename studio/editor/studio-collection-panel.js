import {patchFieldCommand,replaceStateCommand} from '../shared/project-commands.js';
import {revealDirectoryCommand} from '../shared/editor-messages.js';
import {contentThumb} from './studio-content-thumb.js';
import {presetEntriesForState} from './studio-preset-entries.js';
import {renderStudioCollectionRows} from './studio-collections.js';
import {usesCatalogueGuide} from '../templates/editor-policy.js';
import {sidebarSearchHtml} from './studio-search-field.js';
import {editorContractFor} from './studio-template-editor.js';
import {parseCatalogCsv,confirmCsvPreview,templateCsv} from '../shared/csv-import.js';

export function createCollectionPanel({ $, getState, contentManagerMeta, collectionArray, setInspector, setPageContentActive, esc, openItemInspector, checkpoint, uid, save, send, GUIDE_PRESETS, PARTICIPATION_PRESETS, setLast, syncContentCounts, syncModuleControls, mutateItem }){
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

function openCollectionManager(collection,selectedIndex=-1,inspect=true){
 const state=getState();
  try{document.dispatchEvent(new CustomEvent('oe-mobile-nested-manager'))}catch(e){console.warn('[OnlyEvent]',e)}
  setLast(collection,selectedIndex);
  if(selectedIndex<0){const m=contentManagerMeta[collection];if(m)try{setInspector('内容',m.title,'<div class="inspector-note">选择左侧条目开始编辑</div>')}catch(e){console.warn('[OnlyEvent]',e)}}
 const presetEntriesFor=key=>presetEntriesForState(key,state.templateId,GUIDE_PRESETS,PARTICIPATION_PRESETS);
 const editor=editorContractFor(state.templateId);
 if((editor.hiddenCollections||[]).includes(collection))return;
 const meta=contentManagerMeta[collection],arr=collectionArray(collection),panel=$('#contentListPanel');if(!meta||!Array.isArray(arr)||!panel)return;
 /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-content-manager]')).forEach(x=>x.classList.toggle('active',x.dataset.contentManager===collection));
 setPageContentActive({collection});
 const hideTraffic=collection==='guide'&&usesCatalogueGuide(state.templateId);
 const rows=renderStudioCollectionRows(arr,{escape:esc,selected:selectedIndex,item:meta.item,thumbnail:item=>contentThumb(collection,item)});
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
  const csvTools=document.createElement('div');csvTools.className='sidebar-content-add';csvTools.style.cssText='display:flex;gap:6px;padding:6px 0;background:transparent;border:0';
  csvTools.innerHTML='<button type="button" class="ghost" data-csv-import>批量导入摊位 CSV</button><button type="button" class="ghost" data-csv-template>下载模板</button><input type="file" accept=".csv,text/csv" hidden>';
  panel.append(csvTools);const fileInput=csvTools.querySelector('input');
  csvTools.querySelector('[data-csv-template]').onclick=()=>{const url=URL.createObjectURL(new Blob([templateCsv('booths')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='onlyevent-摊位导入模板.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  csvTools.querySelector('[data-csv-import]').onclick=()=>fileInput.click();
  fileInput.onchange=async()=>{const file=fileInput.files?.[0];if(!file)return;try{const parsed=parseCatalogCsv('booths',await file.text());if(!confirmCsvPreview('booths',parsed))return;checkpoint();const added=parsed.rows.map(r=>({id:uid('b'),no:r.no||'',name:r.name,logo:'',street:r.street||'',type:r.type||'',intro:r.intro||'',products:[]}));arr.push(...added);save();send(replaceStateCommand(getState()));openCollectionManager('booths',arr.length-added.length,true)}catch(err){alert('无法读取 CSV：'+err.message)}finally{fileInput.value=''}};
 }
 panel.querySelector('[data-sidebar-content-search]')?.addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();panel.querySelectorAll('[data-open-item]').forEach(row=>row.hidden=!!q&&!String(row.dataset.search||'').includes(q))});if(inspect&&selectedIndex>=0)openItemInspector(collection,selectedIndex);
}

  return {openCollectionManager, addPresetItem};
}
