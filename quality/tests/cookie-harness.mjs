import http from 'node:http';
import path from 'node:path';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import worker from '../../cloud/src/worker.js';
import {serveStatic} from '../scripts/static-server.mjs';

const repoRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');

// Real HTTP + real Chromium cookie jar around the real Worker fetch handler.
// Only D1/R2 are in-memory; assets come from the same repo source static tests use.
export async function startHarness(env){
  const apiRequests=[];
  let port=0;
  const server=http.createServer(async (req,res)=>{
    try{
      const pathname=new URL(req.url||'/',`http://onlyevent.localhost:${port}`).pathname;
      if(pathname.startsWith('/api/')||pathname==='/health'||pathname.startsWith('/media/')||pathname.startsWith('/s/')){
        apiRequests.push({method:req.method,path:pathname,cookie:req.headers.cookie||'',authorization:req.headers.authorization||''});
        const chunks=[];for await(const chunk of req)chunks.push(chunk);
        const headers=new Headers();for(const [key,value] of Object.entries(req.headers)){if(value===undefined)continue;if(Array.isArray(value))for(const item of value)headers.append(key,item);else headers.set(key,value);}
        const request=new Request(`http://onlyevent.localhost:${port}${req.url}`,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)});
        const response=await worker.fetch(request,env);
        const outHeaders={};for(const [key,value] of response.headers){if(key!=='set-cookie')outHeaders[key]=value;}
        const cookies=response.headers.getSetCookie?.()||[];
        if(cookies.length)outHeaders['set-cookie']=cookies;
        const body=Buffer.from(await response.arrayBuffer());
        res.writeHead(response.status,outHeaders);
        res.end(req.method==='HEAD'?undefined:body);
        return;
      }
      serveStatic(req,res,repoRoot);
    }catch(error){
      console.error('[cookie-harness]',error);
      if(!res.headersSent)res.writeHead(500,{'content-type':'text/plain'});
      if(!res.writableEnded)res.end('harness error');
    }
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');port=server.address().port;
  return {
    url:`http://onlyevent.localhost:${port}`,apiRequests,
    async close(){server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
  };
}
