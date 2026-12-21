import {GROUP_BY_ID} from '../templates/template-meta.js';

// These exact IDs belong to the original preset rows, never infer intent from copy.
const legacyKinds=new Map([['sl2','booth'],['sl3','cosplay'],['sl4','signup']]);
export function communityKind(link){
  return link?.kind || legacyKinds.get(link?.id) || 'general';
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
