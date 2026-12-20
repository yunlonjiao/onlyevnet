/* Resolves the cloud project at Studio boot. Storage key switching and UI wiring stay in app.js. */
export async function resolveCloudProject({
  state,
  activeTemplate,
  projectId,
  embedPreview,
  initialProjectName,
  hasSavedProject,
  hasLocalContent,
  hasLocalDirty,
  markLocalDirty,
  markCloudClean,
  readCloudSession,
  listCloudProjects,
  loadCloudConfig,
  quiet = false
}) {
  let nextState = state;
  let nextProjectId = projectId;
  let nextHasSaved = hasSavedProject;
  let resolved = false;
  let draftVersion = '';
  const contentKeys = ['booths', 'participation', 'guests', 'tickets', 'updates'];
  const withTimeout = (promise, ms, label) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(label)), ms))]);

  if (!embedPreview && readCloudSession()) {
    const localDirty = hasLocalDirty();
    try {
      const projects = await withTimeout(listCloudProjects(), 1000, 'cloud projects timeout');
      const wanted = String(nextProjectId || '');
      let hit = projects.find(project => project.id === wanted || project.localProjectId === wanted || project.cloudProjectId === wanted);
      if (!hit && wanted === 'default') {
        const name = String(initialProjectName || '').trim();
        let same = projects.filter(project => !project.shared && String(project.templateId || '') === activeTemplate.id);
        if (name) {
          const named = same.filter(project => String(project.name || '').trim() === name);
          if (named.length) same = named;
        }
        if (same.length) hit = [...same].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0];
      }
      if (hit) {
        resolved = true;
        nextProjectId = hit.id;
        if (!localDirty || !hasLocalContent) {
          const remote = await withTimeout(loadCloudConfig(hit.id), 1500, 'cloud config timeout');
          if (remote && remote.config && typeof remote.config === 'object') {
            const remoteHasContent = contentKeys.some(key => Array.isArray(remote.config[key]) && remote.config[key].length > 0);
            if (remoteHasContent || !hasLocalContent) {
              nextState = {...nextState, ...remote.config};
              nextHasSaved = true;
              draftVersion = remote.version || remote.project?.version || remote.project?.updatedAt || '';
              markCloudClean();
            } else {
              markLocalDirty();
            }
          }
        }
      }
    } catch (error) {
      if (!quiet) console.warn('[OnlyEvent cloud boot]', error);
    }
  }

  if (!embedPreview && readCloudSession() && !resolved && nextHasSaved && hasLocalContent) markLocalDirty();
  return {state: nextState, projectId: nextProjectId, hasSavedProject: nextHasSaved, resolved, draftVersion};
}
