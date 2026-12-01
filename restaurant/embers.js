const nav = document.querySelector('.categories');
const detail = document.querySelector('#details');
const dishPhoto = detail.querySelector('.dish-photo');
const directory = document.querySelector('.sections');
const format = new Intl.NumberFormat('az-AZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const price = (value) => `${format.format(value)} ₼`;
const textElement = (tag, content, className = '') => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = content;
  return element;
};

function openDish(dish) {
  detail.querySelector('h2').textContent = dish.name;
  detail.querySelector('.dish-meta').textContent = dish.weight
    ? `${price(dish.price)} · ${dish.weight} q`
    : price(dish.price);
  dishPhoto.replaceChildren();
  if (dish.previewImage) {
    const image = document.createElement('img');
    image.width = 760;
    image.height = 760;
    image.alt = dish.name;
    image.decoding = 'async';
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = 'restaurant/' + dish.previewImage.replace('restaurant-photos/', 'restaurant-details/');
    dishPhoto.append(image);
  }
  const description = detail.querySelector('.dish-description');
  description.textContent = dish.desc;
  description.hidden = !dish.desc;
  detail.querySelector('.variants').replaceChildren(...dish.variants.map((variant) =>
    textElement('li', `${variant.name} · ${price(variant.price)}`)));
  detail.showModal();
}

detail.addEventListener('close', () => {
  if (!detail.open) dishPhoto.replaceChildren();
});

const sections = menu.map((category, index) => {
  const section = document.createElement('section');
  section.className = 'menu-section';
  section.id = `section-${index + 1}`;
  const heading = textElement('h3', category.name);
  heading.id = `${section.id}-title`;
  section.setAttribute('aria-labelledby', heading.id);
  const list = document.createElement('div');
  list.className = 'items';

  for (const dish of category.items) {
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
    button.append(textElement('span', dish.name, 'item-name'), textElement('span', price(dish.price), 'price'), plus, thumbnail);
    button.addEventListener('click', () => openDish(dish));
    list.append(button);
  }

  const link = textElement('a', category.name, 'category');
  link.href = `#${section.id}`;
  nav.append(link);
  section.append(heading, list);
  directory.append(section);
  return { section, link };
});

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

