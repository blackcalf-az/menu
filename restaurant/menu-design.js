const categoryDock = document.querySelector('.category-dock');
const categoryStrip = categoryDock.querySelector('.categories');

function updateCategoryEdge() {
  const remaining = categoryStrip.scrollWidth - categoryStrip.clientWidth - categoryStrip.scrollLeft;
  categoryDock.toggleAttribute('data-more', remaining > 2);
}

categoryStrip.addEventListener('scroll', updateCategoryEdge, { passive: true });
function updateCategoryPill() {
  const current = categoryStrip.querySelector('[aria-current="location"]');
  if (!current) return;
  categoryStrip.style.setProperty('--pill-left', `${current.offsetLeft}px`);
  categoryStrip.style.setProperty('--pill-width', `${current.offsetWidth}px`);
  categoryStrip.setAttribute('data-slide-ready', '');
  updateCategoryEdge();
}

const pillResize = new ResizeObserver(updateCategoryPill);
pillResize.observe(categoryStrip);
for (const link of categoryStrip.querySelectorAll('.category')) pillResize.observe(link);
new MutationObserver(updateCategoryPill).observe(categoryStrip, {
  attributes: true,
  attributeFilter: ['aria-current'],
  childList: true,
  subtree: true,
});
updateCategoryPill();

const menuDialog = document.querySelector('#details');
const menuShare = menuDialog.querySelector('#dish-sharing');
const menuShareToggle = menuDialog.querySelector('.share-toggle');
const menuShareBack = menuDialog.querySelector('.share-back');
const backLabels = { az: 'Geri', ru: 'Назад', en: 'Back', tr: 'Geri' };

function showSharePanel() {
  const sharing = !menuShare.hidden;
  menuDialog.toggleAttribute('data-sharing', sharing);
  menuDialog.setAttribute('aria-labelledby', sharing ? 'share-heading-title' : 'dish-title');
  if (sharing) {
    menuShareBack.setAttribute('aria-label', backLabels[document.documentElement.lang]);
    menuShare.querySelector('h2').textContent = menuShareToggle.textContent;
  }
}

menuShareToggle.addEventListener('click', () => {
  showSharePanel();
  if (!menuShare.hidden) menuShareBack.focus({ preventScroll: true });
});
menuShareBack.addEventListener('click', () => {
  menuShareToggle.click();
  menuShareToggle.focus({ preventScroll: true });
  menuDialog.scrollTo({ top: 0, behavior: 'instant' });
});
menuDialog.addEventListener('close', showSharePanel);
