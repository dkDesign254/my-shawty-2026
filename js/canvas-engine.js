(() => {
  const canvas = document.getElementById("scene-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, t = 0;

  let currentSeason = "christmas";
  let currentPhase = "night";
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frameHandle = 0;

  const palettes = {
    dawn: { skyTop: "#273759", skyMid: "#7d5a68", skyBot: "#e39d72", glow: "rgba(255,196,130,0.35)" },
    day: { skyTop: "#36648b", skyMid: "#6f9bb8", skyBot: "#d9e6ee", glow: "rgba(255,245,214,0.28)" },
    golden: { skyTop: "#272343", skyMid: "#9c4b52", skyBot: "#f2a65a", glow: "rgba(244,203,78,0.42)" },
    night: { skyTop: "#091321", skyMid: "#152b44", skyBot: "#243b55", glow: "rgba(244,203,78,0.22)" }
  };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;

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

    if (!motionPreference.matches && !document.hidden) frameHandle = requestAnimationFrame(render);
  }

  window.HASINI_CANVAS = {
    setState(season, phase) { currentSeason = season; currentPhase = phase; }
  };
  resize();
  window.addEventListener("resize", () => { resize(); if (!frameHandle) render(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frameHandle) { cancelAnimationFrame(frameHandle); frameHandle = 0; }
    else if (!document.hidden && !motionPreference.matches && !frameHandle) render();
  });
  if (motionPreference.addEventListener) motionPreference.addEventListener("change", () => {
    if (motionPreference.matches && frameHandle) { cancelAnimationFrame(frameHandle); frameHandle = 0; render(); }
    else if (!motionPreference.matches && !document.hidden && !frameHandle) render();
  });
  render();
})();
