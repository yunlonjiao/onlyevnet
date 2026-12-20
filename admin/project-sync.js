/*
 * Project sync: one place for local -> cloud uploads and trash pulls.
 *
 * The server is the source of truth. A local project is uploaded through the
 * idempotent POST /api/projects (localProjectId), so retries and repeated
 * refreshes cannot create duplicates.
 */
export function createProjectSync({
  session,
  getProjects,
  commitProjects,
  listProjects,
  getTemplateIds,
  publishKeyFor,
  getSite,
  getTrash,
  commitTrash,
  listTrash,
  loadConfig,
  saveConfig,
  ensureProject,
  uploadImage,
  getCloudId,
  setCloudId,
  removeState,
  readLocalState,
  defaultTemplateId
}) {
  let report = { uploaded: 0, noState: 0, failed: 0, already: 0, lastError: '' };

  function resetReport() {
    report = { uploaded: 0, noState: 0, failed: 0, already: 0, lastError: '' };
  }

  async function replaceInlineImages(value, projectId) {
    if (!uploadImage) return value;
    if (typeof value === 'string' && value.startsWith('data:image/')) {
      const blob = await (await fetch(value)).blob();
      return await uploadImage({blob, projectId, filename: 'migrated.webp'});
    }
    if (Array.isArray(value)) {
      return await Promise.all(value.map(item => replaceInlineImages(item, projectId)));
    }
    if (value && typeof value === 'object') {
      const out = {};
      for (const [key, item] of Object.entries(value)) out[key] = await replaceInlineImages(item, projectId);
      return out;
    }
    return value;
  }

  async function saveWithRetry(projectId, config) {
    let lastError;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        let baseVersion = '';
        try {
          const current = await loadConfig(projectId);
          baseVersion = current?.version || current?.project?.version || current?.project?.updatedAt || '';
        } catch {}
        await saveConfig({projectId, config, baseVersion});
        return;
      } catch (err) {
        lastError = err;
        const status = Number(err?.status || 0);
        if (status >= 400 && status < 500 && ![408, 409, 425, 429].includes(status)) throw err;
        if (attempt < 4) await new Promise(resolve => setTimeout(resolve, Math.min(2000, 300 * 2 ** attempt)));
      }
    }
    throw lastError;
  }

  async function uploadLocalProjects(remoteIds = new Set()) {
    if (!session()) return report;
    resetReport();
    let changed = false;
    const removed = new Set();
    for (const project of getProjects()) {
      const templateId = project.templateId || defaultTemplateId;
      const linked = project.cloudProjectId || getCloudId(templateId, project.id) || '';
      if (linked && remoteIds.has(linked)) {
        report.already++;
        continue;
      }
      const state = readLocalState(project);
      if (!state || typeof state !== 'object') {
        report.noState++;
        continue;
      }
      try {
        const cloudProjectId = await ensureProject({
          templateId,
          projectId: project.id,
          name: project.name || state.eventName || '未命名活动'
        });
        const config = await replaceInlineImages({...state, templateId}, cloudProjectId);
        await saveWithRetry(cloudProjectId, config);
        project.cloudProjectId = cloudProjectId;
        project.localProjectId = project.id;
        project.updatedAt = new Date().toISOString();
        setCloudId(templateId, project.id, cloudProjectId);
        removeState?.(project);
        removed.add(project.id);
        report.uploaded++;
      } catch (err) {
        project.pendingUpload = true;
        report.failed++;
        report.lastError = (project.name || project.id) + '：' + (err?.message || '上传失败');
        console.warn('[project-sync] upload failed', project.id, err);
        changed = true;
      }
    }
    if (removed.size) commitProjects(getProjects().filter(project => !removed.has(project.id)));
    else if (changed) commitProjects(getProjects());
    return report;
  }

  async function pullTrash() {
    if (!session()) return 0;
    let remote = [];
    try {
      remote = await listTrash();
    } catch {
      return 0;
    }
    if (!remote.length) return 0;
    const trash = getTrash();
    const known = new Set(trash.map(project => project.cloudProjectId || project.id));
    const added = remote
      .filter(project => !known.has(project.id))
      .map(project => ({
        id: project.id,
        name: project.name || '未命名活动',
        templateId: project.templateId || defaultTemplateId,
        status: 'draft',
        siteUrl: '',
        updatedAt: project.updatedAt,
        cloudProjectId: project.id,
        deletedAt: project.deletedAt || new Date().toISOString()
      }));
    const remoteIds = new Set(remote.map(project => project.id));
    const next = [...trash, ...added].filter(project => remoteIds.has(project.cloudProjectId || project.id));
    if (next.length !== trash.length || added.length) commitTrash(next);
    return added.length;
  }

  function reconcileProjects(remoteIds) {
    const kept = getProjects().filter(project => {
      const cloudId = project.cloudProjectId || getCloudId(project.templateId || defaultTemplateId, project.id);
      if (cloudId) return remoteIds.has(cloudId);
      return !!readLocalState(project);
    });
    if (kept.length !== getProjects().length) commitProjects(kept);
  }

  async function pullProjects() {
    if (!session()) return {added: 0};
    let remote = await listProjects();
    await uploadLocalProjects(new Set(remote.map(project => project.id)));
    try {
      remote = await listProjects();
    } catch {}
    const remoteIds = new Set(remote.map(project => project.id));
    const projects = getProjects();
    const staleShared = projects.filter(project => project.shared && !remoteIds.has(project.cloudProjectId || project.id));
    if (staleShared.length) commitProjects(projects.filter(project => !staleShared.includes(project)));

    const known = new Set(
      [...getProjects(), ...getTrash()]
        .map(project => project.cloudProjectId || getCloudId(project.templateId || defaultTemplateId, project.id))
        .filter(Boolean)
    );
    const templateIds = new Set(getTemplateIds());
    const added = [];

    const restorePublication = async item => {
      if (!item.visitorSiteUrl) return;
      const local = getProjects().find(project => (project.cloudProjectId || getCloudId(project.templateId || defaultTemplateId, project.id)) === item.id);
      const key = publishKeyFor(item, local);
      try {
        if (JSON.parse(localStorage.getItem(key) || '{}').siteId) return;
      } catch {}
      if (item.siteId) {
        try {
          localStorage.setItem(key, JSON.stringify({
            siteId: item.siteId,
            cloudProjectId: item.id,
            slug: (String(item.visitorSiteUrl || '').replace(/^https?:\/\//, '').split('.onlyevent.cn')[0]) || '',
            url: item.visitorSiteUrl,
            publishedAt: item.updatedAt
          }));
        } catch {}
        return;
      }
      try {
        const site = await getSite(item.id);
        if (site) localStorage.setItem(key, JSON.stringify({siteId: site.id, cloudProjectId: item.id, slug: site.slug, url: site.url, publishedAt: site.updated_at}));
      } catch {}
    };

    const localTemplateByCloud = new Map();
    const localTemplateByLocalId = new Map();
    for (const project of [...getProjects(), ...getTrash()]) {
      const cloudId = project.cloudProjectId || getCloudId(project.templateId || defaultTemplateId, project.id);
      if (cloudId) localTemplateByCloud.set(cloudId, project.templateId || '');
      if (project.localProjectId) localTemplateByLocalId.set(project.localProjectId, project.templateId || '');
    }
    const remoteResolved = remote.map(item => {
      let templateId = item.templateId;
      if (!templateId) templateId = localTemplateByCloud.get(item.id) || localTemplateByLocalId.get(item.localProjectId) || '';
      return {...item, templateId, _backfill: !!templateId && !item.templateId};
    });
    const knownHits = remoteResolved.filter(item => known.has(item.id) || getProjects().some(project => project.id === item.id));
    await Promise.all(knownHits.map(restorePublication));
    const candidates = remoteResolved.filter(item => !known.has(item.id) && !getProjects().some(project => project.id === item.id));
    await Promise.all(candidates.map(async item => {
      try {
        let config = item.config || await loadConfig(item.id);
        if (!config || typeof config !== 'object') return;
        const resolvedTemplate = (item.templateId && templateIds.has(item.templateId)) ? item.templateId : ((config.templateId && templateIds.has(config.templateId)) ? config.templateId : defaultTemplateId);
        if (item._backfill && !config.templateId) {
          config = {...config, templateId: resolvedTemplate};
          try { await saveConfig({projectId: item.id, config}); } catch {}
        }
        localStorage.setItem('onlyevent-studio-v8:' + resolvedTemplate + ':' + item.id + ':iframe', JSON.stringify({...config, projectId: item.id, templateId: resolvedTemplate}));
        setCloudId(resolvedTemplate, item.id, item.id);
        await restorePublication({...item, templateId: resolvedTemplate});
        added.push({
          id: item.id,
          name: item.name || config.eventName || '未命名活动',
          templateId: resolvedTemplate,
          status: item.visitorSiteUrl ? 'published' : 'draft',
          siteUrl: item.visitorSiteUrl || '',
          updatedAt: item.updatedAt,
          cloudProjectId: item.id,
          shared: !!item.shared
        });
      } catch {}
    }));
    if (added.length) commitProjects([...getProjects(), ...added]);
    reconcileProjects(new Set(remote.map(project => project.id)));
    return {added: added.length};
  }

  return {
    uploadLocalProjects,
    pullProjects,
    pullTrash,
    report: () => ({ ...report })
  };
}
