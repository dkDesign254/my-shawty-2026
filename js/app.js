const AUTH_FLAG = "hasini_studio_auth_v4", CREDS_KEY = "hasini_studio_creds_v4", EXTRA_MEM_KEY = "hasini_extra_memories_v4";
const { events = [], chapters: baseChapters = [] } = window.HASINI_SCHEDULE || {};
let chapters = [...baseChapters];
let chapterIdx = 0;
let seasonOverride = "auto";
let timeOverride = "auto";

function resolvePhase(now) {
  if (timeOverride !== "auto") return timeOverride;
  const hr = now.getHours();
  if (hr >= 5 && hr < 8) return "dawn";
  if (hr >= 8 && hr < 16.5) return "day";
  if (hr >= 16.5 && hr < 19.5) return "golden";
  return "night";
}

function resolveEvent(now) {
  if (seasonOverride !== "auto") {
    return events.find(e => e.id === seasonOverride) || events[0];
  }
  const m = now.getMonth() + 1, d = now.getDate();
  if (m === 12 && d === 25) return events[0];
  if (m === 12 && d === 26) return events[1];
  if (m === 1 && d === 1) return events[2];
  if (m === 2 && d === 14) return events[3];
  if (m === 7 && d === 20) return events[4];
  return events[0];
}

function nextMilestone(now) {
  const candidates = events.map(ev => {
    let target = new Date(now.getFullYear(), ev.month - 1, ev.day, ev.hour, ev.minute, 0);
    if (target <= now) target = new Date(now.getFullYear() + 1, ev.month - 1, ev.day, ev.hour, ev.minute, 0);
    return { ev, target, diff: target - now };
  }).sort((a, b) => a.diff - b.diff);
  return candidates[0];
}

function tickClock() {
  const now = new Date();
  document.getElementById("live-clock").textContent = now.toLocaleTimeString([], { hour12: false });
  document.getElementById("live-date-label").textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  const activeEv = resolveEvent(now);
  const phase = resolvePhase(now);
  document.body.setAttribute("data-season", activeEv.id);
  document.getElementById("live-season-pill").textContent = `${activeEv.badge} · ${phase}`;
  document.getElementById("center-eyebrow").textContent = activeEv.kicker;
  document.getElementById("center-greeting").textContent = activeEv.greeting;
  document.getElementById("center-sub").textContent = activeEv.sub;

  const next = nextMilestone(now);
  const totalSec = Math.max(0, Math.floor(next.diff / 1000));
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  document.getElementById("countdown-caption").textContent = `Next: ${next.ev.name}`;
  document.getElementById("countdown-timer").textContent = `${days}d : ${String(hrs).padStart(2,"0")}h : ${String(mins).padStart(2,"0")}m : ${String(secs).padStart(2,"0")}s`;

  if (window.HASINI_CANVAS) window.HASINI_CANVAS.setState(activeEv.id, phase);
  syncSeasonalMedia(activeEv.id);
}

function imageSources(file) {
  if (!file) return [];
  if (file.startsWith("data:") || file.startsWith("http")) return [file];
  return [`./assets/images/${file}`, `./${file}`, `https://raw.githubusercontent.com/dkDesign254/my-shawty-2026/main/${file}`];
}

function loadFallback(img, file, alt) {
  const list = imageSources(file);
  const step = (arr) => {
    if (!arr.length) { img.alt = alt; return; }
    const [head, ...tail] = arr;
    img.onerror = () => step(tail);
    img.src = head;
  };
  step(list);
}

function renderChapter() {
  const ch = chapters[chapterIdx];
  if (!ch) return;
  document.getElementById("chapter-counter").textContent = `${chapterIdx + 1} / ${chapters.length}`;
  document.getElementById("chapter-label").textContent = `${ch.label} · ${ch.tag || ""}`;
  document.getElementById("chapter-title").textContent = ch.title;
  document.getElementById("chapter-text").textContent = ch.text;
  const media = document.getElementById("chapter-media");
  media.innerHTML = "";
  const img = new Image();
  img.alt = ch.title;
  img.className = "chapter-photo";
  img.decoding = "async";
  img.addEventListener("load", () => img.classList.add("is-ready"), { once: true });
  media.appendChild(img);
  loadFallback(img, ch.file, ch.title);
  document.getElementById("prev-chapter").textContent = chapterIdx === 0 ? "← Home" : "← Back";
  document.getElementById("next-chapter").textContent = chapterIdx === chapters.length - 1 ? "Read letter →" : "Next chapter →";
}

function renderMoodboard() {
  const grid = document.getElementById("mood-grid"); grid.innerHTML = "";
  chapters.slice(0, 6).forEach((ch, idx) => {
    const tile = document.createElement("button"); tile.type = "button"; tile.className = "mood-tile"; tile.setAttribute("aria-label", `Open chapter: ${ch.title}`);
    const img = new Image(); img.alt = ch.title; loadFallback(img, ch.file, ch.title);
    const cap = document.createElement("span"); cap.textContent = ch.title;
    tile.appendChild(img); tile.appendChild(cap);
    tile.addEventListener("click", () => { chapterIdx = idx; showView("story"); });
    grid.appendChild(tile);
  });
}

