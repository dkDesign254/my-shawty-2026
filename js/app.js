(() => {
  const schedule = window.HASINI_SCHEDULE || {};
  const events = schedule.events || [];
  const messageEntries = (window.HASINI_MESSAGES && window.HASINI_MESSAGES.entries) || {};
  let activeMessageId = "";
  const baseChapters = schedule.chapters || [];
  let chapters = [...baseChapters];
  // The six authored story chapters also seed the scrapbook as independent photo records.
  // Separate IDs keep photo viewing distinct from chapter navigation and prevent the album filter
  // from accidentally removing every starter media item.
  let memories = baseChapters.map(chapter => ({ ...chapter, id: "photo-" + chapter.id, text: "" }));
  let autoplayTimer = null;
  let chapterIdx = 0;
  let memoryIdx = 0;
  const originalMemoryBlobs = new Map();
  let seasonOverride = "auto";
  let timeOverride = "auto";
  let activeView = "landing";
  let toastTimer;
  let viewerReturnFocus = null;
  const $ = id => document.getElementById(id);
  const AUTH_FLAG = "hasini_studio_auth_v4";
  const CREDS_KEY = "hasini_studio_creds_v4";
  const EXTRA_MEM_KEY = "hasini_extra_memories_v4";
  const MEMORY_UPDATE_EVENT = "hasini:memories-updated";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const timezone = "Africa/Nairobi";

  function nairobiParts(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(date);
    return Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
  }
  function nairobiDate(parts) {
    return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour || 0, parts.minute || 0, parts.second || 0));
  }
  function resolvePhase(parts) {
    if (timeOverride !== "auto") return timeOverride;
    const h = parts.hour;
    if (h >= 5 && h < 8) return "dawn";
    if (h >= 8 && h < 16) return "day";
    if (h >= 16 && h < 19) return "golden";
    return "night";
  }
  function findEvent(id) { return events.find(event => event.id === id); }
  function resolveEvent(parts) {
    if (seasonOverride !== "auto") return findEvent(seasonOverride) || findEvent("holiday") || events[0];
    const m = parts.month, d = parts.day;
    if (m === 12 && d === 24) return findEvent("christmas-eve");
    if (m === 12 && d === 25) return findEvent("christmas");
    if (m === 12 && d === 26) return findEvent("boxing-day");
    if (m === 12 && d >= 27 && d <= 30) return findEvent("holiday");
    if (m === 12 && d === 31) return findEvent("new-years-eve");
    if (m === 1 && d === 1) return findEvent("new-year");
    if (m === 1 && d >= 2 && d <= 6) return findEvent("holiday");
    if (m === 2 && d === 14) return findEvent("valentines");
    if (m === 7 && d === 20) return findEvent("birthday");
    return findEvent("holiday") || events[0];
  }
  function nextMilestone(parts) {
    const now = nairobiDate(parts);
    return events.filter(event => event.milestone !== false).map(event => {
      const year = parts.year + ((event.month < parts.month || (event.month === parts.month && event.day <= parts.day)) ? 1 : 0);
      const target = new Date(Date.UTC(year, event.month - 1, event.day, event.hour || 0, event.minute || 0));
      return { event, diff: target - now };
    }).filter(item => item.diff > 0).sort((a, b) => a.diff - b.diff)[0] || null;
  }
  function formatTime(parts) {
    return new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  }
  function renderEventPhotoSet(message) {
    const stack = $("new-year-photo-stack");
    if (!stack) return;
    stack.replaceChildren();
    const positions = ["back", "middle", "front"];
    (message.photoSet || []).slice(0, 3).forEach((photo, index) => {
      const figure = document.createElement("figure");
      figure.className = "new-year-photo new-year-photo--" + positions[index];
      const image = new Image();
      image.alt = photo.alt || "A photograph from our memories";
      image.loading = index === 0 ? "eager" : "lazy";
      image.decoding = "async";
      loadImage(image, photo.file);
      const caption = document.createElement("figcaption");
      caption.textContent = photo.label || "A moment to keep";
      figure.append(image, caption);
      stack.appendChild(figure);
    });
    stack.hidden = !message.photoSet || message.photoSet.length === 0;
  }

  function renderMessage(messageId) {
    if (messageId === activeMessageId) return;
    const message = messageEntries[messageId];
    const body = $("letter-body");
    if (!message || !body) return;
    activeMessageId = messageId;
    renderEventPhotoSet(message);
    body.replaceChildren();
    const kicker = document.createElement("p");
    kicker.className = "letter-kicker";
    kicker.textContent = message.kicker || "A NOTE FROM ME TO YOU";
    const greeting = document.createElement("h2");
    greeting.className = "letter-greeting";
    greeting.textContent = message.greeting || "My Shawty,";
    body.append(kicker, greeting);
    const paragraphs = message.paragraphs || (message.note ? [message.note] : []);
    paragraphs.forEach(copy => {
      const paragraph = document.createElement("p");
      paragraph.textContent = copy;
      body.appendChild(paragraph);
    });
    const signature = document.createElement("div");
    signature.className = "signature";
    const closing = document.createElement("p");
    closing.textContent = message.closing || "";
    const signoff = document.createElement("span");
    signoff.textContent = message.signature || "With love, Bear 🐻";
    signature.append(closing, signoff);
    body.appendChild(signature);
    body.scrollTop = 0;
    $("panel-letter").dataset.messageCategory = message.category || "seasonal";
    $("panel-letter").dataset.messageId = messageId;
  }
  function renderLetter(event) {
    const messageId = (event.id === "new-years-eve" || event.id === "new-year")
      ? "new-year-2027"
      : event.id === "christmas" || event.id === "christmas-eve" || event.id === "boxing-day"
        ? "christmas-2026"
        : event.id === "valentines"
          ? "valentines-2027"
          : event.id === "birthday"
            ? "birthday-2027"
            : "new-year-2027";
    renderMessage(messageId);
  }

  function tickClock() {
    const parts = nairobiParts();
    const event = resolveEvent(parts);
    const phase = resolvePhase(parts);
    const clock = $("live-clock");
    if (clock) clock.textContent = formatTime(parts);
    $("live-date-label").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, weekday: "short", day: "numeric", month: "short" }).format(new Date());
    document.body.dataset.season = event.id;
    $("live-season-pill").textContent = event.badge || "Holiday season";
    $("wordmark-year").textContent = " / " + parts.year;
    document.title = "My Shawty · " + event.name + " · " + parts.year;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = ["new-years-eve", "new-year"].includes(event.id) ? "#172a60" : event.id === "valentines" ? "#9d1747" : event.id === "birthday" ? "#71308d" : "#087a48";
    $("home-edition").textContent = event.edition || "CHRISTMAS 2026 · NEW YEAR 2027";
    $("center-eyebrow").textContent = event.kicker || "A LITTLE HOLIDAY MAGIC";
    $("center-greeting").textContent = event.greeting || "My Shawty";
    $("center-sub").textContent = event.sub || "MY SHAWTY · HASINI🥵";
    $("hero-note").textContent = event.heroNote || "A little world, and a few moments I wanted to keep close.";
    $("hero-action-label").textContent = event.actionLabel || "Come a little closer";
    renderLetter(event);
    $("scene-time-label").textContent = phase === "night" ? "A little magic beneath the stars" : phase === "golden" ? "The village in its golden hour" : phase === "dawn" ? "A soft beginning to the day" : "A bright little winter day";
    const newYearSeason = event.id === "new-years-eve" || event.id === "new-year";
    const winterIds = ["christmas-eve", "christmas", "boxing-day", "holiday"];
    const winterSeason = !newYearSeason && (seasonOverride !== "auto"
      ? winterIds.includes(event.id)
      : ((parts.month === 12 && parts.day >= 24 && parts.day <= 30) || (parts.month === 1 && parts.day >= 2 && parts.day <= 6)));
    $("new-year-scene").hidden = !newYearSeason;
    $("snowman-note").hidden = !winterSeason;
    $("snow-canvas").style.opacity = winterSeason ? ".7" : "0";
    document.querySelector(".seasonal-art").hidden = !winterSeason;
    document.querySelector(".village-scene").hidden = !winterSeason;
    $("snowman-note").setAttribute("aria-label", winterSeason ? "Play with the snowman" : "A little winter visitor");
    $("scene-time-label").textContent = newYearSeason ? (event.id === "new-years-eve" ? "One last night of 2026" : "A bright beginning to 2027") : phase === "night" ? "A little magic beneath the stars" : phase === "golden" ? "The village in its golden hour" : phase === "dawn" ? "A soft beginning to the day" : "A bright little winter day";
    const next = nextMilestone(parts);
    if (next) {
      const seconds = Math.max(0, Math.floor(next.diff / 1000));
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor(seconds % 86400 / 3600);
      const mins = Math.floor(seconds % 3600 / 60);
      $("countdown-caption").textContent = "Until " + next.event.name;
      $("countdown-timer").textContent = days + "d · " + String(hours).padStart(2, "0") + "h · " + String(mins).padStart(2, "0") + "m";
    } else {
      $("countdown-caption").textContent = "A little moment at a time";
      $("countdown-timer").textContent = "Here with you";
    }
    if (window.HASINI_CANVAS) window.HASINI_CANVAS.setState(event.id, phase);
  }

  function showToast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }
  function imageSources(file) {
    if (!file) return [];
    if (file.startsWith("data:") || file.startsWith("http") || file.startsWith("blob:")) return [file];
    return ["./assets/images/" + file, "./" + file, "https://raw.githubusercontent.com/dkDesign254/my-shawty-2026/main/" + file];
  }
  function loadImage(img, file) {
    const sources = imageSources(file);
    let index = 0;
    img.onerror = () => { index += 1; if (index < sources.length) img.src = sources[index]; };
    if (sources.length) img.src = sources[0];
  }
  function createChapterImage(chapter) {
    const img = new Image();
    img.alt = chapter.title || "A memory";
    img.decoding = "async";
    img.addEventListener("load", () => img.classList.add("is-ready"), { once: true });
    loadImage(img, chapter.file);
    return img;
  }
  function renderChapter() {
    const chapter = chapters[chapterIdx];
    if (!chapter) return;
    $("chapter-label").textContent = [chapter.label, chapter.tag].filter(Boolean).join(" · ");
    $("chapter-title").textContent = chapter.title || "A moment worth keeping";
    $("chapter-text").textContent = chapter.text || "";
    const media = $("chapter-media");
    media.replaceChildren(createChapterImage(chapter));
    const progress = $("story-progress");
    progress.replaceChildren();
    chapters.forEach((item, index) => {
      const mark = document.createElement("span");
      if (index === chapterIdx) mark.className = "active";
      mark.setAttribute("aria-hidden", "true");
      progress.appendChild(mark);
    });
    $("prev-chapter").textContent = chapterIdx === 0 ? "Home" : "Previous";
    $("next-chapter").innerHTML = chapterIdx === chapters.length - 1
      ? 'Read your letter <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
      : 'Next chapter <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  }
  async function photoCaptureDate(file) {
    const filenameDate = file.name.match(/(?:IMG[-_])?(20\d{2})(\d{2})(\d{2})/i);
    const fallback = filenameDate
      ? new Date(Number(filenameDate[1]), Number(filenameDate[2]) - 1, Number(filenameDate[3]))
      : new Date(file.lastModified || Date.now());
    if (!/jpe?g/i.test(file.type || file.name)) return fallback;
    try {
      const buffer = await file.slice(0, 262144).arrayBuffer();
      const view = new DataView(buffer);
      if (view.getUint16(0) !== 0xffd8) return fallback;
      const ascii = (start, length) => Array.from(new Uint8Array(buffer, start, length), n => String.fromCharCode(n)).join("");
      let offset = 2;
      while (offset + 4 < view.byteLength) {
        if (view.getUint8(offset) !== 0xff) break;
        const marker = view.getUint8(offset + 1);
        const length = view.getUint16(offset + 2);
        if (marker === 0xe1 && ascii(offset + 4, 6) === "Exif\\0\\0") {
          const tiff = offset + 10;
          const little = ascii(tiff, 2) === "II";
          const u16 = p => view.getUint16(p, little);
          const u32 = p => view.getUint32(p, little);
          const ifd0 = tiff + u32(tiff + 4);
          const count = u16(ifd0);
          let exifOffset = 0;
          for (let i = 0; i < count; i++) {
            const entry = ifd0 + 2 + i * 12;
            if (u16(entry) === 0x8769) exifOffset = tiff + u32(entry + 8);
            if (u16(entry) === 0x0132) {
              const valueOffset = tiff + u32(entry + 8);
              const value = ascii(valueOffset, 19);
              if (/^20\d{2}:/.test(value)) {
                const d = new Date(value.replace(/^([0-9]{4}):([0-9]{2}):([0-9]{2})/, "$1-$2-$3").replace(" ", "T"));
                if (!Number.isNaN(d.getTime())) return d;
              }
            }
          }
          if (exifOffset) {
            const entries = u16(exifOffset);
            for (let i = 0; i < entries; i++) {
              const entry = exifOffset + 2 + i * 12;
              if (u16(entry) === 0x9003 || u16(entry) === 0x9004) {
                const valueOffset = tiff + u32(entry + 8);
                const value = ascii(valueOffset, 19);
                const d = new Date(value.replace(/^([0-9]{4}):([0-9]{2}):([0-9]{2})/, "$1-$2-$3").replace(" ", "T"));
                if (!Number.isNaN(d.getTime())) return d;
              }
            }
          }
          break;
        }
        if (length < 2) break;
        offset += 2 + length;
      }
    } catch {}
    return fallback;
  }

  const MEMORY_DB = "hasini-memory-v1";
  function openMemoryDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("This browser does not support local photo storage."));
      const request = indexedDB.open(MEMORY_DB, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open photo storage."));
    });
  }
  async function storePhotoRecords(records) {
    const db = await openMemoryDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("photos", "readwrite");
      const store = tx.objectStore("photos");
      records.forEach(record => store.put(record));
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { db.close(); reject(tx.error || new Error("Could not save the photos.")); };
      tx.onabort = () => { db.close(); reject(tx.error || new Error("Photo saving was interrupted.")); };
    });
  }
  async function readStoredPhotos() {
    const db = await openMemoryDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("photos", "readonly");
      const request = tx.objectStore("photos").getAll();
      request.onsuccess = () => {
        db.close();
        resolve((request.result || []).sort((x,y) => x.createdAt-y.createdAt).map(item => ({
          ...item.memory,
          file: URL.createObjectURL(item.blob)
        })));
      };
      request.onerror = () => { db.close(); reject(request.error || new Error("Could not read saved photos.")); };
    });
  }
  async function getStoredPhotoRecord(id) {
    const db = await openMemoryDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("photos", "readonly");
      const request = tx.objectStore("photos").get(id);
      request.onsuccess = () => { db.close(); resolve(request.result || null); };
      request.onerror = () => { db.close(); reject(request.error || new Error("Could not retrieve the original photograph.")); };
    });
  }
  async function compressMemoryImage(file) {
    const maxEdge = 1920;
    const quality = 0.82;
    let bitmap;
    try {
      if ("createImageBitmap" in window) bitmap = await createImageBitmap(file);
      else {
        const url = URL.createObjectURL(file);
        try {
          bitmap = await new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error("This photo format could not be opened. Try a JPEG or PNG."));
            image.src = url;
          });
        } finally { URL.revokeObjectURL(url); }
      }
      const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("Photo processing is unavailable in this browser.");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error("This photo could not be compressed.")), "image/webp", quality);
      });
      return { blob, width: canvas.width, height: canvas.height, originalBytes: file.size };
    } finally {
      if (bitmap && typeof bitmap.close === "function") bitmap.close();
    }
  }

  function describeMemoryMoment(taken, index, filename) {
    const month = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: timezone }).format(taken);
    const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: timezone }).format(taken);
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: timezone }).format(taken));
    const part = hour < 11 ? "morning" : hour < 16 ? "afternoon" : hour < 19 ? "evening" : "night";
    const titles = ["A little moment to keep", "One for the memory book", "A day worth remembering", "A frame from our story", "A favourite little detail"];
    const cleanName = (filename || "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
    return {
      date,
      title: titles[index % titles.length],
      text: "A " + part + " moment, captured on " + date + ". Some memories deserve a place of their own.",
      sourceName: cleanName
    };
  }

  const MEMORY_API = "https://br-floral-sound-bgomqa6e-memoriesapi.compute.c-9.eu-central-1.aws.neon.tech";
  async function memoryApi(path, options = {}) {
    if (!window.MyShawtyAuth) throw new Error("Please sign in before using shared memories.");
    const token = await window.MyShawtyAuth.getToken();
    if (!token) throw new Error("Your private session has expired. Please sign in again.");
    const response = await fetch(MEMORY_API + path, {
      ...options,
      headers: { ...(options.headers || {}), Authorization: "Bearer " + token }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "The shared memories service is unavailable.");
    return data;
  }

  async function refreshCloudMemories() {
    try {
      const user = window.MyShawtyAuth ? await window.MyShawtyAuth.getUser().catch(() => null) : null;
      if (!user) return 0;
      const data = await memoryApi("/memories");
      const cloudItems = (data.memories || []).map(item => {
        const captured = item.captured_at ? new Date(item.captured_at) : new Date(item.created_at);
        const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: timezone }).format(captured);
        return {
          id: "cloud-" + item.id, cloudId: item.id, label: "Memory", tag: date,
          title: item.caption || item.original_filename || "A little moment to keep",
          text: item.caption || "A moment from our shared scrapbook.",
          date, takenAt: captured.getTime(), createdAt: Date.parse(item.created_at) || Date.now(),
          file: item.url, width: item.width || 0, height: item.height || 0,
          originalName: item.original_filename, cloud: true
        };
      });
      const local = memories.filter(item => !item.cloud && !String(item.id).startsWith("cloud-"));
      memories = [...baseChapters, ...local, ...cloudItems];
      memories.sort((a,b) => memoryTimestamp(b) - memoryTimestamp(a));
      if (activeView === "moodboard") renderMoodboard();
      if (activeView === "archive") renderArchive();
      return cloudItems.length;
    } catch (error) {
      console.warn("Shared memories could not be refreshed:", error);
      if (activeView === "moodboard") {
        const status = $("memory-sync-status");
        if (status) status.textContent = "Cloud sync is unavailable right now. Photos saved on this device remain available.";
      }
      return 0;
    }
  }

  async function savePhotoFiles(files) {
    if (!files.length) return false;
    const button = $("add-memory-btn");
    const originalLabel = button ? button.textContent : "";
    if (button) { button.disabled = true; button.textContent = "Preparing your photos…"; }
    const saved = [];
    const failures = [];
    try {
      const existing = new Set(memories.map(item => item.id));
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        try {
          const isVideo = file.type.startsWith("video/");
          if (!file.type.startsWith("image/") && !isVideo) throw new Error("Choose an image or video file.");
          if (isVideo && file.size > 250 * 1024 * 1024) throw new Error("Videos must be 250 MB or smaller.");
          const taken = await photoCaptureDate(file);
          const meta = describeMemoryMoment(taken, memories.length + index, file.name);
          const processed = isVideo ? { blob:file, width:0, height:0, originalBytes:file.size } : await compressMemoryImage(file);
          let id = "memory-" + Date.now() + "-" + index + "-" + Math.random().toString(36).slice(2, 7);
          // Local-first by design: photo saving never depends on authentication or cloud availability.
          const memory = {
            id, cloudId: null, cloud: false, mediaType: isVideo ? "video" : "image", label: isVideo ? "Video" : "Photo", tag: meta.date, title: meta.title, text: meta.text,
            date: meta.date, takenAt: taken.getTime(), createdAt: Date.now(), file: "", width: processed.width,
            height: processed.height, originalName: file.name, originalBytes: processed.originalBytes
          };
          // Keep the full-resolution original alongside the lightweight gallery preview.
          await storePhotoRecords([{ id, memory, blob: processed.blob, originalBlob: file, createdAt: Date.now() }]);
          originalMemoryBlobs.set(id, { blob: file, isOriginal: true });
          const visible = { ...memory, file: URL.createObjectURL(processed.blob) };
          if (!existing.has(id)) { memories.push(visible); existing.add(id); }
          saved.push(visible);
          if (button) button.textContent = "Added " + saved.length + " of " + files.length + "…";
        } catch (error) {
          failures.push((file.name || "Photo") + ": " + (error && error.message ? error.message : "could not be saved"));
        }
      }
      if (saved.length) {
        memories.sort((a,b) => memoryTimestamp(b) - memoryTimestamp(a));
        window.dispatchEvent(new CustomEvent(MEMORY_UPDATE_EVENT, { detail: { count: saved.length } }));
        if (activeView === "moodboard") renderMoodboard();
        if (activeView === "archive") renderArchive();
        if (activeView === "story" && bookStage === "chapters") renderChapter();
        const message = saved.length + (saved.length === 1 ? " memory added to this device." : " memories added to this device.");
        const syncStatus = $("memory-sync-status");
        if (syncStatus) syncStatus.textContent = "Saved here. No sign-in needed; your photos and videos are organised by capture date and stay in this browser profile.";
        showToast(failures.length ? message + " " + failures.length + " could not be added." : message);
      }
      if (failures.length) console.warn("Some memory photos could not be saved:", failures);
      if (!saved.length && failures.length) showToast(failures[0]);
      return saved.length > 0;
    } catch (error) {
      console.error("Memory upload failed:", error);
      showToast(error && error.message ? error.message : "Photos could not be saved. Check available storage and try again.");
      return false;
    } finally {
      if (button) { button.disabled = false; button.textContent = originalLabel || "＋ Add memories"; }
    }
  }

  async function restoreStoredPhotos() {
    try {
      const stored = await readStoredPhotos();
      const existing = new Set(memories.map(item => item.id));
      const restored = stored.filter(item => !existing.has(item.id));
      if (restored.length) memories = memories.concat(restored);
      memories.sort((a,b) => memoryTimestamp(b) - memoryTimestamp(a));
      if (restored.length && activeView === "moodboard") renderMoodboard();
      if (restored.length && activeView === "archive") renderArchive();
      return restored.length;
    } catch (error) {
      console.error("Could not restore saved memory photos:", error);
      return 0;
    }
  }

  function memoryTimestamp(memory) { const parsed=Date.parse(memory.date||memory.tag||""); return Number(memory.takenAt)||Number(memory.createdAt)||(Number.isFinite(parsed)?parsed:0); }
  function memoryAlbumLabel(memory) { return new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:timezone}).format(new Date(memoryTimestamp(memory)||Date.now())); }
  function stopAutoplay(){if(autoplayTimer)clearInterval(autoplayTimer);autoplayTimer=null;const b=$("viewer-autoplay");if(b){b.textContent="Play reel";b.setAttribute("aria-pressed","false");}}
  function toggleAutoplay(){if(autoplayTimer){stopAutoplay();return;}if(memories.length<2){showToast("Add another photo to play the reel.");return;}const b=$("viewer-autoplay");b.textContent="Pause reel";b.setAttribute("aria-pressed","true");autoplayTimer=setInterval(()=>{memoryIdx=(memoryIdx+1)%memories.length;renderMemoryViewer();},3200);}
  function renderMoodboard() {
    const grid=$("mood-grid"), albums=$("memory-albums"), highlights=$("memory-highlights");
    const hasExistingAlbums = !!albums.querySelector(".memory-album");
    const expandedMonths = new Set([...albums.querySelectorAll(".memory-album")].filter(section => section.querySelector(".album-heading")?.getAttribute("aria-expanded") === "true").map(section => section.querySelector(".album-title")?.textContent).filter(Boolean));
    grid.replaceChildren();albums.replaceChildren();highlights.replaceChildren();
    const allSorted=[...memories].sort((a,b)=>memoryTimestamp(b)-memoryTimestamp(a));
    const sorted=allSorted.filter(memory=>!baseChapters.some(chapter=>chapter.id===memory.id));
    const kicker=document.createElement("p");kicker.className="eyebrow-small";kicker.textContent="RECENT HIGHLIGHTS";highlights.appendChild(kicker);
    const reel=document.createElement("div");reel.className="highlight-reel";
    sorted.slice(0,12).forEach((memory,index)=>{const b=document.createElement("button");b.type="button";b.className="highlight-thumb";const im=memory.mediaType==="video"?document.createElement("video"):new Image();im.alt="";im.loading=index<5?"eager":"lazy";im.decoding="async";if(memory.mediaType==="video"){im.muted=true;im.playsInline=true;im.preload="metadata";im.src=memory.file;}else loadImage(im,memory.file);b.appendChild(im);b.addEventListener("click",()=>openMemory(allSorted.findIndex(x=>x.id===memory.id),b));reel.appendChild(b);});highlights.appendChild(reel);
    const groups=new Map();sorted.forEach(m=>{const k=memoryAlbumLabel(m);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m);});
    [...groups.entries()].forEach(([month,items],i)=>{
      const section=document.createElement("section");section.className="memory-album";
      const header=document.createElement("div");header.className="album-header";
      const toggle=document.createElement("button");toggle.type="button";toggle.className="album-heading";toggle.setAttribute("aria-controls","album-content-"+i);
      const title=document.createElement("span");title.className="album-title";title.textContent=month;
      const count=document.createElement("span");count.className="album-count";count.textContent=items.length+(items.length===1?" item":" items");
      const isOpen = hasExistingAlbums ? expandedMonths.has(month) : i === 0;
      toggle.setAttribute("aria-expanded",String(isOpen));
      const mark=document.createElement("span");mark.className="album-chevron";mark.setAttribute("aria-hidden","true");mark.innerHTML=isOpen?'<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
      toggle.append(title,count,mark);
      const add=document.createElement("button");add.type="button";add.className="album-add";add.setAttribute("aria-label","Add photos to "+month);add.title="Add photos to "+month;
      add.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h3l1.5-2h7l1.5 2h3A1.5 1.5 0 0 1 21.5 10v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z"/><circle cx="12" cy="13.5" r="3.2"/><path d="M18 3.5v5m-2.5-2.5h5"/></svg><span>Add</span>';
      const picker=document.createElement("input");picker.type="file";picker.accept="image/*";picker.multiple=true;picker.className="visually-hidden-file";picker.setAttribute("aria-label","Choose photos for "+month);
      add.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();picker.click();});
      picker.addEventListener("change",()=>{const chosen=[...picker.files];picker.value="";if(chosen.length)savePhotoFiles(chosen);});
      const content=document.createElement("div");content.className="album-content";content.id="album-content-"+i;content.hidden=!isOpen;
      toggle.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();const open=content.hidden;content.hidden=!open;toggle.setAttribute("aria-expanded",String(open));mark.innerHTML=open?'<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';});
      items.forEach(m=>{const idx=allSorted.findIndex(x=>x.id===m.id);const tile=document.createElement("button");tile.type="button";tile.className="mood-tile";const img=m.mediaType==="video"?document.createElement("video"):new Image();img.alt="";img.loading=i===0?"eager":"lazy";img.decoding="async";img.style.objectPosition=m.focus||"50% 34%";if(m.mediaType==="video"){img.muted=true;img.playsInline=true;img.preload="metadata";img.src=m.file;}else loadImage(img,m.file);const cap=document.createElement("span");cap.className="memory-tile-caption";const name=document.createElement("strong");name.textContent=m.title||"A little moment";const date=document.createElement("small");date.textContent=m.date||month;cap.append(name,date);tile.append(img,cap);tile.addEventListener("click",()=>openMemory(idx,tile));content.appendChild(tile);});
      header.append(toggle,add,picker);section.append(header,content);albums.appendChild(section);
    });
    if(!sorted.length){const empty=document.createElement("p");empty.className="memory-empty";empty.textContent="The first page of our scrapbook is waiting for a photograph.";albums.appendChild(empty);}grid.hidden=true;
  }
  function renderMemoryViewer() {
    const chapter = memories[memoryIdx];
    if (!chapter) return;
    $("viewer-chapter").hidden=!baseChapters.some(item=>item.id===chapter.id);
    const downloadButton = $("viewer-download");
    const canExport = !chapter.cloud && !baseChapters.some(item => item.id === chapter.id);
    downloadButton.hidden = !canExport;
    if (canExport) {
      const cached = originalMemoryBlobs.get(chapter.id);
      downloadButton.disabled = !cached;
      downloadButton.textContent = cached ? (cached.isOriginal ? "Save original" : "Save photo") : "Preparing photo…";
      if (!cached) {
        getStoredPhotoRecord(chapter.id).then(record => {
          if (memories[memoryIdx]?.id !== chapter.id || !record) return;
          const original = record.originalBlob || record.blob;
          if (!original) return;
          const item = { blob: original, isOriginal: !!record.originalBlob };
          originalMemoryBlobs.set(chapter.id, item);
          downloadButton.disabled = false;
          downloadButton.textContent = item.isOriginal ? "Save original" : "Save photo";
        }).catch(error => {
          console.warn("Could not prepare the memory export:", error);
          if (memories[memoryIdx]?.id === chapter.id) downloadButton.textContent = "Media unavailable";
        });
      }
    }
    $("viewer-index").textContent = "MEMORY " + String(memoryIdx + 1).padStart(2, "0") + " / " + String(memories.length).padStart(2, "0");
    $("viewer-tag").textContent = [chapter.date, chapter.tag].filter(Boolean).join(" · ");
    $("viewer-title").textContent = chapter.title || "A moment worth keeping";
    $("viewer-text").textContent = chapter.text || "";
    const img = $("viewer-image");
    const video = $("viewer-video");
    if (video) { video.pause(); video.hidden = chapter.mediaType !== "video"; video.removeAttribute("src"); video.load(); }
    img.hidden = chapter.mediaType === "video";
    img.classList.remove("is-ready");
    img.alt = chapter.title || "A memory";
    img.onload = () => img.classList.add("is-ready");
    if (chapter.mediaType === "video" && video) video.src = chapter.file; else loadImage(img, chapter.file);
    $("viewer-prev").disabled = memoryIdx === 0;
    $("viewer-next").disabled = memoryIdx === memories.length - 1;
    $("viewer-prev").style.opacity = memoryIdx === 0 ? ".35" : "1";
    $("viewer-next").style.opacity = memoryIdx === memories.length - 1 ? ".35" : "1";
  }
  function downloadMemoryOriginal() {
    const selected = memories[memoryIdx];
    if (!selected || selected.cloud || baseChapters.some(item => item.id === selected.id)) return;
    const cached = originalMemoryBlobs.get(selected.id);
    if (!cached?.blob) {
      showToast("Preparing the original file. Please try again in a moment.");
      return;
    }
    const url = URL.createObjectURL(cached.blob);
    const link = document.createElement("a");
    link.href = url;
    const fallbackName = (selected.originalName || "my-shawty-memory").replace(/\.[^.]+$/, "") + ".webp";
    link.download = cached.isOriginal ? (selected.originalName || "my-shawty-memory") : fallbackName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(cached.isOriginal ? "Original media ready to save." : "Saved the available compressed photograph.");
  }

  function openMemory(index, returnFocus) {
    stopAutoplay();
    memoryIdx = index;
    viewerReturnFocus = returnFocus || document.activeElement;
    renderMemoryViewer();
    const viewer = $("memory-viewer");
    viewer.classList.add("open");
    viewer.setAttribute("aria-hidden", "false");
    document.body.classList.add("viewer-open");
    $("viewer-close").focus();
  }
  function closeMemory() {
    stopAutoplay();
    const media = $("viewer-video");
    if (media) { media.pause(); media.removeAttribute("src"); media.load(); }
    const viewer = $("memory-viewer");
    viewer.classList.remove("open");
    viewer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("viewer-open");
    if (viewerReturnFocus && viewerReturnFocus.isConnected) viewerReturnFocus.focus();
  }
  function changeMemory(direction) {
    const next = memoryIdx + direction;
    if (next < 0 || next >= memories.length) return;
    memoryIdx = next;
    renderMemoryViewer();
  }
  let archiveFilter = "all";
  let archiveQuery = "";
  function renderArchive() {
    const root = $("archive-results");
    if (!root) return;
    root.replaceChildren();
    const addSection = (label, type, items, renderItem) => {
      if (!items.length || (archiveFilter !== "all" && archiveFilter !== type)) return;
      const section = document.createElement("section");
      section.className = "archive-group";
      section.dataset.archiveGroup = type;
      const heading = document.createElement("h3");
      heading.className = "archive-group-title";
      heading.textContent = label;
      section.appendChild(heading);
      const grid = document.createElement("div");
      grid.className = "archive-card-grid";
      items.forEach(item => {
        const card = renderItem(item);
        const haystack = (card.dataset.search || "").toLowerCase();
        if (!archiveQuery || haystack.includes(archiveQuery)) grid.appendChild(card);
      });
      if (grid.children.length) { section.appendChild(grid); root.appendChild(section); }
    };
    const eventsList = (window.HASINI_MESSAGES?.eventArchive || []).slice().sort((a,b) => new Date(b.date) - new Date(a.date));
    addSection("Celebrations & experiences", "events", eventsList, record => {
      const card = document.createElement("article");
      card.className = "archive-card archive-event-card";
      card.dataset.search = [record.title,record.date,record.summary].join(" ");
      const date = document.createElement("small"); date.className = "archive-card-date"; date.textContent = record.date;
      const title = document.createElement("h4"); title.textContent = record.title;
      const summary = document.createElement("p"); summary.textContent = record.summary || "A moment from our story, kept here to revisit.";
      const status = document.createElement("span"); status.className = "archive-card-status"; status.textContent = record.status === "archived" ? "PRESERVED EXPERIENCE" : "PUBLISHED EXPERIENCE";
      const actions = document.createElement("div"); actions.className = "archive-card-actions";
      const revisit = document.createElement("button"); revisit.type = "button"; revisit.className = "archive-card-primary"; revisit.textContent = "Revisit experience";
      revisit.addEventListener("click", () => { seasonOverride = record.eventId; $("season-override").value = record.eventId; tickClock(); showView("landing"); });
      const read = document.createElement("button"); read.type = "button"; read.className = "archive-card-secondary"; read.textContent = "Read its letter";
      read.addEventListener("click", () => { renderMessage(record.messageId); showView("letter"); });
      actions.append(revisit,read); card.append(date,title,summary,status,actions); return card;
    });
    const messageList = Object.entries(messageEntries).filter(([,m]) => ["archive","published"].includes(m.status) && (m.paragraphs?.length || m.closing));
    addSection("Letters & messages", "letters", messageList, ([id,message]) => {
      const card = document.createElement("article"); card.className = "archive-card archive-letter-card";
      card.dataset.search = [message.title,message.kicker,message.greeting,message.date,(message.paragraphs||[]).join(" "),message.closing].join(" ");
      const date = document.createElement("small"); date.className = "archive-card-date"; date.textContent = message.date || "A note to keep";
      const title = document.createElement("h4"); title.textContent = message.title || (id === "christmas-2026" ? "Christmas letter" : id === "new-year-2027" ? "New Year letter" : "A personal note");
      const excerpt = document.createElement("p"); excerpt.textContent = (message.paragraphs || [message.note || "A message saved in our collection."])[0].slice(0,190) + ((message.paragraphs?.[0] || message.note || "").length > 190 ? "…" : "");
      const status = document.createElement("span"); status.className = "archive-card-status"; status.textContent = message.status === "archive" ? "ARCHIVED NOTE" : "PUBLISHED NOTE";
      const open = document.createElement("button"); open.type = "button"; open.className = "archive-card-primary"; open.textContent = "Open full message";
      open.addEventListener("click", () => { renderMessage(id); showView("letter"); });
      card.append(date,title,excerpt,status,open);
      if (message.photoSet?.length) {
        const count = document.createElement("small"); count.className = "archive-media-count"; count.textContent = message.photoSet.length + " photographs attached to this note"; card.appendChild(count);
      }
      return card;
    });
    const savedMedia = [...memories].sort((a,b) => memoryTimestamp(b)-memoryTimestamp(a)).map(memory => ({kind:"memory",memory}));
    Object.entries(messageEntries).forEach(([messageId,message]) => (message.photoSet || []).forEach(photo => savedMedia.push({
      kind:"message-photo", messageId, photo, title:photo.label || "Event photograph", date:message.date || "Saved with a letter"
    })));
    addSection("Photos, videos & saved memories", "media", savedMedia, item => {
      const memory = item.memory;
      const photo = item.photo;
      const card = document.createElement("button"); card.type = "button"; card.className = "archive-card archive-media-card";
      card.dataset.search = item.kind === "memory"
        ? [memory.title,memory.date,memory.tag,memory.text,memory.originalName].join(" ")
        : [item.title,item.date,item.messageId,photo.alt,photo.label].join(" ");
      let img;
      if (item.kind === "memory" && memory.mediaType === "video") { img = document.createElement("video"); img.muted = true; img.playsInline = true; img.preload = "metadata"; img.src = memory.file; }
      else { img = new Image(); img.alt = item.kind === "memory" ? (memory.title || "A saved memory") : (photo.alt || item.title); img.loading = "lazy"; img.decoding = "async"; loadImage(img,item.kind === "memory" ? memory.file : photo.file); }
      const meta = document.createElement("div"); meta.className = "archive-media-copy";
      const title = document.createElement("strong"); title.textContent = item.kind === "memory" ? (memory.title || "A moment worth keeping") : item.title;
      const date = document.createElement("small"); date.textContent = item.kind === "memory" ? (memory.date || memory.tag || "Date not recorded") : item.date;
      meta.append(title,date); card.append(img,meta);
      card.addEventListener("click", () => {
        if (item.kind === "memory") openMemory(memories.findIndex(entry => entry.id === memory.id),card);
        else { renderMessage(item.messageId); showView("letter"); }
      });
      return card;
    });
    if (!root.children.length) {
      const empty = document.createElement("p"); empty.className = "archive-empty";
      empty.textContent = archiveQuery ? "No saved items match that search. Try another word or clear the search." : "Nothing is filed in this section yet. As memories are added, they will appear here.";
      root.appendChild(empty);
    }
  }

  function renderSchedule() {
    const list = $("schedule-list");
    const archive = (window.HASINI_MESSAGES && window.HASINI_MESSAGES.eventArchive) || [];
    list.replaceChildren();

    const archiveHeading = document.createElement("p");
    archiveHeading.className = "archive-section-label";
    archiveHeading.textContent = "KEPT IN OUR STORY";
    list.appendChild(archiveHeading);

    archive.forEach(record => {
      const row = document.createElement("article");
      row.className = "archive-row";
      const copy = document.createElement("div");
      copy.className = "archive-row-copy";
      const title = document.createElement("strong");
      title.textContent = record.title;
      const date = document.createElement("small");
      date.textContent = record.date;
      const summary = document.createElement("p");
      summary.textContent = record.summary || "A moment from our story, kept here to revisit.";
      const state = document.createElement("span");
      state.className = "archive-state";
      state.textContent = record.status === "archived" ? "ARCHIVED" : "IN THE COLLECTION";
      copy.append(title, date, summary, state);
      const visit = document.createElement("button");
      visit.type = "button";
      visit.className = "archive-visit";
      visit.textContent = "Revisit";
      visit.addEventListener("click", () => {
        seasonOverride = record.eventId;
        $("season-override").value = record.eventId;
        tickClock();
        showView("landing");
      });
      row.append(copy, visit);
      list.appendChild(row);
    });

    const upcoming = events.filter(event => !archive.some(record => record.eventId === event.id)
      && ["valentines", "birthday"].includes(event.id));
    if (upcoming.length) {
      const heading = document.createElement("p");
      heading.className = "archive-section-label archive-section-label--upcoming";
      heading.textContent = "STILL TO COME";
      list.appendChild(heading);
      const today = nairobiParts();
      upcoming.forEach(event => {
        const row = document.createElement("article");
        row.className = "archive-row archive-row--upcoming";
        const copy = document.createElement("div");
        copy.className = "archive-row-copy";
        const title = document.createElement("strong");
        title.textContent = event.name;
        const date = document.createElement("small");
        date.textContent = event.dateLabel || (event.month + "/" + event.day);
        const summary = document.createElement("p");
        const message = messageEntries[event.id === "valentines" ? "valentines-2027" : "birthday-2027"];
        summary.textContent = message?.note || "A new page waiting to be written.";
        const state = document.createElement("span");
        state.className = "archive-state";
        state.textContent = "PLANNED";
        copy.append(title, date, summary, state);
        const label = document.createElement("span");
        label.className = "archive-coming";
        label.textContent = "Coming up";
        row.append(copy, label);
        list.appendChild(row);
      });
    }
  }
  function closeDrawer(restore = true) {
    const drawer = $("drawer");
    drawer.classList.remove("open");
    drawer.setAttribute("inert", "");
    drawer.style.transform = "translate3d(105%,0,0)";
    drawer.style.visibility = "hidden";
    drawer.style.pointerEvents = "none";
    const backdrop = $("drawer-backdrop");
    backdrop.classList.remove("open");
    backdrop.style.opacity = "0";
    backdrop.style.visibility = "hidden";
    backdrop.style.pointerEvents = "none";
    document.body.classList.remove("drawer-open");
    drawer.setAttribute("aria-hidden", "true");
    $("menu-btn").setAttribute("aria-expanded", "false");
    if (restore && drawerReturnFocus && drawerReturnFocus.isConnected) drawerReturnFocus.focus();
  }
  let drawerReturnFocus = null;
  function openDrawer() {
    drawerReturnFocus = document.activeElement;
    const drawer = $("drawer");
    drawer.classList.add("open");
    drawer.removeAttribute("inert");
    drawer.style.transform = "translate3d(0,0,0)";
    drawer.style.visibility = "visible";
    drawer.style.pointerEvents = "auto";
    const backdrop = $("drawer-backdrop");
    backdrop.classList.add("open");
    backdrop.style.visibility = "visible";
    backdrop.style.opacity = "1";
    backdrop.style.pointerEvents = "auto";
    document.body.classList.add("drawer-open");
    drawer.setAttribute("aria-hidden", "false");
    $("menu-btn").setAttribute("aria-expanded", "true");
    drawer.querySelector("button,select").focus();
  }
  let bookStage = "cover";
  function animatePageTurn(element, className = "is-turning") {
    if (!element || reduceMotion.matches) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    window.setTimeout(() => element.classList.remove(className), 760);
  }
  function renderPrefaceContents() {
    const list = $("preface-contents");
    if (!list) return;
    list.replaceChildren();
    chapters.forEach((chapter, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(index + 1).padStart(2, "0") + "  " + (chapter.title || "A moment worth keeping");
      button.addEventListener("click", () => {
        chapterIdx = index;
        setBookStage("chapters");
      });
      item.appendChild(button);
      list.appendChild(item);
    });
  }
  function setBookStage(stage) {
    bookStage = stage;
    const cover = $("book-cover-stage");
    const layout = $("story-layout");
    const actions = document.querySelector(".story-shell .view-actions");
    if (cover) cover.hidden = stage === "chapters";
    if (layout) layout.hidden = stage !== "chapters";
    if (actions) actions.hidden = stage !== "chapters";
    const preface = $("book-preface");
    const bookCover = $("book-cover");
    if (preface) preface.hidden = stage !== "preface";
    if (bookCover) bookCover.hidden = stage !== "cover";
    if (stage === "preface") {
      renderPrefaceContents();
      animatePageTurn(cover);
    }
    if (stage === "chapters") {
      renderChapter();
      animatePageTurn(layout, "page-arrive");
    }
    if (stage === "cover") animatePageTurn(cover);
  }
  function showView(name) {
    let target = name;
    if (name === "studio" && sessionStorage.getItem(AUTH_FLAG) !== "ok") target = "studio-auth";
    const panel = $("panel-" + target);
    if (!panel) return;
    closeDrawer(false);
    document.querySelectorAll(".view").forEach(view => {
      view.classList.remove("active");
      view.setAttribute("aria-hidden", "true");
      view.inert = true;
    });
    panel.inert = false;
    panel.setAttribute("aria-hidden", "false");
    panel.classList.add("active");
    activeView = target;
    document.body.dataset.view = target;
    document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === target || (target === "letter" && button.dataset.view === "archive") || (target.startsWith("studio") && button.dataset.view === "moodboard")));
    if (target === "story") setBookStage(bookStage);
    if (target === "moodboard") { renderMoodboard(); if (window.MyShawtyAuth) refreshCloudMemories(); }
    if (target === "calendar") renderSchedule();
    if (target === "archive") { renderArchive(); if (window.MyShawtyAuth) refreshCloudMemories(); }
    if (target === "letter") $("panel-letter").querySelector(".letter-body").scrollTop = 0;
    const focus = panel.querySelector("h1,h2,button");
    if (focus) {
      if (!focus.hasAttribute("tabindex")) focus.setAttribute("tabindex", "-1");
      focus.focus({ preventScroll: true });
    }
  }
  function moveChapter(direction) {
    const next = chapterIdx + direction;
    if (next < 0) { showView("landing"); return; }
    if (next >= chapters.length) { showView("letter"); return; }
    const layout = $("story-layout");
    layout.classList.add("is-changing");
    setTimeout(() => {
      chapterIdx = next;
      renderChapter();
      requestAnimationFrame(() => layout.classList.remove("is-changing"));
    }, reduceMotion.matches ? 0 : 130);
  }

  // One delegated bubble-phase handler for every section navigation control.
  // Do not stop propagation: controls may have their own actions and accessibility behaviour.
  document.addEventListener("click", event => {
    const origin = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!origin) return;
    const menuTrigger = origin.closest("#menu-btn");
    if (menuTrigger) {
      event.preventDefault();
      if ($("drawer").classList.contains("open")) closeDrawer(false);
      else openDrawer();
      return;
    }
    const trigger = origin.closest("[data-view]");
    if (!trigger || trigger.disabled) return;
    const destination = trigger.getAttribute("data-view");
    if (!destination || !$("panel-" + destination)) return;
    event.preventDefault();
    showView(destination);
  }, true);

  $("archive-search").addEventListener("input", event => { archiveQuery = event.target.value.trim().toLowerCase(); renderArchive(); });
  document.querySelectorAll("[data-archive-filter]").forEach(button => button.addEventListener("click", () => {
    archiveFilter = button.dataset.archiveFilter;
    document.querySelectorAll("[data-archive-filter]").forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    renderArchive();
  }));

  $("unwrap-btn").addEventListener("click", () => {
    if (document.body.dataset.season === "new-years-eve" || document.body.dataset.season === "new-year") {
      showView("letter");
      return;
    }
    chapterIdx = 0;
    bookStage = "cover";
    showView("story");
  });
  $("book-open-btn").addEventListener("click", () => setBookStage("preface"));
  $("preface-back-btn").addEventListener("click", () => setBookStage("cover"));
  $("chapter-contents-btn").addEventListener("click", () => setBookStage("preface"));
  $("begin-chapters-btn").addEventListener("click", () => setBookStage("chapters"));
  $("add-memory-btn").addEventListener("click", () => $("quick-memory-files").click());
  $("quick-memory-files").addEventListener("change", event => {
    savePhotoFiles([...event.target.files]);
    event.target.value = "";
  });
  $("prev-chapter").addEventListener("click", () => moveChapter(-1));
  $("next-chapter").addEventListener("click", () => moveChapter(1));
  $("close-drawer").addEventListener("click", () => closeDrawer());
  $("drawer-backdrop").addEventListener("click", () => closeDrawer());
  $("season-override").addEventListener("change", event => { seasonOverride = event.target.value; tickClock(); });
  $("time-sim").addEventListener("change", event => { timeOverride = event.target.value; tickClock(); });
  $("viewer-close").addEventListener("click", closeMemory);
  $("viewer-backdrop").addEventListener("click", closeMemory);
  $("viewer-download").addEventListener("click", downloadMemoryOriginal);
  $("viewer-prev").addEventListener("click", () => changeMemory(-1));
  $("viewer-next").addEventListener("click", () => changeMemory(1));
  $("viewer-autoplay").addEventListener("click", toggleAutoplay);
  $("viewer-chapter").addEventListener("click", () => { const selected=memories[memoryIdx];const idx=baseChapters.findIndex(x=>x.id===selected?.id);if(idx<0)return;chapterIdx=idx;bookStage="chapters";closeMemory();showView("story"); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if ($("memory-viewer").classList.contains("open")) { closeMemory(); return; }
      if ($("drawer").classList.contains("open")) { closeDrawer(); return; }
    }
    if ($("drawer").classList.contains("open") && event.key === "Tab") {
      const focusables = [...$("drawer").querySelectorAll("button,select")];
      if (event.shiftKey && document.activeElement === focusables[0]) { event.preventDefault(); focusables.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === focusables.at(-1)) { event.preventDefault(); focusables[0].focus(); }
    }
    if ($("memory-viewer").classList.contains("open") && (event.key === "ArrowRight" || event.key === "ArrowLeft")) changeMemory(event.key === "ArrowRight" ? 1 : -1);
    if (activeView === "story" && (event.key === "ArrowRight" || event.key === "ArrowLeft")) moveChapter(event.key === "ArrowRight" ? 1 : -1);
  });

  let touchStart = null;
  $("story-layout").addEventListener("touchstart", event => {
    if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  $("story-layout").addEventListener("touchend", event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) moveChapter(dx < 0 ? 1 : -1);
  }, { passive: true });
  let viewerTouchStart = null;
  $("viewer-image").addEventListener("touchstart", event => {
    if (event.touches.length === 1) viewerTouchStart = event.touches[0].clientX;
  }, { passive: true });
  $("viewer-image").addEventListener("touchend", event => {
    if (viewerTouchStart === null) return;
    const dx = event.changedTouches[0].clientX - viewerTouchStart;
    viewerTouchStart = null;
    if (Math.abs(dx) > 55) changeMemory(dx < 0 ? 1 : -1);
  }, { passive: true });

  $("snowman-note").addEventListener("click", () => {
    const snowman = $("snowman-note");
    snowman.classList.remove("is-playing");
    void snowman.offsetWidth;
    snowman.classList.add("is-playing");
    const village = document.querySelector(".village-scene");
    village.classList.remove("is-playing");
    void village.offsetWidth;
    village.classList.add("is-playing");
    showToast("A little snow dance, just for you.");
    snowman.addEventListener("animationend", () => snowman.classList.remove("is-playing"), { once: true });
    village.addEventListener("animationend", () => village.classList.remove("is-playing"), { once: true });
  });

  const savedTheme = localStorage.getItem("my_shawty_theme_v2") || "light";
  document.body.dataset.theme = savedTheme;
  function updateThemeControl() {
    const dark = document.body.dataset.theme === "dark";
    $("mode-btn").setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    $("mode-btn").innerHTML = dark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.8 8.8 0 1 0 20.2 15.1Z"/></svg>';
  }
  $("mode-btn").addEventListener("click", () => {
    document.body.dataset.theme = document.body.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("my_shawty_theme_v2", document.body.dataset.theme);
    updateThemeControl();
  });
  updateThemeControl();


  window.addEventListener("my-shawty:session", () => {
    sessionStorage.setItem(AUTH_FLAG, "ok");
    refreshCloudMemories();
  });
  window.addEventListener("my-shawty:signed-out", () => showView("landing"));
  $("lock-studio").addEventListener("click", async () => {
    if (window.MyShawtyAuth) await window.MyShawtyAuth.signOut();
    else { sessionStorage.removeItem(AUTH_FLAG); showView("landing"); }
  });
  $("studio-form").addEventListener("submit", async event => {
    event.preventDefault();
    const files = [...$("mem-files").files];
    if (!files.length) { $("studio-msg").textContent = "Choose at least one photo."; return; }
    $("studio-msg").textContent = "Saving your photos…";
    const saved = await savePhotoFiles(files);
    if (saved) { event.target.reset(); $("studio-msg").textContent = "Your photos have been added to the memories."; }
    else $("studio-msg").textContent = "The photos were not saved. Please try again.";
  });

  document.querySelectorAll(".sleigh-art,.village-image").forEach(sleighImage => {
    sleighImage.addEventListener("error", () => {
      const fallback = sleighImage.dataset.fallback;
      if (fallback && !sleighImage.dataset.fallbackUsed) {
        sleighImage.dataset.fallbackUsed = "true";
        sleighImage.src = fallback;
      }
    });
  });
  restoreStoredPhotos();
  tickClock();
  setInterval(tickClock, 30000);
})();