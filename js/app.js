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
}

function showView(name) {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawer-backdrop").classList.remove("open");
  let target = name;
  if (name === "studio" && sessionStorage.getItem(AUTH_FLAG) !== "ok") target = "studio-auth";
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  const el = document.getElementById(`panel-${target}`);
  if (el) el.classList.add("active");
  if (target === "story") renderChapter();
  if (target === "moodboard") renderMoodboard();
  if (target === "calendar") renderSchedule();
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
  const img = new Image(); img.alt = ch.title; media.appendChild(img);
  loadFallback(img, ch.file, ch.title);
}

function renderMoodboard() {
  const grid = document.getElementById("mood-grid"); grid.innerHTML = "";
  chapters.slice(0, 6).forEach((ch, idx) => {
    const tile = document.createElement("div"); tile.className = "mood-tile";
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

document.getElementById("menu-btn").addEventListener("click", () => {
  document.getElementById("drawer").classList.add("open");
  document.getElementById("drawer-backdrop").classList.add("open");
});
document.getElementById("close-drawer").addEventListener("click", () => showView("landing"));
document.getElementById("drawer-backdrop").addEventListener("click", () => {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawer-backdrop").classList.remove("open");
});
document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => showView(b.getAttribute("data-view"))));
document.getElementById("open-dates-btn").addEventListener("click", () => showView("calendar"));
document.getElementById("open-story-btn").addEventListener("click", () => showView("story"));
document.getElementById("open-letter-btn").addEventListener("click", () => showView("letter"));
document.getElementById("unwrap-btn").addEventListener("click", () => { chapterIdx = 0; showView("story"); });
document.getElementById("story-to-letter").addEventListener("click", () => showView("letter"));
document.getElementById("prev-chapter").addEventListener("click", () => { if (chapterIdx > 0) { chapterIdx--; renderChapter(); } else showView("landing"); });
document.getElementById("next-chapter").addEventListener("click", () => { if (chapterIdx < chapters.length - 1) { chapterIdx++; renderChapter(); } else showView("letter"); });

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

tickClock();
setInterval(tickClock, 1000);
