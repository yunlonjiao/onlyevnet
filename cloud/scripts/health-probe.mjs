// Read-only operational health probe. Performs only GET /health and never
// writes/deploys/clears cache. Useful for local/staging smoke and rollback checks.
import {pathToFileURL} from 'node:url';
import path from 'node:path';
export async function probeHealth(baseUrl,{timeoutMs=5000,expectedVersion='',expectedBaseDomain='',expectedSchemaVersion=0,fetchImpl=fetch}={}){
  const started=Date.now(),errors=[];let url;
  try{url=new URL('/health',baseUrl.endsWith('/')?baseUrl:baseUrl+'/')}catch{return{ok:false,errors:['invalid base URL'],latencyMs:0}}
  let response,body=null,text='';
  try{response=await fetchImpl(url,{method:'GET',headers:{accept:'application/json'},signal:AbortSignal.timeout(timeoutMs)});text=await response.text();try{body=JSON.parse(text)}catch{errors.push('health response is not JSON')}}
  catch(error){errors.push(error?.name==='TimeoutError'?'health request timed out':String(error?.message||error))}
  if(response&&!response.ok)errors.push('HTTP '+response.status);
  if(!body||body.ok!==true)errors.push('health body ok!=true');
  if(expectedVersion&&body?.version!==expectedVersion)errors.push('version mismatch: got '+String(body?.version||'')+' expected '+expectedVersion);
  if(expectedBaseDomain&&body?.baseDomain!==expectedBaseDomain)errors.push('baseDomain mismatch: got '+String(body?.baseDomain||'')+' expected '+expectedBaseDomain);
  if(expectedSchemaVersion){
    const schema=body?.schema,expected=Number(expectedSchemaVersion);
    if(!schema||!['ready','newer'].includes(schema.status)||Number(schema.current)<expected)errors.push('schema mismatch: got '+String(schema?.status||'missing')+' '+(schema?.current??'?')+' expected >= '+expected);
  }
  return{ok:errors.length===0,method:'GET',url:url.href,status:response?.status||0,latencyMs:Date.now()-started,version:body?.version||'',baseDomain:body?.baseDomain||'',schema:body?.schema||null,time:body?.time||'',errors};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const arg=name=>{const i=process.argv.indexOf('--'+name);return i>=0?process.argv[i+1]:''};
  const base=arg('url')||process.env.STAGING_BASE_URL||process.env.HEALTH_URL||'';
  if(!base){console.error('usage: health-probe.mjs --url <https://host> [--expect-version v] [--expect-domain domain] [--expect-schema 18]');process.exitCode=2}
  else{const result=await probeHealth(base,{expectedVersion:arg('expect-version'),expectedBaseDomain:arg('expect-domain'),expectedSchemaVersion:arg('expect-schema')});console.log(JSON.stringify(result));if(!result.ok)process.exitCode=1}
}
