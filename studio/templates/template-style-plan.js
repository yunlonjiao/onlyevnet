const retry = (fn) => fn().catch(() => fn());

const SHARED_LOADERS = {
  base: () => import('../renderer/runtime-style/base.js'),
  guide: () => import('../renderer/runtime-style/guide.js'),
  booths: () => import('../renderer/runtime-style/booths.js'),
  baseDeduped: () => import('../renderer/runtime-style/generated/base-deduped.js'),
};

const ACTIVITY_LOADERS = {
  activitiesDeduped: () => import('../renderer/runtime-style/generated/activities-deduped.js'),
  activities: () => import('../renderer/runtime-style/activities.js'),
};

const RUNTIME_FIX_LOADERS = {
  liveStageTail: () => import('../templates/shared/liveStageTail.js'),
  bandRuntimeTail: () => import('../templates/06-band-live/styles/runtimeTail.js'),
};

const SHARED_EXPORTS = {
  base: 'baseChunk',
  guide: 'guideChunk',
  booths: 'boothsChunk',
  baseDeduped: 'baseChunk',
};

const ACTIVITY_EXPORTS = {
  activitiesDeduped: 'activitiesDedupedChunk',
  activities: 'activitiesChunk',
};

/* Single ownership table: what each template loads. No template ids in runtime-style.js. */
export const STYLE_OWNERSHIP = {
  shared: ['guests', 'late'],
  device: ['responsive', 'mobile-fixes'],
  runtime: ['shared'],
  templates: {
    '03-creator-market': {
      guideLabel: '创作展指南',
      shared: ['base', 'guide', 'booths'],
      activity: 'activitiesDeduped',
    },
    '01-ip-only': {
      shared: ['baseDeduped', 'guide', 'booths'],
      activity: 'activitiesDeduped',
      componentAdapters: false,
    },
    '02-scrapbook': {
      shared: ['base', 'guide', 'booths'],
      activity: 'activitiesDeduped',
      entryTicket: {
        label: 'A NEW JOURNEY BEGINS',
        subtitle: '一起出发，去见想见的人。',
        delay: 4100,
        finishOnSecondClick: true,
      },
    },
    '04-creator-catalogue': {
      guideLabel: '创作展指南',
      shared: ['base', 'guide', 'booths'],
      activity: 'activitiesDeduped',
      catalogue: true,
    },
    '07-tea-party': {
      guideLabel: '活动须知',
      shared: ['base', 'guide', 'booths'],
      activity: 'activitiesDeduped',
      mobileTemplate: true,
    },
    '05-live-poster': {
      guideLabel: '观演秩序',
      shared: ['base', 'guide', 'booths'],
      activity: 'activities',
      runtimeFixes: ['liveStageTail'],
    },
    '06-band-live': {
      guideLabel: '观演秩序',
      shared: ['base', 'guide', 'booths'],
      activity: 'activities',
      runtimeFixes: ['liveStageTail', 'bandRuntimeTail'],
    },
    '08-birthday': {
      guideLabel: '活动须知',
      shared: ['base', 'guide', 'booths'],
      activity: 'activities',
    },
  },
  fallback: {
    shared: ['base', 'guide', 'booths'],
    activity: 'activitiesDeduped',
  },
};

export function guideLabelFor(id) {
  const plan = stylePlanFor(id);
  return 'guideLabel' in plan ? plan.guideLabel : '观展指南';
}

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
  return modules.map((module) => module.runtimeFixes).join('');
}
