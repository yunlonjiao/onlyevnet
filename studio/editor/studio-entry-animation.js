import {patchFieldCommand,replaceStateCommand} from '../shared/project-commands.js';
import {clearImageTwin} from './studio-image-variants.js';
import {entryAnimationHtml, coverKvHtml} from './studio-entry-animation-html.js';
import {editorContractFor} from './studio-template-editor.js';

export function createEntryAnimationInspector({$, getState, setInspector, inspector, esc, checkpoint, save, send, setDeep}) {
  function open() {
    const state = getState();
    if (editorContractFor(state.templateId).entryAnimationMode === 'book') {
      setInspector('入场动画', '封面图', coverKvHtml(state, esc));
      inspector.querySelector('[data-cover-kv]')?.addEventListener('click', () => {
        const input = $('#imageInput');
        input.dataset.path = 'heroImage';
        input.click();
      });
      inspector.querySelector('[data-cover-kv-remove]')?.addEventListener('click', () => {
        checkpoint(); setDeep('heroImage', ''); open();
      });
      return;
    }
    setInspector('入场动画', '开屏设置', entryAnimationHtml(state, esc));
    inspector.querySelectorAll('[data-kv-image]').forEach((btn) => btn.addEventListener('click', () => {
      const input = $('#imageInput');
      input.dataset.path = 'entryAnimation.' + btn.dataset.kvImage;
      input.click();
    }));
    inspector.querySelectorAll('[data-kv-image-remove]').forEach((btn) => btn.addEventListener('click', () => {
      checkpoint();
      const key = btn.dataset.kvImageRemove;
      const old = state.entryAnimation[key];
      state.entryAnimation[key] = '';
      clearImageTwin(state, 'entryAnimation.' + key, old);
      save();
      send(replaceStateCommand(state));
      open();
    }));
    inspector.querySelector('[data-entry-enabled]')?.addEventListener('change', (e) => {
      const enabled = !!e.target.checked;
      checkpoint();
      state.entryAnimation.enabled = enabled;
      save();
      send(replaceStateCommand(state));
      send(enabled ? {type: 'OE_PREVIEW_ENTRY', play: false} : {type: 'OE_HIDE_ENTRY_PREVIEW'});
    });
  }
  return {open};
}
