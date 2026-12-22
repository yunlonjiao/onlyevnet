import {patchFieldCommand,replaceStateCommand} from '../shared/project-commands.js';
import {splitProjectState,readonlyProjectStateView} from '../shared/project-state-contract.js';
import {editorSessionView,syncStateView,publicationView,visitorStateFromStorage} from '../shared/project-state-views.js';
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
  syncContentCounts,
  getEditorSession=()=>({}),
  getSyncState=()=>({}),
  getPublication=()=>({}),
  getVisitorState=null
}) {
  function commit({ structural = true, patch = null } = {}) {
    save();
    if (patch) send(patchFieldCommand(patch.path,patch.value));
    else send(replaceStateCommand(getState()));
    if (structural) syncContentCounts();
  }

  return {
    view() {
      return readonlyProjectStateView(splitProjectState(getState(),{
        editorSession:editorSessionView(getEditorSession()),
        syncState:syncStateView(getSyncState()),
        publication:publicationView(getPublication()),
        visitorState:getVisitorState?getVisitorState():visitorStateFromStorage(getState())
      }));
    },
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
