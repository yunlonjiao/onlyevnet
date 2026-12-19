(()=>{
  const $=s=>document.querySelector(s),token=(location.search.match(/[?&]t=([a-f0-9]{20})/)||[])[1]||'';
  const api='/api/signup/'+token;
  const show=(title,text)=>{$('#signupForm').hidden=true;$('#stateBox').hidden=false;$('#stateTitle').textContent=title;$('#stateText').textContent=text||''};
  const msg=(text,kind='')=>{const el=$('#formMsg');el.textContent=text;el.className='msg '+kind};
  let info=null;
  async function load(){
    if(!token){show('链接不完整','请向主办方重新要一份报名链接。');return}
    let res,data;
    try{res=await fetch(api);data=await res.json()}catch{show('连不上','请检查网络后刷新页面。');return}
    if(!res.ok||!data.ok){show('这个报名链接无效','请向主办方确认链接是否正确。');return}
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
    const box=$('#fields');box.innerHTML='';
    data.fields.forEach(f=>{
      const label=document.createElement('label'),small=document.createElement('small'),input=document.createElement(f.long?'textarea':'input');
      label.append(f.label+' ');small.textContent=f.required?'（必填）':'';label.appendChild(small);
      if(!f.long)input.type='text';input.maxLength=f.long?500:100;input.dataset.key=f.key;input.autocomplete='off';
      label.appendChild(input);box.appendChild(label);
    });
    $('#signupForm').hidden=false;
  }
  $('#signupForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const values={};document.querySelectorAll('#fields [data-key]').forEach(i=>{values[i.dataset.key]=i.value.trim()});
    for(const f of info.fields)if(f.required&&!values[f.key]){msg('请填写：'+f.label,'error');return}
    $('#submitBtn').disabled=true;msg('');
    try{
      const res=await fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({values})}),data=await res.json().catch(()=>({}));
      if(!res.ok)throw new Error(data.error||'提交失败，请稍后再试');
      show(data.waitlisted?'候补报名已提交':'已提交','主办方审核后会联系你。可以关闭这个页面了。');
    }catch(err){msg(err.message,'error');$('#submitBtn').disabled=false}
  });
  load();
})();
