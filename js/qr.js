// qr.html: printable QR cards. Uses the vendored qrcode-generator (global `qrcode`, loaded with defer before this module).
import { html, mount } from './views.js?v=2026-11-25-r13';

const MAX_CARDS = 48;
const LOGO = 'assets/logo-mark.svg'; // bull in brand ember, no background
// Centre badge, as shares of the code width (level H tolerates it): white circle, thin ember ring, bull inside.
const BADGE = 0.35;
const LOGO_SHARE = 0.317;
const RING = 0.009;
const RING_COLOR = '#CC4318';
const form = document.querySelector('[data-js="form"]');
const sheet = document.querySelector('[data-js="sheet"]');
const baseUrl = location.href.replace(/qr\.html.*$/, '');

/** Menu URL with optional ?src= so scans can be told apart later. */
function menuUrl() {
  const url = new URL(form.url.value.trim() || baseUrl, baseUrl);
  if (form.src.value) url.searchParams.set('src', form.src.value);
  return url.href;
}

function makeCode(text) {
  const code = window.qrcode(0, 'H');
  code.addData(text);
  code.make();
  return code;
}

/** The library returns SVG markup built only from numbers; the URL is not embedded in it. */
const svgFor = (code) => code.createSvgTag({ cellSize: 8, margin: 0, scalable: true });

/** Instagram mark in its brand gradient, inline so it prints crisp and needs no extra file. */
const INSTA = html`<svg class="qr-card__insta-ico" viewBox="0 0 24 24" aria-hidden="true">
  <defs><radialGradient id="qr-insta-g" cx="0.3" cy="1.07" r="1.3">
    <stop offset="0" stop-color="#FDD576"/><stop offset=".26" stop-color="#FA8E37"/><stop offset=".6" stop-color="#E1306C"/><stop offset="1" stop-color="#5851DB"/>
  </radialGradient></defs>
  <rect x="1" y="1" width="22" height="22" rx="6.2" fill="url(#qr-insta-g)"/>
  <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/>
  <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.1" cy="7.9" r="1" fill="#fff"/></svg>`;

function card(svg) {
  return html`<article class="qr-card">
    <div class="qr-card__code">${svg}<img class="qr-card__logo" src="${LOGO}" alt=""></div>
    <p class="qr-card__scan">Menu</p>
    <p class="qr-card__insta">${INSTA}<span>blackcalf.az</span></p>
  </article>`;
}

function draw() {
  const url = menuUrl();
  const count = Math.max(1, Math.min(MAX_CARDS, Number(form.count.value) || 1));
  const markup = trusted(svgFor(makeCode(url)));
  mount(sheet, html`${Array.from({ length: count }, () => card(markup))}`);
}

/** Wraps library output as already-safe markup via the template (it contains no user text). */
function trusted(markup) {
  const strings = [markup];
  strings.raw = [markup];
  return html(strings);
}

let logoText = '';
fetch(LOGO).then((r) => r.text()).then((text) => { logoText = text; }).catch(() => {});

/** Standalone SVG for download: the code plus the logo on a white pad in the centre. */
function svgWithLogo(code) {
  const size = code.getModuleCount() * 8;
  const svg = svgFor(code);
  if (!logoText) return svg;
  const box = size * LOGO_SHARE;
  const at = (size - box) / 2;
  const mid = size / 2;
  const data = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(logoText)))}`;
  const overlay = `<circle cx="${mid}" cy="${mid}" r="${size * BADGE / 2}" fill="#fff" stroke="${RING_COLOR}" stroke-width="${size * RING}"/>`
    + `<image href="${data}" x="${at}" y="${at}" width="${box}" height="${box}"/>`;
  return svg.replace(/<\/svg>\s*$/, `${overlay}</svg>`);
}

function download(name, blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function downloadPng() {
  const code = makeCode(menuUrl());
  const modules = code.getModuleCount();
  const cell = 24;
  const pad = cell * 4;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = modules * cell + pad * 2;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#000';
  for (let r = 0; r < modules; r += 1) {
    for (let c = 0; c < modules; c += 1) if (code.isDark(r, c)) g.fillRect(pad + c * cell, pad + r * cell, cell, cell);
  }
  const logo = new Image();
  logo.onload = () => {
    const span = modules * cell;
    const box = span * LOGO_SHARE;
    const at = (canvas.width - box) / 2;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(canvas.width / 2, canvas.width / 2, span * BADGE / 2, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = span * RING;
    g.strokeStyle = RING_COLOR;
    g.stroke();
    g.drawImage(logo, at, at, box, box);
    canvas.toBlob((blob) => download('black-calf-menu-qr.png', blob));
  };
  logo.onerror = () => canvas.toBlob((blob) => download('black-calf-menu-qr.png', blob));
  logo.src = LOGO;
}

form.url.value = baseUrl;
form.addEventListener('input', draw);
form.addEventListener('submit', (event) => event.preventDefault());
document.querySelector('[data-js="print"]').addEventListener('click', () => window.print());
document.querySelector('[data-js="svg"]').addEventListener('click', () => {
  download('black-calf-menu-qr.svg', new Blob([svgWithLogo(makeCode(menuUrl()))], { type: 'image/svg+xml' }));
});
document.querySelector('[data-js="png"]').addEventListener('click', downloadPng);
draw();
