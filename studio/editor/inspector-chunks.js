// Shared by Studio, the production bundler and the preload budget check.
export const inspectorChunks = {
  selection: {source:'/studio/editor/studio-selection-inspectors.js', dist:'/studio/dist/selection-inspectors.js'},
  custom: {source:'/studio/editor/studio-custom-pages-entry.js', dist:'/studio/dist/custom-pages.js'},
  page: {source:'/studio/editor/studio-simple-inspectors.js', dist:'/studio/dist/page-inspectors.js'}
};

export function lazyInspector(chunk, create, production, load = path => import(path)) {
  let pending;
  return () => {
    if (!pending) {
      const module = production ? load(chunk.dist).catch(() => load(chunk.source)) : load(chunk.source);
      pending = module.then(create);
    }
    return pending;
  };
}
