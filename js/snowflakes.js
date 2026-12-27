(() => {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let flakes = [];
  let frame = 0;

  function drawCrystal(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rotation);
    ctx.strokeStyle = `rgba(255,255,255,${f.alpha})`;
    ctx.lineWidth = Math.max(.8, f.size * .085);
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(226,242,255,.32)";
    ctx.shadowBlur = f.size * .28;
    for (let arm = 0; arm < 6; arm++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -f.size);
      ctx.moveTo(0, -f.size * .48);
      ctx.lineTo(-f.size * .24, -f.size * .70);
      ctx.moveTo(0, -f.size * .48);
      ctx.lineTo(f.size * .24, -f.size * .70);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(34, Math.max(9, Math.round(window.innerWidth / 32)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 7 + 5,
      speed: Math.random() * .42 + .24,
      drift: (Math.random() - .5) * .28,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - .5) * .006,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * .24 + .16
    }));
    drawFrame(false);
  }

  function drawFrame(advance = true) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const f of flakes) {
      if (advance) {
        f.phase += .012;
        f.x += f.drift + Math.sin(f.phase) * .18;
        f.y += f.speed;
        f.rotation += f.spin;
        if (f.y > window.innerHeight + 20) {
          f.y = -20;
          f.x = Math.random() * window.innerWidth;
        }
        if (f.x > window.innerWidth + 18) f.x = -18;
        if (f.x < -18) f.x = window.innerWidth + 18;
      }
      drawCrystal(f);
    }
    if (advance && !motion.matches && !document.hidden) frame = requestAnimationFrame(() => drawFrame(true));
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    drawFrame(false);
  }
  function start() {
    if (motion.matches || document.hidden || frame) return;
    frame = requestAnimationFrame(() => { frame = 0; drawFrame(true); });
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
  if (motion.addEventListener) motion.addEventListener("change", () => motion.matches ? stop() : start());
  if (!motion.matches) start();
})();
