(() => {
  const canvas = document.getElementById("scene-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, t = 0;
  let particles = [];
  let currentSeason = "christmas";
  let currentPhase = "night";

  const palettes = {
    dawn: { skyTop: "#273759", skyMid: "#7d5a68", skyBot: "#e39d72", glow: "rgba(255,196,130,0.35)" },
    day: { skyTop: "#36648b", skyMid: "#6f9bb8", skyBot: "#d9e6ee", glow: "rgba(255,245,214,0.28)" },
    golden: { skyTop: "#272343", skyMid: "#9c4b52", skyBot: "#f2a65a", glow: "rgba(244,203,78,0.42)" },
    night: { skyTop: "#091321", skyMid: "#152b44", skyBot: "#243b55", glow: "rgba(244,203,78,0.22)" }
  };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(95, Math.floor(w / 14));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 2.8 + 0.8, vy: Math.random() * 1.1 + 0.45,
      vx: (Math.random() - 0.5) * 0.65, phase: Math.random() * Math.PI * 2
    }));
  }

  function drawVillage(baseY, color, windowsOn) {
    ctx.fillStyle = color;
    const step = 110;
    for (let x = -40; x < w + step; x += step) {
      const bh = 70 + ((Math.abs(Math.sin(x * 0.02)) * 55) | 0);
      ctx.fillRect(x, baseY - bh, 78, bh + 180);
      ctx.beginPath();
      ctx.moveTo(x - 8, baseY - bh);
      ctx.lineTo(x + 39, baseY - bh - 34);
      ctx.lineTo(x + 86, baseY - bh);
      ctx.closePath();
      ctx.fill();
      if (windowsOn) {
        ctx.fillStyle = "rgba(255, 210, 110, 0.72)";
        ctx.fillRect(x + 18, baseY - bh + 18, 12, 16);
        ctx.fillRect(x + 46, baseY - bh + 18, 12, 16);
        ctx.fillStyle = color;
      }
    }
  }

  function drawSleigh(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2.2) * 0.03);
    ctx.strokeStyle = "#f4cb4e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, 18); ctx.quadraticCurveTo(10, 22, 46, 12); ctx.stroke();
    ctx.fillStyle = "#c91c3a";
    ctx.beginPath(); ctx.moveTo(-34, -4); ctx.lineTo(30, -4); ctx.lineTo(24, 14); ctx.lineTo(-26, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8d572a";
    ctx.beginPath(); ctx.ellipse(78, 4, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e11d48";
    ctx.beginPath(); ctx.arc(93, 2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function render() {
    t += 0.012;
    const pal = palettes[currentPhase] || palettes.night;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, pal.skyTop); sky.addColorStop(0.55, pal.skyMid); sky.addColorStop(1, pal.skyBot);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    const rad = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.35, Math.max(w, h) * 0.55);
    rad.addColorStop(0, pal.glow); rad.addColorStop(1, "transparent");
    ctx.fillStyle = rad; ctx.fillRect(0, 0, w, h);

    drawVillage(h * 0.78, "rgba(15, 27, 42, 0.78)", currentPhase === "night" || currentPhase === "golden");
    ctx.fillStyle = currentSeason === "birthday" ? "#2e1b47" : "#d8e5ef";
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w + 40; x += 40) {
      ctx.lineTo(x, h * 0.84 + Math.sin(x * 0.008 + t * 0.25) * 14);
    }
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

    const sx = ((t * 58) % (w + 260)) - 130;
    const sy = h * 0.24 + Math.sin(t * 1.4) * 18;
    drawSleigh(sx, sy);

    ctx.fillStyle = currentSeason === "birthday" ? "rgba(255,220,130,0.85)" : "rgba(255,255,255,0.82)";
    for (const p of particles) {
      p.phase += 0.02;
      p.x += p.vx + Math.sin(p.phase) * 0.4;
      p.y += p.vy;
      if (p.y > h) { p.y = -6; p.x = Math.random() * w; }
      if (p.x > w) p.x = 0; if (p.x < 0) p.x = w;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(render);
  }

  window.HASINI_CANVAS = {
    setState(season, phase) { currentSeason = season; currentPhase = phase; }
  };
  resize(); window.addEventListener("resize", resize); render();
})();
