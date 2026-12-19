/* Visit statistics: project picker plus the daily/channel/device/click panels. */
export function createStats({
  getProjects,
  projectOptionLabel,
  hasSession,
  ensureProject,
  getStats,
  channelLabel,
  networkMessage,
  setMessage,
  defaultTemplateId
}) {
  const $ = selector => document.querySelector(selector);

  function renderProjects() {
    const select = $('#statsProject');
    if (!select) return;
    const keep = select.value;
    select.innerHTML = '';
    getProjects().forEach(project => {
      const option = document.createElement('option');
      option.value = project.id;
      option.textContent = projectOptionLabel(project);
      select.appendChild(option);
    });
    if (keep && getProjects().some(project => project.id === keep)) select.value = keep;
  }

  async function load() {
    const project = getProjects().find(item => item.id === $('#statsProject').value);
    ['#statsCards', '#statsChartBox', '#statsChannelBox', '#statsDeviceBox', '#statsClickBox']
      .forEach(selector => { if ($(selector)) $(selector).hidden = true; });
    setMessage('');
    if (!project) {
      setMessage('还没有活动，先去「模板库」新建一个。');
      return;
    }
    if (!hasSession()) {
      setMessage('请先登录主办方账号。');
      return;
    }
    try {
      const cloudId = await ensureProject({
        templateId: project.templateId || defaultTemplateId,
        projectId: project.id,
        name: project.name
      });
      const stats = await getStats(cloudId);
      if (!stats.published && !stats.slug) {
        setMessage('这个活动还没发布，发布后才会有数据。');
        return;
      }
      if (!stats.published) setMessage('网站当前未上线，以下为历史访问数据。');
      $('#statToday').textContent = stats.today;
      $('#statWeek').textContent = stats.last7;
      $('#statMonth').textContent = stats.last30;
      $('#statTotal').textContent = stats.total;

      const max = Math.max(1, ...stats.days.map(day => day.views));
      const bars = $('#statsBars');
      bars.innerHTML = '';
      stats.days.forEach(day => {
        const bar = document.createElement('i');
        bar.style.height = Math.round(day.views / max * 100) + '%';
        bar.title = day.day + '：' + day.views + ' 次';
        bar.classList.toggle('zero', !day.views);
        bars.appendChild(bar);
      });

      const tagged = (stats.channels || []).reduce((sum, channel) => sum + channel.views, 0);
      const rows = [...(stats.channels || []).map(channel => [channelLabel(channel.channel), channel.views])];
      if (stats.last30 - tagged > 0) rows.push(['直接访问', stats.last30 - tagged]);
      const top = Math.max(1, ...rows.map(row => row[1]));
      $('#statsChannels').innerHTML = rows.length
        ? rows.map(row => '<div class="stats-channel"><span></span><i style="width:' + Math.round(row[1] / top * 100) + '%"></i><b></b></div>').join('')
        : '<p>还没有访问。</p>';
      $('#statsChannels').querySelectorAll('.stats-channel').forEach((element, index) => {
        element.querySelector('span').textContent = rows[index][0];
        element.querySelector('b').textContent = rows[index][1] + ' 次';
      });

      const deviceLabels = {mobile: '手机', tablet: '平板', desktop: '桌面'};
      const deviceRows = ['mobile', 'tablet', 'desktop'].map(key => [
        deviceLabels[key],
        (stats.devices || []).find(device => device.device === key)?.views || 0
      ]);
      const deviceTop = Math.max(1, ...deviceRows.map(row => row[1]));
      $('#statsDevices').innerHTML = deviceRows
        .map(row => '<div class="stats-channel"><span></span><i style="width:' + Math.round(row[1] / deviceTop * 100) + '%"></i><b></b></div>')
        .join('');
      $('#statsDevices').querySelectorAll('.stats-channel').forEach((element, index) => {
        element.querySelector('span').textContent = deviceRows[index][0];
        element.querySelector('b').textContent = deviceRows[index][1] + ' 次';
      });

      const renderClicks = (selector, items) => {
        const box = $(selector);
        box.textContent = '';
        if (!items?.length) {
          const empty = document.createElement('p');
          empty.className = 'stats-click-empty';
          empty.textContent = '还没有点击';
          box.appendChild(empty);
          return;
        }
        items.forEach(item => {
          const row = document.createElement('div');
          row.className = 'stats-click-row';
          const label = document.createElement('span');
          label.textContent = item.label || item.key;
          const count = document.createElement('b');
          count.textContent = item.views + ' 次';
          row.append(label, count);
          box.appendChild(row);
        });
      };
      renderClicks('#statsClickBooths', stats.clicks?.booth);
      renderClicks('#statsClickProducts', stats.clicks?.product);
      renderClicks('#statsClickTickets', stats.clicks?.ticket);

      ['#statsCards', '#statsChartBox', '#statsChannelBox', '#statsDeviceBox', '#statsClickBox']
        .forEach(selector => { $(selector).hidden = false; });
    } catch (err) {
      setMessage(networkMessage(err));
    }
  }

  return {renderProjects, load};
}
