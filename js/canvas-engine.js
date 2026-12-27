(() => {
  const canvas = document.getElementById("scene-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0, frame = 0, season = "holiday", phase = "night", raf = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const palettes = {
    dawn: ["#e84e68", "#f28a56", "#ffd77e"],
    day: ["#087fba", "#39b8cf", "#e7f4ed"],
    golden: ["#a83258", "#e86f45", "#ffc65e"],
    night: ["#082f58", "#164f70", "#2d8274"]
  };
  const winterSeasons = ["christmas-eve", "christmas", "boxing-day", "holiday", "new-years-eve", "new-year"];
  function ellipse(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function tree(x, base, size, index) {
    ctx.fillStyle = "#075d3c";
    ctx.beginPath();
    ctx.moveTo(x, base - size);
    ctx.lineTo(x - size * .48, base - size * .34);
    ctx.lineTo(x - size * .23, base - size * .34);
    ctx.lineTo(x - size * .68, base + size * .12);
    ctx.lineTo(x - size * .28, base + size * .1);
    ctx.lineTo(x - size * .82, base + size * .55);
    ctx.lineTo(x + size * .82, base + size * .55);
    ctx.lineTo(x + size * .28, base + size * .1);
    ctx.lineTo(x + size * .68, base + size * .12);
    ctx.lineTo(x + size * .23, base - size * .34);
    ctx.lineTo(x + size * .48, base - size * .34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.fillRect(x - size * .5, base - size * .3, size, 2);
    ctx.fillRect(x - size * .7, base + size * .14, size * 1.4, 2);
    const bulbs = ["#ff3049", "#ffd43b", "#fff", "#23d47a"];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < row + 2; col++) {
        const bx = x - size * (.34 - row * .13) + col * size * (.68 - row * .26) / (row + 1);
        const by = base - size * .2 + row * size * .28;
        ctx.globalAlpha = .68 + .32 * Math.sin(frame * .08 + index + row * 2 + col);
        ellipse(bx, by, Math.max(1.5, size * .035), Math.max(1.5, size * .035), bulbs[(row + col + index) % bulbs.length]);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#69432c";
    ctx.fillRect(x - size * .07, base + size * .45, size * .14, size * .25);
  }
  function house(x, base, size, index, lit) {
    const red = index % 2 === 0;
    const wall = red ? "#bd263d" : "#087447";
    const roof = red ? "#e14a43" : "#16a05b";
    ctx.fillStyle = wall;
    ctx.fillRect(x - size * .46, base - size * .67, size * .92, size * .67);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - size * .61, base - size * .63);
    ctx.lineTo(x, base - size * 1.12);
    ctx.lineTo(x + size * .61, base - size * .63);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - size * .5, base - size * .66, size, size * .045);
    const glow = lit ? "rgba(255,220,116,.98)" : "rgba(211,236,231,.75)";
    ctx.fillStyle = glow;
    ctx.fillRect(x - size * .25, base - size * .48, size * .16, size * .2);
    ctx.fillRect(x + size * .09, base - size * .48, size * .16, size * .2);
    ctx.fillStyle = "#72422b";
    ctx.fillRect(x - size * .09, base - size * .28, size * .18, size * .28);
    if (lit) {
      ctx.globalAlpha = .2 + .12 * Math.sin(frame * .07 + index);
      ellipse(x, base - size * .4, size * .55, size * .48, "#ffcb5b");
      ctx.globalAlpha = 1;
    }
  }
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  function draw() {
    const palette = palettes[phase] || palettes.night;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, palette[0]);
    sky.addColorStop(.58, palette[1]);
    sky.addColorStop(1, palette[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const mobile = width < 700;
    const night = phase === "night";
    const glow = ctx.createRadialGradient(width * .78, height * .18, 1, width * .78, height * .18, Math.max(width, height) * .32);
    glow.addColorStop(0, night ? "rgba(255,239,192,.18)" : "rgba(255,244,208,.42)");
    glow.addColorStop(1, "rgba(255,244,208,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < (mobile ? 30 : 58); i++) {
      const x = (i * 173.7 + 31) % width;
      const y = (i * 83.3 + 17) % (height * .52);
      ctx.globalAlpha = .2 + .45 * Math.abs(Math.sin(i * 9.2 + frame * .004));
      ellipse(x, y, i % 7 === 0 ? 1.8 : 1, i % 7 === 0 ? 1.8 : 1, "#fff8df");
    }
    ctx.globalAlpha = 1;
    if (night) {
      ellipse(width * .78, height * .18, Math.min(width, height) * .035, Math.min(width, height) * .035, "#fff8df");
      ellipse(width * .795, height * .16, Math.min(width, height) * .03, Math.min(width, height) * .03, palette[0]);
    }

    const ridgeY = mobile ? .66 : .7;
    ctx.fillStyle = "rgba(5,72,54,.44)";
    ctx.beginPath();
    ctx.moveTo(0, height * ridgeY);
    ctx.quadraticCurveTo(width * .22, height * (ridgeY - .1), width * .48, height * ridgeY);
    ctx.quadraticCurveTo(width * .76, height * (ridgeY - .12), width, height * (ridgeY - .02));
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.fill();

    const base = height * (mobile ? .85 : .84);
    const spacing = mobile ? Math.max(102, width / 3.2) : 150;
    const count = Math.ceil(width / spacing) + 1;
    for (let i = 0; i < count; i++) {
      const x = i * spacing + (mobile ? 8 : 28);
      const size = mobile ? Math.min(83, spacing * .78) : 62 + (i % 3) * 13;
      house(x, base, size, i, night || phase === "golden");
      if (mobile || i % 2 === 0) tree(x + size * .75, base + 13, mobile ? 54 : 42 + (i % 3) * 9, i);
    }

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(0, height * .87);
    for (let x = 0; x <= width + 20; x += 20) ctx.lineTo(x, height * .85 + Math.sin(x * .009 + frame * .012) * (mobile ? 4 : 7));
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.96)";
    ctx.beginPath();
    ctx.moveTo(0, height * .89);
    ctx.quadraticCurveTo(width * .34, height * .83, width * .64, height * .9);
    ctx.quadraticCurveTo(width * .83, height * .94, width, height * .87);
    ctx.lineTo(width, height * .92);
    ctx.quadraticCurveTo(width * .5, height * .97, 0, height * .92);
    ctx.fill();

    if (winterSeasons.includes(season)) {
      for (let i = 0; i < (mobile ? 12 : 22); i++) {
        const x = (i * 97 + frame * (i % 3 + 1) * .22) % width;
        const y = height * (.72 + (i % 6) * .045);
        ellipse(x, y, 1.2 + (i % 3) * .4, 1.2 + (i % 3) * .4, i % 4 === 0 ? "#ffd65b" : "rgba(255,255,255,.85)");
      }
    }
  }
  function loop() {
    frame += 1;
    draw();
    if (!reduced.matches && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function start() { if (!reduced.matches && !document.hidden && !raf) raf = requestAnimationFrame(loop); }
  window.HASINI_CANVAS = { setState(nextSeason, nextPhase) { season = nextSeason; phase = nextPhase; draw(); } };
  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
  reduced.addEventListener?.("change", () => { stop(); start(); });
  start();
})();