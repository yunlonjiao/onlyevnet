import {GROUP_BY_ID} from '../templates/template-meta.js';

export function communityKind(link){
  return link?.kind || 'general';
}

export function communityEntries(state){
  const group=GROUP_BY_ID[state.templateId];
  const limited=group==='stage'||group==='small';
  const entries=[];
  (state.socialLinks||[]).forEach((link,index)=>{
    if(!link)return;
    if(limited && ['booth','cosplay','signup'].includes(communityKind(link)))return;
    entries.push({link,index});
  });
  return entries;
}

export function communityLinks(state){
  return communityEntries(state).map(entry=>entry.link);
}

export function hasCommunity(state){
  return communityLinks(state).some(link=>
    [link.label,link.note,link.url,link.image].some(value=>String(value||'').trim()));
}
