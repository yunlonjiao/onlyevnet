import {pendingDraft,writeProjectState} from '../studio/editor/studio-storage.js';
/* Circle collection: organizer-side form, review queue and booth approval. */
export function createCollection({
  getProjects,
  projectOptionLabel,
  hasSession,
  getTemplate,
  ensureProject,
  getCollect,
  manageCollect,
  setEntryStatus,
  deleteEntry,
  collectLink,
  cloudMediaUrl,
  projectStorageKey,
  readLocalState,
  loadConfig,
  uid,
  formatTime,
  networkMessage,
  setMessage,
  defaultTemplateId
}) {
  const $ = selector => document.querySelector(selector);
  let cloudId = '';
  let form = null;
  let entries = [];

  const project = () => getProjects().find(item => item.id === $('#collectProject').value) || null;
  const message = (text, kind = '') => setMessage(text, kind);

  function renderProjects() {
    const select = $('#collectProject');
    if (!select) return;
    const keep = select.value;
    select.innerHTML = getProjects().map(item =>
      '<option value="' + item.id + '">' +
      String(projectOptionLabel(item)).replace(/[<>&"]/g, char => ({'<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;'}[char])) +
      '</option>'
    ).join('');
    if (keep && getProjects().some(item => item.id === keep)) select.value = keep;
  }

  async function load() {
    const current = project();
    $('#collectSetup').hidden = true;
    $('#collectLinkBox').hidden = true;
    $('#collectList').innerHTML = '';
    $('#collectEmpty').hidden = true;
    message('');
    cloudId = '';
    form = null;
    entries = [];
    if (!current) {
      message('还没有活动，先去「模板库」新建一个。');
      return;
    }
    if (!hasSession()) {
      message('请先登录主办方账号。');
      return;
    }
    if ((getTemplate(current.templateId)?.studioPages?.hidden || []).includes('booths')) {
      message('这个活动用的模板没有摊位页，不能收集社团。');
      return;
    }
    try {
      cloudId = await ensureProject({
        templateId: current.templateId || defaultTemplateId,
        projectId: current.id,
        name: current.name
      });
      const data = await getCollect(cloudId);
      form = data.form;
      entries = data.entries || [];
    } catch (err) {
      message(networkMessage(err), 'error');
      return;
    }
    render();
  }

  function render() {
    $('#collectSetup').hidden = !!form;
    $('#collectLinkBox').hidden = !form;
    if (form) {
      $('#collectLinkInput').value = collectLink(form.token);
      $('#collectState').textContent = form.open ? '收集中' : '已关闭';
      $('#collectState').classList.toggle('off', !form.open);
      $('#collectToggle').textContent = form.open ? '关闭收集' : '重新开启';
    }

    const list = $('#collectList');
    list.innerHTML = '';
    $('#collectEmpty').hidden = !form || entries.length > 0;
    const labels = {pending: '待审核', approved: '已加入摊位', rejected: '未通过'};
    const pending = entries.filter(entry => entry.status === 'pending').length;
    const badge = $('#collectCount');
    badge.hidden = !pending;
    badge.textContent = String(pending);

    entries.forEach(entry => {
      const data = entry.data || {};
      const fragment = $('#collectEntryTemplate').content.cloneNode(true);
      const card = fragment.querySelector('.collect-entry');
      card.classList.add('is-' + entry.status);
      card.querySelector('.collect-title b').textContent = data.name || '未命名社团';
      card.querySelector('.collect-title small').textContent = [data.type, formatTime(entry.createdAt)].filter(Boolean).join(' · ');
      card.querySelector('.collect-pill').textContent = labels[entry.status] || entry.status;
      if (data.logo) card.querySelector('.collect-logo').style.backgroundImage = 'url("' + cloudMediaUrl(data.logo) + '")';
      card.querySelector('.collect-intro').textContent = data.intro || '（没有填写介绍）';
      card.querySelector('.collect-contact').textContent = '联系方式：' + (data.contact || '—');

      const products = card.querySelector('.collect-products');
      (data.products || []).forEach(product => {
        const item = document.createElement('div');
        item.className = 'collect-product';
        const image = document.createElement('i');
        if (product.image) image.style.backgroundImage = 'url("' + cloudMediaUrl(product.image) + '")';
        const name = document.createElement('b');
        name.textContent = product.name;
        const price = document.createElement('span');
        price.textContent = product.price || '';
        item.append(image, name, price);
        products.appendChild(item);
      });

      card.querySelector('.approve').onclick = () => approve(entry, card.querySelector('.collect-no input').value.trim());
      card.querySelector('.reject').onclick = () => change(entry, 'rejected');
      card.querySelector('.remove').onclick = async () => {
        if (!confirm('删除这条提交？删除后找不回来。')) return;
        try {
          await deleteEntry(cloudId, entry.id);
          entries = entries.filter(item => item.id !== entry.id);
          render();
        } catch (err) {
          message(networkMessage(err), 'error');
        }
      };
      if (entry.status === 'rejected') {
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'quiet';
        back.textContent = '恢复待审';
        back.onclick = () => change(entry, 'pending');
        card.querySelector('.collect-ops').prepend(back);
      }
      list.appendChild(fragment);
    });
  }

  async function change(entry, status) {
    try {
      await setEntryStatus(cloudId, entry.id, status);
      entry.status = status;
      render();
    } catch (err) {
      message(networkMessage(err), 'error');
    }
  }

  async function approve(entry, no) {
    const current = project();
    if (!current) return;
    const data = entry.data || {};
    const key = projectStorageKey(current);
    const projectId = cloudId;
    let state, version;
    try {
      ({config:state, version} = await loadConfig(projectId));
    } catch (err) {
      message(networkMessage(err), 'error');
      return;
    }
    if (!state || typeof state !== 'object') {
      message('这个活动还没在编辑器里保存过，请先进编辑器保存一次。', 'error');
      return;
    }
    const booth = {
      id: 'collect-' + entry.id,
      no,
      name: data.name || '',
      logo: cloudMediaUrl(data.logo || ''),
      type: data.type || '',
      intro: data.intro || '',
      products: (data.products || []).map(product => ({
        id: uid(),
        name: product.name || '',
        tag: '',
        price: product.price || '',
        note: product.note || '',
        image: cloudMediaUrl(product.image || '')
      }))
    };
    const booths = state.booths || [];
    state.booths = [...booths.filter(item => item.id !== booth.id), booth];
    try {
      const saved = await setEntryStatus(projectId, entry.id, 'approved', {config:state, baseVersion:version});
      state = saved.config;
      entry.status = 'approved';
    } catch (err) {
      message(networkMessage(err), 'error');
      return;
    }
    render();
    try {
      if (!await pendingDraft(key)) await writeProjectState(key,state);
    } catch {
      message('摊位已同步到云端，本机存储空间不足。', 'error');
      return;
    }
    message('已加入摊位：' + booth.name + (no ? '（' + no + '）' : '') + '。记得回编辑器点「更新网站」。', 'ok');
  }

  async function setMode(action) {
    try {
      form = (await manageCollect(cloudId, action)).form;
      render();
    } catch (err) {
      message(networkMessage(err), 'error');
    }
  }

  async function enable() { await setMode('enable'); }
  async function reset() {
    if (!confirm('换新链接后，已经发出去的旧链接会马上失效。继续吗？')) return;
    await setMode('reset');
  }

  async function toggle() {
    try {
      form = (await manageCollect(cloudId, form.open ? 'close' : 'open')).form;
      render();
    } catch (err) {
      message(networkMessage(err), 'error');
    }
  }

  async function exportCsv() {
    const current = project();
    if (!current) return;
    if (!entries.length) {
      message('还没有人提交。');
      return;
    }
    const snapshot = [...entries];
    const dirty = await pendingDraft(projectStorageKey(current));
    let state;
    try {
      if (cloudId && hasSession() && !dirty) state = (await loadConfig(cloudId)).config;
      state ??= await readLocalState(current);
    } catch (err) {
      message(networkMessage(err), 'error');
      return;
    }
    const boothNumber = collectionNumbers(state?.booths || [], snapshot);
    const labels = {pending: '待审核', approved: '已通过', rejected: '未通过'};
    const cell = value => {
      const text = String(value ?? '');
      return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    };
    const contactText = value => value === '' || value == null ? '' : '\t' + value;
    const rows = [['摊位号', '社团名称', '类型', '介绍', '联系方式', '制品', '状态', '提交时间']];
    snapshot
      .sort((a, b) => (a.status === 'approved' ? 0 : 1) - (b.status === 'approved' ? 0 : 1) || String(a.createdAt).localeCompare(String(b.createdAt)))
      .forEach(entry => {
        const data = entry.data || {};
        rows.push([
          boothNumber(entry),
          data.name,
          data.type,
          data.intro,
          contactText(data.contact),
          (data.products || []).map(product => product.name + (product.price ? ' ' + product.price : '')).join('，'),
          labels[entry.status] || entry.status,
          formatTime(entry.createdAt)
        ]);
      });
    const blob = new Blob(['\ufeff' + rows.map(row => row.map(cell).join(',')).join('\r\n')], {type: 'text/csv;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = (current.name || '活动') + '-社团名单.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return {renderProjects, load, render, toggle, enable, reset, exportCsv};
}

export function collectionNumbers(booths, entries) {
  const byId = new Map();
  const legacy = new Map();
  const approvedNames = new Map();
  for (const {status, data} of entries) {
    if (status === 'approved') approvedNames.set(data?.name, (approvedNames.get(data?.name) || 0) + 1);
  }
  for (const {id, name, no} of booths) {
    byId.set(id, no);
    if (!String(id).startsWith('collect-')) legacy.set(name, legacy.has(name) ? '' : no);
  }
  return entry => {
    if (entry.status !== 'approved') return '';
    const id = 'collect-' + entry.id;
    if (byId.has(id)) return byId.get(id) ?? '';
    const name = entry.data?.name;
    return name && approvedNames.get(name) === 1 ? legacy.get(name) ?? '' : '';
  };
}
