import {readJson,writeJson,readText,writeText,pendingDraft,loadStudioProjectAsync} from './studio-storage.js';
import {templateStateKey,sharedStateKey,activeTemplateKey} from './project-keys.js';

const ADMIN_PROJECTS_KEY='onlyevent-admin-projects-v1';

// A project can outlive the template named in a bookmark.
export async function bookmarkedDraft(projectId,requestedId){
  if(projectId==='default')return null;
  const load=templateId=>loadStudioProjectAsync({
    storageKey:templateStateKey(templateId,projectId),templateId,projectId,embedPreview:false
  });
  const bodyKey=sharedStateKey(projectId);
  const body=await loadStudioProjectAsync({storageKey:bodyKey,templateId:requestedId,projectId,embedPreview:false});
  const cached=readText(activeTemplateKey(projectId));
  if(body.source==='pending'){
    if(!cached && readText(templateStateKey(requestedId,projectId)))return null;
    return {templateId:cached||requestedId,storageKey:bodyKey,snapshot:body};
  }
  const active=body.raw && JSON.parse(body.raw).templateId;
  if(active){
    if(active!==cached)writeText(activeTemplateKey(projectId),active);
    if(requestedId!==active){
      const storageKey=templateStateKey(requestedId,projectId);
      const snapshot=await load(requestedId);
      if(snapshot.raw && await pendingDraft(storageKey))return {templateId:requestedId,storageKey,snapshot};
    }
    return {templateId:active,storageKey:bodyKey,snapshot:body};
  }
  const rows=readJson(ADMIN_PROJECTS_KEY,[])||[];
  const current=rows.find(row=>row.id===projectId)?.templateId;
  if(!current || current===requestedId)return null;
  const original=await load(requestedId);
  if(original.source==='pending' || (original.raw && await pendingDraft(templateStateKey(requestedId,projectId)))){
    return {templateId:requestedId,snapshot:original};
  }
  const snapshot=await load(current);
  return snapshot.raw || snapshot.source==='pending'
    ? {templateId:current,snapshot}
    : {templateId:requestedId,snapshot:original};
}

export function upsertAdminProject({projectId,templateId,name,extra={}}){
  if(projectId==='default')return;
  const rows=readJson(ADMIN_PROJECTS_KEY,[])||[];
  const i=rows.findIndex(p=>p.id===projectId);
  const base=i>=0?rows[i]:{id:projectId,templateId};
  const next={...base,name:name||base.name||'未命名活动',templateId,updatedAt:new Date().toISOString(),...extra};
  if(i>=0)rows[i]=next;else rows.push(next);
  writeJson(ADMIN_PROJECTS_KEY,rows);
}
