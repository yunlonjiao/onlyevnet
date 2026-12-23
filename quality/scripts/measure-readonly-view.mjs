// 35A: measure full readonlyProjectStateView cost for realistic large projects.
import {writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {splitProjectState,readonlyProjectStateView} from '../../studio/shared/project-state-contract.js';
import {editorSessionView,syncStateView,publicationView,visitorStateFromStorage} from '../../studio/shared/project-state-views.js';

function makeProject(targetBytes){
  const state={templateId:'01-ip-only',eventName:'Readonly view benchmark',booths:[],guests:[],schedule:[]};
  const boothAt=i=>{
    const booth={id:'b'+i,no:'A'+i,name:'Benchmark Booth '+i,logo:'',type:'社团',intro:'intro '.repeat(8),products:[]};
    for(let p=0;p<4;p++)booth.products.push({id:'p'+i+'-'+p,name:'Work '+i+'-'+p,image:'',price:'10',tag:'tag',note:'note '.repeat(12)});
    return booth;
  };
  const perBooth=Buffer.byteLength(JSON.stringify(boothAt(0)),'utf8')+1;
  const count=Math.ceil(targetBytes/perBooth)+1;
  for(let i=0;i<count;i++)state.booths.push(boothAt(i));
  return state;
}
const report={generatedBy:'quality/scripts/measure-readonly-view.mjs',node:process.version,productionCallSites:0,methods:['structuredClone','recursive Object.freeze'],runs:[]};
for(const mb of [1,5,10]){
  const state=makeProject(mb*1024*1024);
  const bytes=Buffer.byteLength(JSON.stringify(state),'utf8');
  const samples=[];
  let view;
  for(let n=0;n<5;n++){
    const start=performance.now();
    view=readonlyProjectStateView(splitProjectState(state,{editorSession:editorSessionView({projectId:'bench'}),syncState:syncStateView({dirty:false}),publication:publicationView({}),visitorState:visitorStateFromStorage(state)}));
    samples.push(Number((performance.now()-start).toFixed(2)));
  }
  if(!Object.isFrozen(view)||!Object.isFrozen(view.projectDocument.booths[0].products[0]))throw new Error('view not deeply frozen');
  report.runs.push({targetMB:mb,actualBytes:bytes,booths:state.booths.length,samplesMs:samples,medianMs:[...samples].sort((a,b)=>a-b)[2]});
  console.log(mb+'MB',bytes,'booths',state.booths.length,'ms',samples);
}
writeFileSync('tools/readonly-view-cost.json',JSON.stringify(report,null,2)+'\n','utf8');
