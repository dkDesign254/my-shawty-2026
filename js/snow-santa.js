(() => {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let flakes = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor(window.innerWidth / 12));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3.2 + 1.1,
      vy: Math.random() * 1.1 + 0.45,
      vx: Math.random() * 0.6 - 0.3,
      wobble: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.65 + 0.25,
      isGold: Math.random() > 0.85
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      f.wobble += 0.015;
      f.x += f.vx + Math.sin(f.wobble) * 0.35;
      f.y += f.vy;

      if (f.y > canvas.height + 12) {
        f.y = -12;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 12) f.x = -12;
      if (f.x < -12) f.x = canvas.width + 12;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.isGold
        ? `rgba(242, 201, 76, ${f.alpha})`
        : `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  tick();
})();
