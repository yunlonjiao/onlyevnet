// A patch can change individual DOM nodes without a full render. Invalidate
// before it runs so that reverting to the previous snapshot still repaints.
export function createCollectionRender(getState, getMode, paint) {
  let previous, mode;
  function invalidateCollections() {
    previous = undefined;
  }
  function renderCollections() {
    const nextMode = getMode();
    const snapshot = JSON.stringify(getState());
    if (snapshot === previous && nextMode === mode) return;
    invalidateCollections();
    paint();
    previous = snapshot;
    mode = nextMode;
  }
  return {renderCollections, invalidateCollections};
}
