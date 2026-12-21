const turn = 2 * Math.PI;
const groovesPerBand = [9, 18, 12, 23, 15, 21, 11, 25, 16];
const grooveOpacity = [1, 0.78, 0.5];

function createLightTexture() {
  const texture = document.createElement('canvas');
  texture.width = texture.height = 256;
  const context = texture.getContext('2d');
  const center = texture.width / 2;
  const gradient = context.createConicGradient(-Math.PI / 2, center, center);
  const ambient = 0.04;

  gradient.addColorStop(0, `rgba(255, 255, 255, ${ambient})`);
  // A stronger pair and a weaker perpendicular pair share the same silver light.
  for (const [index, peak] of [0.31, 0.095, 0.26, 0.075].entries()) {
    const axis = 0.125 + index * 0.25;
    for (const [offset, alpha] of [
      [-0.087, ambient], [-0.033, peak * 0.62], [0, peak],
      [0.033, peak * 0.62], [0.087, ambient],
    ]) {
      gradient.addColorStop(axis + offset, `rgba(255, 255, 255, ${alpha})`);
    }
  }
  gradient.addColorStop(1, `rgba(255, 255, 255, ${ambient})`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, texture.width, texture.height);
  return texture;
}

function drawGrooveMask(mask, { width, height, x, y, inner, radius }) {
  const context = mask.getContext('2d');
  context.setTransform(mask.width / width, 0, 0, mask.height / height, 0, 0);
  context.strokeStyle = '#fff';
  context.lineWidth = 1;
  const paths = grooveOpacity.map(() => new Path2D());
  let band = 0;
  let inBand = 0;

  for (let r = inner, groove = 0; r < radius; r += 6, groove++) {
    const depth = (r - inner) / (radius - inner);
    const path = paths[depth < 0.31 ? 0 : depth < 0.63 ? 1 : 2];
    const segments = Math.max(48, Math.min(400, Math.ceil(turn * r / 15)));
    const lobes = 3 + (groove * 7) % 5;
    const phase = groove * 2.39996;
    let drawing = false;

    for (let point = 0; point <= segments; point++) {
      const angle = point / segments * turn;
      const edge = r + 0.78 * Math.sin(angle * lobes + phase);
      const px = x + Math.cos(angle) * edge;
      const py = y + Math.sin(angle) * edge;
      if (px < -16 || px > width + 16 || py < -16 || py > height + 16) {
        drawing = false;
      } else if (drawing) {
        path.lineTo(px, py);
      } else {
        path.moveTo(px, py);
        drawing = true;
      }
    }

    if (++inBand === groovesPerBand[band % groovesPerBand.length]) {
      r += 13;
      band++;
      inBand = 0;
    }
  }

  paths.forEach((path, index) => {
    context.globalAlpha = grooveOpacity[index];
    context.stroke(path);
  });
}

export function startRecord(canvas, hero) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const mask = document.createElement('canvas');
  const light = createLightTexture();
  const space = hero.querySelector('.hero-space');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let layout;
  let frame;
  let lastFrame;
  let rotation = 0;
  let aiming = 0;
  let targetAim = 0;
  let visible = true;

  function draw() {
    const { width, height, x, y, radius } = layout;
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(x, y);
    context.rotate(rotation + aiming);
    context.drawImage(light, -radius, -radius, radius * 2, radius * 2);
    context.restore();
    // Tint only the groove strokes, leaving the center and gaps black.
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(mask, 0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
  }

  function tick(time) {
    frame = undefined;
    if (motion.matches || !visible || document.hidden) return;
    const seconds = Math.min(0.05, Math.max(0, time - lastFrame) / 1000);
    lastFrame = time;
    rotation = (rotation + 0.075 * seconds) % turn;
    aiming += (targetAim - aiming) * (1 - Math.exp(-seconds * 3.2));
    draw();
    frame = requestAnimationFrame(tick);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    frame = undefined;
    if (!layout) return;
    if (motion.matches) {
      aiming = targetAim = 0;
      draw();
    } else if (visible && !document.hidden) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const width = bounds.width;
    if (!width) return;
    const height = Math.max(560, hero.offsetHeight + (width >= 640 && width < 1024 ? 120 : 60));
    const anchor = space?.getBoundingClientRect();
    const x = anchor?.width ? anchor.left + anchor.width / 2 - bounds.left : width * 0.74;
    const y = anchor?.width ? anchor.top + anchor.height / 2 - bounds.top : height * 0.42;
    const inner = anchor?.width ? anchor.width * 0.42 : 110;
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(8_000_000 / (width * height)));
    if (layout?.width === width && layout.height === height && layout.x === x && layout.y === y
      && layout.inner === inner && layout.density === density) return;

    const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 24;
    layout = { width, height, x, y, inner, radius, density };
    canvas.style.height = `${height}px`;
    canvas.width = mask.width = Math.round(width * density);
    canvas.height = mask.height = Math.round(height * density);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    drawGrooveMask(mask, layout);
    draw();
    updatePlayback();
  }

  function resetPointer() {
    targetAim = 0;
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || motion.matches || !visible) return;
    const rect = canvas.getBoundingClientRect();
    if (event.clientY < rect.top || event.clientY > rect.bottom) {
      resetPointer();
      return;
    }
    const x = event.clientX / window.innerWidth * 2 - 1;
    const y = event.clientY / window.innerHeight * 2 - 1;
    targetAim = x * 0.68 + y * 0.24;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  window.addEventListener('blur', resetPointer);

  const observer = new ResizeObserver(resize);
  observer.observe(hero);
  observer.observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) resetPointer();
    updatePlayback();
  }).observe(canvas);
  motion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  resize();
}
