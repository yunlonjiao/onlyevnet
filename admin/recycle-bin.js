/* Recycle-bin cards and selection. Deletion and purge actions stay in app.js. */
export function renderRecycleBin({
  trash,
  selected,
  getTemplate,
  formatTime,
  daysLeft,
  restoreFromTrash,
  purgeFromTrash,
  updateBar
}) {
  const grid = document.querySelector('#binGrid');
  grid.innerHTML = '';
  document.querySelector('#emptyBin').hidden = trash.length > 0;
  [...trash]
    .sort((a, b) => String(b.deletedAt || '').localeCompare(String(a.deletedAt || '')))
    .forEach(project => {
      const frag = document.querySelector('#binCardTemplate').content.cloneNode(true);
      const card = frag.querySelector('.bin-card');
      card.dataset.projectId = project.id;
      card.querySelector('.project-card-title b').textContent = project.name || '未命名活动';
      if (project.shared) {
        const badge = document.createElement('span');
        badge.className = 'shared-badge';
        badge.textContent = '共享';
        card.querySelector('.project-card-title b').after(badge);
      }
      const days=daysLeft(project);
      card.querySelector('.project-card-title span').textContent = days===null ? '等待同步保留期限' :
        days===0 ? '已过恢复期限' : '还可恢复 ' + days + ' 天';
      card.querySelector('.project-template').textContent = getTemplate(project.templateId)?.label || project.templateId || '模板';
      card.querySelector('.project-time').textContent = '删除了 ' + formatTime(project.deletedAt);

      const input = card.querySelector('.select-project');
      input.checked = selected.has(project.id);
      card.classList.toggle('is-selected', input.checked);
      input.onchange = () => {
        if (input.checked) selected.add(project.id);
        else selected.delete(project.id);
        card.classList.toggle('is-selected', input.checked);
        updateBar();
      };
      card.querySelector('.restore-project').onclick = () => restoreFromTrash([project]);
      card.querySelector('.purge-project').onclick = () => purgeFromTrash([project]);
      grid.appendChild(frag);
    });
  updateBar();
}

export function updateRecycleBar({trash, selected}) {
  for (const id of [...selected]) {
    if (!trash.some(project => project.id === id)) selected.delete(id);
  }
  document.querySelector('#binSelectedCount').textContent = String(selected.size);
  document.querySelector('#binRestoreBtn').disabled = !selected.size;
  document.querySelector('#binPurgeBtn').disabled = !selected.size;
  document.querySelector('#binEmptyBtn').hidden = !trash.length;
  document.querySelector('#selectAllBin').checked = !!trash.length && trash.every(project => selected.has(project.id));
}
