const STORAGE_KEY = "my_shawty_custom_memories_v2";

let chapters = [];
let eventsData = [];
let chapterIndex = 0;

const stages = {
  arrival: document.getElementById("stage-arrival"),
  envelope: document.getElementById("stage-envelope"),
  story: document.getElementById("stage-story"),
  letter: document.getElementById("stage-letter"),
  moodboard: document.getElementById("stage-moodboard"),
  studio: document.getElementById("stage-studio"),
  calendar: document.getElementById("stage-calendar")
};

function go(name) {
  Object.values(stages).forEach(el => el && el.classList.remove("active"));
  if (stages[name]) stages[name].classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (name === "moodboard") renderMoodBoard();
  if (name === "calendar") renderCalendar();
}

function getImagePath(file) {
  if (!file) return "";
  if (file.startsWith("data:") || file.startsWith("http")) return file;
  return `./assets/images/${file}`;
}

function loadImageWithFallback(img, file, ch) {
  const candidates = file.startsWith("data:") || file.startsWith("http")
    ? [file]
    : [`./assets/images/${file}`, `./${file}`, `https://raw.githubusercontent.com/dkDesign254/my-shawty-2026/main/${file}`];

  function tryNext(list) {
    if (!list.length) {
      img.alt = ch.title;
      return;
    }
    const [next, ...rest] = list;
    img.onerror = () => tryNext(rest);
    img.src = next;
  }
  tryNext(candidates);
}

function renderDots() {
  const dots = document.getElementById("dots");
  if (!dots) return;
  dots.innerHTML = "";
  chapters.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dot" + (i === chapterIndex ? " active" : "");
    b.setAttribute("aria-label", `Go to chapter ${i + 1}`);
    b.addEventListener("click", () => {
      chapterIndex = i;
      renderChapter();
    });
    dots.appendChild(b);
  });
}

function renderChapter() {
  if (!chapters.length) return;
  const ch = chapters[chapterIndex];
  document.getElementById("counter").textContent = `Chapter ${chapterIndex + 1} of ${chapters.length}`;
  document.getElementById("chapter-label").textContent = `${ch.label} · ${ch.tag || ch.date || ""}`;
  document.getElementById("memory-title").textContent = ch.title;
  document.getElementById("memory-text").textContent = ch.text;
  renderDots();

  const frame = document.getElementById("frame");
  frame.innerHTML = "";
  const img = new Image();
  img.alt = ch.title;
  frame.appendChild(img);
  loadImageWithFallback(img, ch.file, ch);

  document.getElementById("next-chapter").textContent =
    chapterIndex === chapters.length - 1 ? "Read your note" : "Next memory";
}

function renderMoodBoard() {
  const grid = document.getElementById("mood-grid");
  if (!grid) return;
  grid.innerHTML = "";
  chapters.forEach((ch, idx) => {
    const card = document.createElement("div");
    card.className = "polaroid";
    const angle = ch.angle || ((idx % 2 === 0 ? -1 : 1) * (1.2 + (idx % 3) * 0.7));
    card.style.transform = `rotate(${angle}deg)`;
    const img = new Image();
    img.alt = ch.title;
    loadImageWithFallback(img, ch.file, ch);
    const cap = document.createElement("div");
    cap.className = "polaroid-cap";
    cap.textContent = ch.title;
    card.appendChild(img);
    card.appendChild(cap);
    card.addEventListener("click", () => {
      chapterIndex = idx;
      renderChapter();
      go("story");
    });
    grid.appendChild(card);
  });
}

