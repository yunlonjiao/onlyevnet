const priorityArea = '.loader,.hero,.kv,.entry,.trip-hero-visual';

// Explicit template attributes take precedence over renderer defaults.
export function configureImage(img) {
  const priority = !!img.closest(priorityArea);
  if (!img.hasAttribute('loading')) img.loading = priority ? 'eager' : 'lazy';
  if (!img.hasAttribute('decoding')) img.decoding = 'async';
  if (priority && img.loading !== 'lazy' && !img.hasAttribute('fetchpriority')) {
    img.fetchPriority = 'high';
  }
}

export function watchImages(root) {
  const observer = new MutationObserver(records => {
    const added = new Set();
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType === 1 && root.contains(node)) added.add(node);
      }
    }
    for (const node of added) {
      // Nested inserts may also appear in their parent's mutation record.
      let parent = node.parentElement;
      while (parent && parent !== root && !added.has(parent)) parent = parent.parentElement;
      if (added.has(parent)) continue;
      if (node.localName === 'img') configureImage(node);
      else if (node.childElementCount) node.querySelectorAll('img').forEach(configureImage);
    }
  });
  observer.observe(root, {childList:true, subtree:true});
  return observer;
}
