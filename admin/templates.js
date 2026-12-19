/* Template gallery and preview dialog. Project creation stays in app.js. */
export function createTemplateGallery({listTemplates, groups, getTemplate, templateTag}) {
/** @type {(selector:string)=>any} */
const $ = selector => document.querySelector(selector);
  let filter = 'all';
  let previewId = '';

  function renderFilters() {
    const all = listTemplates();
    const row = $('#templateFilters');
    row.innerHTML = '';
    const options = [
      {id: 'all', label: '全部', count: all.length},
      ...groups.map(group => ({
        id: group.id,
        label: group.label,
        count: all.filter(template => template.group === group.id).length
      })).filter(group => group.count)
    ];
    options.forEach(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('role', 'tab');
      button.dataset.filter = option.id;
      button.className = option.id === filter ? 'active' : '';
      button.setAttribute('aria-selected', String(option.id === filter));
      button.innerHTML = '<span></span><i></i>';
      button.firstChild.textContent = option.label;
      button.lastChild.textContent = String(option.count);
      row.appendChild(button);
    });
  }

  function render() {
    renderFilters();
    const templates = listTemplates().filter(template => filter === 'all' || template.group === filter);
    const grid = $('#templateGrid');
    grid.innerHTML = '';
    templates.forEach(template => {
      const card = document.createElement('article');
      card.className = 'template-card template-art-' + String(template.artDirection || 'default').replace(/[^a-z0-9-]/gi, '');
      card.dataset.templateId = template.id;
      card.dataset.group = template.group || '';
      const label = template.label.replace(/[<>&"]/g, '');
      card.innerHTML =
        '<button class="template-cover" type="button" data-preview="' + template.id + '" aria-label="预览 ' + label + '"><img src="/admin/covers/template-' + template.id.slice(0, 2) + '.png" alt="' + label + ' 的首屏" loading="lazy"><span class="template-cover-hint">点击预览</span></button>' +
        '<div class="template-card-body"><span>模板 ' + template.id.slice(0, 2) + '</span><h2>' + label + '</h2><p></p><div class="template-card-footer"><span class="template-tag"></span><div class="template-card-actions"><button class="preview-template" data-preview="' + template.id + '" type="button">预览</button><button class="use-template" data-template="' + template.id + '" type="button">使用此模板</button></div></div></div>';
      card.querySelector('p').textContent = template.description;
      card.querySelector('.template-tag').textContent = templateTag(template);
      grid.appendChild(card);
    });
  }

  function openPreview(templateId) {
    const template = getTemplate(templateId);
    previewId = template.id;
    $('#previewTitle').textContent = template.label;
    $('#previewText').textContent = templateTag(template);
    document.querySelectorAll('[data-preview-device]').forEach(button => {
      button.classList.toggle('active', button.dataset.previewDevice === 'desktop');
    });
    $('#previewStage').classList.remove('mobile');
    $('#previewFrame').src = '/studio/preview.html?template=' + encodeURIComponent(template.id) + '&project=default&embed=1';
    $('#previewDialog').showModal();
  }

  function closePreview() {
    $('#previewDialog').close();
    $('#previewFrame').src = 'about:blank';
  }

  function setFilter(next) {
    filter = next;
  }

  return {render, setFilter, openPreview, closePreview, previewId: () => previewId};
}
