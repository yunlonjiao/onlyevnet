// A retry targets the revision used by the original import, including after a reload.
export async function saveImportedProject(project, projectId, config, loadConfig, saveConfig) {
  const previous = project.pendingRevision;
  const baseVersion = previous?.projectId === projectId
    ? previous.version
    : (await loadConfig(projectId)).version;
  project.pendingRevision = {projectId, version:baseVersion};
  await saveConfig({projectId, config, baseVersion});
  delete project.pendingRevision;
  delete project.pendingUpload;
}
