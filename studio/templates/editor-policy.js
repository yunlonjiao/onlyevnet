const targets = {'03-creator-market':['top','tickets','booths','map-home','guide','community'],'04-creator-catalogue':['top','tickets','booths','map-home','guide','community'],'05-live-poster':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],'06-band-live':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],'07-tea-party':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],'08-birthday':['top','tickets','activities','map-home','schedule-home','guests','guide','community']};
export const linkTargets = id => targets[id];
export const usesCatalogueGuide = id => id === '04-creator-catalogue';

export const squareGuestImage = id => id === '07-tea-party';

export function activityImageFormat(id, featured) {
  if (id === '07-tea-party') return {ratio:1,ratioLabel:'裁剪框可移动 · 比例 1:1',width:1000,height:1000};
  if (!featured && id === '06-band-live') return {ratio:2/3,ratioLabel:'裁剪框可移动 · 比例 2:3',width:1000,height:1500};
  return {ratio:16/9,ratioLabel:'裁剪框可移动 · 比例 16:9',width:1440,height:810};
}

export function imageShape(id, path) {
  if (id === '07-tea-party' && /^(?:participation|featuredActivities|socialLinks)\.\d+\.image$/.test(path)) return 'circle';
  if (id === '08-birthday' && /^(?:heroImage|mobileHeroImage)$/.test(path)) return 'circle';
  return '';
}
