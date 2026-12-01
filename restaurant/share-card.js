async function loadShareImage(src) {
  if (!src) return null;
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

async function drawShareCard({ name, amount, photo, phone, address, delivery }) {
  const [logo, dish, moped] = await Promise.all([
    loadShareImage('restaurant/brand-bull.png'),
    loadShareImage(photo),
    loadShareImage('restaurant/delivery-moped.svg'),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1000;
  const context = canvas.getContext('2d');
  const gold = '#ffae72';
  const cream = '#fff5e9';

  const background = context.createLinearGradient(0, 0, 720, 1000);
  background.addColorStop(0, '#45291b');
  background.addColorStop(.68, '#171310');
  context.fillStyle = background;
  context.fillRect(0, 0, 720, 1000);
  context.strokeStyle = '#8a593c';
  context.lineWidth = 2;
  context.strokeRect(22, 22, 676, 956);

  const write = (text, y, size, color = cream) => {
    context.font = `700 ${size}px system-ui, sans-serif`;
    context.fillStyle = color;
    context.textAlign = 'center';
    context.fillText(text, 360, y, 598);
  };
  if (logo) {
    const width = 136;
    const height = width * logo.naturalHeight / logo.naturalWidth;
    context.drawImage(logo, 68, 100 - height / 2, width, height);
    context.font = '700 64px Georgia, serif';
    context.fillStyle = gold;
    context.textAlign = 'left';
    context.fillText('BLACK CALF', 228, 122, 400);
  } else {
    write('BLACK CALF', 122, 64, gold);
  }

  if (dish) {
    const frame = { x: 52, y: 162, width: 616, height: 448 };
    context.fillStyle = '#261c17';
    context.beginPath();
    context.roundRect(frame.x, frame.y, frame.width, frame.height, 22);
    context.fill();
    const scale = Math.min((frame.width - 16) / dish.naturalWidth, (frame.height - 16) / dish.naturalHeight);
    const width = dish.naturalWidth * scale;
    const height = dish.naturalHeight * scale;
    const x = frame.x + (frame.width - width) / 2;
    const y = frame.y + (frame.height - height) / 2;
    context.save();
    context.beginPath();
    context.roundRect(x, y, width, height, 24);
    context.clip();
    context.drawImage(dish, x, y, width, height);
    context.restore();
  } else {
    context.fillStyle = '#35251c';
    context.beginPath();
    context.roundRect(52, 162, 616, 448, 22);
    context.fill();
    if (logo) context.drawImage(logo, 220, 260, 280, 280 * logo.naturalHeight / logo.naturalWidth);
  }

  context.font = '700 52px system-ui, sans-serif';
  const words = name.split(' ');
  if (context.measureText(name).width > 590 && words.length > 1) {
    const candidates = words.slice(1).map((_, index) => {
      const split = index + 1;
      const lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')];
      return { lines, width: Math.max(...lines.map((line) => context.measureText(line).width)) };
    });
    const [first, second] = candidates.reduce((best, next) => next.width < best.width ? next : best).lines;
    write(first, 665, 52);
    write(second, 718, 52);
  } else {
    write(name, 691, 52);
  }
  write(amount, 783, 56, gold);
  context.beginPath();
  context.moveTo(72, 817);
  context.lineTo(648, 817);
  context.stroke();
  context.font = '700 32px system-ui, sans-serif';
  const labelWidth = context.measureText(delivery).width;
  const iconSpace = moped ? 38 : 0;
  const deliveryX = 360 - (labelWidth + iconSpace) / 2;
  if (moped) context.drawImage(moped, deliveryX, 836, 32, 24);
  context.fillStyle = gold;
  context.textAlign = 'left';
  context.fillText(delivery, deliveryX + iconSpace, 858);
  write(phone, 908, 43);

  context.font = '700 32px system-ui, sans-serif';
  const addressWidth = context.measureText(address).width;
  const pinX = 360 - addressWidth / 2 - 10;
  context.save();
  context.translate(pinX, 936);
  context.strokeStyle = gold;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(0, 12);
  context.bezierCurveTo(-3, 8, -9, 2, -9, -3);
  context.arc(0, -3, 9, Math.PI, 0);
  context.bezierCurveTo(9, 2, 3, 8, 0, 12);
  context.stroke();
  context.beginPath();
  context.arc(0, -3, 2.5, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  context.textAlign = 'left';
  context.fillStyle = cream;
  context.fillText(address, pinX + 20, 951);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Image unavailable')), 'image/jpeg', .88);
  });
}
