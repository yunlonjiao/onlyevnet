/* 报名管理: COS, photographer, volunteer or custom sign-up forms with one public link each. */
import {listSignups,createSignup,updateSignup,deleteSignup,listSignupEntries,setSignupEntryStatus,deleteSignupEntry,signupLink,cloudMediaUrl} from '/studio/publisher.js';
import {exportCsv,SIGNUP_STATUS} from './signup-export.js';
export {exportCsv};
let loadSignupsSerial=0;

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SIGNUP_PRESETS={
  cos:{label:'COS 自由行',title:'COS 自由行报名',intro:'想来现场出 cos 的朋友，填一下信息，主办方会统一安排。',fields:[['昵称 / ID',1],['出的角色 / 作品',1],['联系方式（QQ 或微信）',1],['备注',0,1],['上传图片',0,0,1]]},
  photographer:{label:'摄影师申请',title:'摄影师申请',intro:'填写你的拍摄信息，审核通过后会通知你。',fields:[['昵称 / ID',1],['作品链接 / 主页',1],['擅长的风格',0],['联系方式（QQ 或微信）',1],['备注',0,1],['上传图片',0,0,1]]},
  volunteer:{label:'志愿者申请',title:'志愿者申请',intro:'想来帮忙的朋友，说一下你能来的时间。',fields:[['昵称 / 姓名',1],['能参加的时间段',1],['以前帮忙的经验',0,1],['联系方式（QQ 或微信）',1],['上传图片',0,0,1]]},
  custom:{label:'自定义',title:'报名',intro:'',fields:[['昵称',1],['联系方式',1],['上传图片',0,0,1]]}
};
const toConfig=p=>({title:p.title,intro:p.intro,fields:p.fields.map(([label,required,long,image])=>({label,required:!!required,long:!!long,image:!!image}))});

function signupSummary(form) {
  const label = SIGNUP_PRESETS[form.kind]?.label || '';
  const remaining = form.capacity == null ? '' : '，还可提交 ' + Math.max(0,form.capacity-form.total) + ' 份';
  const {admissionLimit,allowWaitlist}=form.config;
  const approved=form.approved||0;
  const slots=admissionLimit?' / '+admissionLimit+' 人':' 人（不限名额）';
  const full=admissionLimit&&approved>=admissionLimit?(allowWaitlist?'，接受候补':'，已满额'):'';
  return label + ' · 共 ' + form.total + ' 份，待审核 ' + form.pending + remaining+' · 已录取 '+approved+slots+full;
}

