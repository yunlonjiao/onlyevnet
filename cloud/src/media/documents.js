// Match bare storage keys as well as absolute URLs, CSS and embedded HTML.
function documentKeys(payload) {
  const keys = new Set();
  const scan = text => {
    // Original uploads and immutable card variants share the same reference
    // lifecycle. Missing variants here would let indexed cleanup ignore a key
    // that the unified media parser still protects.
    for (const match of text.matchAll(/(?:uploads|variants)\/[a-zA-Z0-9_/-]+\.[a-zA-Z0-9]+/g)) keys.add(match[0]);
  };
  if (payload) {
    scan(payload);
    if (payload.includes('\\')) {
      try {
        JSON.parse(payload,(_,value)=>{
          if (typeof value==='string') scan(value);
          return value;
        });
      } catch { /* Legacy non-JSON content was already scanned above. */ }
    }
  }
  return [...keys];
}

// Recheck each revision inside the transaction. A concurrent edit must
// invalidate the delete, insert and completion marker together.
const current = `WITH current_docs AS (
  SELECT d.kind,d.source_id,j.value AS doc
  FROM json_each(?) j JOIN media_documents d
    ON d.kind=json_extract(j.value,'$.kind')
    AND d.source_id=json_extract(j.value,'$.source_id')
  WHERE d.pending=1 AND d.revision=json_extract(j.value,'$.revision')
)`;

export async function indexPendingMedia(env,limit=96) {
  const batchSize=8;
  for(let offset=0;offset<limit;offset+=batchSize){
    const take=Math.min(batchSize,limit-offset);
    const {results}=await env.DB.prepare('SELECT * FROM pending_media LIMIT ?').bind(take).all();
    if(!results.length) break;
    const docs=results.map(({kind,source_id,revision,payload})=>({
      kind,source_id,revision,keys:documentKeys(payload)
    }));
    const data=JSON.stringify(docs);
    await env.DB.batch([
      env.DB.prepare(current+`DELETE FROM document_media
        WHERE (kind,source_id) IN (SELECT kind,source_id FROM current_docs)`).bind(data),
      env.DB.prepare(current+`INSERT INTO document_media(kind,source_id,object_key)
        SELECT c.kind,c.source_id,k.value FROM current_docs c,json_each(c.doc,'$.keys') k`).bind(data),
      env.DB.prepare(current+`UPDATE media_documents SET pending=0
        WHERE (kind,source_id) IN (SELECT kind,source_id FROM current_docs)`).bind(data)
    ]);
    if(results.length<take) break;
  }
}
