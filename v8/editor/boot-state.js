/* Observable editor boot stages. This is instrumentation, not a second source of state. */
const STAGES = new Set(['boot', 'state-ready', 'renderer-ready', 'editor-ready']);
let current = 'boot';

export function markBoot(stage) {
  if (!STAGES.has(stage) || current === stage) return current;
  current = stage;
  document.documentElement.dataset.oeBoot = stage;
  try {
    window.dispatchEvent(new CustomEvent('oe-boot-state', {detail: {stage}}));
  } catch (error) {
    console.warn('[OnlyEvent boot]', error);
  }
  return current;
}

export function bootStage() {
  return current;
}
