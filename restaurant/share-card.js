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
  const gold = '#454b55';
  const ink = '#363b44';

  const background = context.createLinearGradient(0, 0, 720, 1000);
  background.addColorStop(0, '#454b55');
  background.addColorStop(.68, '#2a2e35');
  context.fillStyle = background;
  context.fillRect(0, 0, 720, 1000);
  context.strokeStyle = '#d8be85';
  context.lineWidth = 2;
  context.fillStyle = '#fff7e4';
  context.beginPath();
  context.roundRect(22, 22, 676, 956, 27);
  context.fill();
  context.stroke();

  const write = (text, y, size, color = ink) => {
    context.font = `700 ${size}px system-ui, sans-serif`;
    context.fillStyle = color;
    context.textAlign = 'center';
    context.fillText(text, 360, y, 598);
  };
  if (logo) {
    const width = 136;
    const height = width * logo.naturalHeight / logo.naturalWidth;
    context.fillStyle = '#303239';
    context.beginPath();
    context.arc(137, 100, 57, 0, 2 * Math.PI);
    context.fill();
    context.stroke();
    context.drawImage(logo, 95, 58, 84, 84);
    context.font = '700 64px Georgia, serif';
    context.fillStyle = gold;
    context.textAlign = 'left';
    context.fillText('BLACK CALF', 228, 122, 400);
  } else {
    write('BLACK CALF', 122, 64, gold);
  }

  if (dish) {
    const frame = { x: 52, y: 162, width: 616, height: 448 };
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
    context.fillStyle = '#454b55';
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
    write(first, 647, 52);
    write(second, 700, 52);
  } else {
    write(name, 672, 52);
  }
  context.font = '700 56px system-ui, sans-serif';
  const badgeWidth = context.measureText(amount).width + 38;
  context.fillStyle = '#f5df9f';
  context.beginPath();
  context.roundRect(360 - badgeWidth / 2, 721, badgeWidth, 66, 16);
  context.fill();
  write(amount, 770, 56, gold);
  context.beginPath();
  const dividerY = 801;
  context.moveTo(72, dividerY);
  context.lineTo(648, dividerY);
  context.stroke();
  context.font = '700 32px system-ui, sans-serif';
  const labelWidth = context.measureText(delivery).width;
  const iconSpace = moped ? 38 : 0;
  const deliveryX = 360 - (labelWidth + iconSpace) / 2;
  const contactLift = 10;
  if (moped) {
    context.save();
    context.filter = 'grayscale(1) brightness(.42)';
    context.drawImage(moped, deliveryX, 836 - contactLift, 32, 24);
    context.restore();
  }
  context.fillStyle = gold;
  context.textAlign = 'left';
  context.fillText(delivery, deliveryX + iconSpace, 858 - contactLift);
  write(phone, 908 - contactLift, 43);

  context.font = '700 32px system-ui, sans-serif';
  const addressWidth = context.measureText(address).width;
  const pinX = 360 - addressWidth / 2 - 10;
  context.save();
  context.translate(pinX, 936 - contactLift);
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
  context.fillStyle = ink;
  context.fillText(address, pinX + 20, 951 - contactLift);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Image unavailable')), 'image/jpeg', .88);
  });
}
