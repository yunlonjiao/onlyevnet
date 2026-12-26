/* Visit statistics: project picker plus the daily/channel/device/click panels. */
const csvCell=value=>{const text=String(value??'');return /[",\r\n]/.test(text)?'"'+text.replaceAll('"','""')+'"':text};
export function yesterdayViews(stats){return stats?.days?.length>=2?Number(stats.days[stats.days.length-2]?.views||0):0}
export function buildStatsCsv(stats,{projectName='',generatedAt=new Date().toISOString()}={}){
  const rows=[['OnlyEvent 数据统计报告'],['活动',projectName],['导出时间',generatedAt],['口径','访问量是网站打开次数（PV），不是独立访客（UV）；点击热度是点击次数'],[],
    ['概览','次数'],['今天',stats.today||0],['昨天',yesterdayViews(stats)],['近7天',stats.last7||0],['近30天',stats.last30||0],['累计',stats.total||0],[],
    ['近30天每日访问','次数'],...(stats.days||[]).map(day=>[day.day,day.views||0]),[],
    ['近30天访问来源','次数']];
  const channels=stats.channels||[],tagged=channels.reduce((sum,item)=>sum+item.views,0);
  for(const channel of channels)rows.push([channel.channel,channel.views||0]);
  if((stats.last30||0)-tagged>0)rows.push(['直接访问',(stats.last30||0)-tagged]);
  rows.push([],['近30天访问设备','次数']);
  for(const [key,label] of [['mobile','手机'],['tablet','平板'],['desktop','桌面']])rows.push([label,(stats.devices||[]).find(item=>item.device===key)?.views||0]);
  rows.push([],['点击热度（近30天）','类型','次数']);
  for(const [kind,label] of [['booth','社团'],['product','制品'],['ticket','购票链接']])for(const item of stats.clicks?.[kind]||[])rows.push([item.label||item.key||'',label,item.views||0]);
  return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
}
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
  let lastStats=null,lastProjectName='';
  const exportButton=$('#statsExport');
  if(exportButton)exportButton.addEventListener('click',()=>{
    if(!lastStats){setMessage('请先成功加载一个活动的统计数据。');return}
    const csv=buildStatsCsv(lastStats,{projectName:lastProjectName}),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),link=document.createElement('a'),safe=lastProjectName.replace(/[\\/:*?"<>|]+/g,'-').slice(0,60)||'event';
    link.href=url;link.download='onlyevent-stats-'+safe+'-'+new Date().toISOString().slice(0,10)+'.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });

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
      lastStats=stats;lastProjectName=String(project.name||'活动');
      if (!stats.published && !stats.slug) {
        setMessage('这个活动还没发布，发布后才会有数据。');
        return;
      }
      if (!stats.published) setMessage('网站当前未上线，以下为历史访问数据。');
      $('#statToday').textContent = stats.today;
      $('#statYesterday').textContent = yesterdayViews(stats);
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
