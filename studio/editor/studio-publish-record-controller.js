export function createPublishRecordController({
  getState,
  getProjectId,
  getTemplate,
  getRecord,
  setRecord,
  storageKey,
  hasLiveSite,
  persistRecord,
  clearRecord,
  readCloudSession,
  getCloudSite,
  listCloudProjects,
  renderDialog
}) {
  function syncButton() {
    const label = document.querySelector('#publishBtnLabel');
    if (label) label.textContent = hasLiveSite(getRecord()) ? '更新网站' : '发布网站';
  }

  function save(next) {
    setRecord({...getRecord(), ...next});
    persistRecord(storageKey, getRecord());
    syncButton();
  }

  async function restore() {
    try {
      if (!readCloudSession()) return;
      if (hasLiveSite(getRecord())) {
        let live = null;
        try {
          live = await getCloudSite(getRecord().cloudProjectId);
        } catch (error) {
          console.warn('[OnlyEvent publish record]', error);
          return;
        }
        if (!live) {
          setRecord({});
          clearRecord(storageKey);
          syncButton();
          renderDialog();
        } else {
          const current=getRecord();
          const publishedAt=live.publishedAt || live.updated_at || current.publishedAt;
          if(current.siteId!==live.id || current.url!==live.url || current.slug!==live.slug || current.publishedAt!==publishedAt){
            save({siteId:live.id,slug:live.slug,url:live.url,publishedAt});
            renderDialog();
          }
        }
        return;
      }
      const projects = await listCloudProjects();
      if (!Array.isArray(projects) || !projects.length) return;
      const state = getState();
      const wanted = String(getProjectId() || '');
      const template = String(state.templateId || getTemplate().id || '');
      const name = String(state.eventName || '').trim();
      let hit = projects.find(project => project.id === wanted) ||
        projects.find(project => project.localProjectId === wanted) ||
        projects.find(project => project.cloudProjectId === wanted);
      if (!hit && name) {
        const same = projects.filter(project =>
          String(project.templateId || '') === template && String(project.name || '').trim() === name
        );
        if (same.length === 1) hit = same[0];
      }
      if (!hit) return;
      const site = await getCloudSite(hit.id);
      if (!site) return;
      const slug = site.slug || hit.slug || '';
      const url = site.url || hit.visitorSiteUrl || (slug ? 'https://' + slug + '.onlyevent.cn' : '');
      if (!site.id && !slug) return;
      save({
        siteId: site.id || site.siteId,
        cloudProjectId: hit.id,
        slug,
        url,
        publishedAt: site.publishedAt || hit.publishedAt || new Date().toISOString(),
        staged: false
      });
      renderDialog();
    } catch (error) {
      console.warn('[OnlyEvent publish restore]', error);
    }
  }

  return {syncButton, save, restore};
}
