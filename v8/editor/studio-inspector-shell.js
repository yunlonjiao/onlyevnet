export function createInspectorShell({inspector, escapeHtml, fitMobileInspectorTextareas, renderInspector}) {
  function stripImageActions(root) {
    if (!root) return;
    const keep = '[data-remove-media],[data-hero-image-remove],[data-custom-item-image-remove],[data-cover-kv-remove],[data-kv-image-remove],[data-optional-image-remove],[data-banner-remove],[data-traffic-image-remove],[data-direct-product-remove-image],[data-seo-image-remove],[data-more-map-remove],.item-media-remove,.mn-media-remove,#removeImage';
    root.querySelectorAll('.item-media-row:has(img),.mn-media-row:has(img)').forEach(row => {
      row.querySelectorAll('button,a').forEach(el => {
        if (!el.matches(keep)) el.remove();
        else el.classList.add('media-action-remove');
      });
    });
  }

  function setInspector(kicker, title, html) {
    renderInspector(inspector, escapeHtml, kicker, title, html);
    if (inspector) inspector.scrollTop = 0;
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
    stripImageActions(inspector);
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
    document.querySelectorAll('[data-workspace]').forEach(button => button.classList.toggle('active', button.dataset.workspace === target));
    document.querySelectorAll('[data-workspace-panel]').forEach(panel => {
      const on = panel.dataset.workspacePanel === target;
      panel.hidden = !on;
      panel.classList.toggle('active', on);
    });
  }

  return {setInspector, showEmpty, setWorkspace};
}
