import {uploadPublicFormImage} from '/studio/shared/public-form-image.js';
(()=>{
  const $=s=>document.querySelector(s),token=(location.search.match(/[?&]t=([a-f0-9]{20})/)||[])[1]||'';
  const api='/api/signup/'+token;
  const show=(title,text)=>{$('#signupForm').hidden=true;$('#stateBox').hidden=false;$('#stateTitle').textContent=title;$('#stateText').textContent=text||''};
  const msg=(text,kind='')=>{const el=$('#formMsg');el.textContent=text;el.className='msg '+kind};
  let info=null,requestKey='';
  const uploadedImages=new Map(),selectedImages=new Map();
  const freshRequestKey=()=>'signup-'+crypto.randomUUID();
  async function load(){
    if(!token){show('链接不完整','请向主办方重新要一份报名链接。');return}
    let res,data={};
    try{res=await fetch(api);data=await res.json().catch(()=>({}))}catch{show('暂时连不上报名服务','请检查网络后刷新页面重试。');return}
    if(!res.ok||!data?.ok){
      if(res.status===404)show('这个报名链接无效','请向主办方确认链接是否正确。');
      else if(res.status===429)show('访问过于频繁','请稍后刷新页面重试。');
      else if(res.status>=500)show('报名服务暂时不可用','请稍后刷新页面重试。');
      else show('暂时无法打开报名表',data?.error||'请稍后再刷新页面重试。');
      return;
    }
    info=data;
    document.title=data.title+' · '+data.eventName;
    if(!data.open){show('报名已关闭','这个报名表现在不接受新的报名。');return}
    if(data.capacityFull){show('报名表已达到提交上限','请联系主办方。');return}
    if(data.admissionFull&&!data.allowWaitlist){show('录取名额已满','目前不接受候补报名。');return}
    $('#eventName').textContent=data.eventName||'';$('#formTitle').textContent=data.title;$('#formIntro').textContent=data.intro||'';
    if(data.admissionFull){
      $('#formIntro').textContent+=' 录取名额已满，目前仅接受候补，需主办方审核。';
      $('#submitBtn').textContent='提交候补报名';
    }
    if(!Array.isArray(data.fields))return show('暂时无法打开报名表','请稍后刷新页面重试。');
    const box=$('#fields');box.innerHTML='';uploadedImages.clear();selectedImages.clear();
    data.fields.forEach(f=>{
      const label=document.createElement('label');label.className=f.image?'signup-image-field':'';
      label.append(f.label+' ');
      const required=document.createElement('small');required.textContent=f.required?'（必填）':'';label.appendChild(required);
      if(f.image){
        const pick=document.createElement('span');pick.className='signup-image-pick';
        const preview=document.createElement('span');preview.className='signup-image-preview';preview.textContent='未选择图片';
        const copy=document.createElement('span');copy.className='signup-image-copy';
        const name=document.createElement('b');name.textContent='选择图片';
        const hint=document.createElement('small');hint.textContent='JPG / PNG / WebP / GIF，自动转为 WebP，5MB 内';
        const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';input.dataset.imageKey=f.key;
        input.addEventListener('change',()=>{
          const file=input.files?.[0]||null;selectedImages.set(f.key,file);uploadedImages.delete(f.key);
          name.textContent=file?file.name:'选择图片';preview.textContent=file?'已选择':'未选择图片';preview.classList.toggle('has-file',!!file);
        });
        copy.append(name,hint);pick.append(preview,copy,input);label.appendChild(pick);
      }else{
        const input=/** @type {HTMLInputElement|HTMLTextAreaElement} */ (document.createElement(f.long?'textarea':'input'));
        if(!f.long)/** @type {HTMLInputElement} */ (input).type='text';input.maxLength=f.long?500:100;input.dataset.key=f.key;input.autocomplete='off';
        label.appendChild(input);
      }
      box.appendChild(label);
    });
    $('#signupForm').hidden=false;
  }
  $('#signupForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(!info)return;
    const values={},pending=[];
    document.querySelectorAll('#fields [data-key]').forEach(i=>{const field=/** @type {HTMLInputElement|HTMLTextAreaElement} */ (i);values[field.dataset.key]=field.value.trim()});
    for(const f of info.fields){
      if(!f.image)continue;
      const file=selectedImages.get(f.key)||null,url=uploadedImages.get(f.key)||'';
      if(url)values[f.key]=url;
      else if(file)pending.push([f,file]);
      else{
        values[f.key]='';
        if(f.required){msg('请上传：'+f.label,'error');return}
      }
    }
    for(const f of info.fields)if(!f.image&&f.required&&!values[f.key]){msg('请填写：'+f.label,'error');return}
    const button=$('#submitBtn');button.disabled=true;msg(pending.length?'图片上传中…':'');
    if(!requestKey)requestKey=freshRequestKey();
    try{
      for(const [f,file] of pending){
        msg('图片上传中：'+f.label+'…');
        const url=await uploadPublicFormImage(api+'/image',file);
        uploadedImages.set(f.key,url);values[f.key]=url;
      }
      msg('提交中…');
      const res=await fetch(api,{method:'POST',headers:{'content-type':'application/json','Idempotency-Key':requestKey},body:JSON.stringify({values,revision:info.revision})});
      const data=(await res.json().catch(()=>null))||{};
      if(res.ok&&data.ok!==true){
        msg('无法确认提交结果，请先联系主办方核实，避免重复提交。','error');
        return;
      }
      if(!res.ok){
        if(data.code==='FORM_CHANGED'){requestKey='';msg(data.error||'报名表刚刚有更新，请刷新页面后重新确认填写内容。','error');return}
        requestKey='';msg(data.error||(res.status>=500?'报名服务暂时不可用，请稍后再试。':'提交失败，请稍后再试。'),'error');return;
      }
      requestKey='';uploadedImages.clear();selectedImages.clear();
      show(data.waitlisted?'候补报名已提交':'已提交','主办方审核后会联系你。可以关闭这个页面了。');
    }catch(err){msg(err instanceof TypeError?'网络连接中断，无法确认提交结果，请先联系主办方核实。':err.message||'提交失败，请稍后再试','error')}
    finally{button.disabled=false}
  });
  load();
})();
