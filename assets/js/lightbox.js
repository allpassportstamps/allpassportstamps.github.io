(() => {
  'use strict';

  const article = document.querySelector('.article-page');
  if (!article || typeof HTMLDialogElement === 'undefined') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'photo-lightbox';
  dialog.setAttribute('aria-label', 'Enlarged photo');

  const photo = document.createElement('img');
  photo.className = 'photo-lightbox-image';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'photo-lightbox-close';
  close.setAttribute('aria-label', 'Close enlarged photo');
  close.textContent = '×';
  dialog.append(photo, close);
  document.body.append(dialog);

  let opener;
  let openedWithPointer;
  let scrollX;
  let scrollY;
  let bodyStyles;
  const lockedProperties = ['position', 'top', 'left', 'width', 'overflow'];

  function open(image, pointer = false) {
    if (dialog.open) return;
    opener = image;
    openedWithPointer = pointer;
    photo.src = image.currentSrc || image.src;
    photo.alt = image.alt;
    scrollX = window.scrollX;
    scrollY = window.scrollY;
    bodyStyles = lockedProperties.map(property => [property,
      document.body.style.getPropertyValue(property),
      document.body.style.getPropertyPriority(property)]);
    Object.assign(document.body.style, {
      position: 'fixed', top: `-${scrollY}px`, left: `-${scrollX}px`,
      width: '100%', overflow: 'hidden'
    });
    dialog.showModal();
    close.focus({ preventScroll: true });
  }

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  // Native modal dialogs handle Escape and make the underlying page inert.
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      event.preventDefault();
      close.focus();
    }
  });
  dialog.addEventListener('close', () => {
    bodyStyles.forEach(([property, value, priority]) => {
      if (value) document.body.style.setProperty(property, value, priority);
      else document.body.style.removeProperty(property);
    });
    opener.classList.toggle('lightbox-pointer-focus', openedWithPointer);
    opener.focus({ preventScroll: true });
    window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
    photo.removeAttribute('src');
  });

  article.querySelectorAll('img').forEach(image => {
    image.classList.add('lightbox-trigger');
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-haspopup', 'dialog');
    image.setAttribute('aria-label', image.alt ? `Enlarge photo: ${image.alt}` : 'Enlarge photo');
    image.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      open(image, event.detail > 0);
    });
    image.addEventListener('blur', () => {
      image.classList.remove('lightbox-pointer-focus');
    });
    image.addEventListener('keydown', event => {
      image.classList.remove('lightbox-pointer-focus');
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        open(image);
      }
    });
  });
})();
