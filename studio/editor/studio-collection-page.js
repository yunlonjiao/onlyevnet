import {COLLECTION_PAGE,INLINE_HOME_COLLECTIONS} from './studio-page-content.js';

export function collectionStudioPageFor(collection,{currentPage,templateId,template=null}){
  const page=COLLECTION_PAGE[collection]||currentPage||'home';
  const homeCollections=(template?.editor?.homeContent||[]).map(x=>x.collection).filter(Boolean);
  if(collection==='guests'&&template?.presentationProfile?.guestHome===true)return 'home';
  if(currentPage==='home'&&(collection==='participation'||collection==='guests')&&homeCollections.includes(collection))return 'home';
  if(page!=='home'&&/^0[56]/.test(templateId||'')&&INLINE_HOME_COLLECTIONS.has(page))return 'home';
  const hidden=template?.studioPages?.hidden||[];
  if(hidden.includes(page)&&homeCollections.includes(page))return 'home';
  return page;
}
