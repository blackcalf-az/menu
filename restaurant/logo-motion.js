const motionPreference = window.matchMedia('(max-width: 700px) and (prefers-reduced-motion: no-preference)');

if (CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 200px')) {
  const anchor = document.querySelector('.brand-motion-anchor');
  const mediaPicker = document.querySelector('.languages');
  const detailsDialog = document.querySelector('#details');

  function measureLogoMotion() {
    if (!motionPreference.matches || document.body.classList.contains('dialog-open')) return;
    const box = anchor.getBoundingClientRect();
    const pageTop = box.top + Math.max(0, window.scrollY);
    const start = Math.max(0, pageTop - 96);
    const end = pageTop + box.height / 2 + 46;
    anchor.style.setProperty('--logo-scroll-start', `${start}px`);
    anchor.style.setProperty('--logo-scroll-end', `${end}px`);
  }

  const layoutObserver = new ResizeObserver(measureLogoMotion);
  layoutObserver.observe(anchor);
  layoutObserver.observe(mediaPicker);
  detailsDialog.addEventListener('close', measureLogoMotion);
  motionPreference.addEventListener('change', measureLogoMotion);
  measureLogoMotion();
}
