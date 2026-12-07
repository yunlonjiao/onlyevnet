const retry = (fn) => fn().catch(() => fn());

const SHARED_LOADERS = {
  base: () => import('./runtime-style/base.js'),
  guide: () => import('./runtime-style/guide.js'),
  booths: () => import('./runtime-style/booths.js'),
  baseStripped: () => import('./runtime-style/generated/base-stripped.js'),
  guideStripped: () => import('./runtime-style/generated/guide-stripped.js'),
  boothsStripped: () => import('./runtime-style/generated/booths-stripped.js'),
};

const ACTIVITY_LOADERS = {
  activitiesStripped: () => import('./runtime-style/generated/activities-stripped.js'),
  activities05: () => import('./runtime-style/generated/templates/05-live-poster-activities.js'),
  activities06: () => import('./runtime-style/generated/templates/06-band-live-activities.js'),
  activities08: () => import('./runtime-style/generated/templates/08-birthday-activities.js'),
};

const SHARED_EXPORTS = {
  base: 'baseChunk',
  guide: 'guideChunk',
  booths: 'boothsChunk',
  baseStripped: 'baseChunk',
  guideStripped: 'guideChunk',
  boothsStripped: 'boothsChunk',
};

const ACTIVITY_EXPORTS = {
  activitiesStripped: 'activitiesStrippedChunk',
  activities05: 'activitiesChunk',
  activities06: 'activitiesChunk',
  activities08: 'activitiesChunk',
};

/* Single ownership table: which shared style sources each template loads.
   Keep 01 on generated stripped copies; every other template keeps legacy sources. */
export const STYLE_OWNERSHIP = {
  shared: ['guests', 'late'],
  device: ['responsive', 'mobile-fixes'],
  runtime: ['shared'],
  templates: {
    '01-ip-only': {
      shared: ['baseStripped', 'guideStripped', 'boothsStripped'],
      activity: 'activitiesStripped',
    },
    '05-live-poster': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activities05',
    },
    '06-band-live': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activities06',
    },
    '08-birthday': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activities08',
    },

  },
  fallback: {
    shared: ['base', 'guide', 'booths'],
    activity: 'activitiesStripped',
  },
};

export function stylePlanFor(templateId) {
  return STYLE_OWNERSHIP.templates[templateId] || STYLE_OWNERSHIP.fallback;
}

export async function loadSharedStyle(templateId) {
  const plan = stylePlanFor(templateId);
  const modules = await Promise.all(plan.shared.map((key) => retry(SHARED_LOADERS[key])));
  return plan.shared.map((key, index) => modules[index][SHARED_EXPORTS[key]]).join('');
}

export async function loadActivityStyle(templateId) {
  const key = stylePlanFor(templateId).activity;
  const module = await retry(ACTIVITY_LOADERS[key]);
  return module[ACTIVITY_EXPORTS[key]];
}
