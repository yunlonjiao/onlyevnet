import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

for(const form of ['collect','signup']){
  const script=readFileSync(new URL('../../'+form+'/app.js',import.meta.url),'utf8');
  test(form+' distinguishes missing links, network outages, overload and malformed responses',async()=>{
    for(const [status,expected] of [[404,/无效/],[0,/连不上/],[429,/频繁/],[503,/暂时不可用/],[200,/暂时无法打开/]]){
      const elements=new Map();
      function querySelector(key){
        if(!elements.has(key))elements.set(key,{addEventListener(){}});
        return elements.get(key);
      }
      runInNewContext(script,{
        location:{search:'?t=01234567890123456789'},document:{querySelector},
        fetch:async()=>{if(!status)throw new Error('offline');return new Response('invalid',{status})}
      });
      await new Promise(resolve=>setImmediate(resolve));
      assert.match(querySelector('#stateTitle').textContent,expected);
      assert.equal(querySelector('#'+form+'Form').hidden,true);
    }
  });
}

for(const form of ['collect','signup'])test(form+' does not confirm a malformed successful submission',async()=>{
  const script=readFileSync(new URL('../../'+form+'/app.js',import.meta.url),'utf8');
  const elements=new Map();
  function querySelector(key){
    if(!elements.has(key))elements.set(key,{
      addEventListener(type,fn){this['on'+type]=fn},
      children:Array.from({length:8},()=>({querySelector:()=>({value:''}),dataset:{}}))
    });
    return elements.get(key);
  }
  runInNewContext(script,{
    location:{search:'?t=01234567890123456789'},document:{querySelector,querySelectorAll:()=>[]},
    crypto:{randomUUID:()=> '00000000-0000-4000-8000-000000000000'},
    fetch:async(url,options)=>options?new Response('invalid'):Response.json({ok:true,open:true,fields:[],revision:0})
  });
  await new Promise(resolve=>setImmediate(resolve));
  const box=querySelector('#'+form+'Form');
  await box.onsubmit({preventDefault(){}});
  assert.equal(box.hidden,false);
  assert.equal(querySelector('#submitBtn').disabled,false);
  assert.match(querySelector('#formMsg').textContent,/无法确认提交结果/);
});