function daysUntil(month, day) {
  const now = new Date();
  const target = new Date(now.getFullYear(), month - 1, day);
  if (target < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    target.setFullYear(now.getFullYear() + 1);
  }
  return Math.round((target - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
}

function renderCalendar() {
  const list = document.getElementById("event-list");
  if (!list) return;
  list.innerHTML = "";
  eventsData.forEach(ev => {
    const d = daysUntil(ev.month, ev.day);
    const row = document.createElement("div");
    row.className = "event-item";
    row.innerHTML = `
      <div>
        <strong>${ev.name}</strong><br />
        <small>${ev.subtitle}</small>
      </div>
      <button class="ctrl-btn" style="background:var(--primary);color:#fff;border-color:var(--gold);">
        ${d === 0 ? "Today!" : `${d}d away`}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      applyTheme(ev.theme, ev.greeting, ev.badge);
    });
    list.appendChild(row);
  });
}

function applyTheme(themeName, greetingText, badgeText) {
  document.body.setAttribute("data-theme", themeName);
  const sel = document.getElementById("theme-select");
  if (sel) sel.value = themeName;
  if (greetingText) {
    const h = document.getElementById("arrival-greeting");
    if (h) h.textContent = greetingText;
  }
  if (badgeText) {
    const b = document.getElementById("arrival-badge");
    if (b) b.textContent = badgeText;
  }
}

async function initData() {
  try {
    const [memRes, evRes] = await Promise.all([
      fetch("./data/memories.json"),
      fetch("./data/events.json")
    ]);
    const memJson = await memRes.json();
    const evJson = await evRes.json();
    chapters = memJson.chapters || [];
    eventsData = evJson.events || [];
  } catch (e) {
    // Fallback if opened directly from file://
    chapters = [
      { label: "Chapter 01", tag: "Coast & Grace", title: "Brighter than the afternoon sun", text: "Palm breezes, effortless confidence, and the kind of warmth that stays long after the day ends.", file: "IMG-20261017-WA0039.jpg", angle: -2 },
      { label: "Chapter 02", tag: "Garden Glow", title: "Stepping into the frame", text: "Easy poise and unmistakable presence. Every snapshot with you feels like a keepsake.", file: "IMG-20261017-WA0009.jpg", angle: 1.8 },
      { label: "Chapter 03", tag: "Banter & Sparks", title: "The red booth detour", text: "Playful stops, big smiles, and how naturally our energy turns an ordinary afternoon into a story.", file: "IMG-20261128-WA0009.jpg", angle: -1.5 },
      { label: "Chapter 04", tag: "Side by Side", title: "Quiet certainty", text: "Close laughs and genuine appreciation. Having you in my life is never something I take lightly.", file: "IMG-20261010-WA0011.jpg", angle: 2.2 },
      { label: "Chapter 05", tag: "December Joy", title: "Bold, festive, unmistakably you", text: "Bright looks, holiday headbands, and real joy brought straight into the season.", file: "IMG-20261225-WA0008.jpg", angle: -1.8 },
      { label: "Chapter 06", tag: "Into 2027", title: "What we are building next", text: "More tables, more shared stories, and a future worth being proud of.", file: "IMG-20261216-WA0000.jpg", angle: 1.4 }
    ];
    eventsData = [
      { id: "christmas", name: "Christmas", month: 12, day: 25, theme: "christmas", greeting: "Merry Christmas, My Shawty🥵", subtitle: "Warmth, gratitude, and everything bright with you", badge: "Christmas 2026" },
      { id: "boxing-day", name: "Boxing Day", month: 12, day: 26, theme: "boxing-day", greeting: "Happy Boxing Day, My Shawty🥵", subtitle: "Slow mornings and good company", badge: "Boxing Day" },
      { id: "new-year", name: "New Year's Day", month: 1, day: 1, theme: "new-year", greeting: "Happy New Year, My Shawty🥵", subtitle: "Stepping into 2027 side by side", badge: "New Year 2027" }
    ];
  }

  // Merge custom memories saved in localStorage
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (saved.length) chapters = chapters.concat(saved);

  // Auto-select theme if today matches an event
  const today = new Date();
  const match = eventsData.find(ev => ev.month === today.getMonth() + 1 && ev.day === today.getDate());
  if (match) applyTheme(match.theme, match.greeting, match.badge);

  renderChapter();
}

// Event Listeners
document.getElementById("mode-toggle").addEventListener("click", (e) => {
  const isDark = document.body.getAttribute("data-mode") === "dark";
  document.body.setAttribute("data-mode", isDark ? "light" : "dark");
  e.target.textContent = isDark ? "Dark" : "Light";
});

document.getElementById("view-toggle").addEventListener("click", (e) => {
  const isDesktop = document.body.getAttribute("data-view") === "desktop";
  document.body.setAttribute("data-view", isDesktop ? "mobile" : "desktop");
  e.target.textContent = isDesktop ? "Desktop" : "Mobile";
});

document.getElementById("theme-select").addEventListener("change", (e) => {
  applyTheme(e.target.value);
});

document.getElementById("nav-calendar").addEventListener("click", () => go("calendar"));
document.getElementById("nav-studio").addEventListener("click", () => go("studio"));

document.getElementById("to-envelope").addEventListener("click", () => {
  document.getElementById("envelope").classList.remove("open");
  go("envelope");
});

document.getElementById("open-note").addEventListener("click", () => {
  document.getElementById("envelope").classList.add("open");
  setTimeout(() => {
    chapterIndex = 0;
    renderChapter();
    go("story");
  }, 640);
});

document.getElementById("skip-to-letter-env").addEventListener("click", () => go("letter"));
document.getElementById("skip-to-letter").addEventListener("click", () => go("letter"));
document.getElementById("back-story").addEventListener("click", () => { renderChapter(); go("story"); });
document.getElementById("to-moodboard").addEventListener("click", () => go("moodboard"));
document.getElementById("replay").addEventListener("click", () => go("arrival"));
document.getElementById("cal-back").addEventListener("click", () => go("arrival"));
document.getElementById("studio-back").addEventListener("click", () => go("arrival"));
document.getElementById("mood-back").addEventListener("click", () => go("letter"));
document.getElementById("mood-to-studio").addEventListener("click", () => go("studio"));

document.getElementById("prev-chapter").addEventListener("click", () => {
  if (chapterIndex > 0) {
    chapterIndex--;
    renderChapter();
  } else {
    go("envelope");
  }
});

document.getElementById("next-chapter").addEventListener("click", () => {
  if (chapterIndex < chapters.length - 1) {
    chapterIndex++;
    renderChapter();
  } else {
    go("letter");
  }
});

// Touch swipe on memory card
let startX = 0;
const card = document.getElementById("memory-card");
card.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
card.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 48) {
    if (dx < 0) document.getElementById("next-chapter").click();
    else document.getElementById("prev-chapter").click();
  }
}, { passive: true });

// Memory Studio Form (Add new memory locally + Export JSON for GitHub)
document.getElementById("memory-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("mem-title").value.trim();
  const tag = document.getElementById("mem-tag").value.trim() || "New Memory";
  const text = document.getElementById("mem-text").value.trim();
  const fileInput = document.getElementById("mem-file");

  const saveEntry = (fileSrc) => {
    const newNum = String(chapters.length + 1).padStart(2, "0");
    const entry = {
      id: `ch-custom-${Date.now()}`,
      label: `Chapter ${newNum}`,
      tag,
      title,
      text,
      file: fileSrc || "IMG-20261225-WA0008.jpg",
      date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      angle: (Math.random() * 4 - 2).toFixed(1)
    };
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    saved.push(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    chapters.push(entry);
    e.target.reset();
    document.getElementById("studio-status").textContent = "Added to your story and mood board!";
  };

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = () => saveEntry(reader.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    saveEntry("");
  }
});

document.getElementById("export-json").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ chapters }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "memories.json";
  a.click();
});

initData();
