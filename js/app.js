const MEM_KEY = "hasini_memories_v3", AUTH_KEY = "hasini_backend_session_v3", BACKEND_CONFIG_KEY = "hasini_backend_creds_v3";
let chapters = [], eventsData = [], chapterIndex = 0;
const stages = {
  arrival: document.getElementById("stage-arrival"), envelope: document.getElementById("stage-envelope"),
  story: document.getElementById("stage-story"), letter: document.getElementById("stage-letter"),
  moodboard: document.getElementById("stage-moodboard"), backendAuth: document.getElementById("stage-backend-auth"),
  studio: document.getElementById("stage-studio"), calendar: document.getElementById("stage-calendar")
};
function closeDrawer() { document.getElementById("drawer").classList.remove("open"); document.getElementById("drawer-backdrop").classList.remove("open"); }
function openDrawer() { document.getElementById("drawer").classList.add("open"); document.getElementById("drawer-backdrop").classList.add("open"); }
function go(name) {
  closeDrawer();
  if (name === "studio" && sessionStorage.getItem(AUTH_KEY) !== "authenticated") name = "backendAuth";
  Object.values(stages).forEach(el => el && el.classList.remove("active"));
  if (stages[name]) stages[name].classList.add("active");
  if (name === "moodboard") renderMoodBoard();
  if (name === "calendar") renderCalendar();
}
function loadImage(img, file, title) {
  if (!file) return;
  const candidates = (file.startsWith("data:") || file.startsWith("http")) ? [file] : [`./assets/images/${file}`, `./${file}`, `https://raw.githubusercontent.com/dkDesign254/my-shawty-2026/main/${file}`];
  function tryNext(list) { if (!list.length) { img.alt = title; return; } const [next, ...rest] = list; img.onerror = () => tryNext(rest); img.src = next; }
  tryNext(candidates);
}
function renderChapter() {
  if (!chapters.length) return;
  const ch = chapters[chapterIndex];
  document.getElementById("counter").textContent = `${chapterIndex + 1} / ${chapters.length}`;
  document.getElementById("chapter-label").textContent = `${ch.label} · ${ch.tag || ""}`;
  document.getElementById("memory-title").textContent = ch.title;
  document.getElementById("memory-text").textContent = ch.text;
  const box = document.getElementById("photo-box"); box.innerHTML = "";
  const img = new Image(); img.alt = ch.title; box.appendChild(img); loadImage(img, ch.file, ch.title);
  document.getElementById("next-chapter").textContent = chapterIndex === chapters.length - 1 ? "Read letter" : "Next";
}
function renderMoodBoard() {
  const grid = document.getElementById("mood-grid"); grid.innerHTML = "";
  chapters.slice(0, 6).forEach((ch, idx) => {
    const tile = document.createElement("div"); tile.className = "tile";
    const img = new Image(); img.alt = ch.title; loadImage(img, ch.file, ch.title);
    const cap = document.createElement("span"); cap.textContent = ch.title;
    tile.appendChild(img); tile.appendChild(cap);
    tile.addEventListener("click", () => { chapterIndex = idx; renderChapter(); go("story"); });
    grid.appendChild(tile);
  });
}
function daysUntil(month, day) {
  const now = new Date(), base = new Date(now.getFullYear(), now.getMonth(), now.getDate()), target = new Date(now.getFullYear(), month - 1, day);
  if (target < base) target.setFullYear(now.getFullYear() + 1);
  return Math.round((target - base) / 86400000);
}
function applyTheme(themeName, greetingText, badgeText) {
  document.body.setAttribute("data-theme", themeName);
  const sel = document.getElementById("theme-select"); if (sel) sel.value = themeName;
  if (greetingText) document.getElementById("arrival-greeting").textContent = greetingText;
  if (badgeText) document.getElementById("arrival-badge").textContent = badgeText;
}
function renderCalendar() {
  const list = document.getElementById("event-list"); list.innerHTML = "";
  eventsData.forEach(ev => {
    const d = daysUntil(ev.month, ev.day), row = document.createElement("div"); row.className = "event-row";
    row.innerHTML = `<div><strong>${ev.name}</strong><br /><small>${ev.month}/${ev.day} · ${ev.subtitle}</small></div><button class="btn-ghost" style="padding:6px 12px;">${d === 0 ? "Today" : `${d}d`}</button>`;
    row.querySelector("button").addEventListener("click", () => { applyTheme(ev.theme, ev.greeting, ev.badge); go("arrival"); });
    list.appendChild(row);
  });
}
async function init() {
  try {
    const [mRes, eRes] = await Promise.all([fetch("./data/memories.json"), fetch("./data/events.json")]);
    chapters = (await mRes.json()).chapters || []; eventsData = (await eRes.json()).events || [];
  } catch { chapters = []; eventsData = []; }
  const saved = JSON.parse(localStorage.getItem(MEM_KEY) || "[]");
  if (saved.length) chapters = chapters.concat(saved);
  renderChapter();
}
let isDark = false;
document.getElementById("mode-btn").addEventListener("click", () => {
  isDark = !isDark; document.body.setAttribute("data-mode", isDark ? "dark" : "light");
  document.getElementById("icon-sun").style.display = isDark ? "none" : "block";
  document.getElementById("icon-moon").style.display = isDark ? "block" : "none";
});
document.getElementById("menu-btn").addEventListener("click", openDrawer);
document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);
document.getElementById("view-toggle").addEventListener("click", (e) => {
  const next = document.body.getAttribute("data-view") === "desktop" ? "mobile" : "desktop";
  document.body.setAttribute("data-view", next);
  e.target.querySelector("span").textContent = next === "desktop" ? "Mobile View" : "Desktop View";
  closeDrawer();
});
document.getElementById("theme-select").addEventListener("change", (e) => { applyTheme(e.target.value); closeDrawer(); });
document.querySelectorAll("[data-nav]").forEach(btn => btn.addEventListener("click", () => go(btn.getAttribute("data-nav"))));
document.getElementById("to-envelope").addEventListener("click", () => { document.getElementById("envelope").classList.remove("open"); go("envelope"); });
document.getElementById("open-note").addEventListener("click", () => { document.getElementById("envelope").classList.add("open"); setTimeout(() => { chapterIndex = 0; renderChapter(); go("story"); }, 620); });
document.getElementById("skip-letter-env").addEventListener("click", () => go("letter"));
document.getElementById("skip-letter").addEventListener("click", () => go("letter"));
document.getElementById("back-story").addEventListener("click", () => { renderChapter(); go("story"); });
document.getElementById("replay").addEventListener("click", () => go("arrival"));
document.getElementById("to-moodboard").addEventListener("click", () => go("moodboard"));
document.getElementById("mood-more").addEventListener("click", () => go("studio"));
document.getElementById("prev-chapter").addEventListener("click", () => { if (chapterIndex > 0) { chapterIndex--; renderChapter(); } else go("envelope"); });
document.getElementById("next-chapter").addEventListener("click", () => { if (chapterIndex < chapters.length - 1) { chapterIndex++; renderChapter(); } else go("letter"); });
document.getElementById("backend-login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("auth-email").value.trim().toLowerCase(), pass = document.getElementById("auth-pass").value, status = document.getElementById("auth-status");
  const savedCreds = JSON.parse(localStorage.getItem(BACKEND_CONFIG_KEY) || "null");
  if (!savedCreds) { localStorage.setItem(BACKEND_CONFIG_KEY, JSON.stringify({ email, pass })); sessionStorage.setItem(AUTH_KEY, "authenticated"); status.textContent = ""; go("studio"); return; }
  if (savedCreds.email === email && savedCreds.pass === pass) { sessionStorage.setItem(AUTH_KEY, "authenticated"); status.textContent = ""; go("studio"); }
  else status.textContent = "Invalid email or password.";
});
document.getElementById("backend-logout").addEventListener("click", () => { sessionStorage.removeItem(AUTH_KEY); go("arrival"); });
document.getElementById("memory-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("mem-title").value.trim(), tag = document.getElementById("mem-tag").value.trim() || "New Chapter", text = document.getElementById("mem-text").value.trim();
  const files = Array.from(document.getElementById("mem-files").files || []);
  const persist = (entries) => { const saved = JSON.parse(localStorage.getItem(MEM_KEY) || "[]"); localStorage.setItem(MEM_KEY, JSON.stringify(saved.concat(entries))); chapters = chapters.concat(entries); e.target.reset(); document.getElementById("studio-status").textContent = `Saved ${entries.length} ${entries.length === 1 ? "memory" : "memories"}.`; };
  if (!files.length) { persist([{ id: `m-${Date.now()}`, label: `Chapter ${String(chapters.length + 1).padStart(2, "0")}`, tag, title, text, file: "IMG-20261225-WA0008.jpg" }]); return; }
  Promise.all(files.map((file, i) => new Promise(resolve => { const r = new FileReader(); r.onload = () => resolve({ id: `m-${Date.now()}-${i}`, label: `Chapter ${String(chapters.length + i + 1).padStart(2, "0")}`, tag, title: files.length > 1 ? `${title} (${i + 1})` : title, text, file: r.result }); r.readAsDataURL(file); }))).then(persist);
});
init();
