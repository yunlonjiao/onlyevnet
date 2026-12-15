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


  function shapeTarget(path) {
    try {
      const doc = getFrame()?.contentDocument;
      if (!doc) return null;
      if (/^entryAnimation\.kv/.test(path)) return doc.querySelector('.loader .entry-photo') || doc.querySelector('.entry-photo');
      if (path === 'heroImage' || path === 'mobileHeroImage') return doc.querySelector('.kv');
      return doc.querySelector('[data-oe-field="' + path + '"]') || doc.querySelector('[data-oe-image="' + path + '"]');
    } catch (error) { return null; }
  }
  function isCircular(el) {
    if (!el) return false;
    const s = getComputedStyle(el), rect = el.getBoundingClientRect();
    if (s.clipPath && /circle\(/i.test(s.clipPath)) return true;
    const radii = [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius];
    const roundEnough = (value) => {
      const n = parseFloat(value || '0');
      if (String(value).includes('%')) return n >= 49;
      const d = Math.min(rect.width, rect.height);
      return d > 0 && n >= d / 2 - 1;
    };
    if (!radii.every(roundEnough)) return false;
    if (rect.width > 0 && rect.height > 0) { const r = rect.width / rect.height; if (r < 0.92 || r > 1.08) return false; }
    return true;
  }
  function detectDisplayShape(path) {
    const el = shapeTarget(path);
    if (!el) return '';
    if (isCircular(el)) return 'circle';
    let p = el.parentElement;
    for (let i = 0; i < 5 && p; i++, p = p.parentElement) {
      const s = getComputedStyle(p);
      const clipped = s.overflow === 'hidden' || s.overflowX === 'hidden' || s.overflowY === 'hidden' || (s.clipPath && /circle\(/i.test(s.clipPath));
      if (clipped && isCircular(p)) return 'circle';
    }
    return '';
  }
  function fallbackShape(path) {
    const id = getState()?.templateId;
    if (id === '07-tea-party' && /^(?:participation|featuredActivities|socialLinks)\.\d+\.image$/.test(path)) return 'circle';
    if (id === '08-birthday' && /^(?:heroImage|mobileHeroImage)$/.test(path)) return 'circle';
    return '';
  }

  function config(path, viewportWidth = window.innerWidth) {
    const cfg = resolveImageSlotConfig(base(path, viewportWidth), ratio(path));
    const shape = detectDisplayShape(path) || fallbackShape(path);
    return shape ? { ...cfg, shape } : cfg;
  }

  return {base, config, ratio, detectDisplayShape};
}
