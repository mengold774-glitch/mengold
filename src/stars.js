// Пиксельное звёздное небо с лёгким параллаксом
export function initStars(canvas) {
  const ctx = canvas.getContext('2d');
  const px = 3; let w, h, stars = [], mx = 0, my = 0, raf, running = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize() {
    w = Math.ceil(innerWidth / px); h = Math.ceil(innerHeight / px);
    canvas.width = w; canvas.height = h;
    const n = Math.round((w * h) / 520);
    stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random(), p: Math.random() * 6.28, big: Math.random() < 0.08 }));
  }
  function frame(t) {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const tw = reduce ? 0.7 : 0.45 + 0.55 * Math.sin(t / 900 + s.p);
      const x = Math.round((s.x + mx * s.z * 6 + w) % w), y = Math.round((s.y + my * s.z * 4 + h) % h);
      ctx.fillStyle = `rgba(245,245,240,${(0.15 + s.z * 0.6) * tw})`;
      ctx.fillRect(x, y, 1, 1);
      if (s.big && tw > 0.8) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    }
    raf = requestAnimationFrame(frame);
  }
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  resize(); raf = requestAnimationFrame(frame);
  return { pause() { running = false; cancelAnimationFrame(raf); }, resume() { if (!running) { running = true; raf = requestAnimationFrame(frame); } } };
}
