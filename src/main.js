import './style.css';
import { profile, projectDetails, projects, research } from './content.js';
import { startFretboard } from './components/fretboard.js';
import { galleryMarkup, mountGalleries } from './components/gallery.js';
import { escapeHtml as esc, outbound } from './components/markup.js';
import { mountMotion, statMarkup } from './components/motion.js';
import { startRecord } from './components/record.js';

const root = document.querySelector('#portfolio');
const email = `<a class="link" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>`;
const socials = profile.links.map(([label, href]) => outbound(label, href, 'muted-link')).join('');

function inlineMarkup(parts, linkClass = 'link') {
  return parts.map(({ text, href }) => href
    ? `<a class="${linkClass}" href="${esc(href)}">${esc(text)}</a>` : esc(text)).join('');
}

function projectMarkup(project) {
  const tools = project.tools?.map((tool) => `<li>${esc(tool)}</li>`).join('');
  const mark = project.markImage
    ? `<img class="project-mark project-mark-image" src="${esc(project.markImage)}" alt="" width="40" height="40">`
    : `<span class="project-mark mark-${esc(project.mark)}" aria-hidden="true"><i></i><i></i><i></i></span>`;
  return `<article class="project project-${project.gallery?.layout ?? 'text'}" id="${esc(project.id)}">
    <header class="project-header" data-reveal>
      <h2>${mark}${esc(project.title)}</h2>
      <div class="project-meta"><p>${esc(project.period)}</p>${outbound(...project.link)}</div>
    </header>
    ${project.stats.length ? `<dl class="stats">${project.stats.map(statMarkup).join('')}</dl>` : ''}
    <div class="project-body" data-reveal>
      <p>${esc(project.description)}</p>
      ${galleryMarkup(project)}
    </div>
    ${tools ? `<div class="tools${project.staticTools ? ' tools-static' : ''}"${project.staticTools ? '' : ' data-reveal'}>
      <h3>Built with</h3>
      ${project.staticTools ? `<ul>${tools}</ul>` : `
        <div class="marquee"><div class="marquee-strip"><ul>${tools}</ul><ul aria-hidden="true">${tools}</ul></div></div>`}
    </div>` : ''}
  </article>`;
}

function textSection({ title, description, entries }) {
  return `<section class="ruled split" data-reveal>
    <div><h2>${esc(title)}</h2><p>${esc(description)}</p></div>
    <ul class="line-list">${entries.map(([label, href, detail]) => `
      <li><span>${outbound(label, href, 'muted-link')}</span><span>${esc(detail)}</span></li>`).join('')}</ul>
  </section>`;
}

function detailGroupMarkup({ title, entries }) {
  return `<div class="detail-group">
    <h3>${esc(title)}</h3>
    ${entries.map(({ id, title, context, description, link }) => `
      <details id="${esc(id)}">
        <summary>${esc(title)}</summary>
        <div class="detail-copy">
          <p class="detail-context">${esc(context)}</p>
          <p>${esc(description)}</p>
          ${link ? outbound(...link, 'muted-link') : ''}
        </div>
      </details>`).join('')}
  </div>`;
}

root.innerHTML = `
  <div class="hero-backdrop" aria-hidden="true"><canvas></canvas></div>
  <section class="hero">
    <div class="hero-grid"><div class="hero-copy">
      <h1><strong>${esc(profile.name)}:</strong> ${inlineMarkup(profile.headline, 'link hero-link')}</h1>
      <p class="intro">${inlineMarkup(profile.intro)}</p>
      <nav class="hero-links" aria-label="Contact and profiles">${email}${socials}</nav>
    </div><div class="hero-space" aria-hidden="true"></div></div>
  </section>
  <section aria-label="Featured projects">
    ${projects.map((project) => projectMarkup(project) + (project.id === 'threatvision'
      ? '<canvas class="fretboard" aria-hidden="true"></canvas>'
      : '')).join('')}
  </section>
  <section class="ruled" aria-labelledby="details-title" data-reveal>
    <h2 id="details-title">More projects &amp; experience</h2>
    <div class="detail-groups">${projectDetails.map(detailGroupMarkup).join('')}</div>
  </section>
  <section class="ruled portrait" aria-labelledby="about-title" data-reveal>
    <div class="about-copy">
      <h2 id="about-title">About</h2>
      ${profile.about.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}
    </div>
    <button type="button" data-portrait-open aria-label="Enlarge portrait">
      <img src="${esc(profile.portrait)}" alt="${esc(profile.name)}" loading="lazy" width="360" height="450">
    </button>
    <dialog class="gallery-dialog" aria-labelledby="portrait-title">
      <div class="dialog-heading"><h3 id="portrait-title">${esc(profile.name)}</h3><button type="button" aria-label="Close portrait">×</button></div>
      <img src="${esc(profile.portrait)}" alt="${esc(profile.name)}" loading="lazy">
    </dialog>
  </section>
  ${textSection(research)}
  <section class="ruled contact" id="contact" data-reveal>
    <h2>${esc(profile.contact[0])}</h2>
    <p>${esc(profile.contact[1])}</p>
    <div class="contact-links">${email}<button type="button" class="muted-link" data-copy>Copy</button><span role="status" class="sr-only"></span></div>
  </section>
  <footer><p>© ${new Date().getFullYear()} ${esc(profile.name)}</p><nav aria-label="Profiles">${socials}</nav></footer>
`;

const portrait = root.querySelector('.portrait dialog');
root.querySelector('[data-portrait-open]').addEventListener('click', () => portrait.showModal());
portrait.addEventListener('click', (event) => {
  if (event.target === portrait || event.target.closest('button')) portrait.close();
});

const copyButton = root.querySelector('[data-copy]');
let copyReset;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
    copyButton.textContent = 'Copied';
    copyButton.nextElementSibling.textContent = 'Email address copied';
  } catch {
    copyButton.textContent = 'Copy failed';
    copyButton.nextElementSibling.textContent = 'Unable to copy email address';
  }
  clearTimeout(copyReset);
  copyReset = setTimeout(() => { copyButton.textContent = 'Copy'; }, 1800);
});

startRecord(root.querySelector('.hero-backdrop canvas'), root.querySelector('.hero'));
startFretboard(root.querySelector('.fretboard'));
mountGalleries(root);
mountMotion(root);
