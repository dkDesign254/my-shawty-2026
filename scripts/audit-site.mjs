import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const errors = [];
const html = read("index.html");
const css = read("css/styles.css");
const app = read("js/app.js");
const schedule = read("data/schedule.js");
const memoryManifest = JSON.parse(read("data/memories.json"));
const scheduleContext = { window: {} };
vm.runInNewContext(schedule, scheduleContext);
const liveChapters = scheduleContext.window.HASINI_SCHEDULE.chapters || [];
const mirroredChapters = memoryManifest.chapters || [];
if (liveChapters.length !== 6) errors.push("The storybook must contain exactly six authored chapters.");
if (!app.includes('let chapters = [...baseChapters]') || !app.includes('let memories = baseChapters.map(chapter => ({ ...chapter, id: "photo-" + chapter.id, text: "" }))') || app.includes("chapters.push(visible)")) errors.push("Starter and user-added photographs must remain separate from the six authored chapters.");
if (!html.includes("id=\"memory-albums\"") || !html.includes("id=\"memory-highlights\"") || !html.includes("id=\"viewer-autoplay\"")) errors.push("Scrapbook albums, highlights or autoplay controls are missing.");
const fields = ["id", "label", "tag", "title", "text", "file", "date"];
if (liveChapters.length !== mirroredChapters.length || liveChapters.some((chapter, index) => fields.some((field) => chapter[field] !== mirroredChapters[index]?.[field]))) {
  errors.push("data/memories.json is out of sync with the live chapter data in data/schedule.js.");
}
for (const [file, source] of [["js/app.js", app], ["data/schedule.js", schedule]]) { try { new vm.Script(source, { filename: file }); } catch (error) { errors.push(file + ": " + error.message); } }
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const idSet = new Set(ids);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) errors.push("Duplicate HTML IDs: " + [...new Set(duplicates)].join(", "));
const jsIds = [...app.matchAll(/\$\(["\']([^"\']+)["\']\)/g)].map((match) => match[1]);
const missing = [...new Set(jsIds.filter((id) => !idSet.has(id)))];
if (missing.length) errors.push("JavaScript references missing HTML IDs: " + missing.join(", "));
const destinations = [...html.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
for (const destination of new Set(destinations)) if (!idSet.has("panel-" + destination)) errors.push("Navigation destination has no panel: " + destination);
const localAssets = [...html.matchAll(/(?:src|data-fallback)="(\.\/[^"]+)"/g)].map((match) => match[1]);
for (const asset of new Set(localAssets)) if (!fs.existsSync(path.join(root, asset.replace(/^\.\//, "")))) errors.push("HTML references missing local asset: " + asset);
if (!html.includes("santa-reindeer-cutout.webp")) errors.push("Transparent sleigh cut-out is not wired into the landing page.");
if (!html.includes("beautiful-snowman-winter-landscape.webp")) errors.push("Optimised village image is not wired into the landing page.");
if (!app.includes("file.startsWith(\"blob:\")")) errors.push("Image loader does not recognise browser blob URLs.");
if (!app.includes("async function restoreStoredPhotos()") || !app.includes("restoreStoredPhotos();")) errors.push("Saved IndexedDB memories are not restored on startup.");
if (!app.includes("async function compressMemoryImage(file)")) errors.push("Memory upload image compression is missing.");
if (!html.includes("id=\"preface-contents\"") || !html.includes("id=\"chapter-contents-btn\"") || !html.includes("id=\"preface-back-btn\"")) errors.push("Storybook page navigation controls are incomplete.");
if (!html.includes("With love, Bear 🐻")) errors.push("The approved letter sign-off is missing.");
if (!css.includes("@media(max-width:700px)") || !css.includes("height:calc(100dvh - var(--header-h))")) errors.push("Mobile viewport layout checks are missing.");
if (css.includes("gcdn.picsart.com") || html.includes("gcdn.picsart.com")) errors.push("A third-party Picsart URL remains in the runtime markup or styles.");
if (!css.includes("@media(prefers-reduced-motion:reduce)")) errors.push("Reduced-motion CSS support is missing.");
if (errors.length) { console.error("SITE AUDIT FAILED"); for (const error of errors) console.error("- " + error); process.exit(1); }
console.log("SITE AUDIT PASSED");
console.log("IDs: " + ids.length + "; navigation destinations: " + new Set(destinations).size + "; local image references: " + new Set(localAssets).size + "; JS ID references: " + new Set(jsIds).size);
