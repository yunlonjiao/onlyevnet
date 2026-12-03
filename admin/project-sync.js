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
  getTrash,
  commitTrash,
  listTrash,
  loadConfig,
  saveConfig,
  ensureProject,
  getCloudId,
  setCloudId,
  readLocalState,
  defaultTemplateId
}) {
  let report = { uploaded: 0, noState: 0, failed: 0, already: 0 };

  function resetReport() {
    report = { uploaded: 0, noState: 0, failed: 0, already: 0 };
  }

  async function uploadLocalProjects(remoteIds = new Set()) {
    if (!session()) return report;
    resetReport();
    let changed = false;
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
        let baseVersion = '';
        try {
          const current = await loadConfig(cloudProjectId);
          baseVersion = current?.version || current?.project?.version || current?.project?.updatedAt || '';
        } catch {}
        await saveConfig({
          projectId: cloudProjectId,
          config: { ...state, templateId },
          baseVersion
        });
        project.cloudProjectId = cloudProjectId;
        project.localProjectId = project.id;
        project.updatedAt = new Date().toISOString();
        setCloudId(templateId, project.id, cloudProjectId);
        report.uploaded++;
        changed = true;
      } catch (err) {
        report.failed++;
        console.warn('[project-sync] upload failed', project.id, err);
      }
    }
    if (changed) commitProjects(getProjects());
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
    if (added.length) commitTrash([...trash, ...added]);
    return added.length;
  }

  return {
    uploadLocalProjects,
    pullTrash,
    report: () => ({ ...report })
  };
}
