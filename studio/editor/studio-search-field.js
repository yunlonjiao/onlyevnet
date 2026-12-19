const SEARCH_ICON = '<span class="sidebar-search-icon" aria-hidden="true"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg></span>';

export function sidebarSearchHtml(placeholder, escape) {
  return '<label class="sidebar-content-search">' + SEARCH_ICON + '<input type="search" placeholder="' + escape(placeholder) + '" data-sidebar-content-search></label>';
}
