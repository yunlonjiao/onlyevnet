/*
 * Account settings and cloud diagnostics. The page owns the auth forms;
 * this module owns the environment/account snapshot and the manual sync.
 */
export function createSettings({
  session,
  getProjects,
  getTrash,
  projectSync,
  listProjects,
  listTrash,
  restoreCloudProjects,
  syncCloudTrash
}) {
  const $ = id => document.querySelector(id);

  function renderReport() {
    const report = projectSync.report();
    const el = $('#diagSyncReport');
    if (el) el.textContent = `本次本地补传：新上传 ${report.uploaded}，无本地数据 ${report.noState}，失败 ${report.failed}，已在云端 ${report.already}。` + (report.lastError ? ' 最后错误：' + report.lastError : '');
  }

  function renderLocal() {
    const current = session();
    if ($('#diagOrigin')) $('#diagOrigin').textContent = location.origin;
    if ($('#diagUsername')) $('#diagUsername').textContent = current?.username || '未登录';
    if ($('#diagUserId')) $('#diagUserId').textContent = current?.userId || '—';
    if ($('#diagLocalProjects')) $('#diagLocalProjects').textContent = String(getProjects().length);
    if ($('#diagLocalTrash')) $('#diagLocalTrash').textContent = String(getTrash().length);
  }

  async function updateCloud() {
    if (!session()) {
      if ($('#diagCloudProjects')) $('#diagCloudProjects').textContent = '未登录';
      if ($('#diagCloudTrash')) $('#diagCloudTrash').textContent = '—';
      return;
    }
    try {
      const [projects, trash] = await Promise.all([listProjects(), listTrash()]);
      if ($('#diagCloudProjects')) $('#diagCloudProjects').textContent = String(projects.length);
      if ($('#diagCloudTrash')) $('#diagCloudTrash').textContent = String(trash.length);
    } catch {
      if ($('#diagCloudProjects')) $('#diagCloudProjects').textContent = '读取失败';
      if ($('#diagCloudTrash')) $('#diagCloudTrash').textContent = '—';
    }
  }

  function render() {
    const current = session();
    if ($('#settingsUsername')) $('#settingsUsername').textContent = current?.username || '';
    renderLocal();
    updateCloud();
  }

  async function sync() {
    const button = $('#diagRefreshBtn');
    const message = $('#diagMessage');
    if (button) button.disabled = true;
    if (message) message.textContent = '正在同步…';
    try {
      await Promise.allSettled([restoreCloudProjects(), syncCloudTrash()]);
      renderLocal();
      renderReport();
      await updateCloud();
      if (message) message.textContent = '已从云端重新同步。';
    } catch (err) {
      if (message) message.textContent = '同步失败：' + (err?.message || '网络错误');
    } finally {
      if (button) button.disabled = false;
    }
  }

  return {render, renderReport, sync};
}
