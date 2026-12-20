import {configVersion} from './versioned-config.js';
/*
 * Project mutations that touch local state, cloud state and published sites.
 * The page supplies storage/state access; this module owns the mutations.
 */
export function createProjectActions({
  getProjects,
  commitProjects,
  getTrash,
  commitTrash,
  selected,
  binSelected,
  renderProjects,
  renderBin,
  currentSearch,
  daysLeft,
  cloudIdOf,
  getPublishRecord,
  publishStorageKey,
  deleteSite,
  deleteCloudProject,
  restoreCloudProject,
  purgeCloudProject,
  purgeLocalData,
  projectStorageKey,
  copyCost,
  ensureProject,
  loadConfig,
  saveConfig,
  hasSession,
  uid,
  defaultTemplateId
}) {
  async function takeSiteOffline(project) {
    const record = getPublishRecord(project);
    if (!record.siteId || !record.cloudProjectId) return false;
    try {
      await deleteSite({siteId: record.siteId, projectId: record.cloudProjectId});
      localStorage.removeItem(publishStorageKey(project));
      return true;
    } catch {
      return false;
    }
  }

  async function moveToTrash(list) {
    if (!list.length) return;
    const published = list.filter(project => project.siteUrl).length;
    const ask = '把 ' + list.length + ' 个活动移入回收站？' +
      (published ? '\n其中 ' + published + ' 个已发布，会先下线网站。' : '') +
      '\n30 天内可以恢复。';
    if (!confirm(ask)) return;

    const moved = [];
    const skipped = [];
    for (const project of list) {
      if (project.siteUrl && !(await takeSiteOffline(project))) {
        skipped.push(project.name || '未命名活动');
        continue;
      }
      moved.push(project);
    }
    if (moved.length) {
      const ids = new Set(moved.map(project => project.id));
      const when = new Date().toISOString();
      commitTrash([
        ...moved.map(project => ({
          ...project,
          siteUrl: '',
          status: 'draft',
          deletedAt: when,
          cloudProjectId: cloudIdOf(project) || undefined
        })),
        ...getTrash()
      ]);
      commitProjects(getProjects().filter(project => !ids.has(project.id)));
      // Without this the project would come back from the cloud on the next sign-in.
      if (hasSession()) {
        for (const project of moved) {
          const cloudId = cloudIdOf(project);
          if (cloudId) deleteCloudProject(cloudId).catch(() => {});
        }
      }
    }
    selected.clear();
    renderProjects(currentSearch());
    if (skipped.length) {
      alert('下面的活动没能删除，网站下线失败：\n' + skipped.join('、') + '\n请稍后再试。');
    }
  }

  async function restoreFromTrash(list) {
    if (!list.length) return;
    const ids = new Set(list.map(project => project.id));
    const now = new Date().toISOString();
    commitProjects([
      ...getProjects(),
      ...list.map(({deletedAt, ...project}) => ({...project, status: 'draft', siteUrl: '', updatedAt: now}))
    ]);
    commitTrash(getTrash().filter(project => !ids.has(project.id)));
    if (hasSession()) {
      for (const project of list) {
        if (project.cloudProjectId) restoreCloudProject(project.cloudProjectId).catch(() => {});
      }
    }
    binSelected.clear();
    renderBin();
    renderProjects(currentSearch());
  }

  function purgeFromTrash(list, {ask = true} = {}) {
    if (!list.length) return;
    if (ask && !confirm('永久删除 ' + list.length + ' 个活动？图片也会一起删掉，无法恢复。')) return;
    const ids = new Set(list.map(project => project.id));
    for (const project of list) {
      purgeLocalData(project);
      if (project.cloudProjectId && hasSession()) purgeCloudProject(project.cloudProjectId).catch(() => {});
    }
    commitTrash(getTrash().filter(project => !ids.has(project.id)));
    binSelected.clear();
    renderBin();
  }

  function purgeExpiredTrash() {
    purgeFromTrash(getTrash().filter(project => project.deletedAt && daysLeft(project) <= 0), {ask: false});
  }

  async function duplicateProjects(list) {
    const made = [];
    for (const project of list) {
      const templateId = project.templateId || defaultTemplateId;
      const id = uid();
      const baseName = String(project.name || '未命名活动').replace(/(\s*副本(\s*\d+)?)+$/, '').trim() || '未命名活动';
      const used = new Set([...getProjects(), ...getTrash()].map(item => String(item.name || '')));
      let name = baseName + ' 副本';
      let index = 2;
      while (used.has(name)) {
        name = baseName + ' 副本 ' + index;
        index++;
      }
      name = name.slice(0, 80);

      let state = null;
      try {
        state = JSON.parse(localStorage.getItem(projectStorageKey(project)) || 'null');
      } catch {}
      if (state && typeof state === 'object') {
        state = {...state, projectId: id, templateId, eventName: name};
        try {
          localStorage.setItem('onlyevent-studio-v8:' + templateId + ':' + id + ':iframe', JSON.stringify(state));
        } catch {
          alert('浏览器存储空间不足，没能复制「' + (project.name || '未命名活动') + '」。');
          continue;
        }
      }
      copyCost(project.id, id);
      made.push({
        project: {id, name, templateId, status: 'draft', siteUrl: '', updatedAt: new Date().toISOString()},
        state
      });
    }
    if (!made.length) return 0;
    commitProjects([...getProjects(), ...made.map(item => item.project)]);
    selected.clear();
    renderProjects(currentSearch());
    // Keep the copy in the cloud right away so deleting the original later cannot take shared images with it.
    if (hasSession()) {
      for (const {project, state} of made) {
        if (state) {
          try {
            const projectId = await ensureProject({templateId:project.templateId,projectId:project.id,name:project.name});
            const baseVersion = configVersion(await loadConfig(projectId));
            project.uploadBase = {id:projectId,version:baseVersion};
            await saveConfig({projectId,config:state,baseVersion});
            delete project.uploadBase;
          } catch (error) {
            project.pendingUpload = true;
            commitProjects(getProjects());
            renderProjects(currentSearch());
            console.warn('[project-copy] cloud save failed',error);
          }
        }
      }
    }
    return made.length;
  }

  return {takeSiteOffline, moveToTrash, restoreFromTrash, purgeFromTrash, purgeExpiredTrash, duplicateProjects};
}
