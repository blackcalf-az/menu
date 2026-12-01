const logoMotionMedia = window.matchMedia('(max-width: 700px) and (prefers-reduced-motion: no-preference)');
if (CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 200px')) {
  const medallion = document.querySelector('.brand-medallion');
  const flyingMedallion = medallion.cloneNode(true);
  flyingMedallion.classList.add('flying-medallion');
  flyingMedallion.setAttribute('aria-hidden', 'true');
  document.body.append(flyingMedallion);

  const updateLogoMotion = () => {
    if (!logoMotionMedia.matches || document.body.classList.contains('dialog-open')) return;
    const logo = medallion.getBoundingClientRect();
    const pageTop = logo.top + window.scrollY;
    const start = Math.max(0, pageTop - 96);
    const center = pageTop + logo.height / 2 - start;

    const style = document.body.style;
    style.setProperty('--logo-scroll-start', `${start}px`);
    style.setProperty('--logo-scroll-end', `${start + center + 20}px`);
    style.setProperty('--logo-center-start', `${center}px`);
    style.setProperty('--logo-size', `${logo.width}px`);
    document.body.classList.add('logo-motion-ready');
  };

  const layoutObserver = new ResizeObserver(updateLogoMotion);
  layoutObserver.observe(medallion);
  window.addEventListener('resize', updateLogoMotion, { passive: true });
  logoMotionMedia.addEventListener('change', updateLogoMotion);
  document.querySelector('#details').addEventListener('close', updateLogoMotion);
  updateLogoMotion();
}
