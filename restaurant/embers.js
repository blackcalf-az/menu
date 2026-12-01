const nav = document.querySelector('.categories');
const detail = document.querySelector('#details');
const dishPhoto = detail.querySelector('.dish-photo');
const shareToggle = detail.querySelector('.share-toggle');
const sharing = detail.querySelector('#dish-sharing');
const sharePreview = sharing.querySelector('.share-preview');
const shareNative = sharing.querySelector('.share-native');
const shareCopy = sharing.querySelector('.share-copy');
const shareDownload = sharing.querySelector('.share-download');
const shareStatus = sharing.querySelector('.share-status');
const phone = '+994 50 809 01 14';
const address = document.querySelector('footer .menu-address').textContent.trim();
const directory = document.querySelector('.sections');
const labels = {
  az: { title: 'Menyu', open: 'Menyuya bax', close: 'Bağla', language: 'Dil', categories: 'Menyu bölmələri' },
  ru: { title: 'Меню', open: 'Смотреть меню', close: 'Закрыть', language: 'Язык', categories: 'Разделы меню' },
  en: { title: 'Menu', open: 'View menu', close: 'Close', language: 'Language', categories: 'Menu sections' },
  tr: { title: 'Menü', open: 'Menüyü aç', close: 'Kapat', language: 'Dil', categories: 'Menü bölümleri' },
};
const contactCopy = {
  az: { delivery: 'Çatdırılma', call: 'Çatdırılma sifarişi üçün bizə zəng edin.', share: 'Paylaş', send: 'Göndər', copy: 'Linki kopyala', save: 'Şəkli saxla', copied: 'Link kopyalandı.', preparing: 'Şəkil hazırlanır…', unavailable: 'Şəkil hazır olmadı. Linki paylaşa bilərsiniz.' },
  ru: { delivery: 'Доставка', call: 'Позвоните нам, чтобы заказать доставку.', share: 'Поделиться', send: 'Отправить', copy: 'Копировать ссылку', save: 'Сохранить картинку', copied: 'Ссылка скопирована.', preparing: 'Готовим картинку…', unavailable: 'Картинка недоступна. Можно поделиться ссылкой.' },
  en: { delivery: 'Delivery', call: 'Call us to order delivery.', share: 'Share', send: 'Send', copy: 'Copy link', save: 'Save image', copied: 'Link copied.', preparing: 'Preparing image…', unavailable: 'Image unavailable. You can still share the link.' },
  tr: { delivery: 'Teslimat', call: 'Teslimat siparişi için bizi arayın.', share: 'Paylaş', send: 'Gönder', copy: 'Bağlantıyı kopyala', save: 'Görseli kaydet', copied: 'Bağlantı kopyalandı.', preparing: 'Görsel hazırlanıyor…', unavailable: 'Görsel kullanılamıyor. Bağlantıyı paylaşabilirsiniz.' },
};
let activeDish;
let shareFile;
let shareObjectUrl;
let shareVersion = 0;
let savedScroll = 0;

let language = 'az';
let format;
const price = (value) => `${format.format(value)} ₼`;
const localizedDish = (dish) => dish.translations[language] ?? dish;
const languageNav = document.querySelector('.languages');
const languageButtons = [...languageNav.querySelectorAll('button')];

const textElement = (tag, content, className = '') => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = content;
  return element;
};

function openDish(dish, key) {
  activeDish = { dish, key };
  savedScroll = window.scrollY;
  const localized = localizedDish(dish);
  detail.querySelector('h2').textContent = localized.name;
  detail.querySelector('.dish-meta').textContent = dish.weight
    ? `${price(dish.price)} · ${dish.weight} q`
    : price(dish.price);
  dishPhoto.replaceChildren();
  if (dish.previewImage) {
    const image = document.createElement('img');
    image.width = 760;
    image.height = 760;
    image.alt = localized.name;
    image.decoding = 'async';
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = 'restaurant/' + dish.previewImage.replace('restaurant-photos/', 'restaurant-details/');
    dishPhoto.append(image);
  }
  const description = detail.querySelector('.dish-description');
  description.textContent = localized.desc;
  description.hidden = !localized.desc;
  detail.querySelector('.variants').replaceChildren(...dish.variants.map((variant) =>
    textElement('li', `${variant.name} · ${price(variant.price)}`)));
  document.body.style.top = `-${savedScroll}px`;
  document.body.classList.add('dialog-open');
  detail.showModal();
  detail.scrollTop = 0;
}

