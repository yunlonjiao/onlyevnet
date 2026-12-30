const targets = {'03-creator-market':['top','tickets','booths','map-home','guide','community'],'04-creator-catalogue':['top','tickets','booths','map-home','guide','community'],'05-live-poster':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],'06-band-live':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],'07-tea-party':['top','tickets','activities','map-home','schedule-home','guests','guide','community'],'08-birthday':['top','tickets','activities','map-home','schedule-home','guests','guide','community']};
export const linkTargets = id => targets[id];
export const usesCatalogueGuide = id => id === '04-creator-catalogue';

export const squareGuestImage = id => id === '07-tea-party';

// Crop previews must match the frame the uploaded image will occupy.
// Empty activity/guide slots cannot be measured, so declare their final display ratio;
// lockRatio keeps an empty placeholder's different shape from overriding that ratio.
function frameRatio(ratio, ratioLabel, width = 1600) {
  return {ratio, ratioLabel, width, height: Math.round(width / ratio)};
}

export function activityImageFormat(id, featured, viewportWidth = 1600) {
  if (id === '07-tea-party') {
    if (!featured && viewportWidth > 820) return frameRatio(4/5,'活动宣传图 · 与桌面展示框比例一致（4:5）',1000);
    return {ratio:1,ratioLabel:'裁剪框可移动 · 比例 1:1',width:1000,height:1000};
  }
  if (!featured && id === '06-band-live') return {ratio:2/3,ratioLabel:'裁剪框可移动 · 比例 2:3',width:1000,height:1500};
  if (!featured && id === '01-ip-only' && viewportWidth > 820) return frameRatio(445/300,'活动宣传图 · 与桌面展示框比例一致');
  if (!featured && id === '05-live-poster' && viewportWidth > 820) return frameRatio(8/5,'活动宣传图 · 与桌面展示框比例一致（8:5）');
  if (!featured && id === '08-birthday' && viewportWidth > 820) return frameRatio(4/5,'活动宣传图 · 与桌面展示框比例一致（4:5）',1000);
  return {ratio:16/9,ratioLabel:'裁剪框可移动 · 比例 16:9',width:1440,height:810};
}

export function guideImageFormat(id, viewportWidth = 1600) {
  if (id === '05-live-poster' && viewportWidth <= 820) {
    const width = viewportWidth - 70;
    return frameRatio(width / Math.max(width * 9 / 16,220),'活动须知图 · 与当前展示框比例一致');
  }
  if (id === '06-band-live' && viewportWidth <= 820) {
    const width = viewportWidth - 74;
    return frameRatio(width / Math.max(width * 9 / 16,220),'入场须知图 · 与当前展示框比例一致');
  }
  if (id === '08-birthday' && viewportWidth <= 820) {
    const width = viewportWidth - 100;
    return frameRatio(width / Math.max(width * 9 / 16,260),'入场须知图 · 与当前展示框比例一致');
  }
  return {ratio:16/9,ratioLabel:'与展示框比例一致',width:1600,height:900};
}

export function socialImageFormat(id, viewportWidth = 1600) {
  if (id !== '02-scrapbook') return {ratio:1,ratioLabel:'裁剪框可移动 · 比例 1:1',width:900,height:900};
  if (viewportWidth <= 760) return frameRatio(230/190,'与当前展示框比例一致');
  if (viewportWidth <= 820) return frameRatio(220/245,'与当前展示框比例一致');
  return frameRatio(260/245,'与当前展示框比例一致');
}

export function venueMapImageFormat(id, viewportWidth = 1600) {
  if (id === '05-live-poster' && viewportWidth <= 820) return {...frameRatio((viewportWidth - 34) / 220,'场地图 · 与手机展示框比例一致'),lockRatio:true};
  if (id === '05-live-poster' && viewportWidth < 1280) return {...frameRatio(852/220,'场地图 · 与展示框比例一致'),lockRatio:true};
  if (id === '06-band-live' && viewportWidth <= 820) return {...frameRatio((viewportWidth - 36) / 220,'场地图 · 与手机展示框比例一致'),lockRatio:true};
  if (id === '07-tea-party') {
    if (viewportWidth <= 820) return {...frameRatio((viewportWidth - 68) / 220,'场地图 · 与手机展示框比例一致'),lockRatio:true};
    return {...frameRatio(860/220,'场地图 · 与桌面展示框比例一致'),lockRatio:true};
  }
  return {ratio:16/9,ratioLabel:'场地图 · 与展示框比例一致',width:1600,height:900};
}

export function imageShape(id, path) {
  if (id === '07-tea-party' && /^(?:participation|featuredActivities|socialLinks)\.\d+\.image$/.test(path)) return 'circle';
  if (id === '08-birthday' && /^(?:heroImage|mobileHeroImage)$/.test(path)) return 'circle';
  return '';
}
