// 49B initial local benchmark: data-plane scaling for visitor snapshot preparation.
// It measures pure Node conversion only; browser rendering/network is a separate workstream.
import {performance} from 'node:perf_hooks';
import {writeFileSync} from 'node:fs';
import {visitorSnapshot} from '../../studio/shared/visitor-snapshot.js';

const tiers=[
  {id:'small-gathering',booths:10,products:50,images:100},
  {id:'small-only',booths:50,products:300,images:500},
  {id:'medium-only',booths:150,products:1000,images:1500},
  {id:'large-only',booths:300,products:3000,images:5000},
  {id:'extreme',booths:500,products:10000,images:10000}
];
function makeProject(tier){
  const booths=[];
  let p=0;
  for(let i=0;i<tier.booths;i++){
    const take=Math.floor(tier.products/tier.booths)+(!i?(tier.products%tier.booths):0);
    const products=[];
    for(let j=0;j<take;j++,p++)products.push({id:'p'+p,name:'Work '+p,price:'¥'+(p%200),tag:'tag',note:'description '.repeat(4),image:'https://cdn.example/media/'+String(p%Math.max(1,tier.images)).padStart(5,'0')+'.webp'});
    booths.push({id:'b'+i,no:'A'+i,name:'Booth '+i,logo:'https://cdn.example/media/'+String(i%Math.max(1,tier.images)).padStart(5,'0')+'.webp',type:'circle',intro:'intro '.repeat(16),products});
  }
  const guests=Array.from({length:30},(_,i)=>({id:'g'+i,guestType:'person',name:'Guest '+i,role:'GUEST',works:'',intro:'intro '.repeat(12),image:'https://cdn.example/media/g'+i+'.webp',socialLabel:'',socialUrl:''}));
  return {templateId:'01-ip-only',eventName:'Scale benchmark',eventStatus:'live',modules:{booths:true,guests:true},booths,guests,participation:[],schedule:[],updates:[],tickets:[],sponsors:[],streetOrder:[],streets:[]};
}
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const rows=[];
for(const tier of tiers){
  const state=makeProject(tier);
  const inputBytes=Buffer.byteLength(JSON.stringify(state),'utf8');
  const samples=[],stringify=[];
  let snapshot;
  for(let n=0;n<5;n++){
    const start=performance.now();
    snapshot=visitorSnapshot(state,'live');
    samples.push(Number((performance.now()-start).toFixed(2)));
    const s=performance.now();JSON.stringify(snapshot);stringify.push(Number((performance.now()-s).toFixed(2)));
  }
  rows.push({tier:tier.id,booths:tier.booths,products:tier.products,images:tier.images,inputBytes,snapshotBytes:Buffer.byteLength(JSON.stringify(snapshot),'utf8'),visitorSnapshotMsMedian:median(samples),jsonStringifyMsMedian:median(stringify),samplesMs:samples});
  console.log(tier.id,rows.at(-1));
}
writeFileSync('tools/visitor-scale-matrix-cost.json',JSON.stringify({generatedBy:'quality/scripts/measure-scale-matrix.mjs',environment:'Node '+process.version+', local machine',method:'5 runs each; pure visitorSnapshot conversion + JSON stringify; excludes DOM/browser/network',rows},null,2)+'\n','utf8');
