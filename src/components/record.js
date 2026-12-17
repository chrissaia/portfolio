export function startRecord(canvas, hero) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const texture = document.createElement('canvas');
  const grooves = texture.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, centerX, centerY, density, radius, frame, visible = true;
  let pointerAngle = 0;
  let targetAngle = 0;
  let lastFrame = 0;

  function draw(time) {
    const angle = motion.matches ? 0 : time * 0.000075 + window.scrollY * 0.0002 + pointerAngle;
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(centerX, centerY);
    context.rotate(angle);
    context.drawImage(texture, -radius, -radius, radius * 2, radius * 2);
    context.restore();
  }

  function tick(time) {
    // Ease the reflection toward the pointer at the same rate on high-refresh displays.
    pointerAngle += (targetAngle - pointerAngle) * (1 - Math.exp(-(time - lastFrame) / 115));
    lastFrame = time;
    draw(time);
    frame = requestAnimationFrame(tick);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    lastFrame = performance.now();
    if (motion.matches) pointerAngle = targetAngle = 0;
    draw(lastFrame);
    if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    width = canvas.clientWidth;
    height = hero.offsetHeight + (width >= 640 && width < 1024 ? 150 : 60);
    canvas.style.height = height + 'px';
    density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);

    centerX = width * (width >= 1024 ? 0.774 : 0.756);
    centerY = width >= 1024 ? height * 0.507 : Math.min(height * 0.44, 247);
    const inner = width >= 1024 ? width * 0.122 : Math.max(99, width * 0.137);
    const pitch = width >= 1024 ? 5.2 : 4.4;
    radius = Math.ceil(Math.hypot(Math.max(centerX, width - centerX), Math.max(centerY, height - centerY)));
    texture.width = texture.height = Math.round(radius * 2 * density);
    grooves.setTransform(density, 0, 0, density, radius * density, radius * density);

    const sheen = grooves.createConicGradient(0, 0, 0);
    for (const [stop, alpha] of [[0, .04], [.11, .21], [.27, .04], [.46, .055], [.66, .20], [.79, .105], [1, .04]]) {
      sheen.addColorStop(stop, 'rgba(154, 153, 161, ' + alpha + ')');
    }
    grooves.strokeStyle = sheen;
    for (let i = 0; inner + i * pitch < radius; i++) {
      grooves.globalAlpha = 0.45 + 0.3 * Math.sin(i * 0.31) ** 2 + 0.22 * Math.sin(i * 1.71) ** 2;
      grooves.lineWidth = i % 5 === 0 ? 1.55 : 0.95;
      grooves.beginPath();
      grooves.arc(0, 0, inner + i * pitch + 0.42 * Math.sin(i * 1.7), 0, Math.PI * 2);
      grooves.stroke();
    }
    updatePlayback();
  }

  function resetPointer() {
    targetAngle = 0;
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
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  window.addEventListener('blur', resetPointer);

  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) resetPointer();
    updatePlayback();
  }).observe(canvas);
  motion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  resize();
}
