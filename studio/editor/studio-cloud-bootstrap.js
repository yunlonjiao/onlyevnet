import {pendingDraft,readProjectSnapshot,writeProjectState} from './studio-storage.js';
import {openTemplateDraft} from './project-state-normalize.js';

// A bookmarked URL can point at a template that another device has replaced.
export async function loadSwitchedDraft(key,template,boot) {
  const pending=await pendingDraft(key);
  if (pending) {
    const draft=await readProjectSnapshot(key);
    if (draft.raw) return {
      state:openTemplateDraft(template,JSON.parse(draft.raw)),
      version:pending.version,baseline:undefined,
      largePending:draft.source==='indexeddb'?pending:null
    };
  }
  await writeProjectState(key,boot.baseline);
  return {
    state:openTemplateDraft(template,boot.baseline),
    version:boot.version,baseline:boot.baseline,largePending:null
  };
}

async function duringBoot(request, ms, message) {
  let timer;
  try {
    return await Promise.race([
      request,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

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
  let baseline;
  let version = '', resolved = false;

  if (!embedPreview && readCloudSession()) {
    const localDirty = hasLocalDirty();
    try {
      const projects = await duringBoot(listCloudProjects(),1000,'cloud projects timeout');
      const wanted = String(nextProjectId || '');
      let hit = projects.find(project => project.id === wanted || project.localProjectId === wanted || project.cloudProjectId === wanted);
      if (!hit && wanted === 'default') {
        const name = String(initialProjectName || '').trim();
        const matches = projects.filter(project =>
          !project.shared && project.templateId === activeTemplate.id &&
          name && String(project.name || '').trim() === name);
        if (matches.length === 1) hit = matches[0];
      }
      if (hit) {
        nextProjectId = hit.id;
        if (!localDirty || !hasSavedProject) {
          const remote = await duringBoot(loadCloudConfig(hit.id),1500,'cloud config timeout');
          if (remote && remote.config && typeof remote.config === 'object') {
            const untouched = hit.createdAt && remote.version === hit.createdAt;
            if (!untouched || !hasLocalContent) {
              baseline=structuredClone(remote.config);
              nextState = remote.config.templateId && remote.config.templateId!==activeTemplate.id
                ? remote.config : openTemplateDraft(activeTemplate,remote.config);
              nextHasSaved = true;
              version = remote.version;
              markCloudClean();
            } else {
              version = remote.version;
              markLocalDirty();
            }
          }
        }
        resolved = true;
      }
    } catch (error) {
      if (!quiet) console.warn('[OnlyEvent cloud boot]',error);
      return {state:nextState, projectId, hasSavedProject:nextHasSaved, resolved:false, version, error};
    }
  }

  if (!embedPreview && readCloudSession() && !resolved && nextHasSaved && hasLocalContent) markLocalDirty();
  return {state: nextState, projectId: nextProjectId, hasSavedProject: nextHasSaved, resolved, version, baseline};
}