function renderSchedule() {
  const list = document.getElementById("schedule-list"); list.innerHTML = "";
  events.forEach(ev => {
    const row = document.createElement("div"); row.className = "schedule-row";
    row.innerHTML = `<div><strong>${ev.name}</strong><br /><small>${ev.month}/${ev.day} · ${String(ev.hour).padStart(2,"0")}:${String(ev.minute).padStart(2,"0")}</small></div><button class="mini-btn">Preview</button>`;
    row.querySelector("button").addEventListener("click", () => {
      seasonOverride = ev.id; document.getElementById("season-override").value = ev.id;
      tickClock(); showView("landing");
    });
    list.appendChild(row);
  });
}

const extra = JSON.parse(localStorage.getItem(EXTRA_MEM_KEY) || "[]");
if (extra.length) chapters = chapters.concat(extra);

document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => showView(b.getAttribute("data-view"))));
document.getElementById("open-dates-btn").addEventListener("click", () => showView("calendar"));
document.getElementById("open-story-btn").addEventListener("click", () => showView("story"));
document.getElementById("open-letter-btn").addEventListener("click", () => showView("letter"));
document.getElementById("unwrap-btn").addEventListener("click", () => { chapterIdx = 0; showView("story"); });
document.getElementById("story-to-letter").addEventListener("click", () => showView("letter"));
document.getElementById("prev-chapter").addEventListener("click", () => moveChapter(-1));
document.getElementById("next-chapter").addEventListener("click", () => moveChapter(1));

document.getElementById("season-override").addEventListener("change", (e) => { seasonOverride = e.target.value; tickClock(); });
document.getElementById("time-sim").addEventListener("change", (e) => { timeOverride = e.target.value; tickClock(); });

document.getElementById("auth-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("auth-email").value.trim().toLowerCase();
  const pass = document.getElementById("auth-pass").value;
  const saved = JSON.parse(localStorage.getItem(CREDS_KEY) || "null");
  if (!saved) {
    localStorage.setItem(CREDS_KEY, JSON.stringify({ email, pass }));
    sessionStorage.setItem(AUTH_FLAG, "ok"); showView("studio"); return;
  }
  if (saved.email === email && saved.pass === pass) {
    sessionStorage.setItem(AUTH_FLAG, "ok"); showView("studio");
  } else document.getElementById("auth-msg").textContent = "Invalid credentials.";
});
document.getElementById("lock-studio").addEventListener("click", () => { sessionStorage.removeItem(AUTH_FLAG); showView("landing"); });

document.getElementById("studio-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("mem-title").value.trim();
  const tag = document.getElementById("mem-tag").value.trim() || "New Chapter";
  const text = document.getElementById("mem-text").value.trim();
  const files = Array.from(document.getElementById("mem-files").files || []);
  const saveEntries = (items) => {
    const prev = JSON.parse(localStorage.getItem(EXTRA_MEM_KEY) || "[]");
    localStorage.setItem(EXTRA_MEM_KEY, JSON.stringify(prev.concat(items)));
    chapters = chapters.concat(items);
    e.target.reset();
    document.getElementById("studio-msg").textContent = `Saved ${items.length} memory item(s).`;
  };
  if (!files.length) {
    saveEntries([{ id: `m-${Date.now()}`, label: `Chapter ${chapters.length + 1}`, tag, title, text, file: "IMG-20261225-WA0008.jpg" }]);
    return;
  }
  Promise.all(files.map((file, i) => new Promise(res => {
    const r = new FileReader();
    r.onload = () => res({ id: `m-${Date.now()}-${i}`, label: `Chapter ${chapters.length + i + 1}`, tag, title: files.length > 1 ? `${title} (${i + 1})` : title, text, file: r.result });
    r.readAsDataURL(file);
  }))).then(saveEntries);
});



/* Navigation, focus and transitions */
let activeView = "landing";
let drawerReturnFocus = null;
let chapterTransitioning = false;
const drawer = document.getElementById("drawer");
const drawerBackdrop = document.getElementById("drawer-backdrop");
const menuButton = document.getElementById("menu-btn");
const closeDrawerButton = document.getElementById("close-drawer");

