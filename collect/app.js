(()=>{
  const $=s=>document.querySelector(s),token=(location.search.match(/[?&]t=([a-f0-9]{20})/)||[])[1]||'';
  const api='/api/collect/'+token,MAX=8;
  let logo='',busy=0,requestKey='';
  function show(title,text){$('#collectForm').hidden=true;$('#stateBox').hidden=false;$('#stateTitle').textContent=title;$('#stateText').textContent=text||''}
  function msg(text,kind=''){const el=$('#formMsg');el.textContent=text;el.className='msg '+kind}
  // Large phone photos are scaled down first; GIFs are sent as they are to keep animation.
  async function shrink(file){
    if(file.type==='image/gif'||file.size<600*1024)return file;
    try{
      const bmp=await createImageBitmap(file),scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
      const c=document.createElement('canvas');c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);
      c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
      const blob=await new Promise(r=>c.toBlob(r,'image/webp',.85));
      return blob&&blob.size<file.size?new File([blob],'image.webp',{type:'image/webp'}):file;
    }catch{return file}
  }
  async function upload(file){
    if(file.size>20*1024*1024)throw new Error('图片太大了，请换一张小一点的');
    const f=await shrink(file),fd=new FormData();fd.append('file',f,f.name);
    const res=await fetch(api+'/image',{method:'POST',body:fd}),data=await res.json().catch(()=>({}));
    if(!res.ok||!data.url)throw new Error(data.error||'图片上传失败，请稍后再试');
    return data.url;
  }
  function thumb(el,url){el.style.backgroundImage=url?'url("'+url+'")':'';el.textContent=url?'':'未上传'}
  async function pickImage(input,thumbEl,onUrl){
    const file=input.files[0];if(!file)return;
    busy++;$('#submitBtn').disabled=true;msg('图片上传中…');
    try{const url=await upload(file);onUrl(url);thumb(thumbEl,url);msg('')}
    catch(e){msg(e.message,'error');input.value=''}
    finally{busy--;$('#submitBtn').disabled=busy>0}
  }
  function addProduct(){
    const list=$('#productList');if(list.children.length>=MAX)return;
    const box=document.createElement('div');box.className='product';
    box.innerHTML='<header><span></span><button type="button">删除</button></header>'+
      '<div class="row"><label>名称<input type="text" class="p-name" maxlength="40"></label><label>价格<input type="text" class="p-price" maxlength="20" placeholder="例如 ¥45"></label></div>'+
      '<label>图片<span class="pick"><span class="thumb">未上传</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif"></span></label>';
    box.dataset.image='';
    box.querySelector('header button').addEventListener('click',()=>{box.remove();renumber()});
    const input=box.querySelector('input[type=file]'),th=box.querySelector('.thumb');
    input.addEventListener('change',()=>pickImage(input,th,url=>{box.dataset.image=url}));
    list.appendChild(box);renumber();
  }
  function renumber(){[...$('#productList').children].forEach((b,i)=>b.querySelector('header span').textContent='制品 '+(i+1));$('#addProduct').hidden=$('#productList').children.length>=MAX}
  async function init(){
    if(!token)return show('链接不完整','请向主办方要完整的填写链接。');
    let res;
    try{res=await fetch(api)}
    catch{return show('暂时连不上征集服务','请检查网络后刷新页面重试。')}
    if(res.status===404)return show('这个征集链接无效','请向主办方确认链接是否正确。');
    if(res.status===429)return show('访问过于频繁','请稍后刷新页面重试。');
    if(res.status>=500)return show('征集服务暂时不可用','请稍后刷新页面重试。');
    const info=await res.json().catch(()=>null);
    if(!res.ok||!info?.ok||typeof info.open!=='boolean')
      return show('暂时无法打开征集表',info?.error||'请稍后刷新页面重试。');
    if(!info.open)return show('收集已结束','主办方已关闭填写，需要补充请联系主办方。');
    $('#formTitle').textContent=info.eventName+' · 社团信息';document.title=info.eventName+' · 社团信息填写';
    $('#collectForm').hidden=false;addProduct();
  }
  $('#logoFile').onchange=()=>pickImage($('#logoFile'),$('#logoThumb'),u=>{logo=u});
  $('#addProduct').onclick=addProduct;
  $('#collectForm').onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    const products=[...$('#productList').children].map(b=>({name:b.querySelector('.p-name').value,price:b.querySelector('.p-price').value,image:b.dataset.image||''})).filter(p=>p.name.trim());
    $('#submitBtn').disabled=true;msg('提交中…');
    if(!requestKey)requestKey='collect-'+crypto.randomUUID();
    try{
      const res=await fetch(api,{method:'POST',headers:{'content-type':'application/json','Idempotency-Key':requestKey},body:JSON.stringify({name:$('#fName').value,type:$('#fType').value,intro:$('#fIntro').value,contact:$('#fContact').value,logo,products})});
      const data=(await res.json().catch(()=>null))||{};
      if(res.ok&&data.ok!==true){
        msg('无法确认提交结果，请先联系主办方核实，避免重复提交。','error');
        $('#submitBtn').disabled=false;
        return;
      }
      if(!res.ok){if(res.status<500)requestKey='';throw new Error(data.error||'提交失败，请稍后再试')}
      requestKey='';
      show('提交成功','已收到。需要修改请直接联系主办方。');
    }catch(err){msg(err instanceof TypeError?'网络连接中断，无法确认提交结果，请先联系主办方核实。':err.message,'error');$('#submitBtn').disabled=false}
  };
  init();
})();
