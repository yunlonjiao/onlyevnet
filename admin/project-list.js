/*
 * Project list rendering. Data and actions are injected by the admin page so
 * this module only owns card markup, filtering and selection state.
 */
export function renderProjectList({
  projects,
  filter = '',
  selected,
  selectMode,
  getTemplate,
  formatTime,
  studioUrl,
  hasUnpublishedChanges,
  writeProjects,
  renderOverview,
  updateSelectBar,
  duplicateProjects,
  manageCollaborators,
  unpublishProject,
  moveToTrash,
  retryUpload,
  downloadArchive
}) {
  const unique = dedupeProjects(projects);
  if (unique.length !== projects.length) writeProjects(unique);
  projects = unique;

  const term = filter.trim().toLocaleLowerCase();
  const grid = document.querySelector('#projectGrid');
  const empty = document.querySelector('#emptyProjects');
  grid.innerHTML = '';
  const visible = projects.filter(project => !term || String(project.name || '').toLocaleLowerCase().includes(term));
  const visibleIds = visible.map(project => project.id);

  document.querySelector('#projectCount').textContent = String(projects.length);
  renderOverview();
  empty.hidden = projects.length > 0;

  visible
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
    .forEach(project => {
      const frag = document.querySelector('#projectCardTemplate').content.cloneNode(true);
      const card = frag.querySelector('.project-card');
      const pending = !!project.pendingUpload;
      const status = project.siteUrl ? 'published' : 'draft';
      card.dataset.projectId = project.id;
      card.classList.toggle('is-selected', selected.has(project.id));

      const pick = card.querySelector('.card-select');
      const pickInput = pick.querySelector('input');
      pick.hidden = !selectMode;
      pickInput.checked = selected.has(project.id);
      pickInput.onchange = () => {
        if (pickInput.checked) selected.add(project.id);
        else selected.delete(project.id);
        card.classList.toggle('is-selected', pickInput.checked);
        updateSelectBar();
      };

      card.querySelector('.duplicate-project').onclick = async () => {
        await duplicateProjects([project]);
      };
      const collabBtn = card.querySelector('.collab-project');
      if (collabBtn) collabBtn.onclick = () => manageCollaborators(project);

      card.querySelector('.project-card-title b').textContent = project.name || '未命名活动';
      card.querySelector('.project-card-title span').textContent = project.siteUrl || '尚未发布游客网站';
      if (project.shared) {
        const badge = document.createElement('span');
        badge.className = 'shared-badge';
        badge.textContent = '共享';
        card.querySelector('.project-card-title b').after(badge);
      }
      card.querySelector('.project-template').textContent = getTemplate(project.templateId)?.label || project.templateId || '模板';
      card.querySelector('.project-time').textContent = '更新 ' + formatTime(project.updatedAt);

      const statusEl = card.querySelector('.project-status');
      const stale = hasUnpublishedChanges(project);
      statusEl.textContent = pending ? '尚未上传' : stale ? '有未发布修改' : status === 'published' ? '已发布' : '草稿';
      statusEl.classList.toggle('pending-pill', pending);
      statusEl.classList.toggle('published', status === 'published' && !stale);
      statusEl.classList.toggle('stale-pill', stale || pending);

      const edit = card.querySelector('.edit-project');
      if (pending) {
        edit.textContent = '重新上传';
        edit.onclick = () => retryUpload(project);
      } else {
        edit.onclick = () => { location.href = studioUrl(project); };
      }
      const open = card.querySelector('.open-site');
      const unpublish = card.querySelector('.unpublish-site');
      const archive = card.querySelector('.download-archive');
      if (project.siteUrl) {
        open.hidden = false;
        open.href = project.siteUrl;
        unpublish.hidden = false;
        if(archive){archive.hidden=false;archive.onclick=()=>downloadArchive(project,archive);}
        open.addEventListener('click', event => {
          event.preventDefault();
          const url = String(project.siteUrl || '').trim();
          if (!/^https?:\/\//i.test(url)) {
            alert('这个项目没有有效的游客网站地址。');
            return;
          }
          const win = window.open(url, '_blank', 'noopener');
          if (!win) location.href = url;
        });
      }
      unpublish.onclick = () => unpublishProject(project);
      card.querySelector('.delete-project').onclick = () => moveToTrash([project]);
      grid.appendChild(frag);
    });

  if (!visible.length && projects.length) {
    grid.innerHTML = '<div class="empty-projects" style="grid-column:1/-1"><b>没有找到匹配项目</b><p>换一个关键词试试。</p></div>';
  }
  updateSelectBar();
  return {projects, visibleIds};
}

function dedupeProjects(list) {
  const seen = new Set();
  const out = [];
  for (const project of [...list].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))) {
    const keys = [
      project.cloudProjectId && 'c:' + project.cloudProjectId,
      project.localProjectId && 'l:' + project.localProjectId,
      'i:' + project.id,
      // The same event can arrive once from the cloud and once from a backup import. Keep one
      // card when template, name and last update all match; duplicated projects get a new name.
      project.templateId && project.name && project.updatedAt && 'n:' + project.templateId + ':' + project.name + ':' + project.updatedAt
    ].filter(Boolean);
    if (keys.some(key => seen.has(key))) continue;
    keys.forEach(key => seen.add(key));
    out.push(project);
  }
  return out;
}