function closeDrawer(restoreFocus = true) {
  drawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  menuButton.setAttribute("aria-expanded", "false");
  document.body.classList.remove("drawer-open");
  if (restoreFocus && drawerReturnFocus) drawerReturnFocus.focus();
}
function openDrawer() {
  drawerReturnFocus = document.activeElement;
  drawer.classList.add("open");
  drawerBackdrop.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  menuButton.setAttribute("aria-expanded", "true");
  document.body.classList.add("drawer-open");
  const first = drawer.querySelector("button, select");
  if (first) first.focus();
}
function showView(name) {
  let target = name;
  if (name === "studio" && sessionStorage.getItem(AUTH_FLAG) !== "ok") target = "studio-auth";
  const nextPanel = document.getElementById(`panel-${target}`);
  if (!nextPanel) return;
  closeDrawer(false);
  document.querySelectorAll(".panel").forEach(panel => {
    panel.classList.remove("active", "is-entering");
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
  });
  nextPanel.inert = false;
  nextPanel.setAttribute("aria-hidden", "false");
  nextPanel.classList.add("active", "is-entering");
  activeView = target;
  if (target === "story") renderChapter();
  if (target === "moodboard") renderMoodboard();
  if (target === "calendar") renderSchedule();
  if (target === "letter") {
    const letter = nextPanel.querySelector(".letter-body");
    if (letter) letter.scrollTop = 0;
  }
  const focusTarget = nextPanel.querySelector("h1, h2, .kicker, button");
  if (focusTarget) {
    if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
    focusTarget.focus({ preventScroll: true });
  }
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => nextPanel.classList.remove("is-entering")));
}
document.querySelectorAll(".panel").forEach(panel => {
  const active = panel.classList.contains("active");
  panel.setAttribute("aria-hidden", String(!active));
  panel.inert = !active;
});
menuButton.addEventListener("click", openDrawer);
closeDrawerButton.addEventListener("click", () => closeDrawer());
drawerBackdrop.addEventListener("click", () => closeDrawer());
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && drawer.classList.contains("open")) {
    event.preventDefault();
    closeDrawer();
    return;
  }
  if (drawer.classList.contains("open") && event.key === "Tab") {
    const focusable = Array.from(drawer.querySelectorAll("button:not([disabled]), select:not([disabled]), a[href], input:not([disabled])"));
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  if (activeView === "story" && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (event.key === "ArrowRight") { event.preventDefault(); moveChapter(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); moveChapter(-1); }
  }
});

/* Chapter navigation: buttons, keyboard and natural horizontal swipe */
function moveChapter(direction) {
  if (chapterTransitioning) return;
  const nextIndex = chapterIdx + direction;
  if (nextIndex < 0) { showView("landing"); return; }
  if (nextIndex >= chapters.length) { showView("letter"); return; }
  chapterTransitioning = true;
  const layout = document.getElementById("story-layout");
  layout.classList.add("is-changing");
  window.setTimeout(() => {
    chapterIdx = nextIndex;
    renderChapter();
    window.requestAnimationFrame(() => layout.classList.remove("is-changing"));
    window.setTimeout(() => { chapterTransitioning = false; }, 240);
  }, 120);
}
const storyLayout = document.getElementById("story-layout");
let swipeStart = null;
storyLayout.addEventListener("touchstart", event => {
  if (event.touches.length === 1) swipeStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
}, { passive: true });
storyLayout.addEventListener("touchend", event => {
  if (!swipeStart || !event.changedTouches.length) return;
  const dx = event.changedTouches[0].clientX - swipeStart.x;
  const dy = event.changedTouches[0].clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) moveChapter(dx < 0 ? 1 : -1);
}, { passive: true });

/* Seasonal stock media follows the same live event state as the scene. */
const snowfallVideo = document.getElementById("snowfall-video");
const santaImage = document.querySelector(".santa-flight");
const snowmanImage = document.querySelector(".snowman-cameo");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let snowfallPlaybackBlocked = false;
function syncSeasonalMedia(season) {
  const winter = season === "christmas" || season === "boxing-day" || season === "new-year";
  document.body.classList.toggle("winter-scene", winter);
  if (winter && santaImage && !santaImage.hasAttribute("src")) santaImage.src = santaImage.dataset.src;
  if ((season === "christmas" || season === "boxing-day") && snowmanImage && !snowmanImage.hasAttribute("src")) snowmanImage.src = snowmanImage.dataset.src;
  if (!snowfallVideo) return;
  const shouldPlay = winter && !reducedMotion.matches && !document.hidden;
  if (!shouldPlay && !snowfallVideo.paused) snowfallVideo.pause();
  else if (shouldPlay && snowfallVideo.paused && !snowfallPlaybackBlocked) {
    const play = snowfallVideo.play();
    if (play && typeof play.catch === "function") play.catch(() => { snowfallPlaybackBlocked = true; });
  }
}
document.addEventListener("visibilitychange", () => syncSeasonalMedia(document.body.getAttribute("data-season")));
if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", () => syncSeasonalMedia(document.body.getAttribute("data-season")));

/* Appearance control stays within the existing header language. */
const themeButton = document.getElementById("mode-btn");
if (themeButton) {
  const savedMode = localStorage.getItem("hasini_mode_v1") || "cinematic";
  document.body.setAttribute("data-mode", savedMode);
  function updateModeButton() {
    const cinematic = document.body.getAttribute("data-mode") !== "light";
    themeButton.textContent = cinematic ? "☼" : "◐";
    themeButton.setAttribute("aria-label", cinematic ? "Switch to light appearance" : "Switch to cinematic appearance");
    themeButton.setAttribute("title", cinematic ? "Switch to light appearance" : "Switch to cinematic appearance");
  }
  themeButton.addEventListener("click", () => {
    const next = document.body.getAttribute("data-mode") === "light" ? "cinematic" : "light";
    document.body.setAttribute("data-mode", next);
    localStorage.setItem("hasini_mode_v1", next);
    updateModeButton();
  });
  updateModeButton();
}
tickClock();
setInterval(tickClock, 1000);
