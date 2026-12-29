// 54D: local R2-double probe of duplicate upload bytes and repeated publishing.
import {writeFileSync} from 'node:fs';
import {createEnv} from './fake-env.mjs';
import worker from '../src/worker.js';
import {API,call,signUp,newProject} from './worker-fixture.mjs';
const env=createEnv(),{token}=await signUp(env,'r2-cost-owner'),project=await newProject(env,token,'R2 cost probe');
async function upload(){const bytes=Uint8Array.from(atob('UklGRiAAAABXRUJQVlA4TBQAAAAvAAAAAAdQgVQIIAAKmv7HiIj+Bw=='),c=>c.charCodeAt(0));const fd=new FormData();fd.append('file',new File([bytes],'same.webp',{type:'image/webp'}));const res=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{cookie:token,'x-onlyevent-project':project}}),env);return {status:res.status,data:await res.json()}}
const before=[...env.SITES.objects.keys()].filter(key=>key.startsWith('uploads/')).length;
const uploads=[];for(let i=0;i<3;i++)uploads.push(await upload());
const uploadKeys=[...env.SITES.objects.keys()].filter(key=>key.startsWith('uploads/'));
const uploadResult={sameInputBytes:40,uploadCount:uploads.length,statuses:uploads.map(u=>u.status),urls:uploads.map(u=>u.data.url),distinctUrls:new Set(uploads.map(u=>u.data.url)).size,uploadsObjectsBefore:before,uploadsObjectsAfter:uploadKeys.length,uploadsBytesAdded:uploadKeys.reduce((sum,key)=>sum+env.SITES.objects.get(key).bytes.byteLength,0),dedupe:'none; keys include randomUUID'};
const html='<!doctype html><html><body><h1>same edition</h1></body></html>';
const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'r2-cost-probe',html,title:'R2 cost probe'}});
if(created.status!==201)throw new Error(JSON.stringify(created.data));
const site='/api/sites/'+created.data.site.id;
for(let i=0;i<6;i++){const r=await call(env,site,{method:'PUT',token,project,body:{html,stages:[]}});if(r.status!==200)throw new Error(JSON.stringify(r.data));}
const pageKeys=[...env.SITES.objects.keys()].filter(key=>key.startsWith('sites/'));const pageBytes=pageKeys.reduce((sum,key)=>sum+env.SITES.objects.get(key).bytes.byteLength,0);
const versions=await call(env,site+'/versions',{token,project});
const publishResult={publishes:7,identicalHtmlBytes:Buffer.byteLength(html),r2SiteObjects:pageKeys.length,r2SiteBytes:pageBytes,retainedVersions:versions.data.versions?.length??null,note:'history is capped at 5 older versions; current page is separate; identical HTML still receives distinct object keys'};
const report={generatedBy:'cloud/scripts/measure-r2-duplication.mjs',environment:'node:sqlite + in-memory R2 double; local only; not production',uploadResult,publishResult};
writeFileSync('tools/r2-duplication-probe.json',JSON.stringify(report,null,2)+'\n','utf8');console.log(JSON.stringify(report,null,1));