detail.addEventListener('close', () => {
  if (detail.open) return;
  document.body.classList.remove('dialog-open');
  document.body.style.removeProperty('top');
  window.scrollTo({ top: savedScroll, behavior: 'instant' });
  dishPhoto.replaceChildren();
  resetShare();
  activeDish = undefined;
});

const sections = menu.map((category) => {
  const section = document.createElement('section');
  section.className = 'menu-section';
  section.id = category.id;
  const heading = textElement('h3', category.name);
  heading.id = `${section.id}-title`;
  section.setAttribute('aria-labelledby', heading.id);
  const list = document.createElement('div');
  list.className = 'items';

  const itemLabels = category.items.map((dish) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'item';
    button.setAttribute('aria-haspopup', 'dialog');
    const plus = textElement('span', '+', 'plus');
    plus.setAttribute('aria-hidden', 'true');
    const thumbnail = textElement('span', '', 'item-thumbnail');
    thumbnail.setAttribute('aria-hidden', 'true');
    if (dish.previewImage) {
      const photo = document.createElement('img');
      photo.src = 'restaurant/' + dish.previewImage;
      photo.alt = '';
      photo.width = 192;
      photo.height = 192;
      photo.loading = 'lazy';
      photo.decoding = 'async';
      thumbnail.append(photo);
    }
    const name = textElement('span', '', 'item-name');
    const amount = textElement('span', '', 'price');
    button.append(name, amount, plus, thumbnail);
    const key = dish.shareKey ?? dish.previewImage?.split('/').at(-1).replace('.jpg', '');
    button.addEventListener('click', () => openDish(dish, key));
    list.append(button);
    return { dish, key, button, name, amount };
  });

  const link = textElement('a', category.name, 'category');
  link.href = `#${section.id}`;
  nav.append(link);
  section.append(heading, list);
  directory.append(section);
  return { section, link, heading, category, itemLabels };
});

function setLanguage(value) {
  language = value;
  format = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const copy = labels[language];
  document.documentElement.lang = language;
  document.title = `Black Calf · ${copy.title}`;
  document.querySelector('.hero-link').textContent = copy.open;
  document.querySelector('#menu-title').textContent = copy.title;
  detail.querySelector('.close').setAttribute('aria-label', copy.close);
  const contact = contactCopy[language];
  for (const label of document.querySelectorAll('[data-delivery-label]')) label.textContent = contact.delivery;
  document.querySelector('.delivery-text').textContent = contact.call;
  shareToggle.textContent = contact.share;
  shareNative.textContent = contact.send;
  shareCopy.textContent = contact.copy;
  shareDownload.textContent = contact.save;
  languageNav.setAttribute('aria-label', copy.language);
  nav.setAttribute('aria-label', copy.categories);
  for (const button of languageButtons) button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  for (const { heading, link, category, itemLabels } of sections) {
    heading.textContent = link.textContent = category.translations[language] ?? category.name;
    for (const { dish, name, amount } of itemLabels) {
      name.textContent = localizedDish(dish).name;
      amount.textContent = price(dish.price);
    }
  }
}

for (const button of languageButtons) button.addEventListener('click', () => setLanguage(button.dataset.lang));
const requestedLanguage = new URLSearchParams(location.search).get('lang');
setLanguage(Object.hasOwn(labels, requestedLanguage) ? requestedLanguage : 'az');

let current;
function setCurrent(entry) {
  if (entry === current) return;
  current?.link.removeAttribute('aria-current');
  current?.section.removeAttribute('data-current');
  entry.link.setAttribute('aria-current', 'location');
  entry.section.setAttribute('data-current', '');
  current = entry;

  const strip = nav.getBoundingClientRect();
  const chip = entry.link.getBoundingClientRect();
  let offset = 0;
  if (chip.right > strip.right) offset = chip.right - strip.right + 8;
  if (chip.left < strip.left) offset = chip.left - strip.left - 8;
  if (offset) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    nav.scrollTo({ left: nav.scrollLeft + offset, behavior: reduceMotion ? 'instant' : 'smooth' });
  }
}

let categoryJump = false;
let categoryJumpTimer;

function stopCategoryJump() {
  window.clearTimeout(categoryJumpTimer);
  categoryJump = false;
}

function waitForCategoryScroll() {
  window.clearTimeout(categoryJumpTimer);
  categoryJumpTimer = window.setTimeout(stopCategoryJump, 180);
}

for (const entry of sections) {
  entry.link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    categoryJump = true;
    setCurrent(entry);
    waitForCategoryScroll();
  });
}
setCurrent(sections[0]);

