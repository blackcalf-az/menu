const nav = document.querySelector('.categories');
const detail = document.querySelector('#details');
const dishPhoto = detail.querySelector('.dish-photo');
const directory = document.querySelector('.sections');
const labels = {
  az: { title: 'Menyu', open: 'Menyuya bax', close: 'Bağla', language: 'Dil', categories: 'Menyu bölmələri', wrap: 'Dürüm', kebab: 'Kabab', photo: 'Dürüm Lülə' },
  ru: { title: 'Меню', open: 'Смотреть меню', close: 'Закрыть', language: 'Язык', categories: 'Разделы меню', wrap: 'Дюрюм', kebab: 'Кебаб', photo: 'Дюрюм с люля' },
  en: { title: 'Menu', open: 'View menu', close: 'Close', language: 'Language', categories: 'Menu sections', wrap: 'Dürüm', kebab: 'Kebab', photo: 'Lula kebab dürüm' },
  tr: { title: 'Menü', open: 'Menüyü aç', close: 'Kapat', language: 'Dil', categories: 'Menü bölümleri', wrap: 'Dürüm', kebab: 'Kebap', photo: 'Lüle kebap dürüm' },
};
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

function openDish(dish) {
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
  detail.showModal();
}

detail.addEventListener('close', () => {
  if (!detail.open) dishPhoto.replaceChildren();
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
    button.addEventListener('click', () => openDish(dish));
    list.append(button);
    return { dish, name, amount };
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
  document.querySelector('.hero-wrap').textContent = copy.wrap;
  document.querySelector('.hero-kebab').textContent = copy.kebab;
  document.querySelector('.hero-link').textContent = copy.open;
  document.querySelector('.hero-photo').setAttribute('aria-label', copy.photo);
  document.querySelector('#menu-title').textContent = copy.title;
  detail.querySelector('.close').setAttribute('aria-label', copy.close);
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
  if (chip.right > strip.right) nav.scrollLeft += chip.right - strip.right + 8;
  if (chip.left < strip.left) nav.scrollLeft -= strip.left - chip.left + 8;
}

for (const entry of sections) entry.link.addEventListener('click', () => setCurrent(entry));
setCurrent(sections[0]);

const end = document.querySelector('footer');
let endVisible = false;
function syncSection() {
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

