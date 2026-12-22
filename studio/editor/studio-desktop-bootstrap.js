import {setStudioDevice,setStudioPreviewChrome} from './studio-controls.js';
import {initDeviceControls} from './studio-device.js';
import {openStudioPreviewTab} from './studio-preview-tab.js';

// 18A: desktop-only preview/device controls are assembled here, independent of
// the mobile runtime. Business state and storage callbacks stay injected.
export function startDesktopEditorControls({$,window,document,canvas,embedPreview,getState,writeProjectState,toast,getFallbackTemplateId}){
  initDeviceControls({$,canvas,setStudioDevice});
  let preview=embedPreview;
  const setPreview=next=>{
    if(next){openStudioPreviewTab({window,getState,writeProjectState,toast,fallbackTemplateId:getFallbackTemplateId()});return}
    toast('预览已在新标签打开；关闭预览标签页即可回到编辑');
  };
  $('#previewBtn').onclick=()=>setPreview(!preview);
  if(embedPreview)setStudioPreviewChrome(true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&preview)setPreview(false)});
  return {getPreview:()=>preview,setPreview};
}
