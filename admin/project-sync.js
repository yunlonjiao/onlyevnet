import {pendingDraft,writeProjectState} from '../studio/editor/studio-storage.js';
import {saveImportedProject} from './project-upload.js';
import {projectStateKey,legacyStateKey,sharedStateKey,activeTemplateKey} from '../studio/editor/project-keys.js';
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
  uploadImage = null,
  getCloudId,
  setCloudId,
  removeState = null,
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

  async function uploadLocalProjects(remoteIds = new Set()) {
    if (!session()) return report;
    resetReport();
    let changed = false;
    const removed = new Set();
    for (const project of getProjects()) {
      const templateId = project.templateId || defaultTemplateId;
      const linked = project.cloudProjectId || getCloudId(templateId, project.id) || '';
      if (linked && remoteIds.has(linked) && !project.pendingUpload) {
        report.already++;
        continue;
      }
      const state = await readLocalState(project);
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
        await saveImportedProject(project,cloudProjectId,config,loadConfig,saveConfig);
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
    const trash = getTrash();
    let remote = [];
    try {
      remote = await listTrash();
    } catch {
      return 0;
    }
    if (trash !== getTrash()) return 0;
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
    const deletedDates = new Map(remote.map(project => [project.id, project.deletedAt]));
    const next = trash.filter(project => !project.cloudProjectId || deletedDates.has(project.cloudProjectId))
      .map(project => {
        const date = deletedDates.get(project.cloudProjectId);
        return date && date !== project.deletedAt ? {...project, deletedAt:date} : project;
      }).concat(added);
    if (next.length !== trash.length || next.some((item,index)=>item!==trash[index])) commitTrash(next);
    return added.length;
  }

  async function reconcileProjects(remoteIds) {
    const removed = new Set();
    for (const project of getProjects()) {
      const cloudId = project.cloudProjectId || getCloudId(project.templateId || defaultTemplateId, project.id);
      if (project.pendingUpload) continue;
      if (cloudId ? !remoteIds.has(cloudId) : !await readLocalState(project)) removed.add(project);
    }
    if (removed.size) commitProjects(getProjects().filter(project => !removed.has(project)));
  }

  async function pullProjects() {
    if (!session()) return {added: 0};
    let remote = await listProjects();
    const uploaded = await uploadLocalProjects(new Set(remote.map(project => project.id)));
    if (uploaded.uploaded) remote = await listProjects();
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

    const publications = new Map();
    const restorePublication = async (item, local) => {
      const offline=item.siteId===null && item.visitorSiteUrl==='';
      if (!offline && !item.visitorSiteUrl) return;
      const key = publishKeyFor(item,local);
      const previous = localStorage.getItem(key);
      let record;
      try { record=JSON.parse(previous); } catch {}
      let siteUrl='';
      if (!offline) {
        const site=item.siteId && item.siteSlug
          ? {id:item.siteId,slug:item.siteSlug,url:item.visitorSiteUrl}
          : await getSite(item.id);
        if (!site) return;
        siteUrl=site.url;
        const next=JSON.stringify({
          ...(record?.siteId===site.id ? record : {}),
          siteId:site.id,cloudProjectId:item.id,slug:site.slug,url:siteUrl,
          publishedAt:item.publishedAt || site.updated_at || item.updatedAt
        });
        if (previous!==next) localStorage.setItem(key,next);
      } else if (record?.siteId) {
        localStorage.removeItem(key);
      }
      if (local && (local.siteUrl!==siteUrl || previous!==localStorage.getItem(key))) {
        publications.set(local.id,{siteUrl,status:siteUrl?'published':'draft'});
      }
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
      return {...item, templateId, _backfill: templateIds.has(templateId) && !item.templateId};
    });
    const knownHits = remoteResolved.filter(item => known.has(item.id) || getProjects().some(project => project.id === item.id));
    async function resolveDraft(item) {
      const snapshot = item.config ? {config:item.config,version:item.updatedAt} : await loadConfig(item.id);
      const config = snapshot.config;
      if (!config || typeof config !== 'object') return null;
      if (!item._backfill || config.templateId || item.shared) return config;
      const updated = {...config,templateId:item.templateId};
      await saveConfig({projectId:item.id,config:updated,baseVersion:snapshot.version});
      return updated;
    }

    function reportPullError(item, error) {
      report.failed++;
      report.lastError = (item.name || item.id) + '：' + error.message;
      console.warn('[project-sync] pull failed', item.id, error);
    }

    const switched = new Map();
    await Promise.all(knownHits.map(async item => {
      const local = getProjects().find(p => (p.cloudProjectId || getCloudId(p.templateId || defaultTemplateId,p.id) || p.id) === item.id);
      if (!local || local.pendingUpload) return;
      try { await restorePublication(item,local); }
      catch (error) { reportPullError(item,error); }
      const changed = templateIds.has(item.templateId) && item.templateId !== local.templateId;
      if (!changed && (!item._backfill || item.shared)) return;
      try {
        const source = projectStateKey(local.templateId,local.id);
        const target = sharedStateKey(local.id);
        if (await pendingDraft(source) || (source!==target && await pendingDraft(target))) return;
        const config = await resolveDraft(item);
        if (!changed || !config) return;
        const templateId = config.templateId || item.templateId;
        if (!templateIds.has(templateId) || templateId === local.templateId) return;
        if (await pendingDraft(legacyStateKey(templateId,local.id))) return;
        await writeProjectState(target,{...config,projectId:local.id,templateId});
        localStorage.setItem(activeTemplateKey(local.id),templateId);
        setCloudId(templateId,local.id,item.id);
        const next = {...local,templateId,cloudProjectId:item.id};
        await restorePublication(item,next);
        switched.set(local.id,{templateId,cloudProjectId:item.id});
      } catch (error) { reportPullError(item,error); }
    }));
    const candidates = remoteResolved.filter(item => !known.has(item.id) && !getProjects().some(project => project.id === item.id));
    await Promise.all(candidates.map(async item => {
      try {
        const config = await resolveDraft(item);
        if (!config || typeof config !== 'object') return;
        const resolvedTemplate = (item.templateId && templateIds.has(item.templateId)) ? item.templateId : ((config.templateId && templateIds.has(config.templateId)) ? config.templateId : defaultTemplateId);
        await writeProjectState(projectStateKey(resolvedTemplate, item.id), {...config, projectId: item.id, templateId: resolvedTemplate});
        setCloudId(resolvedTemplate, item.id, item.id);
        try { await restorePublication({...item, templateId: resolvedTemplate}); }
        catch (error) { reportPullError(item,error); }
        added.push({
          id: item.id,
          name: item.name || config.eventName || '未命名活动',
          templateId: resolvedTemplate,
          status: item.visitorSiteUrl ? 'published' : 'draft',
          siteUrl: item.visitorSiteUrl || '',
          updatedAt: item.updatedAt,
          cloudProjectId: item.id,
          localProjectId: item.localProjectId || undefined,
          shared: !!item.shared
        });
      } catch (error) { reportPullError(item,error); }
    }));
    if (switched.size || publications.size || added.length) {
      const current = getProjects().map(p=>switched.has(p.id)||publications.has(p.id)
        ? {...p,...switched.get(p.id),...publications.get(p.id)} : p);
      commitProjects([...current,...added]);
    }
    await reconcileProjects(new Set(remote.map(project => project.id)));
    return {added: added.length, switched: switched.size, publications:publications.size};
  }

  return {
    uploadLocalProjects,
    pullProjects,
    pullTrash,
    report: () => ({ ...report })
  };
}
