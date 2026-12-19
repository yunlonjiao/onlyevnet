// Local Worker harness. RSS includes the client request, Node runtime and in-memory bucket.
import assert from 'node:assert/strict';
import {createEnv} from './fake-env.mjs';
import {call,signUp,newProject} from './worker-fixture.mjs';

const env = createEnv();
const {token} = await signUp(env,'local-size-test');
const project = await newProject(env,token,'Size test');
const pageMiB = Number(process.argv[2] || 1);
const pad = 'a'.repeat(pageMiB * 1024 ** 2);
const markup = index => '<body>page-' + index + pad + '</body>';
const stages = Array.from({length:6},(_,i)=>({at:'2020-01-01T00:00:00Z',html:markup(i+1)}));
const body = {html:markup(0),slug:'local-size',stages};
const start = performance.now();
const result = await call(env,'/api/sites',{method:'POST',token,project,body});
assert.equal(result.status,201);
const elapsed = Math.round(performance.now()-start);
const peakAfterPublishKiB = process.resourceUsage().maxRSS;
assert.equal(env.SITES.objects.size,7);
const response = await call(env,'/',{host:'local-size.onlyevent.cn'});
assert.equal(response.status,200);
assert.ok(response.data.startsWith('<body>page-6'));
const removed = await call(env,'/api/sites/'+result.data.site.id,{method:'DELETE',token,project});
assert.equal(removed.status,200);
assert.equal(env.SITES.objects.size,0);
console.log(JSON.stringify({pageMiB,stages:6,elapsed,peakAfterPublishKiB,peakTotalKiB:process.resourceUsage().maxRSS}));
