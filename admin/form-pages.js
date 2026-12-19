import {loadAsk} from './ask.js';
import {loadSignups} from './signups.js';

function download(text, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], {type:'text/csv;charset=utf-8'}));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

export function createFormPages({$, getProjects, label, hasSession, cloudIdFor, setMessage}) {
  function bind(name, load, extra = {}) {
    const select = $('#' + name + 'Project');
    const count = $('#' + name + 'Count');
    const message = (text, kind = '') => setMessage(name + 'Message', text, kind);
    const getProject = () => getProjects().find(p => p.id === select.value) || null;

    function refresh() {
      if (!hasSession()) return message('请先登录主办方账号。');
      return load({
        $, getProject, cloudIdFor, message,
        onCount(n) {
          count.hidden = !n;
          count.textContent = String(n);
        },
        ...extra
      });
    }
    select.onchange = refresh;
    $('#' + name + 'Refresh').onclick = refresh;
    return () => {
      const previous = select.value;
      const projects = getProjects();
      select.replaceChildren(...projects.map(p => new Option(label(p), p.id)));
      if (previous && projects.some(p => p.id === previous)) select.value = previous;
      return refresh();
    };
  }

  return {
    ask: bind('ask', loadAsk),
    signup: bind('signup', loadSignups, {copy: text => navigator.clipboard?.writeText(text), download})
  };
}
