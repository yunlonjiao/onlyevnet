export function createCanvasFrame(canvas) {
  function fit() {
    const frame = document.getElementById('liveFrame');
    if (!frame) return;
    if (canvas.classList.contains('mobile')) {
      frame.style.width = '';
      frame.style.height = '';
      frame.style.transform = '';
      frame.style.marginLeft = '';
      return;
    }
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const design = 1180;
    const scale = Math.min(1, width / design);
    frame.style.width = design + 'px';
    frame.style.height = Math.max(1, height / scale) + 'px';
    frame.style.transformOrigin = 'top left';
    frame.style.transform = 'scale(' + scale + ')';
    frame.style.marginLeft = width > design ? (width - design) / 2 + 'px' : '0';
  }

  window.addEventListener('resize', fit, {passive: true});
  new MutationObserver(fit).observe(canvas, {attributes: true, attributeFilter: ['class']});
  // Size the iframe after the canvas resize notification cycle has finished.
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(fit)).observe(canvas);

  return {fit};
}
