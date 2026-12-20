import {configVersion} from './versioned-config.js';

// Saving a booth and updating the queue are separate cloud operations.
// A stable submission ID lets a retry finish the second step without duplicating the booth.
export async function approveEntry({projectId,entry,no,loadConfig,saveConfig,setEntryStatus,uid,cloudMediaUrl}) {
  const snapshot = await loadConfig(projectId);
  const config = snapshot.config;
  if (!config || typeof config !== 'object') throw new Error('请先在编辑器保存活动。');
  const booths = Array.isArray(config.booths) ? config.booths : [];
  const boothId = 'collect-' + entry.id;
  const existing = booths.find(item => item.id === boothId);
  let next = config;
  if (!existing) {
    const data = entry.data || {};
    const booth = {
      id: boothId,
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
    next = {...config, booths:[...booths, booth]};
    await saveConfig({projectId,config:next,baseVersion:configVersion(snapshot)});
  }
  await setEntryStatus(projectId,entry.id,'approved');
  return {config:next,booth:existing || next.booths[next.booths.length-1]};
}
