const stringPoints = 129;
const stepMs = 1000 / 120;
const fretCount = 15;

export function startFretboard(canvas) {
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const glide = new Path2D('M-22 -5 Q-12 -5 -4 0 Q-1 -8 3 -18 Q8 -12 4 -2 Q10 -5 14 -3 L21 -1 L14 1 Q11 5 5 4 L-4 9 L-1 4 Q-13 2 -22 -5Z');
  const sweep = new Path2D('M-23 -9 Q-14 -7 -5 1 Q-4 -8 6 -15 L3 -6 L10 -9 L6 -2 Q12 -3 15 -1 L22 0 L16 2 Q12 6 5 5 L-7 10 L-3 4 Q-15 2 -23 -9Z');
  const landing = new Path2D('M-20 -9 Q-9 -7 -4 -1 Q-3 -11 3 -17 Q7 -8 5 -3 L11 -7 Q13 -7 15 -4 L21 -4 L15 -1 Q12 5 5 5 L0 13 L-1 6 L-6 10 L-5 4 Q-14 0 -20 -9Z');
  const markers = [
    [3, glide, -0.2], [5, sweep, 0.12], [7, landing, -0.12],
    [9, glide, 0.17], [12, sweep, -0.08],
  ];
  const strings = Array.from({ length: 6 }, (_, index) => ({
    offset: index - 2.5,
    coupling: (0.48 + index * 0.065) ** 2,
    thickness: 2.1 - index * 0.27,
    amplitude: 0.82 + index * 0.075,
    damping: 0.97 + index * 0.002,
    current: new Float32Array(stringPoints),
    previous: new Float32Array(stringPoints),
  }));
  let width, height, spacing, fretPositions;
  let mouse, previousMouse, dragPointer, hoveredString, hoverTimer;
  let frame, lastTime, elapsed = 0, settlesAt = 0;

  function stringY(offset, x) {
    return height / 2 + offset * spacing * (0.84 + 0.26 * x / width);
  }

  function redraw() {
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#080809';
    context.beginPath();
    context.moveTo(0, stringY(-3.45, 0));
    context.lineTo(width, stringY(-3.45, width));
    context.lineTo(width, stringY(3.45, width));
    context.lineTo(0, stringY(3.45, 0));
    context.fill();

    context.beginPath();
    for (const x of fretPositions) {
      context.moveTo(x, stringY(-3.45, x));
      context.lineTo(x, stringY(3.45, x));
    }
    context.strokeStyle = '#1b1b1e';
    context.lineWidth = 1;
    context.stroke();

    context.fillStyle = '#55545b';
    for (const [fret, bird, angle] of markers) {
      const left = fretPositions[fret - 1];
      const right = fretPositions[fret];
      const scale = Math.min(spacing * 1.45, (right - left) * 0.76) / 46;
      context.save();
      context.translate((left + right) / 2, height / 2);
      context.rotate(angle);
      context.scale(scale, scale);
      context.fill(bird);
      context.restore();
    }

    for (const string of strings) {
      function point(index) {
        const x = index / (stringPoints - 1) * width;
        const y = stringY(string.offset, x) + string.current[index];
        return [x, y];
      }

      context.beginPath();
      context.moveTo(...point(0));
      for (let i = 1; i < stringPoints; i++) context.lineTo(...point(i));
      context.strokeStyle = '#515156';
      context.lineWidth = string.thickness;
      context.stroke();

      context.beginPath();
      for (let i = 1; i < stringPoints; i++) {
        if (Math.max(Math.abs(string.current[i - 1]), Math.abs(string.current[i])) < 0.6) continue;
        context.moveTo(...point(i - 1));
        context.lineTo(...point(i));
      }
      context.strokeStyle = '#88888e';
      context.stroke();
    }
  }

  function clearWaves() {
    cancelAnimationFrame(frame);
    frame = undefined;
    elapsed = 0;
    for (const string of strings) {
      string.current.fill(0);
      string.previous.fill(0);
    }
    redraw();
  }

  function animate(time) {
    if (time >= settlesAt) {
      clearWaves();
      return;
    }
    elapsed += Math.min(40, Math.max(0, time - lastTime));
    lastTime = time;
    while (elapsed >= stepMs) {
      elapsed -= stepMs;
      // Advance a damped wave along each string. The endpoint samples stay fixed.
      for (const string of strings) {
        const { current, previous, coupling, damping } = string;
        for (let i = 1; i < stringPoints - 1; i++) {
          const velocity = current[i] - previous[i];
          const tension = current[i - 1] + current[i + 1] - 2 * current[i];
          previous[i] = current[i] + velocity * damping + tension * coupling;
        }
        string.current = previous;
        string.previous = current;
      }
    }
    redraw();
    frame = requestAnimationFrame(animate);
  }

  function pluck(string, x, strength) {
    const center = Math.round(x / width * (stringPoints - 1));
    const amplitude = strength * string.amplitude;
    for (let i = Math.max(1, center - 6); i < Math.min(stringPoints - 1, center + 7); i++) {
      const envelope = (1 + Math.cos(Math.PI * (i - center) / 7)) / 2;
      const displacement = string.current[i] + amplitude * envelope;
      const impulse = Math.max(-14, Math.min(14, displacement)) - string.current[i];
      string.current[i] += impulse;
      string.previous[i] += impulse;
    }
    const now = performance.now();
    settlesAt = now + 2200;
    if (frame === undefined) {
      lastTime = now;
      frame = requestAnimationFrame(animate);
    }
  }

  function position(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function nearbyString({ x, y }, tolerance) {
    if (x < 0 || x > width) return;
    return strings.find(({ offset }) => Math.abs(y - stringY(offset, x)) <= tolerance);
  }

  function strumBetween(previous, next) {
    if (!previous || Math.max(previous.y, next.y) < 0 || Math.min(previous.y, next.y) > height) return;
    for (const string of strings) {
      const before = previous.y - stringY(string.offset, previous.x);
      const after = next.y - stringY(string.offset, next.x);
      if ((before < 0) === (after < 0)) continue;
      // Intersect in canvas coordinates so both swipes and scrolling cross the strings.
      const x = previous.x + (next.x - previous.x) * before / (before - after);
      if (x >= 0 && x <= width) {
        pluck(string, x, Math.sign(after - before) * Math.min(11, 4 + Math.abs(after - before) * 0.17));
      }
    }
  }

  function stopHover() {
    clearInterval(hoverTimer);
    hoverTimer = undefined;
    hoveredString = undefined;
  }

  function trackMouse() {
    if (!mouse || !width || motion.matches || document.hidden) return;
    const next = position(mouse);
    strumBetween(previousMouse, next);
    previousMouse = next;

    const string = nearbyString(next, 3.5);
    const hovering = string && document.elementFromPoint(mouse.clientX, mouse.clientY) === canvas;
    const nextString = hovering ? string : undefined;
    if (nextString === hoveredString) return;
    stopHover();
    if (!nextString) return;

    hoveredString = nextString;
    hoverTimer = setInterval(() => {
      trackMouse();
      if (hoveredString) pluck(hoveredString, previousMouse.x, 2.5);
    }, 950);
  }

  function resetMouse() {
    mouse = previousMouse = undefined;
    stopHover();
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !event.isPrimary) return;
    mouse = { clientX: event.clientX, clientY: event.clientY };
    trackMouse();
  }, { passive: true });
  window.addEventListener('scroll', trackMouse, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetMouse);
  window.addEventListener('blur', resetMouse);
  document.addEventListener('visibilitychange', resetMouse);

  canvas.addEventListener('pointermove', (event) => {
    if (motion.matches || !event.isPrimary || event.pointerType === 'mouse' || !event.buttons) return;
    const next = position(event);
    strumBetween(dragPointer, next);
    dragPointer = next;
  }, { passive: true });

  canvas.addEventListener('pointerdown', (event) => {
    if (motion.matches || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const point = position(event);
    if (event.pointerType !== 'mouse') dragPointer = point;
    const string = nearbyString(point, spacing * 0.4);
    if (string) pluck(string, point.x, 7);
  }, { passive: true });

  for (const event of ['pointerleave', 'pointercancel', 'pointerup']) {
    canvas.addEventListener(event, () => { dragPointer = undefined; });
  }
  motion.addEventListener('change', () => {
    resetMouse();
    dragPointer = undefined;
    clearWaves();
  });
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    spacing = height * 0.106;
    const fretLength = 1 - 2 ** (-fretCount / 12);
    fretPositions = Array.from({ length: fretCount + 1 }, (_, fret) =>
      width * (1 - 2 ** (-fret / 12)) / fretLength);
    previousMouse = dragPointer = undefined;
    clearWaves();
    trackMouse();
  }).observe(canvas);
}
