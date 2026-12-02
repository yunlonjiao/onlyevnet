import {streetGroups} from '/v8/renderer/street-spotlight.js';
import {mediaFieldHtml} from './media-field-html.js';
import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';

export function streetSummaries(state){
  const groups=streetGroups(state);
  const map=new Map(groups.map((g)=>[String(g.name||''),g]));
  (state.streets||[]).forEach((s)=>{
    const name=String(s?.name||'').trim();
    if(name&&!map.has(name))map.set(name,{name,booths:[],count:0,from:'',to:''});
  });
  return [...map.values()];
}

export function streetListHtml(state,escapeHtml){
  const rows=streetSummaries(state).map((g)=>{
    const range=[g.from,g.to].filter(Boolean).join('–');
    return '<button type="button" class="street-list-row" data-street-open="'+escapeHtml(g.name)+'">'+
      '<span class="street-list-icon" aria-hidden="true">街</span>'+
      '<span class="street-list-copy"><b>'+escapeHtml(g.name)+'</b><small>'+escapeHtml(range?range+' · '+g.count+' 个社团':g.count+' 个社团')+'</small></span>'+
      '<span class="street-list-arrow" aria-hidden="true">›</span></button>';
  }).join('');
  return '<div class="entry-animation-inspector street-list-view">'+
    '<button type="button" class="street-add" id="addStreetBtn">＋ 添加街道</button>'+
    '<div class="street-list">'+(rows||'<div class="sidebar-content-empty">还没有街道，点击上方按钮添加。</div>')+'</div></div>';
}

function boothStreetName(booth){
  const raw=String(booth?.street||'').trim();
  if(raw)return raw;
  const letter=(String(booth?.no||'').trim().match(/^[A-Za-z]/)||[])[0];
  return letter?letter.toUpperCase()+' 区':'未分街道';
}

export function streetDetailHtml(state,escapeHtml,name){
  const group=streetSummaries(state).find((g)=>String(g.name||'')===name)||{name,count:0,from:'',to:''};
  const images=new Map((state.streets||[]).map((s)=>[String(s.name||''),String(s.image||'')]));
  const img=images.get(name)||'';
  const range=[group.from,group.to].filter(Boolean).join('–');
  const booths=Array.isArray(state.booths)?state.booths:[];
  const members=booths.filter((b)=>boothStreetName(b)===name);
  const candidates=booths.filter((b)=>boothStreetName(b)!==name);
  const memberChips=members.map((b)=>'<span class="street-member-chip">'+escapeHtml([b.no,b.name].filter(Boolean).join(' · ')||'未命名社团')+'</span>').join('');
  const options=candidates.map((b)=>'<option value="'+escapeHtml(String(b.id||''))+'">'+escapeHtml([b.no,b.name].filter(Boolean).join(' · ')||'未命名社团')+'</option>').join('');
  const rename=fieldsBlock([fieldRow(escapeHtml(range||'未分配号段')+' · '+group.count+' 个社团','<input data-street-rename="'+escapeHtml(name)+'" value="'+escapeHtml(name)+'">')]);
  const add=candidates.length
    ?fieldsBlock([fieldRow('添加社团','<select data-street-add-booth><option value="">选择社团加入本街道</option>'+options+'</select>')])
    :'<p class="inspector-note">全部社团都已在本街道。</p>';
  return '<div class="entry-animation-inspector street-detail-view">'+
    '<button type="button" class="street-back" data-street-back>← 街道列表</button>'+
    rename+
    '<div class="item-media street-members"><span>街道社团（'+members.length+'）</span><div class="street-member-chips">'+(memberChips||'<span class="street-member-empty">还没有社团</span>')+'</div></div>'+
    add+
    mediaFieldHtml({label:'街道宣传图',src:img,upload:'data-street-image="'+escapeHtml(name)+'"',remove:'data-street-image-remove="'+escapeHtml(name)+'"'})+
    '<div class="item-actions"><button type="button" class="danger" data-street-delete="'+escapeHtml(name)+'">删除街道</button></div></div>';
}
