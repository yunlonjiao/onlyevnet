const retry = (fn) => fn().catch(() => fn());

const SHARED_LOADERS = {
  base: () => import('./runtime-style/base.js'),
  guide: () => import('./runtime-style/guide.js'),
  booths: () => import('./runtime-style/booths.js'),
  baseStripped: () => import('./runtime-style/generated/base-stripped.js'),
  baseStrippedDeduped: () => import('./runtime-style/generated/base-stripped-deduped.js'),
  guideStripped: () => import('./runtime-style/generated/guide-stripped.js'),
  boothsStripped: () => import('./runtime-style/generated/booths-stripped.js'),
};

const ACTIVITY_LOADERS = {
  activitiesStripped: () => import('./runtime-style/generated/activities-stripped.js'),
  activities05: () => import('./runtime-style/generated/templates/05-live-poster-activities.js'),
  activities06: () => import('./runtime-style/generated/templates/06-band-live-activities.js'),
  activities08: () => import('./runtime-style/generated/templates/08-birthday-activities.js'),
};

const RUNTIME_FIX_LOADERS = {
  fixes05: () => import('./runtime-style/fixes05.js'),
  fixes06: () => import('./runtime-style/fixes06.js'),
};

const SHARED_EXPORTS = {
  base: 'baseChunk',
  guide: 'guideChunk',
  booths: 'boothsChunk',
  baseStripped: 'baseChunk',
  baseStrippedDeduped: 'baseChunk',
  guideStripped: 'guideChunk',
  boothsStripped: 'boothsChunk',
};

const ACTIVITY_EXPORTS = {
  activitiesStripped: 'activitiesStrippedChunk',
  activities05: 'activitiesChunk',
  activities06: 'activitiesChunk',
  activities08: 'activitiesChunk',
};

/* Single ownership table: what each template loads. No template ids in runtime-style.js. */
export const STYLE_OWNERSHIP = {
  shared: ['guests', 'late'],
  device: ['responsive', 'mobile-fixes'],
  runtime: ['shared'],
  templates: {
    '01-ip-only': {
      shared: ['baseStrippedDeduped', 'guideStripped', 'boothsStripped'],
      activity: 'activitiesStripped',
      componentAdapters: false,
    },
    '02-scrapbook': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activitiesStripped',
      entryTicket: {
        label: 'A NEW JOURNEY BEGINS',
        subtitle: '一起出发，去见想见的人。',
        delay: 4100,
        finishOnSecondClick: true,
      },
    },
    '04-creator-catalogue': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activitiesStripped',
      catalogue: true,
    },
    '07-tea-party': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activitiesStripped',
      mobileTemplate: true,
    },
    '05-live-poster': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activities05',
      runtimeFixes: ['fixes05'],
    },
    '06-band-live': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activities06',
      runtimeFixes: ['fixes05', 'fixes06'],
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

export function entryDefaultsFor(templateId) {
  return stylePlanFor(templateId).entryTicket || {};
}

export function needsComponentAdapters(templateId) {
  return stylePlanFor(templateId).componentAdapters !== false;
}

export function needsCatalogueBook(templateId) {
  return Boolean(stylePlanFor(templateId).catalogue);
}

export function needsMobileTemplateCss(templateId) {
  return Boolean(stylePlanFor(templateId).mobileTemplate);
}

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

export async function loadRuntimeFixes(templateId) {
  const fixes = stylePlanFor(templateId).runtimeFixes || [];
  const modules = await Promise.all(fixes.map((key) => retry(RUNTIME_FIX_LOADERS[key])));
  return modules.map((module) => Object.values(module).join('')).join('');
}
