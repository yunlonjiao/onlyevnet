// Round66G prototype (NOT wired to upload/cleanup): content-address images
// inside one project. Identical bytes share one stored object while each
// product reference remains explicit. Cross-project sharing is intentionally
// not performed here; retention/accounting rules need review before wiring.
export async function imageDigest(bytes){
  const data=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  const digest=await crypto.subtle.digest('SHA-256',data);
  return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}

export function dedupeObjectKey(projectId,hash,ext){
  return 'uploads/dedupe/'+encodeURIComponent(projectId)+'/'+hash+'.'+(ext||'bin');
}

export async function planImageDedupe(entries,{projectId='prototype'}){
  const assets=new Map(),references=[],byId=[];
  let naiveBytes=0;
  for(const entry of entries){
    const bytes=entry.bytes instanceof Uint8Array?entry.bytes:new Uint8Array(entry.bytes||[]);
    naiveBytes+=bytes.length;
    const hash=entry.hash||await imageDigest(bytes);
    let asset=assets.get(hash);
    if(!asset){
      asset={hash,key:dedupeObjectKey(projectId,hash,entry.ext||'bin'),bytes:bytes.length,ext:entry.ext||'bin',references:0};
      assets.set(hash,asset);
    }
    asset.references++;
    const reference={id:entry.id,hash,objectKey:asset.key};
    references.push(reference);byId.push(reference);
  }
  const unique=[...assets.values()],dedupedBytes=unique.reduce((sum,item)=>sum+item.bytes,0);
  return {projectId,references,byId,assets:unique,naive:{objects:entries.length,bytes:naiveBytes},deduped:{objects:unique.length,bytes:dedupedBytes,references:references.length},saved:{objects:entries.length-unique.length,bytes:naiveBytes-dedupedBytes,writes:entries.length-unique.length}};
}
