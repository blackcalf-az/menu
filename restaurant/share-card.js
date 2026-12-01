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
  const [logo, dish] = await Promise.all([
    loadShareImage('restaurant/brand.png'),
    loadShareImage(photo),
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
  context.font = '700 27px system-ui, sans-serif';
  const labelWidth = context.measureText(delivery).width;
  const truckX = 360 - labelWidth / 2 - 19;
  context.save();
  context.translate(truckX, 840);
  context.strokeStyle = gold;
  context.lineWidth = 2;
  context.lineJoin = 'round';
  context.beginPath();
  context.rect(0, 0, 17, 13);
  context.moveTo(17, 4);
  context.lineTo(23, 4);
  context.lineTo(27, 8);
  context.lineTo(27, 13);
  context.lineTo(17, 13);
  context.stroke();
  for (const x of [6, 22]) {
    context.beginPath();
    context.arc(x, 15, 2.8, 0, 2 * Math.PI);
    context.stroke();
  }
  context.restore();
  context.font = '700 27px system-ui, sans-serif';
  context.fillStyle = gold;
  context.textAlign = 'left';
  context.fillText(delivery, truckX + 38, 858);
  write(phone, 903, 36);

  context.font = '700 25px system-ui, sans-serif';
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
  context.fillText(address, pinX + 20, 945);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Image unavailable')), 'image/jpeg', .88);
  });
}
