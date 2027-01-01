import {pendingDraft,writeProjectState} from '../studio/editor/studio-storage.js';
import {saveImportedProject} from './project-upload.js';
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
  recordTrashTime,
  cloudIdOf,
  getPublishRecord,
  publishStorageKey,
  deleteSite,
  deleteCloudProject,
  restoreCloudProject,
  purgeCloudProject,
  purgeLocalData,
  projectStorageKey,
  readLocalState,
  writeLargeState,
  copyCost,
  ensureProject,
  duplicateProject,
  setCloudId,
  loadConfig,
  saveConfig,
  hasSession,
  uid,
  defaultTemplateId
}) {
  const missingInCloud=error=>[404,410].includes(error?.status);

  async function takeSiteOffline(project) {
    const record = getPublishRecord(project);
    if (!record.siteId || !record.cloudProjectId) return false;
    try {
      await deleteSite({siteId: record.siteId, projectId: record.cloudProjectId});
      localStorage.removeItem(publishStorageKey(project));
      return true;
    } catch(error) {
      if(missingInCloud(error)){
        localStorage.removeItem(publishStorageKey(project));
        return true;
      }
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
      const cloudId = cloudIdOf(project);
      if (project.siteUrl && !cloudId && !(await takeSiteOffline(project))) {
        skipped.push(project.name || '未命名活动');
        continue;
      }
      if (cloudId && !hasSession()) { skipped.push(project.name); continue; }
      let deletedAt;
      if (cloudId) {
        try {
          const result = await deleteCloudProject(cloudId);
          deletedAt = result.deletedAt;
          recordTrashTime(cloudId,result);
          localStorage.removeItem(publishStorageKey(project));
        }
        catch(error) {
          if(missingInCloud(error)){
            deletedAt = new Date().toISOString();
            localStorage.removeItem(publishStorageKey(project));
          } else {
            skipped.push(project.name || '未命名活动');
            continue;
          }
        }
      }
      moved.push({...project, deletedAt: deletedAt || new Date().toISOString()});
    }
    if (moved.length) {
      const ids = new Set(moved.map(project => project.id));
      commitTrash([
        ...moved.map(project => ({
          ...project,
          siteUrl: '',
          status: 'draft',
          cloudProjectId: cloudIdOf(project) || undefined
        })),
        ...getTrash()
      ]);
      commitProjects(getProjects().filter(project => !ids.has(project.id)));
    }
    selected.clear();
    renderProjects(currentSearch());
    if (skipped.length) {
      alert('下面的活动没能删除，请核对网站和云端状态：\n' + skipped.join('、') + '\n请稍后再试。');
    }
  }

  async function applyTrashAction(list, action, notify = true, {missingIsDone = false} = {}) {
    const pending = [];
    const completed = [];
    for (const project of list) {
      try {
        const cloudId = cloudIdOf(project);
        if (cloudId && !hasSession()) {
          pending.push(project.name || '未命名活动');
          continue;
        }
        if (cloudId) await action(cloudId);
        completed.push(project);
      } catch (error) {
        if (missingIsDone && missingInCloud(error)) {
          completed.push(project);
          continue;
        }
        alert('「' + project.name + '」未同步到云端。' + error.message);
      }
    }
    if (notify && pending.length) alert('请登录后再处理以下云端活动：' + pending.join('、'));
    return completed;
  }

  async function restoreFromTrash(list) {
    list = await applyTrashAction(list,restoreCloudProject);
    if (!list.length) return;
    const ids = new Set(list.map(project => project.id));
    const now = new Date().toISOString();
    commitProjects([
      ...getProjects(),
      ...list.map(({deletedAt, ...project}) => ({...project, status: 'draft', siteUrl: '', updatedAt: now}))
    ]);
    commitTrash(getTrash().filter(project => !ids.has(project.id)));
    for (const id of ids) binSelected.delete(id);
    renderBin();
    renderProjects(currentSearch());
  }

  async function purgeFromTrash(list, {ask = true} = {}) {
    if (!list.length) return;
    if (ask && !confirm('永久删除 ' + list.length + ' 个活动？图片也会一起删掉，无法恢复。')) return;
    list = await applyTrashAction(list,purgeCloudProject,ask,{missingIsDone:true});
    if (!list.length) return;
    const ids = new Set(list.map(project => project.id));
    for (const project of list) purgeLocalData(project);
    commitTrash(getTrash().filter(project => !ids.has(project.id)));
    for (const id of ids) binSelected.delete(id);
    renderBin();
  }

  function purgeExpiredTrash(existing) {
    return purgeFromTrash(getTrash().filter(project => (!existing || existing.has(project.id)) && project.deletedAt && daysLeft(project) === 0), {ask: false});
  }

  async function duplicateProjects(list) {
    const made = [];
    const used = new Set([...getProjects(), ...getTrash()].map(item => String(item.name || '')));
    for (const project of list) {
      const templateId = project.templateId || defaultTemplateId;
      const id = uid();
      const baseName = (String(project.name || '未命名活动').replace(/(\s*副本(\s*\d+)?)+$/, '').trim() || '未命名活动').slice(0,70);
      let name = baseName + ' 副本';
      let index = 2;
      while (used.has(name)) {
        name = baseName + ' 副本 ' + index;
        index++;
      }
      name = name.slice(0, 80);
      used.add(name);

      const sourceKey = projectStorageKey(project);
      const cloudId = cloudIdOf(project);
      let copiedFromCloud = false;
      let state;
      try {
        if (cloudId && hasSession() && !project.pendingUpload && !await pendingDraft(sourceKey)) {
          state = (await loadConfig(cloudId)).config;
          copiedFromCloud = Boolean(duplicateProject);
        } else {
          state = await readLocalState(project);
        }
        if (state) {
          state = {...state, projectId:id, templateId, eventName:name, projectName:name};
          delete state.visitorSiteUrl;
          const key = projectStorageKey({templateId,id});
          await writeProjectState(key,state,writeLargeState);
        }
      } catch {
        alert('无法读取或保存「' + project.name + '」的副本。');
        continue;
      }
      copyCost(project.id, id);
      made.push({
        project: {id, name, templateId, status: 'draft', siteUrl: '', updatedAt: new Date().toISOString(), ...(copiedFromCloud ? {copySourceCloudId: cloudId, copyRequestKey: 'copy-' + id} : {})},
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
            const projectId = project.copySourceCloudId && project.copyRequestKey
              ? (await duplicateProject(project.copySourceCloudId, project.copyRequestKey)).id
              : await ensureProject({templateId:project.templateId, projectId:project.id, name:project.name});
            if (project.copySourceCloudId) setCloudId?.(project.templateId, project.id, projectId);
            await saveImportedProject(project,projectId,state,loadConfig,saveConfig);
            project.cloudProjectId = projectId;
            delete project.pendingUpload;
            delete project.copySourceCloudId;
            delete project.copyRequestKey;
          } catch {
            project.pendingUpload = true;
          }
        }
      }
    }
    commitProjects([...getProjects()]);
    return made.length;
  }

  return {takeSiteOffline, moveToTrash, restoreFromTrash, purgeFromTrash, purgeExpiredTrash, duplicateProjects};
}
