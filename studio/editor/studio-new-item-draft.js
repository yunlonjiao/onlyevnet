import {fieldRow, fieldsBlock} from './inspectors/primitives.js';

export const newItemDraftSpecs={
  ribbonItems:{field:'text',label:'公告内容',placeholder:'例如：本周六 10:00 开场'},
  explore:{field:'label',label:'入口名称',placeholder:'例如：看看同人区'},
  tickets:{field:'name',label:'票种名称',placeholder:'例如：早鸟票 / 一日通票'},
  guide:{field:'title',label:'内容标题',placeholder:'例如：入场须知'},
  guests:{field:'name',label:'嘉宾姓名 / 团体名称',placeholder:'例如：星野社团、嘉宾老师'},
  booths:{field:'name',label:'社团名称',placeholder:'例如：星海同好会'},
  updates:{field:'title',label:'公告标题',placeholder:'例如：嘉宾阵容公开'},
  participation:{field:'title',label:'现场企划标题',placeholder:'例如：同人签售 / 舞台互动'},
  schedule:{field:'title',label:'活动日程标题',placeholder:'例如：开幕式 / 舞台演出'},
  socialLinks:{field:'label',label:'社群名称',placeholder:'例如：官方交流群'},
  sponsors:{field:'name',label:'赞助名称',placeholder:'例如：星海工作室'},
  products:{field:'name',label:'制品名称',placeholder:'例如：纪念徽章 / 设定集'}
};

export function createNewItemDraft({inspector,setInspector,esc,contentManagerMeta,collectionMeta}){
  let pending=null;
  function open(collection){
    const spec=newItemDraftSpecs[collection];
    if(!spec)return Promise.resolve(null);
    return new Promise(resolve=>{
      pending={resolve};
      const kind=contentManagerMeta[collection]?.title||collectionMeta[collection]?.title||'条目';
      setInspector('新建',kind+' · 新建草稿',fieldsBlock([
        fieldRow(spec.label,'<input id="newItemDraftName" autocomplete="off" placeholder="'+esc(spec.placeholder)+'" aria-describedby="newItemDraftNote">')
      ])+'<p class="new-item-draft-note" id="newItemDraftNote">填写内容后才会创建正式条目；示例文字只是提示，不会保存。取消不会留下空记录。</p><p class="new-item-draft-error" id="newItemDraftError" role="alert" hidden>请先填写'+esc(spec.label)+'。</p><div class="item-actions new-item-draft-actions"><button type="button" id="newItemDraftCancel" class="ghost">取消</button><button type="button" id="newItemDraftConfirm">创建</button></div>');
      const input=inspector.querySelector('#newItemDraftName');
      const error=inspector.querySelector('#newItemDraftError');
      const finish=value=>{
        if(!pending)return;
        const p=pending;pending=null;
        p.resolve(value===null?null:{field:spec.field,value});
      };
      const submit=()=>{
        const value=String(input?.value||'').trim();
        if(!value){if(error)error.hidden=false;input?.focus();return}
        finish(value);
      };
      inspector.querySelector('#newItemDraftConfirm')?.addEventListener('click',submit);
      inspector.querySelector('#newItemDraftCancel')?.addEventListener('click',()=>finish(null));
      input?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit()}else if(e.key==='Escape'){e.preventDefault();finish(null)}});
      input?.addEventListener('input',()=>{if(error&&String(input.value||'').trim())error.hidden=true});
      requestAnimationFrame(()=>input?.focus({preventScroll:true}));
    });
  }
  return {open};
}
