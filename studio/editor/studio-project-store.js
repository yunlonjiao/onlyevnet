import { setDeepState, getDeepState } from './studio-state-paths.js';

/**
 * Single write path for project state.
 * Field writes save + patch preview; structural commits save + replace preview
 * and refresh content counts.
 */
export function createProjectStore({
  getState,
  replaceState,
  save,
  send,
  syncContentCounts
}) {
  function commit({ structural = true, patch = null } = {}) {
    save();
    if (patch) send({ type: 'OE_PATCH_FIELD', path: patch.path, value: patch.value });
    else send({ type: 'OE_REPLACE_STATE', state: getState() });
    if (structural) syncContentCounts();
  }

  return {
    get(path) {
      return getDeepState(getState(), path);
    },
    set(path, value) {
      setDeepState(getState(), path, value);
      commit({ structural: false, patch: { path, value } });
      return value;
    },
    replace(nextState) {
      replaceState(nextState);
      commit();
    },
    update(mutator, { structural = true } = {}) {
      const value = mutator(getState());
      commit({ structural });
      return value;
    },
    commit
  };
}
