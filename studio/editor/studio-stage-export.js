import {exportHtmlCommand} from '../shared/editor-messages.js';
import {patchFieldCommand,replaceStateCommand} from '../shared/project-commands.js';
import {revealStages,stateAtStage} from './studio-stage-state.js';

/* Staged reveal: later versions of the site that go live at set times.
   Owns the iframe export queue and the pending stage list, but no DOM. */
export function createStageExport({getState,getTemplate,getGuideLabel,send,publishHtml}){
  const exportWaiters=[];
  let pendingStages=null;
  const stageModuleList=()=>[
    ['booths','社团'],['activities','活动'],['guests','嘉宾'],['guide',getGuideLabel()]
  ].filter(([key])=>!(getTemplate().studioPages?.hidden||[]).includes(key)&&getState().modules?.[key]!==false);
  const stageModuleKeys=()=>stageModuleList().map(([key])=>key);
  function exportHtmlFor(state){
    return new Promise(resolve=>{
      exportWaiters.push(resolve);
      send(replaceStateCommand(state));
      send(exportHtmlCommand());
    });
  }
  async function exportStagedSite(snapshot){
    const stages=revealStages(snapshot.config,stageModuleKeys()),htmls=[];
    try{
      for(let index=0;index<=stages.length;index++)htmls.push(await exportHtmlFor(stateAtStage(snapshot.config,stages,index)));
    }finally{
      send(replaceStateCommand(getState()));
    }
    pendingStages=stages.map((stage,index)=>({at:new Date(stage.at).toISOString(),html:htmls[index+1]}));
    await publishHtml(htmls[0],snapshot);
  }
  return {
    stageModuleList,
    exportStagedSite,
    getPending:()=>pendingStages,
    setPending:value=>{pendingStages=value},
    takeExportWaiter(html){
      if(!exportWaiters.length)return false;
      exportWaiters.shift()(html);
      return true;
    }
  };
}
