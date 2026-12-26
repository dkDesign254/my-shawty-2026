(() => {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let flakes = [];
  function drawCrystal(f) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
    ctx.strokeStyle = `rgba(255, 255, 255, ${f.alpha})`;
    ctx.lineWidth = Math.max(1, f.size * 0.11); ctx.lineCap = "round";
    const r = f.size;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.78);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.78);
      ctx.stroke(); ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }
  function resize() {
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const count = Math.min(46, Math.floor(window.innerWidth / 26));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      size: Math.random() * 9 + 6, vy: Math.random() * 0.9 + 0.45,
      vx: Math.random() * 0.5 - 0.25, rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.016, phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.42 + 0.22
    }));
  }
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      f.phase += 0.015; f.x += f.vx + Math.sin(f.phase) * 0.35; f.y += f.vy; f.rot += f.vRot;
      if (f.y > canvas.height + 24) { f.y = -24; f.x = Math.random() * canvas.width; }
      if (f.x > canvas.width + 24) f.x = -24; if (f.x < -24) f.x = canvas.width + 24;
      drawCrystal(f);
    }
    requestAnimationFrame(loop);
  }
  resize(); window.addEventListener("resize", resize); loop();
})();
