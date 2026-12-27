import { ApiError, errorPayload } from './core/errors.js';
import { CORS_ALLOW_HEADERS, CORS_ALLOW_METHODS, CONTENT_SECURITY_POLICY, baseDomain, allowedOrigin, isTenantOrigin, corsOrigin, withCors, withRequestId, withApiRequestId, requestIdFor, json, redirect, publicUrl } from './core/http.js';
import { now } from './core/ids.js';
import { APP_VERSION } from './core/version.js';
import { serveMedia } from './media/upload.js';
import { serveSlug } from './sites/serve.js';
import { structuredLog, normalizeLogPath } from './core/log.js';
import { VISITOR_SW, VISITOR_SW_HEADERS } from './visitor-sw.js';
import { getSlugFromHost } from './sites/host.js';
import { handleApi } from './routes/api.js';
import { cleanupInactiveSites } from './cleanup.js';
import { healthResponse, requireCompatibleSchema, schemaCompatible, schemaState } from './core/schema.js';

export default {
  async scheduled(event,env,ctx){
    const schema=await schemaState(env);
    if(!schemaCompatible(schema)){console.warn('[worker] scheduled cleanup skipped: schema not ready',schema.status);return;}
    ctx.waitUntil(cleanupInactiveSites(env));
  },
  async fetch(req,env,ctx){
    const requestId=requestIdFor(req);
    const startedAt=Date.now();
    try{
      const url=new URL(req.url),path=url.pathname;
      const apiReply=async handler=>{const response=await withApiRequestId(withCors(req,env,await handler()),requestId);if(response.status>=400)structuredLog(response.status>=500?'error':'warn','api','request',{requestId,code:response.headers.get('x-onlyevent-error-code')||undefined,status:response.status,durationMs:Date.now()-startedAt,path:normalizeLogPath(path),method:req.method});return response};
      if(req.method==='OPTIONS'){const origin=corsOrigin(req,env);return new Response(null,{status:204,headers:origin?{'access-control-allow-origin':origin,'access-control-allow-methods':CORS_ALLOW_METHODS,'access-control-allow-headers':CORS_ALLOW_HEADERS,'access-control-max-age':'86400','vary':'Origin'}:{}})}
      if(path==='/health')return await healthResponse(env,url);
      if(path==='/api/health')return await apiReply(()=>healthResponse(env,url,{app:true}));
      if(path.startsWith('/media/')){
        if(env.MEDIA_DRAFT_ACCESS==='1'){
          const unavailable=await requireCompatibleSchema(env);
          if(unavailable)return withRequestId(withCors(req,env,unavailable),requestId);
        }
        return await serveMedia(req,env,decodeURIComponent(path.slice('/media/'.length)));
      }
      // Public, anonymous click counter used by published sites (including custom tenant hosts).
      if(path==='/api/track'){
        const unavailable=await requireCompatibleSchema(env);
        if(unavailable)return await apiReply(()=>unavailable);
        return await apiReply(()=>handleApi(req,env,path));
      }
      if(path.startsWith('/api/')){
        if(!['GET','HEAD','OPTIONS'].includes(req.method)){
          let source=req.headers.get('origin')||'';
          if(!source&&req.headers.get('referer')){try{source=new URL(req.headers.get('referer')).origin}catch{}}
          const publicForm=/^\/api\/(?:ask|signup|collect)(?:\/|$)/.test(path);
          const sameOrigin=source===url.origin;
          if(source && !sameOrigin && !allowedOrigin(source,env) && !(publicForm && isTenantOrigin(source,env))) throw new ApiError(403, 'FORBIDDEN', '跨站请求被拒绝');
        }
        const unavailable=await requireCompatibleSchema(env);
        if(unavailable)return await apiReply(()=>unavailable);
        return await apiReply(()=>handleApi(req,env,path));
      }
      const hostSlug=getSlugFromHost(req,env);
      if(hostSlug&&path==='/sw.js'&&req.method==='GET')return new Response(VISITOR_SW,{headers:VISITOR_SW_HEADERS});
      if(hostSlug&&path==='/robots.txt')return new Response('User-agent: *\nAllow: /\n',{headers:{'content-type':'text/plain; charset=utf-8','cache-control':'public,max-age=3600'}});
      if(hostSlug&&path==='/favicon.ico')return new Response(null,{status:204,headers:{'cache-control':'public,max-age=86400'}});
      if(hostSlug)return await serveSlug(req,env,hostSlug,ctx);
      // Never render untrusted published HTML on the trusted main origin. Keep old links
      // working by sending them to the isolated tenant host.
      const sp=path.match(/^\/s\/([a-zA-Z0-9_-]+)\/?$/);if(sp&&['GET','HEAD'].includes(req.method))return redirect(publicUrl(env,sp[1],req),301);
      if(path==='/'&&(url.searchParams.has('template')||url.searchParams.has('project'))){
        const editorUrl=new URL('/studio/',url);editorUrl.search='';
        const editorResponse=await env.ASSETS.fetch(new Request(editorUrl.toString(),req));
        const headers=new Headers(editorResponse.headers);headers.delete('location');
        headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','strict-origin-when-cross-origin');headers.set('x-frame-options','SAMEORIGIN');headers.set('content-security-policy',CONTENT_SECURITY_POLICY);headers.set('cache-control','no-cache, must-revalidate');
        return new Response(editorResponse.body,{status:editorResponse.status,statusText:editorResponse.statusText,headers});
      }
      if(/^\/(?:studio|v8)(?:\/index(?:\.html)?|\/)?$/.test(path))return redirect('/'+url.search);
      if(path==='/v8/preview.html'||path==='/v8/preview')return redirect('/preview'+url.search);
      if(path.startsWith('/v8/'))return redirect('/studio/'+path.slice(4)+url.search);
      if(path==='/studio/preview.html')return redirect('/preview'+(url.search||''));
      if(path==='/preview'||path==='/preview/'){
        const editorUrl=new URL('/studio/preview',url);editorUrl.search=url.search;
        const previewResponse=await env.ASSETS.fetch(new Request(editorUrl.toString(),req));
        const headers=new Headers(previewResponse.headers);headers.delete('location');
        headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','strict-origin-when-cross-origin');headers.set('x-frame-options','SAMEORIGIN');headers.set('content-security-policy',CONTENT_SECURITY_POLICY);headers.set('cache-control','no-cache, must-revalidate');
        return new Response(previewResponse.body,{status:previewResponse.status,statusText:previewResponse.statusText,headers});
      }
      if(path==='/')return redirect('/admin/');
      if(path==='/admin')return redirect('/admin/');
      const assetResponse=await env.ASSETS.fetch(req);
      if(path.startsWith('/studio/')||path.startsWith('/admin/')||path==='/robots.txt'){
        // The editor loads same-origin module graphs: keep them revalidated and un-framable from other sites.
        const headers=new Headers(assetResponse.headers);
        headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','strict-origin-when-cross-origin');headers.set('x-frame-options','SAMEORIGIN');headers.set('content-security-policy',CONTENT_SECURITY_POLICY);headers.set('cache-control',new URL(req.url).searchParams.has('v')?'public, max-age=31536000, immutable':'no-cache, must-revalidate');
        return new Response(assetResponse.body,{status:assetResponse.status,statusText:assetResponse.statusText,headers});
      }
      if(path.startsWith('/collect/')||path.startsWith('/signup/')){
        // Public form for circle leaders: not for search engines, and always the current version.
        const headers=new Headers(assetResponse.headers);
        headers.set('cache-control','no-store');headers.set('x-robots-tag','noindex, nofollow');
        headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','no-referrer');headers.set('x-frame-options','DENY');
        return new Response(assetResponse.body,{status:assetResponse.status,statusText:assetResponse.statusText,headers});
      }
      if(path.startsWith('/admin/')){
        const headers=new Headers(assetResponse.headers);
        headers.set('cache-control','private, no-cache, must-revalidate');
        headers.set('pragma','no-cache');
        headers.set('expires','0');
        headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','strict-origin-when-cross-origin');headers.set('x-frame-options','SAMEORIGIN');
        headers.set('x-onlyevent-version',APP_VERSION);
        return new Response(assetResponse.body,{status:assetResponse.status,statusText:assetResponse.statusText,headers});
      }
      return assetResponse;
    }catch(e){const out=errorPayload(e);if(!(e instanceof ApiError))structuredLog('error','worker','unhandled',{requestId,code:out.payload?.code||'INTERNAL_ERROR',status:out.status,durationMs:Date.now()-startedAt,path:normalizeLogPath(new URL(req.url).pathname),method:req.method,errorName:e?.name||'Error'});const body=out.payload&&typeof out.payload==='object'?{...out.payload,requestId}:out.payload;return withRequestId(withCors(req,env,json(body,out.status)),requestId)}
  }
};
