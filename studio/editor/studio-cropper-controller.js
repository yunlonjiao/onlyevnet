export function createCropperController(deps) {
  let ui = null;
  let promise = null;

  function ensure() {
    if (promise) return promise;
    promise = import('/studio/editor/studio-image-cropper.js').then(({createImageCropper}) => {
      ui = createImageCropper(deps);
      ui.bind();
      return ui;
    });
    return promise;
  }

  function open(src, path, returnCollection, returnIndex, ownedUrl) {
    ensure()
      .then(cropper => cropper.open(src, path, returnCollection, returnIndex, ownedUrl))
      .catch(error => {
        console.error('[OnlyEvent crop]', error);
        deps.toast('图片编辑器加载失败');
      });
  }

  function close() {
    ui?.close();
  }

  function warm() {
    const input = document.getElementById('imageInput');
    if (input) input.addEventListener('click', () => ensure(), {capture: true});
    if ('requestIdleCallback' in window) requestIdleCallback(() => ensure(), {timeout: 2500});
    else setTimeout(() => ensure(), 1200);
  }

  return {ensure, open, close, warm};
}
