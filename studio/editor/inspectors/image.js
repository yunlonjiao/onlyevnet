import {patchFieldCommand,replaceStateCommand} from '../../shared/project-commands.js';
import {clearImageTwin} from '../studio-image-variants.js';
import {mediaFieldHtml} from '../media-field-html.js';
import {editorContractFor} from '../studio-template-editor.js';

export function createImageInspector({
  $, getState, getDeep, setInspector, inspector, esc, moreMapsMarkup, bindMoreMaps,
  openCollectionManager, setPageContentActive, mutateItem, checkpoint, setDeep, save,
  send, toast
}) {
  const bindReplace = (path) => {
    const button = $('#replaceImage');
    if (button) button.onclick = () => { $('#imageInput').dataset.path = path; $('#imageInput').click(); };
  };
  const focusMedia=()=>requestAnimationFrame(()=>inspector.querySelector('#replaceImage,#removeImage')?.focus({preventScroll:true}));
  function open(path) {
    const state = getState();
    const current = getDeep(path);
    if (path === 'heroImage' && editorContractFor(state.templateId).bookHeroCrop) {
      setInspector('封面', '封面图', mediaFieldHtml({label:'封面图',src:current,extraClass:'hero-media-field',upload:'id="replaceImage"',remove:'id="removeImage"'}));
      bindReplace(path);
       $('#removeImage')?.addEventListener('click', () => { checkpoint(); const old=getDeep(path); setDeep(path, ''); clearImageTwin(state, path, old); setDeep('mobileHeroImage', ''); save(); send(replaceStateCommand(state)); open(path); });
      focusMedia();
      return;
    }
    if (path === 'venueMap.image' || /^guide\.items\.\d+\.image$/.test(path)) {
      const guideMatch = path.match(/^guide\.items\.(\d+)\.image$/), guideItem = guideMatch ? state.guide?.items?.[Number(guideMatch[1])] : null;
      const isGuideRoute = !!guideItem && guideItem.preset === 'traffic';
      const title = isGuideRoute ? '入口示意图 / 交通路线图' : '场地图';
      const isHomeMap = path === 'venueMap.image' && !!editorContractFor(state.templateId).homeMapImage;
      const markup = isHomeMap ?
        mediaFieldHtml({label:'场地图 KV',src:current,extraClass:'hero-media-field',upload:'id="replaceImage"',remove:'id="removeImage"'}) +
        '<div class="item-media"><span>地图关联入口</span><div class="map-links-editor-preview">' +
        (state.venueMap?.links || []).map((x, i) => '<button type="button" class="ghost map-link-edit" data-map-link-index="' + i + '"><span>' + esc(x.label || '链接 ' + (i + 1)) + '</span></button>').join('') +
        '<button type="button" class="ghost" id="addMapLink">＋ 添加关联入口</button></div></div>' :
        mediaFieldHtml({label:title,src:current,extraClass:'venue-map-media',upload:'id="replaceImage"',remove:'id="removeImage"'});
      setInspector(title, isHomeMap ? '图片与关联链接' : title, markup + (path === 'venueMap.image' ? moreMapsMarkup() : ''));
      if (path === 'venueMap.image') bindMoreMaps();
      if (isHomeMap) {
        inspector.querySelectorAll('[data-map-link-index]').forEach((btn) => btn.addEventListener('click', () => {
          openCollectionManager('explore', Number(btn.dataset.mapLinkIndex));
        }));
        $('#addMapLink')?.addEventListener('click', () => mutateItem('explore', (state.venueMap?.links || []).length - 1, 'add'));
      }
      bindReplace(path);
      $('#removeImage')?.addEventListener('click', () => { checkpoint(); setDeep(path, ''); save(); send(replaceStateCommand(state)); open(path); });
      focusMedia();
      return;
    }
    const label=/^tickets\./.test(path)?'票务图片':/^sponsors\./.test(path)?'赞助图':/^guests\./.test(path)?'嘉宾图片':/^socialLinks\./.test(path)?'社群图片':/^booths\./.test(path)?'社团图片':/^products\./.test(path)?'制品图片':/^updates\./.test(path)?'公告图片':'图片';
    setInspector('媒体', label, mediaFieldHtml({label,src:current,extraClass:'hero-media-field',upload:'id="replaceImage"',remove:'id="removeImage"'}));
    bindReplace(path);
     $('#removeImage')?.addEventListener('click', () => { checkpoint(); const old=getDeep(path); setDeep(path, ''); clearImageTwin(state, path, old); save(); send(replaceStateCommand(state)); toast('图片已移除'); open(path); });
    focusMedia();
  }
  return {open};
}
