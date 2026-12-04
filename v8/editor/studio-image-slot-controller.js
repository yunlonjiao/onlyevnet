export function createImageSlotController({
  getState,
  getTemplate,
  getFrame,
  presets,
  resolveImageSlotConfig,
  imageSlotConfigBaseFor
}) {
  function ratio(path) {
    try {
      const doc = getFrame()?.contentDocument;
      if (!doc) return 0;
      let el = null;
      let loader = null;
      let oldDisplay = '';
      let wasHidden = false;
      if (/^entryAnimation\.kv/.test(path)) {
        loader = doc.querySelector('#loader');
        if (loader) {
          oldDisplay = loader.style.display;
          wasHidden = loader.classList.contains('hide');
          loader.style.display = 'grid';
          loader.classList.remove('hide');
        }
        el = doc.querySelector('.loader .entry-photo') || doc.querySelector('.entry-photo');
      } else if (path === 'heroImage' || path === 'mobileHeroImage') {
        el = doc.querySelector('.kv');
      } else {
        el = doc.querySelector('[data-oe-field="' + path + '"]') || doc.querySelector('[data-oe-image="' + path + '"]');
      }
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const value = rect.width / rect.height;
      if (loader) {
        loader.style.display = oldDisplay;
        if (wasHidden) loader.classList.add('hide');
      }
      if (!Number.isFinite(value) || value < 0.25 || value > 4) return 0;
      return value;
    } catch (error) {
      console.warn('[OnlyEvent image slot]', error);
      return 0;
    }
  }

  function base(path, viewportWidth = window.innerWidth) {
    return imageSlotConfigBaseFor(path, {
      templateId: getState().templateId,
      template: getTemplate(),
      state: getState(),
      viewportWidth,
      presets
    });
  }

  function config(path, viewportWidth = window.innerWidth) {
    return resolveImageSlotConfig(base(path, viewportWidth), ratio(path));
  }

  return {base, config, ratio};
}