// deps: {$, getProject(), cloudIdFor(project), message(text,kind), onCount(n), download(text,name), copy(text)}
export async function loadSignups(deps){
  const serial=++loadSignupsSerial,isCurrent=()=>serial===loadSignupsSerial;
  const {$,getProject,cloudIdFor,message,onCount}=deps,root=$('#signupRoot');
  root.innerHTML='';message('');
  const project=getProject();
  if(!project){message('还没有活动，先去「模板库」新建一个。');return}
  let cid;try{cid=await cloudIdFor(project)}catch(err){if(isCurrent())message(err?.message||'无法连接账号服务，请检查网络后重试。','error');return}
  if(!isCurrent())return;
  const reload=()=>loadSignups(deps);
  const fail=err=>message(err?.message||'没成功，请稍后再试。','error');
  let forms;try{forms=(await listSignups(cid)).forms}catch(err){if(isCurrent())fail(err);return}
  if(!isCurrent())return;
  onCount(forms.reduce((n,f)=>n+f.pending,0));
  root.innerHTML=
    '<section class="settings-card"><h2>新建报名表</h2><div class="signup-new">'+Object.entries(SIGNUP_PRESETS).map(([k,p])=>'<button type="button" class="quiet" data-new="'+k+'">＋ '+p.label+'</button>').join('')+'</div><p>每个报名表有自己的链接，发给对方就能填，不用登录。一个活动最多 8 个。待审核、已通过和已拒绝的记录都计入提交总数，删除记录后才会释放容量。修改内容里可以为填写项开启图片上传。</p></section>'+
    (forms.length?forms.map(f=>
      '<article class="settings-card signup-card" data-id="'+esc(f.id)+'"><div class="signup-head"><div><b>'+esc(f.config.title)+'</b><small>'+esc(signupSummary(f))+'</small></div><label class="signup-open"><input type="checkbox" data-open'+(f.open?' checked':'')+'> 接受报名</label></div>'+
      '<div class="signup-link"><code>'+esc(signupLink(f.token))+'</code><button type="button" class="quiet" data-copy>复制链接</button></div>'+
      '<div class="signup-actions"><button type="button" class="quiet" data-entries>查看报名</button><button type="button" class="quiet" data-edit>修改内容</button><button type="button" class="quiet" data-delete>删除</button></div><div class="signup-detail"></div></article>').join(''):'<p class="collect-empty">还没有报名表。点上面的按钮新建一个。</p>');
  const formById=id=>forms.find(f=>f.id===id);
  root.onchange=async e=>{
    if(!e.target.hasAttribute('data-open'))return;const f=formById(e.target.closest('.signup-card').dataset.id);
    e.target.disabled=true;try{await updateSignup(cid,f.id,{open:e.target.checked,revision:f.revision});if(isCurrent())message(e.target.checked?'已开始接受报名。':'已停止接受报名。','ok')}catch(err){if(isCurrent()){e.target.checked=!e.target.checked;fail(err)}}finally{e.target.disabled=false}
  };
  root.onclick=async e=>{
    const b=e.target.closest('button');if(!b)return;
    try{
      if(b.dataset.new){await createSignup(cid,b.dataset.new,toConfig(SIGNUP_PRESETS[b.dataset.new]));if(isCurrent())reload();return}
      const card=b.closest('.signup-card');if(!card)return;const f=formById(card.dataset.id),detail=card.querySelector('.signup-detail');
      if(b.hasAttribute('data-copy')){deps.copy(signupLink(f.token));message('链接已复制。','ok')}
      else if(b.hasAttribute('data-delete')){if(!confirm('删除这个报名表和里面的全部报名？'))return;await deleteSignup(cid,f.id);if(isCurrent())reload()}
      else if(b.hasAttribute('data-edit'))renderEditor(detail,f);
      else if(b.hasAttribute('data-entries'))await renderEntries(detail,f);
    }catch(err){fail(err)}
  };
  function renderEditor(detail,f){
    const c=structuredClone(f.config);
    const rows=()=>c.fields.map((x,i)=>'<div class="signup-field" data-i="'+i+'"><input class="sf-label" maxlength="30" value="'+esc(x.label)+'" placeholder="填写项名称"><div class="signup-field-options"><label><input type="checkbox" class="sf-req"'+(x.required?' checked':'')+'> 必填</label><label><input type="checkbox" class="sf-long"'+(x.long&&!x.image?' checked':'')+(x.image?' disabled':'')+'> 多行</label><label><input type="checkbox" class="sf-image"'+(x.image?' checked':'')+'> 图片</label></div><button type="button" class="quiet" data-rm="'+i+'" aria-label="删除这一项">×</button></div>').join('');
    detail.innerHTML='<div class="signup-edit"><label>标题<input class="sf-title" maxlength="40" value="'+esc(c.title)+'"></label><label>说明<textarea class="sf-intro" rows="2" maxlength="200">'+esc(c.intro)+'</textarea></label>'+
      '<label>录取名额（留空不限）<input class="sf-limit" type="number" min="1" max="'+f.capacity+'" value="'+(c.admissionLimit??'')+'"></label>'+
      '<label><input class="sf-waitlist" type="checkbox"'+(c.allowWaitlist?' checked':'')+'> 满额后接受候补（仍需手动审核）</label>'+
      '<div class="sf-rows">'+rows()+'</div><div class="signup-actions"><button type="button" class="quiet" data-addfield>＋ 添加填写项</button><button type="button" class="quiet" data-addimage>＋ 添加图片上传项</button><button type="button" class="primary" data-saveform>保存</button></div></div>';
    detail.onchange=ev=>{
      if(!ev.target.classList.contains('sf-image'))return;
      const row=ev.target.closest('.signup-field'),long=row.querySelector('.sf-long');
      long.disabled=ev.target.checked;if(ev.target.checked)long.checked=false;
    };
    detail.onclick=async ev=>{
      const bt=ev.target.closest('button');if(!bt)return;
      const read=()=>{c.title=detail.querySelector('.sf-title').value;c.intro=detail.querySelector('.sf-intro').value;c.fields=[...detail.querySelectorAll('.signup-field')].map(r=>{const prev=c.fields[Number(r.dataset.i)],image=r.querySelector('.sf-image').checked;return {key:prev?.key??null,label:r.querySelector('.sf-label').value,required:r.querySelector('.sf-req').checked,long:image?false:r.querySelector('.sf-long').checked,image}})};
      if(bt.dataset.rm!==undefined){read();c.fields.splice(Number(bt.dataset.rm),1);detail.querySelector('.sf-rows').innerHTML=rows()}
      else if(bt.hasAttribute('data-addfield')){read();if(c.fields.length>=8){message('一个报名表最多 8 个填写项。','error');return}c.fields.push({label:'',required:false,long:false});detail.querySelector('.sf-rows').innerHTML=rows()}
      else if(bt.hasAttribute('data-addimage')){read();if(c.fields.length>=8){message('一个报名表最多 8 个填写项。','error');return}c.fields.push({label:'上传图片',required:false,long:false,image:true});detail.querySelector('.sf-rows').innerHTML=rows()}
      else if(bt.hasAttribute('data-saveform')){
        const limit=detail.querySelector('.sf-limit');
        if(!limit.reportValidity())return;
        read();
        c.admissionLimit=limit.value===''?null:limit.valueAsNumber;
        c.allowWaitlist=detail.querySelector('.sf-waitlist').checked;
        try{await updateSignup(cid,f.id,{config:c,revision:f.revision});message('已保存。已提交的报名保留当时的填写项。','ok');reload()}catch(err){fail(err)}}
    };
  }
  async function renderEntries(detail,f,page=1){
    const {entries}=await listSignupEntries(cid,f.id);
    if(!isCurrent())return;
    f.total=entries.length;
    f.approved=entries.filter(entry=>entry.status==='approved').length;
    f.pending=entries.filter(entry=>entry.status==='pending').length;
    detail.closest('.signup-card').querySelector('.signup-head small').textContent=signupSummary(f);
    onCount(forms.reduce((count,form)=>count+form.pending,0));
    if(!entries.length){detail.innerHTML='<p class="collect-empty">还没有人报名。</p>';return}
    const perPage=20,totalPages=Math.max(1,Math.ceil(entries.length/perPage)),current=Math.min(Math.max(1,Number(page)||1),totalPages),shown=entries.slice((current-1)*perPage,current*perPage);
    const pager=totalPages>1?'<div class="signup-pager"><button type="button" class="quiet" data-entry-page="'+(current-1)+'" '+(current===1?'disabled':'')+'>上一页</button><span>第 '+current+' / '+totalPages+' 页 · 共 '+entries.length+' 份</span><button type="button" class="quiet" data-entry-page="'+(current+1)+'" '+(current===totalPages?'disabled':'')+'>下一页</button></div>':'';
    const answerValue=a=>{
      const value=String(a.value??'');
      if(/^\/media\/uploads\/signup\/[a-zA-Z0-9_./-]+$/.test(value)){
        const src=cloudMediaUrl(value);
        return '<a class="signup-answer-image" href="'+esc(src)+'" target="_blank" rel="noopener"><img src="'+esc(src)+'" alt="'+esc(a.label||'上传图片')+'" loading="lazy"></a>';
      }
      return esc(value||'—');
    };
    detail.innerHTML='<div class="signup-actions"><button type="button" class="quiet" data-export>导出名单</button><span class="signup-entry-count">共 '+entries.length+' 份</span></div>'+pager+shown.map(en=>
      '<div class="signup-entry is-'+en.status+'" data-eid="'+esc(en.id)+'"><div class="signup-answers">'+en.answers.map(a=>'<span><small>'+esc(a.label)+'</small>'+answerValue(a)+'</span>').join('')+'</div><div class="signup-actions"><em>'+(SIGNUP_STATUS[en.status]||en.status)+(en.waitlisted?(en.status==='pending'?' · 候补':' · 原候补'):'')+'</em>'+
      (en.status!=='approved'?'<button type="button" class="quiet" data-st="approved">通过</button>':'')+(en.status!=='rejected'?'<button type="button" class="quiet" data-st="rejected">拒绝</button>':'')+
      (en.status==='approved'?'<button type="button" class="quiet" data-st="cancelled">取消录取</button>':'')+'<button type="button" class="quiet" data-del>删除</button></div></div>').join('')+pager;
    detail.onclick=async ev=>{
      const bt=ev.target.closest('button');if(!bt)return;
      try{
        if(bt.hasAttribute('data-export')){deps.download(exportCsv(f,entries),(f.config.title||'报名')+'.csv');return}
        if(bt.hasAttribute('data-entry-page')){await renderEntries(detail,f,Number(bt.dataset.entryPage));return}
        const eid=bt.closest('.signup-entry').dataset.eid;
        if(bt.dataset.st)await setSignupEntryStatus(cid,f.id,eid,bt.dataset.st);
        else if(bt.hasAttribute('data-del')){if(!confirm('删除这条报名？'))return;await deleteSignupEntry(cid,f.id,eid)}
        else return;
        if(!isCurrent())return;
        await renderEntries(detail,f,current);
      }catch(err){fail(err)}
    };
  }
}
