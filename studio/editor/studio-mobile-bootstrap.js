import {createMobileRuntime} from './studio-mobile-runtime.js';

// 18B: mobile editor interaction is assembled independently from the desktop
// controller graph. Business callbacks are injected, never imported from app.js.
export function startMobileEditorRuntime({getState,send,openCollectionManager,refreshPublishChecks,stageRowRefresh}){
  const runtime=createMobileRuntime({
    getState,send,openCollectionManager,refreshPublishChecks,stageRowRefresh,
    shouldDropAnimationPage:current=>current.presentationProfile?.animationPage===false
  });
  runtime.start();
}
