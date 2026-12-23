import {stripMediaActions} from '../media-action-cleanup.js';
export function createInspectorShell({inspector, escapeHtml, fitMobileInspectorTextareas, renderInspector}) {
  let workspace='pages';

  function setInspector(kicker, title, html) {
    const previousTitle=inspector?.dataset.oeInspectorTitle||'';
    const previousScroll=inspector?.scrollTop||0;
    const previousBodyScroll=inspector?.querySelector('.inspector-body')?.scrollTop||0;
    renderInspector(inspector, escapeHtml, kicker, title, html);
    if (inspector) {
      inspector.dataset.oeInspectorTitle=title;
      inspector.scrollTop=previousTitle===title?previousScroll:0;
      const body=inspector.querySelector('.inspector-body');if(body)body.scrollTop=previousTitle===title?previousBodyScroll:0;
    }
    if (inspector && document.querySelector('#canvas')?.classList.contains('mobile')) {
      const rename = [
        ['item-media', 'mn-media'], ['item-media-row', 'mn-media-row'], ['item-media-empty', 'mn-media-empty'],
        ['item-media-thumb', 'mn-media-thumb'], ['item-media-remove', 'mn-media-remove'], ['item-fields', 'mn-fields'],
        ['reference-panel', 'mn-reference-panel'], ['reference-list', 'mn-reference-list'], ['item-actions', 'mn-field-actions'],
        ['item-inspector-head', 'mn-inspector-head'], ['item-tools', 'mn-tools']
      ];
      inspector.querySelectorAll('.item-media,.item-media-row,.item-media-empty,.item-media-thumb,.item-media-remove,.item-fields,.reference-panel,.reference-list,.item-actions,.item-inspector-head,.item-tools').forEach(el => {
        rename.forEach(([from, to]) => {
          if (el.classList.contains(from)) el.classList.replace(from, to);
        });
      });
    }
    stripMediaActions(inspector);
    inspector?.querySelectorAll('button').forEach(btn => btn.classList.add('oe-inspector-action'));
    inspector?.querySelectorAll('.inspector-body label').forEach(el => el.classList.add('oe-inspector-row'));
    inspector?.querySelectorAll('.inspector-body input:not([type=checkbox]):not([type=radio]),.inspector-body select,.inspector-body textarea').forEach(el => el.classList.add('oe-inspector-control'));
    requestAnimationFrame(() => {
      inspector?.querySelectorAll('.inspector-body label').forEach(el => el.classList.add('oe-inspector-row'));
      inspector?.querySelectorAll('.inspector-body input:not([type=checkbox]):not([type=radio]),.inspector-body select,.inspector-body textarea').forEach(el => el.classList.add('oe-inspector-control'));
    });
    requestAnimationFrame(fitMobileInspectorTextareas);
    setTimeout(fitMobileInspectorTextareas, 60);
  }

  function showEmpty() {
    setInspector('属性', '未选择内容', '<div class="inspector-empty"><div class="empty-visual"><span></span><span></span><span></span></div><b>从画布或左侧内容库选择内容</b></div>');
  }

  function setWorkspace(name) {
    const target = document.querySelector('[data-workspace-panel="' + name + '"]') ? name : 'pages';
    workspace=target;
    document.querySelectorAll('[data-workspace]').forEach(button => /** @type {HTMLElement} */ (button).classList.toggle('active', /** @type {HTMLElement} */ (button).dataset.workspace === target));
    document.querySelectorAll('[data-workspace-panel]').forEach(panel => {
      const el = /** @type {HTMLElement} */ (panel);
      const on = el.dataset.workspacePanel === target;
      el.hidden = !on;
      el.classList.toggle('active', on);
    });
  }

  return {setInspector, showEmpty, setWorkspace, getWorkspace:()=>workspace};
}
