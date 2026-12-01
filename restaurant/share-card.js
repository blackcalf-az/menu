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

async function drawShareCard({ name, amount, photo, phone, delivery }) {
  const [logo, dish] = await Promise.all([
    loadShareImage('restaurant/brand.png'),
    loadShareImage(photo),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 960;
  const context = canvas.getContext('2d');
  const gold = '#ffae72';
  const cream = '#fff5e9';

  const background = context.createLinearGradient(0, 0, 720, 960);
  background.addColorStop(0, '#45291b');
  background.addColorStop(.68, '#171310');
  context.fillStyle = background;
  context.fillRect(0, 0, 720, 960);
  context.strokeStyle = '#8a593c';
  context.lineWidth = 2;
  context.strokeRect(22, 22, 676, 916);

  const write = (text, y, size, color = cream) => {
    context.font = `700 ${size}px system-ui, sans-serif`;
    context.fillStyle = color;
    context.textAlign = 'center';
    context.fillText(text, 360, y, 598);
  };
  if (logo) {
    context.drawImage(logo, 296, 37, 128, 128 * logo.naturalHeight / logo.naturalWidth);
  } else {
    write('BLACK CALF', 114, 42, gold);
  }

  if (dish) {
    context.save();
    context.beginPath();
    context.roundRect(52, 162, 616, 448, 22);
    context.clip();
    const scale = Math.max(616 / dish.naturalWidth, 448 / dish.naturalHeight);
    const width = 616 / scale;
    const height = 448 / scale;
    context.drawImage(dish, (dish.naturalWidth - width) / 2, (dish.naturalHeight - height) / 2,
      width, height, 52, 162, 616, 448);
    context.restore();
  } else {
    context.fillStyle = '#35251c';
    context.beginPath();
    context.roundRect(52, 162, 616, 448, 22);
    context.fill();
    if (logo) context.drawImage(logo, 220, 260, 280, 280 * logo.naturalHeight / logo.naturalWidth);
  }

  let line = '';
  let y = 669;
  context.font = '700 42px system-ui, sans-serif';
  for (const word of name.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > 590) {
      write(line, y, 42);
      y += 47;
      line = word;
    } else {
      line = next;
    }
  }
  write(line, y, 42);
  write(amount, y + 60, 48, gold);
  context.beginPath();
  context.moveTo(72, 817);
  context.lineTo(648, 817);
  context.stroke();
  write(delivery, 858, 27, gold);
  write(phone, 903, 36);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Image unavailable')), 'image/jpeg', .88);
  });
}
