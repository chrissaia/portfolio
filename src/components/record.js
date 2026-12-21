export function startRecord(canvas, hero) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const texture = document.createElement('canvas');
  const grooves = texture.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reflectionSpread = 0.67;
  const grooveBrightness = 1.2;
  const reflectionBrightness = 1.35;
  const idleOpacity = 1;
  const spinSpeed = 0.0003;
  const pointerHoldMs = 950;
  let width, height, centerX, centerY, density, radius, frame, visible = true;
  let reflectionPaths, reflectionGradient;
  let pointerAngle = 0;
  let targetAngle = 0;
  let reflectionAngle = -0.5;
  let targetReflectionAngle = 0;
  let reflectionOpacity = idleOpacity;
  let targetReflectionOpacity = 0;
  let lastPointerMove = -Infinity;
  let lastFrame = 0;

  function draw(time) {
    const angle = motion.matches ? 0 : time * 0.000075 + window.scrollY * 0.0002 + pointerAngle;
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(centerX, centerY);
    context.rotate(angle);
    context.drawImage(texture, -radius, -radius, radius * 2, radius * 2);
    context.restore();

    if (reflectionOpacity < 0.01) return;
    context.save();
    context.translate(centerX, centerY);
    context.rotate(reflectionAngle);
    context.globalCompositeOperation = 'lighter';
    context.strokeStyle = reflectionGradient;
    context.lineWidth = 1.2;
    for (const [index, path] of reflectionPaths.entries()) {
      context.globalAlpha = reflectionOpacity * (index + 1) / reflectionPaths.length;
      context.stroke(path);
    }
    context.restore();
  }

  function tick(time) {
    if (motion.matches) {
      updatePlayback();
      return;
    }
    const elapsed = Math.max(0, time - lastFrame);
    const easing = 1 - Math.exp(-elapsed / 115);
    const pointerActive = time - lastPointerMove < pointerHoldMs;
    pointerAngle += ((pointerActive ? targetAngle : 0) - pointerAngle) * easing;
    if (pointerActive) {
      // Opposite angles describe the same line, so ease to the nearest alignment.
      const turn = 2 * (targetReflectionAngle - reflectionAngle);
      reflectionAngle += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.5 * easing;
    } else {
      reflectionAngle = (reflectionAngle + elapsed * spinSpeed) % Math.PI;
    }
    const opacity = pointerActive ? targetReflectionOpacity : idleOpacity;
    reflectionOpacity += (opacity - reflectionOpacity) * easing;
    lastFrame = time;
    draw(time);
    frame = requestAnimationFrame(tick);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    lastFrame = performance.now();
    if (motion.matches) {
      resetPointer();
      pointerAngle = 0;
      reflectionOpacity = 0;
    }
    draw(lastFrame);
    if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const nextWidth = canvas.getBoundingClientRect().width;
    const nextHeight = hero.offsetHeight + (nextWidth >= 640 && nextWidth < 1024 ? 150 : 60);
    const nextDensity = Math.min(window.devicePixelRatio || 1, 2);
    if (!nextWidth || (width === nextWidth && height === nextHeight && density === nextDensity)) return;

    width = nextWidth;
    height = nextHeight;
    density = nextDensity;
    canvas.style.height = height + 'px';
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

    centerX = width * (width >= 1024 ? 0.774 : 0.756);
    centerY = width >= 1024 ? height * 0.507 : Math.min(height * 0.44, 247);
    const inner = width >= 1024 ? Math.min(width * 0.122, height * 0.34) : Math.max(99, width * 0.137);
    const pitch = width >= 1024 ? 5.8 : 4.4;
    radius = Math.ceil(Math.hypot(Math.max(centerX, width - centerX), Math.max(centerY, height - centerY)));
    texture.width = texture.height = Math.min(4096, Math.round(radius * 2 * density));
    const textureScale = texture.width / (radius * 2);
    grooves.setTransform(textureScale, 0, 0, textureScale, texture.width / 2, texture.height / 2);

    // Cache the groove arcs by brightness so the light falls off toward the rim.
    reflectionPaths = Array.from({ length: 12 }, () => new Path2D());
    reflectionGradient = context.createConicGradient(-reflectionSpread, 0, 0);
    const highlightStops = [
      [-reflectionSpread, 0], [-0.5, 0.024], [-0.33, 0.075], [-0.16, 0.15], [0, 0.19],
      [0.16, 0.15], [0.33, 0.075], [0.5, 0.024], [reflectionSpread, 0],
    ];
    for (const offset of [0, Math.PI]) {
      for (const [angle, alpha] of highlightStops) {
        const stop = (offset + angle + reflectionSpread) / (Math.PI * 2);
        reflectionGradient.addColorStop(stop, `rgba(172, 137, 112, ${alpha * reflectionBrightness})`);
      }
    }
    reflectionGradient.addColorStop(1, 'transparent');

    const sheen = grooves.createConicGradient(0, 0, 0);
    for (const [stop, alpha] of [[0, .07], [.16, .105], [.42, .065], [.65, .10], [1, .07]]) {
      sheen.addColorStop(stop, `rgba(147, 135, 128, ${alpha * grooveBrightness})`);
    }
    grooves.strokeStyle = sheen;
    for (let i = 0; inner + i * pitch < radius; i++) {
      const bandGaps = Math.floor((i + 3) / 13);
      const grooveRadius = inner + (i + bandGaps * 2) * pitch + 0.35 * Math.sin(i * 1.7);
      if (grooveRadius > radius) break;
      grooves.globalAlpha = 0.58 + 0.28 * Math.sin(i * 0.31) ** 2 + 0.10 * Math.sin(i * 1.71) ** 2;
      grooves.lineWidth = 1.1;
      grooves.beginPath();
      grooves.arc(0, 0, grooveRadius, 0, Math.PI * 2);
      grooves.stroke();
      const falloff = 2 ** (-(grooveRadius - inner) / (inner * 1.55));
      const level = Math.ceil(Math.min(1, falloff) * reflectionPaths.length) - 1;
      const path = reflectionPaths[level];
      for (const angle of [0, Math.PI]) {
        const start = angle - reflectionSpread;
        path.moveTo(grooveRadius * Math.cos(start), grooveRadius * Math.sin(start));
        path.arc(0, 0, grooveRadius, start, angle + reflectionSpread);
      }
    }
    updatePlayback();
  }

  function resetPointer() {
    lastPointerMove = -Infinity;
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || motion.matches || !visible) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      resetPointer();
      return;
    }

    targetAngle = (x - 0.5) * 1.65 + (y - 0.5) * 0.42;
    const dx = x * width - centerX;
    const dy = y * height - centerY;
    targetReflectionAngle = Math.atan2(dy, dx);
    targetReflectionOpacity = Math.min(1, Math.hypot(dx, dy) / 80);
    lastPointerMove = performance.now();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  window.addEventListener('blur', resetPointer);

  // The hero is capped in width, but the canvas keeps widening with the viewport.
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