window.addEventListener('scroll', () => {
  if (categoryJump) waitForCategoryScroll();
}, { passive: true });

function resumeManualScroll() {
  if (!categoryJump) return;
  stopCategoryJump();
  syncSection();
}

window.addEventListener('wheel', (event) => {
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) resumeManualScroll();
}, { passive: true });
window.addEventListener('touchmove', resumeManualScroll, { passive: true });
window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) resumeManualScroll();
});

const end = document.querySelector('footer');
let endVisible = false;
function syncSection() {
  if (categoryJump) return;
  const boundary = 78;
  const reached = sections.filter(({ section }) => section.getBoundingClientRect().top <= boundary);
  const active = endVisible && window.scrollY > 32 ? sections.at(-1) : reached.at(-1);
  setCurrent(active ?? sections[0]);
}

const observer = new IntersectionObserver(syncSection, {
  rootMargin: '-78px 0px 0px 0px',
});
for (const { section } of sections) observer.observe(section);

const endObserver = new IntersectionObserver(([entry]) => {
  endVisible = entry.isIntersecting;
  syncSection();
}, { threshold: 1 });
endObserver.observe(end);



function dishUrl() {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('lang', language);
  url.searchParams.set('dish', activeDish.key);
  return url.href;
}

function resetShare() {
  shareVersion += 1;
  sharing.hidden = true;
  shareToggle.setAttribute('aria-expanded', 'false');
  shareNative.hidden = true;
  shareDownload.hidden = true;
  shareDownload.removeAttribute('href');
  sharePreview.hidden = true;
  sharePreview.removeAttribute('src');
  shareStatus.textContent = '';
  if (shareObjectUrl) URL.revokeObjectURL(shareObjectUrl);
  shareObjectUrl = undefined;
  shareFile = undefined;
}

function scrollToSharing() {
  const offset = sharing.getBoundingClientRect().top - detail.getBoundingClientRect().top;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  detail.scrollTo({ top: detail.scrollTop + offset - 12, behavior: reduceMotion ? 'instant' : 'smooth' });
}

shareToggle.addEventListener('click', async () => {
  if (!sharing.hidden) {
    resetShare();
    return;
  }
  const version = ++shareVersion;
  const { dish } = activeDish;
  const copy = contactCopy[language];
  sharing.hidden = false;
  shareToggle.setAttribute('aria-expanded', 'true');
  shareStatus.textContent = copy.preparing;
  scrollToSharing();
  try {
    const { name } = localizedDish(dish);
    const photo = dish.previewImage ? 'restaurant/' + dish.previewImage.replace('restaurant-photos/', 'restaurant-details/') : '';
    const blob = await drawShareCard({ name, amount: price(dish.price), photo, phone, address, delivery: copy.delivery });
    if (version !== shareVersion) return;
    shareFile = new File([blob], `black-calf-${activeDish.key}.jpg`, { type: blob.type });
    shareObjectUrl = URL.createObjectURL(blob);
    sharePreview.src = shareObjectUrl;
    sharePreview.hidden = false;
    shareDownload.href = shareObjectUrl;
    shareDownload.hidden = false;
    shareNative.hidden = !navigator.share;
    shareStatus.textContent = '';
    scrollToSharing();
  } catch {
    if (version === shareVersion) shareStatus.textContent = copy.unavailable;
  }
});

shareNative.addEventListener('click', async () => {
  const name = localizedDish(activeDish.dish).name;
  const data = {
    title: `Black Calf · ${name}`,
    text: `${name} · ${price(activeDish.dish.price)}
${contactCopy[language].delivery} · ${phone}
${address}`,
    url: dishUrl(),
  };
  if (navigator.canShare?.({ files: [shareFile] })) data.files = [shareFile];
  try {
    await navigator.share(data);
  } catch (error) {
    if (error.name !== 'AbortError' && activeDish) shareStatus.textContent = contactCopy[language].unavailable;
  }
});

shareCopy.addEventListener('click', async () => {
  const url = dishUrl();
  try {
    await navigator.clipboard.writeText(url);
    if (activeDish) shareStatus.textContent = contactCopy[language].copied;
  } catch {
    if (activeDish) shareStatus.textContent = url;
  }
});

const sharedDish = new URLSearchParams(location.search).get('dish');
const sharedItem = sections.flatMap((entry) => entry.itemLabels).find((item) => item.key === sharedDish);
if (sharedItem) {
  sharedItem.button.scrollIntoView({ block: 'center', behavior: 'instant' });
  openDish(sharedItem.dish, sharedItem.key);
}
