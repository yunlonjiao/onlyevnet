export function applyActivityFilters(selection = null) {
  const root = document.getElementById('activities');
  if (!root) return;
  const tabs = root.querySelectorAll('.activity-day-tabs [data-activity-day]');
  const selectedTab = selection && Array.from(tabs).find(tab =>
    tab.getAttribute('data-activity-day') === selection.getAttribute('data-activity-day')
  );
  const active = selectedTab || root.querySelector('.activity-day-tabs .active') || tabs[0];
  const day = active?.getAttribute('data-activity-day');
  tabs.forEach(tab => tab.classList.toggle('active', tab === active));
  root.querySelectorAll('[data-activity-index][data-activity-day]').forEach(row => {
    row.toggleAttribute('hidden', !!day && row.getAttribute('data-activity-day') !== day);
  });
}

export function setActivityView(view) {
  const next = view === 'programs' ? 'programs' : 'timeline';
  document.querySelectorAll('#activities [data-activity-view]').forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-activity-view') === next);
  });
  document.querySelectorAll('#activities [data-activity-panel]').forEach(panel => {
    panel.toggleAttribute('hidden', panel.getAttribute('data-activity-panel') !== next);
  });
}
