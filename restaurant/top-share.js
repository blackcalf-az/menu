(() => {
  const menuShare = document.querySelector('.menu-share');
  const menuShareStatus = document.querySelector('.menu-share-status');
  const menuShareUrl = document.querySelector('.menu-share-url');
  const dialog = document.querySelector('#menu-share-dialog');
  const send = dialog.querySelector('.menu-share-send');
  const copyLink = dialog.querySelector('.menu-share-copy');
  const save = dialog.querySelector('.menu-share-save');
  let imageFile;
  let pageScroll = 0;
  const dialogLabels = {
    az: ['Bağla', 'Göndər', 'Linki kopyala', 'Şəkli saxla'],
    ru: ['Закрыть', 'Отправить', 'Копировать ссылку', 'Сохранить картинку'],
    en: ['Close', 'Send', 'Copy link', 'Save image'],
    tr: ['Kapat', 'Gönder', 'Bağlantıyı kopyala', 'Görseli kaydet'],
  };

  const menuShareCopy = {
    az: { message: 'Black Calf menyusuna bax', title: 'Menyunu paylaş', copied: 'Menyu linki kopyalandı.', url: 'Menyu linki' },
    ru: { message: 'Посмотрите меню Black Calf', title: 'Поделиться меню', copied: 'Ссылка на меню скопирована.', url: 'Ссылка на меню' },
    en: { message: 'Explore the Black Calf menu', title: 'Share the menu', copied: 'Menu link copied.', url: 'Menu link' },
    tr: { message: 'Black Calf menüsüne göz at', title: 'Menüyü paylaş', copied: 'Menü bağlantısı kopyalandı.', url: 'Menü bağlantısı' },
  };

  function refreshMenuShareLabel() {
    const copy = menuShareCopy[document.documentElement.lang] ?? menuShareCopy.az;
    menuShare.setAttribute('aria-label', copy.title);
    menuShareUrl.setAttribute('aria-label', copy.url);
    const [closeLabel, sendLabel, copyLabel, saveLabel] = dialogLabels[document.documentElement.lang] ?? dialogLabels.az;
    dialog.querySelector('h2').textContent = copy.title;
    dialog.querySelector('.close').setAttribute('aria-label', closeLabel);
    send.textContent = sendLabel;
    copyLink.textContent = copyLabel;
    save.textContent = saveLabel;
    menuShareStatus.hidden = true;
    menuShareUrl.hidden = true;
  }
  new MutationObserver(refreshMenuShareLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  refreshMenuShareLabel();

  if (navigator.canShare) {
    loadShareImage('restaurant/menu-share-silk.jpg').then((image) => {
      if (!image) return;
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0);
      canvas.toBlob((blob) => {
        if (!blob) return;
        imageFile = new File([blob], 'black-calf-menu.jpg', { type: blob.type });
      }, 'image/jpeg', .9);
    });
  }

  function shareLink() {
    const lang = document.documentElement.lang;
    const link = new URL('https://blackcalf-az.github.io/menu/');
    if (lang !== 'az') link.searchParams.set('lang', lang);
    return link.href;
  }

  menuShare.addEventListener('click', () => {
    if (dialog.open) return;
    pageScroll = window.scrollY;
    document.body.style.top = `-${pageScroll}px`;
    document.body.classList.add('dialog-open');
    menuShareStatus.hidden = true;
    menuShareUrl.hidden = true;
    send.hidden = !navigator.share;
    dialog.showModal();
  });

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    document.body.classList.remove('dialog-open');
    document.body.style.removeProperty('top');
    window.scrollTo({ top: pageScroll, behavior: 'instant' });
  });

  send.addEventListener('click', async () => {
    const copy = menuShareCopy[document.documentElement.lang] ?? menuShareCopy.az;
    const data = { title: 'Black Calf', text: copy.message, url: shareLink() };
    const withImage = imageFile ? { ...data, files: [imageFile] } : null;
    try {
      await navigator.share(withImage && navigator.canShare?.(withImage) ? withImage : data);
    } catch (error) {
      if (error.name === 'AbortError') return;
      showShareUrl(data.url);
    }
  });

  function showShareUrl(url) {
    menuShareStatus.hidden = true;
    menuShareUrl.value = url;
    menuShareUrl.hidden = false;
    menuShareUrl.focus();
    menuShareUrl.select();
  }

  copyLink.addEventListener('click', async () => {
    const url = shareLink();
    try {
      await navigator.clipboard.writeText(url);
      menuShareUrl.hidden = true;
      menuShareStatus.textContent = (menuShareCopy[document.documentElement.lang] ?? menuShareCopy.az).copied;
      menuShareStatus.hidden = false;
    } catch {
      showShareUrl(url);
    }
  });

})();
