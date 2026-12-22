import {initStateCommand} from '../shared/editor-messages.js';
export function bindRendererMessages({
  origin,
  getFrame,
  isReady,
  markReady,
  getState,
  send,
  getPreview,
  getPage,
  toast,
  onPageNavigated,
  onSelectField,
  onFieldFocus,
  onFieldChange,
  onSelectImage,
  onCustomPage,
  onCustomItem,
  onCollection,
  onItem,
  onProduct,
  onExport
}) {
  function handler(event) {
    if (event.origin !== origin || event.source !== getFrame()?.contentWindow) return;
    const message = event.data || {};
    switch (message.type) {
      case 'OE_READY':
        if (isReady()) return;
        markReady();
        send(initStateCommand({state:getState(),mode:getPreview()?'preview':'edit',page:getPage()}));
        return;
      case 'OE_RENDER_ERROR':
        toast(message.stage === 'fallback' ? '预览加载失败' : '模块加载异常，已自动切换安全渲染');
        return;
      case 'OE_PAGE_NAVIGATED':
        onPageNavigated(String(message.page || 'home'));
        return;
      case 'OE_SELECT_FIELD':
        onSelectField(message.path);
        return;
      case 'OE_FIELD_FOCUS':
        onFieldFocus();
        return;
      case 'OE_FIELD_CHANGE':
        onFieldChange(message.path, message.value);
        return;
      case 'OE_SELECT_IMAGE':
        onSelectImage(message.path);
        return;
      case 'OE_SELECT_CUSTOM_PAGE':
        onCustomPage(message.pageId);
        return;
      case 'OE_SELECT_CUSTOM_ITEM':
        onCustomItem(message.pageId, message.index);
        return;
      case 'OE_SELECT_COLLECTION':
        onCollection(message.collection);
        return;
      case 'OE_SELECT_ITEM':
        onItem(message.collection, message.index);
        return;
      case 'OE_SELECT_PRODUCT':
        onProduct(Number(message.boothIndex), Number(message.productIndex), !!message.focusImage);
        return;
      case 'OE_EXPORT_HTML_RESULT':
        onExport(message.html);
        return;
      default:
        return;
    }
  }
  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}
