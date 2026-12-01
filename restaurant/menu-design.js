const categoryDock = document.querySelector('.category-dock');
const categoryStrip = categoryDock.querySelector('.categories');

function updateCategoryEdge() {
  const remaining = categoryStrip.scrollWidth - categoryStrip.clientWidth - categoryStrip.scrollLeft;
  categoryDock.toggleAttribute('data-more', remaining > 2);
}

categoryStrip.addEventListener('scroll', updateCategoryEdge, { passive: true });
new ResizeObserver(updateCategoryEdge).observe(categoryStrip);
new MutationObserver(updateCategoryEdge).observe(categoryStrip, { childList: true, subtree: true });
updateCategoryEdge();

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
    menuShareBack.textContent = backLabels[document.documentElement.lang];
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
