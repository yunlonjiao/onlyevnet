export function createPublishFlow({
  slugInput, statusEl, getState, getTemplate, getProjectId,
  getRecord, setRecord, saveRecord, clearRecord, hasLiveSite, syncButton,
  cleanSlug, isValidSlug, publishStudioSite, getPending, setPending,
  setBusy, renderDialog, syncAdminProject, toast,
  isRenaming, setRenaming
}) {
  return {
    async publish(html, snapshot = {config:getState(), version:undefined}) {
      const slug = cleanSlug(slugInput.value);
      if (!isValidSlug(slug)) {
        setBusy(false, '地址需为 3–50 位小写字母、数字或连字符。');
        slugInput.focus();
        return;
      }
      setBusy(true, hasLiveSite(getRecord()) ? '正在更新网站…' : '正在发布网站…');
      try {
        const pending = getPending() || [];
        const result = await publishStudioSite({
          stages:pending, version:snapshot.version,
          html,
          title: snapshot.config.eventName || 'OnlyEvent',
          slug,
          templateId: snapshot.config.templateId || getTemplate().id,
          localProjectId: getProjectId(),
          publication: getRecord()
        });
        const publishedUrl = result.url || ('https://' + result.slug + '.onlyevent.cn');
        const published = {...result, url: publishedUrl, staged: pending.length > 0};
        saveRecord(published);
        syncAdminProject({siteUrl: publishedUrl, status: 'published'});
        setPending(null);
        const renamed = isRenaming();
        setRenaming(false);
        renderDialog();
        statusEl.textContent = renamed ? '网址已修改，旧网址会自动跳转到新网址' : '网站已上线';
        toast(renamed ? '网址已修改' : '网站已发布');
      } catch (error) {
        const msg = String(error?.message || '');
        if (error?.data?.code === 'SITE_NOT_FOUND') {
          setRecord({});
          clearRecord();
          syncButton();
          renderDialog();
          statusEl.textContent = '这个网站已经被删除了，可以重新发布。';
          return;
        }
        statusEl.textContent = msg || '发布失败，请稍后重试';
      } finally {
        setBusy(false);
      }
    }
  };
}
