import {
  readCloudSession, ensureCloudProjectFor, loadCloudConfig, saveCloudConfig,
  listProjectMembers, addProjectMember, removeProjectMember
} from '../studio/publisher.js';

function memberRow(name, role) {
  const row = document.createElement('div');
  row.className = 'collab-row';
  const label = document.createElement('b');
  label.textContent = name;
  const badge = document.createElement('span');
  badge.className = 'collab-role';
  badge.textContent = role;
  row.append(label, badge);
  return row;
}

export function createCollaborators({$, cloudIdOf, defaultTemplateId, readProjects, writeProjects, readLocalProjectState}) {
  let active=null;
  async function manageCollaborators(project){
   if(!readCloudSession()){alert('请先登录主办方账号。');return}
   let cid=cloudIdOf(project);
   if(!/^prj_/.test(String(cid))){
    try{
     cid=await ensureCloudProjectFor({templateId:project.templateId||defaultTemplateId,projectId:project.id,name:project.name});
     const arr=readProjects(),i=arr.findIndex(p=>p.id===project.id);
     if(i>=0){arr[i]={...arr[i],cloudProjectId:cid};writeProjects(arr)}
     project.cloudProjectId=cid;
    }catch(err){alert('这个活动还没有同步到云端，请先打开编辑器保存一次再试。');return}
   }
   // Make sure a project that has never been opened still carries its template and current content before sharing.
   try{
    const {config:cfg,version}=await loadCloudConfig(cid);
    if(cfg&&!cfg.templateId){
     const st=await readLocalProjectState(project);
     const tpl=project.templateId||defaultTemplateId;
     const config={...cfg,...st,templateId:tpl};
     await saveCloudConfig({projectId:cid,config,baseVersion:version});
    }
   }catch(e){alert('同步活动信息失败，请稍后再试。');return}
   active={cid};
   const dlg=$('#collabDialog');if(!dlg)return;
   if(!dlg.dataset.bound){
    dlg.dataset.bound='1';
    $('#collabClose').onclick=()=>dlg.close();
    $('#collabDone').onclick=()=>dlg.close();
    $('#collabAdd').onclick=()=>addCollabMember();
    $('#collabName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addCollabMember()}});
   }
   $('#collabTitle').textContent=(project.name||'未命名活动')+' · 协作者';
   $('#collabMessage').textContent='';
   $('#collabName').value='';
   await refreshCollabDialog();
   if(!dlg.open)dlg.showModal();
  }
  async function refreshCollabDialog(){
   const ctx=active;if(!ctx)return;
   const box=$('#collabMembers');
   let data=null;try{data=await listProjectMembers(ctx.cid)}catch(err){$('#collabOwner').textContent='加载失败：'+(err&&err.message||'请稍后再试');box.innerHTML='';return}
   $('#collabOwner').textContent=data.owner?('创建者：'+data.owner.username):'创建者：—';
   box.innerHTML='';
   box.appendChild(memberRow(data.owner?.username || '—', '创建者'));
   for (const m of data.members || []) {
    const row = memberRow(m.username, '协作者');
    if(data.isOwner){
     const rm=document.createElement('button');rm.type='button';rm.className='quiet danger-link';rm.textContent='移除';
     rm.onclick=async()=>{rm.disabled=true;try{await removeProjectMember(ctx.cid,m.id);$('#collabMessage').textContent='已移除：'+m.username;await refreshCollabDialog()}catch(err){$('#collabMessage').textContent=err&&err.message||'移除失败';rm.disabled=false}};
     row.appendChild(rm);
    }
    box.appendChild(row);
   }
   const addRow=$('#collabName')?.closest('label');if(addRow)addRow.hidden=!data.isOwner;
  }
  async function addCollabMember(){
   const ctx=active;if(!ctx)return;
   const name=String($('#collabName').value||'').trim(),msg=$('#collabMessage');
   if(!name){msg.textContent='请输入对方的主办方名称。';return}
   try{await addProjectMember(ctx.cid,name);msg.textContent='已添加：'+name;$('#collabName').value='';await refreshCollabDialog()}
   catch(err){msg.textContent=err&&err.message||'添加失败'}
  }
  return manageCollaborators;
}
