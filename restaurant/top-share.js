(() => {
  const menuShare = document.querySelector('.menu-share');
  const menuShareStatus = document.querySelector('.menu-share-status');
  const menuShareUrl = document.querySelector('.menu-share-url');
  let imageFile;

  const menuShareCopy = {
    az: { title: 'Menyunu paylaş', copied: 'Menyu linki kopyalandı.', url: 'Menyu linki' },
    ru: { title: 'Поделиться меню', copied: 'Ссылка на меню скопирована.', url: 'Ссылка на меню' },
    en: { title: 'Share the menu', copied: 'Menu link copied.', url: 'Menu link' },
    tr: { title: 'Menüyü paylaş', copied: 'Menü bağlantısı kopyalandı.', url: 'Menü bağlantısı' },
  };

  function refreshMenuShareLabel() {
    const copy = menuShareCopy[document.documentElement.lang] ?? menuShareCopy.az;
    menuShare.setAttribute('aria-label', copy.title);
    menuShareUrl.setAttribute('aria-label', copy.url);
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
        if (blob) imageFile = new File([blob], 'black-calf-menu.jpg', { type: blob.type });
      }, 'image/jpeg', .9);
    });
  }

  function shareLink() {
    const lang = document.documentElement.lang;
    const link = new URL('https://blackcalf-az.github.io/menu/');
    if (lang !== 'az') link.searchParams.set('lang', lang);
    return link.href;
  }

  menuShare.addEventListener('click', async () => {
    const url = shareLink();
    if (navigator.share) {
      const imageShare = { title: 'Black Calf', text: url, files: imageFile ? [imageFile] : [] };
      const data = imageFile && navigator.canShare?.(imageShare)
        ? imageShare
        : { title: 'Black Calf', url };
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      menuShareUrl.hidden = true;
      menuShareStatus.textContent = (menuShareCopy[document.documentElement.lang] ?? menuShareCopy.az).copied;
      menuShareStatus.hidden = false;
    } catch {
      menuShareStatus.hidden = true;
      menuShareUrl.value = url;
      menuShareUrl.hidden = false;
      menuShareUrl.focus();
      menuShareUrl.select();
    }
  });

})();
