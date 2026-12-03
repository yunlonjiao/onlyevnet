/* Start-page counts: local project totals, cloud counters and deadlines. */
export function createOverview({
  getProjects,
  hasSession,
  getOverview,
  hasUnpublishedChanges,
  mountDeadlines,
  projectStorageKey
}) {
  const $ = selector => document.querySelector(selector);
  let cloud = null;
  let redrawDeadlines = null;

  function renderDeadlines() {
    if (!redrawDeadlines) {
      redrawDeadlines = mountDeadlines($('#deadlinePanel'), {
        getProjects,
        readState: project => {
          try {
            return JSON.parse(localStorage.getItem(projectStorageKey(project)) || 'null');
          } catch {
            return null;
          }
        }
      });
    } else {
      redrawDeadlines();
    }
  }

  function render() {
    renderDeadlines();
    const projects = getProjects();
    $('#ovProjects').textContent = String(projects.length);
    $('#ovPublished').textContent = String(projects.filter(project => project.siteUrl).length);
    const stale = projects.filter(hasUnpublishedChanges).length;
    $('#ovStale').hidden = !stale;
    $('#ovStaleCount').textContent = String(stale);

    $('#ovPendingBtn').hidden = !cloud || !cloud.pendingCircles;
    $('#ovViewsBtn').hidden = !cloud || !cloud.views7;
    if (cloud) {
      $('#ovPending').textContent = String(cloud.pendingCircles);
      $('#ovViews').textContent = String(cloud.views7);
      const badge = $('#collectCount');
      badge.hidden = !cloud.pendingCircles;
      badge.textContent = String(cloud.pendingCircles);
    }
  }

  async function load() {
    if (!hasSession()) return;
    try {
      cloud = await getOverview();
      render();
    } catch {}
  }

  return {render, load};
}
