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

for (const [file, source] of [["js/app.js", app], ["data/schedule.js", schedule]]) {
  try { new vm.Script(source, { filename: file }); }
  catch (error) { errors.push(`${file}: ${error.message}`); }
}

const ids = [...html.matchAll(/\\bid="([^"]+)"/g)].map((match) => match[1]);
const idSet = new Set(ids);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) errors.push(`Duplicate HTML IDs: ${[...new Set(duplicates)].join(", ")}`);

const jsIds = [...app.matchAll(/\\$\\(["']([^"']+)["']\\)/g)].map((match) => match[1]);
const missing = [...new Set(jsIds.filter((id) => !idSet.has(id)))];
if (missing.length) errors.push(`JavaScript references missing HTML IDs: ${missing.join(", ")}`);

const destinations = [...html.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
for (const destination of new Set(destinations)) {
  if (!idSet.has(`panel-${destination}`)) errors.push(`Navigation destination has no panel: ${destination}`);
}

const hero = html.match(/<img class="sleigh-art"[^>]*src="([^"]+)"/);
if (!hero) errors.push("Landing Santa/reindeer image element is missing.");
else if (/^https?:/i.test(hero[1])) errors.push("Landing Santa/reindeer image must use a repository-local asset.");
else if (!fs.existsSync(path.join(root, hero[1].replace(/^\\.\\//, "")))) errors.push(`Landing artwork asset does not exist: ${hero[1]}`);

if (css.includes("gcdn.picsart.com")) errors.push("Temporary Picsart CDN reference remains in CSS.");
if (html.includes("gcdn.picsart.com")) errors.push("Temporary Picsart CDN reference remains in HTML.");
if (!css.includes(".topbar{position:relative;z-index:62}")) errors.push("Expected stable header stacking rule is missing.");
if (!css.includes(".drawer-backdrop{z-index:60;pointer-events:none}")) errors.push("Expected drawer backdrop stacking rule is missing.");
if (!css.includes("@media(prefers-reduced-motion:reduce)")) errors.push("Reduced-motion CSS support is missing.");

if (errors.length) {
  console.error("SITE AUDIT FAILED");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log("SITE AUDIT PASSED");
console.log(`IDs: ${ids.length}; navigation destinations: ${new Set(destinations).size}; JavaScript ID references: ${new Set(jsIds).size}`);
