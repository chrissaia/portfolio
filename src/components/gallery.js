import { escapeHtml } from './markup.js';

function screenMarkup(screen) {
  if (screen.image) {
    return `<img src="${escapeHtml(screen.image)}" alt="${escapeHtml(screen.alt || screen.title)}" loading="lazy">`;
  }

  return `<div class="screen-content screen-${screen.theme}" aria-hidden="true">
    <div class="screen-top"><span>9:41</span><span>● · ▰</span></div>
    <div class="screen-subtitle">${escapeHtml(screen.subtitle)}</div>
    <div class="screen-title">${escapeHtml(screen.title)}</div>
    <div class="screen-rule"></div>
    <div class="screen-entries">${screen.entries.map((entry, index) => `
      <div class="screen-entry" style="--entry:${index}"><i></i><span>${escapeHtml(entry)}</span></div>`).join('')}</div>
  </div>`;
}

export function galleryMarkup(project) {
  const { gallery, title, id } = project;
  if (!gallery) return '';
  const { layout, screens } = gallery;
  if (layout === 'still' && gallery.enlarge === false) {
    return `<div class="project-gallery gallery-still">
      ${screens.map((screen) => `<div class="device">${screenMarkup(screen)}</div>`).join('')}
    </div>`;
  }

  const selectable = layout === 'carousel' || layout === 'devices';
  return `<div class="project-gallery gallery-${layout}" data-gallery>
    <div class="gallery-stage" aria-label="${escapeHtml(title)} project views">
      ${screens.map((screen, index) => `
        <button type="button" class="device${screen.framed ? ' device-framed-image' : ''}" ${selectable ? `data-screen="${index}"` : 'data-enlarge'}
          aria-label="${escapeHtml(screen.title)}" data-position="${index}">${screenMarkup(screen)}</button>`).join('')}
      ${layout === 'devices' ? `<button type="button" class="device companion" data-next aria-label="Show next view">
        ${screenMarkup(screens[0])}
      </button>` : ''}
    </div>
    ${selectable ? `<div class="gallery-controls" role="group" aria-label="Choose a project view">
      ${screens.map((screen, index) => `<button type="button" data-select="${index}" aria-pressed="false">${escapeHtml(screen.title)}</button>`).join('')}
    </div>` : ''}
    <dialog class="gallery-dialog" aria-labelledby="${id}-preview-title">
      <div class="dialog-heading"><h3 id="${id}-preview-title">${escapeHtml(title)}</h3><button type="button" data-close aria-label="Close preview">×</button></div>
      <div class="dialog-screen"></div>
    </dialog>
  </div>`;
}

export function mountGalleries(root) {
  for (const gallery of root.querySelectorAll('[data-gallery]')) {
    const carousel = gallery.classList.contains('gallery-carousel');
    const screens = [...gallery.querySelectorAll('[data-screen]')];
    const controls = [...gallery.querySelectorAll('[data-select]')];
    const companion = gallery.querySelector('.companion');
    const dialog = gallery.querySelector('dialog');
    let selected = -1;

    function select(index) {
      selected = index;
      for (const [i, screen] of screens.entries()) {
        screen.setAttribute('aria-pressed', String(i === index));
        screen.dataset.position = carousel ? (i - index + 3) % 3 : Number(i !== index);
        if (!carousel) screen.inert = i !== index;
      }
      for (const [i, button] of controls.entries()) button.setAttribute('aria-pressed', String(i === index));
      if (companion) companion.replaceChildren(screens[index].firstElementChild.cloneNode(true));
    }

    function openPreview(screen) {
      const preview = dialog.querySelector('.dialog-screen');
      preview.replaceChildren(screen.firstElementChild.cloneNode(true));
      dialog.showModal();
    }

    if (screens.length) select(0);

    gallery.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (event.target === dialog || button?.hasAttribute('data-close')) dialog.close();
      if (!button) return;
      if (button.hasAttribute('data-enlarge')) openPreview(button);
      if (button.hasAttribute('data-select')) select(Number(button.dataset.select));
      if (button.hasAttribute('data-next')) select((selected + 1) % screens.length);
      if (button.hasAttribute('data-screen')) {
        const index = Number(button.dataset.screen);
        if (index === selected) openPreview(button);
        else select(index);
      }
    });

    gallery.addEventListener('keydown', (event) => {
      if (!controls.includes(event.target) || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      select((selected + (event.key === 'ArrowRight' ? 1 : -1) + controls.length) % controls.length);
      controls[selected].focus();
    });
  }
}
