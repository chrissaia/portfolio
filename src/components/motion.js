import { escapeHtml } from './markup.js';

export function statMarkup([value, label]) {
  const digits = Array.from(value, (char) => {
    if (!/\d/.test(char)) return `<span>${escapeHtml(char)}</span>`;
    return `<span class="reel-window"><span>${char}</span><span class="reel" data-digit="${char}" hidden></span></span>`;
  }).join('');
  return `<div class="stat"><dt>${escapeHtml(label)}</dt>
    <dd aria-label="${escapeHtml(value)}"><span class="stat-value" aria-hidden="true">${digits}</span></dd></div>`;
}

export function mountMotion(root) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reveals = root.querySelectorAll('[data-reveal], .stat');
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (motion.matches) continue;

      if (target.matches('.stat')) {
        for (const [index, reel] of [...target.querySelectorAll('.reel')].entries()) {
          const digit = Number(reel.dataset.digit);
          const sequence = Array.from({ length: 8 }, (_, step) => (digit + step + 3) % 10);
          reel.innerHTML = sequence.map((number) => `<span>${number}</span>`).join('');
          reel.hidden = false;
          const animation = reel.animate(
            [{ transform: 'translateY(0)' }, { transform: 'translateY(-7em)' }],
            { duration: 950, delay: index * 32, fill: 'both', easing: 'cubic-bezier(.16,1,.3,1)' },
          );
          animation.finished.then(() => {
            reel.hidden = true;
            animation.cancel();
          }).catch(() => { reel.hidden = true; });
        }
      } else {
        target.animate(
          [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
          { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
      }
    }
  }, { threshold: 0.12 });

  for (const element of reveals) observer.observe(element);
  motion.addEventListener('change', () => {
    if (motion.matches) for (const animation of root.getAnimations({ subtree: true })) animation.cancel();
  });
}
