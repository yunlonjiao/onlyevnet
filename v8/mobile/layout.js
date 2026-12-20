// The same editor nodes keep their event listeners and unsaved input on both layouts.
export function drawerSlots(pairs) {
  const slots = pairs.map(([node, target]) => {
    const anchor = document.createComment('editor slot');
    node.before(anchor);
    return {node, target, anchor};
  });
  return mobile => {
    for (const {node, target, anchor} of slots) {
      if (mobile) target.appendChild(node);
      else anchor.after(node);
    }
  };
}

export function watchLayout(isPhone, mount) {
  let transition;
  let active = false;
  const observer = new MutationObserver(sync);
  function sync() {
    const phone = isPhone();
    if (!phone) observer.disconnect();
    if (phone === active) return;
    if (transition) transition(phone);
    else {
      transition = mount();
      if (!transition) {
        observer.observe(document.body, {childList:true, subtree:true});
        return;
      }
      observer.disconnect();
    }
    active = phone;
  }
  addEventListener('resize', sync);
  sync();
}
