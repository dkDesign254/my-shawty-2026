import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";

const base = "http://127.0.0.1:4173/";
const out = "test-results";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
const page = await context.newPage();
const errors = [];
const consoleErrors = [];
page.on("pageerror", error => errors.push(error.message));
page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });

async function visible(selector) {
  await page.locator(selector).waitFor({ state: "visible", timeout: 10000 });
}
async function openDrawerTo(view) {
  await page.locator("#menu-btn").click();
  await page.locator("#drawer.open").waitFor({ state: "visible" });
  await page.locator('.drawer-link[data-view="' + view + '"]').click();
  await page.locator("#panel-" + view + ".active").waitFor({ state: "visible" });
}
try {
  await page.goto(base, { waitUntil: "domcontentloaded" });
  assert.equal(await page.locator('link[rel="manifest"]').getAttribute("href"), "./manifest.webmanifest");
  assert.equal(await page.locator("#install-app-btn").count(), 1);
  assert.equal(await page.locator("#enable-notifications-btn").count(), 1);
  const manifestResponse = await page.request.get(base + "manifest.webmanifest");
  assert.equal(manifestResponse.ok(), true, "PWA manifest must be served");
  const manifest = await manifestResponse.json();
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "./");
  assert.ok(manifest.icons.some(icon => icon.purpose === "any" && icon.src === "./assets/app-icon.svg"), "Manifest must include a standard app icon.");
  assert.ok(manifest.icons.some(icon => icon.purpose === "maskable" && icon.src === "./assets/app-icon-maskable.svg"), "Manifest must include a dedicated safe-zone maskable icon.");
  const maskableIconResponse = await page.request.get(base + "assets/app-icon-maskable.svg");
  assert.equal(maskableIconResponse.ok(), true, "Maskable app icon must be served.");
  const workerResponse = await page.request.get(base + "sw.js");
  assert.equal(workerResponse.ok(), true, "Service worker must be served");
  await visible("#panel-landing.active");
  await page.waitForFunction(() => {
    const a = document.querySelector(".sleigh-art");
    const v = document.querySelector(".village-image");
    return a && a.complete && a.naturalWidth > 0 && v && v.complete && v.naturalWidth > 0;
  }, { timeout: 15000 });
  const landingMetrics = await page.evaluate(() => {
    const rect = selector => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { top:r.top, bottom:r.bottom, height:r.height, display:getComputedStyle(element).display };
    };
    return {
      innerHeight: window.innerHeight,
      documentHeight: document.documentElement.scrollHeight,
      appStage: rect(".app-stage"),
      landing: rect("#panel-landing"),
      heroCopy: rect(".hero-copy"),
      callToAction: rect("#unwrap-btn"),
      bottomNav: rect(".bottom-nav")
    };
  });
  console.log("MOBILE LANDING LAYOUT " + JSON.stringify(landingMetrics));
  assert.ok(landingMetrics.documentHeight <= landingMetrics.innerHeight + 2, "Mobile landing should fit the viewport without vertical scrolling: " + JSON.stringify(landingMetrics));
  assert.ok(landingMetrics.landing && landingMetrics.landing.bottom >= landingMetrics.innerHeight - 2, "Landing panel must reach the viewport bottom: " + JSON.stringify(landingMetrics));
  assert.ok(landingMetrics.callToAction && landingMetrics.callToAction.bottom <= landingMetrics.innerHeight - 8, "Landing call-to-action must remain fully visible: " + JSON.stringify(landingMetrics));
  assert.equal(landingMetrics.bottomNav.display, "none", "Bottom navigation must be hidden on the landing view.");
  await page.locator("#menu-btn").click();
  await page.locator("#season-override").selectOption("new-years-eve");
  await page.locator("#close-drawer").click();
  await page.waitForFunction(() => document.body.dataset.season === "new-years-eve" && !document.querySelector("#new-year-scene").hidden);
  await page.waitForFunction(() => [...document.querySelectorAll(".new-year-photo img")].length === 3 && [...document.querySelectorAll(".new-year-photo img")].every(img => img.complete && img.naturalWidth > 0));
  assert.equal(await page.locator(".new-year-scene-kicker").textContent(), "A YEAR OF LITTLE MOMENTS");
  assert.equal(await page.locator(".seasonal-art").isVisible(), false, "New Year's Eve must not show Christmas sleigh artwork");
  assert.equal(await page.locator(".village-scene").isVisible(), false, "New Year's Eve must not show the Christmas village");
  assert.equal(await page.locator("#snowman-note").isVisible(), false, "New Year's Eve must not show the snowman");
  await page.screenshot({ path: out + "/mobile-new-years-eve.png", fullPage: false });
  await page.locator("#menu-btn").click();
  await page.locator("#season-override").selectOption("new-year");
  await page.locator("#close-drawer").click();
  await page.waitForFunction(() => document.body.dataset.season === "new-year" && !document.querySelector("#new-year-scene").hidden);
  assert.equal(await page.locator(".new-year-lanterns").isVisible(), true, "New Year's Day should use the lantern celebration scene.");
  assert.equal(await page.locator(".seasonal-art").isVisible(), false, "New Year's Day must not show Christmas artwork.");
  await page.locator("#menu-btn").click();
  await page.locator("#season-override").selectOption("new-years-eve");
  await page.locator("#close-drawer").click();
  await page.locator("#unwrap-btn").click();
  await visible("#panel-letter.active");
  const newYearLetter = await page.locator("#letter-body").textContent();
  assert.match(newYearLetter, /Happy New Year, my Shawty/);
  assert.match(newYearLetter, /panthre/i);
  assert.match(newYearLetter, /grateful for what we have been building/);
  await page.locator('#panel-letter [data-view="landing"]').click();
  await visible("#panel-landing.active");

  await openDrawerTo("archive");
  await visible("#panel-archive.active");
  assert.ok(await page.locator(".archive-event-card").count() >= 5, "Archive should list preserved seasonal experiences.");
  assert.ok(await page.locator(".archive-letter-card").count() >= 2, "Archive should expose the full Christmas and New Year messages.");
  assert.ok(await page.locator(".archive-media-card").count() >= 6, "Archive should index the story and event photographs.");
  await page.locator("#archive-search").fill("Christmas");
  assert.ok(await page.locator(".archive-event-card").count() >= 3, "Archive search should find Christmas experiences.");
  await page.locator("#archive-search").fill("");
  await page.locator('[data-archive-filter="letters"]').click();
  assert.ok(await page.locator(".archive-letter-card").count() >= 2, "Letters filter should show saved messages.");
  await page.locator(".archive-letter-card").filter({ hasText: "New Year letter" }).locator("button").click();
  await visible("#panel-letter.active");
  assert.match(await page.locator("#letter-body").textContent(), /July/);
  await page.locator('[data-view="archive"].nav-item').click();
  await visible("#panel-archive.active");
  await page.locator('[data-archive-filter="media"]').click();
  assert.ok(await page.locator(".archive-media-card").count() >= 6, "Media filter should show indexed photographs.");
  await page.locator('[data-archive-filter="events"]').click();
  await page.locator(".archive-event-card").filter({ hasText: "Christmas Eve 2026" }).getByRole("button", { name: "Revisit experience" }).click();
  await visible("#panel-landing.active");
  assert.equal(await page.locator("body").getAttribute("data-season"), "christmas-eve", "Revisiting an archive event should restore its original seasonal experience.");


  await page.locator("#menu-btn").click();
  await page.waitForTimeout(250);
  const drawerState = await page.evaluate(() => {
    const button = document.querySelector("#menu-btn");
    const drawer = document.querySelector("#drawer");
    return {
      button: !!button, expanded: button?.getAttribute("aria-expanded"),
      drawerClass: drawer?.className, drawerHidden: drawer?.getAttribute("aria-hidden"),
      drawerStyle: drawer ? { visibility: getComputedStyle(drawer).visibility, pointerEvents: getComputedStyle(drawer).pointerEvents, transform: getComputedStyle(drawer).transform } : null,
      buttonRect: button ? (() => { const r = button.getBoundingClientRect(); return { x:r.x,y:r.y,width:r.width,height:r.height }; })() : null
    };
  });
  if (!drawerState.drawerClass.includes("open")) throw new Error("Hamburger did not open the drawer: " + JSON.stringify({ drawerState, errors, consoleErrors }));
  await page.locator("#drawer.open").waitFor({ state: "visible" });
  assert.equal(await page.locator("#drawer").getAttribute("aria-hidden"), "false");
  await page.locator('.drawer-link[data-view="story"]').click();
  await visible("#panel-story.active");
  await visible("#book-cover");
  await page.locator("#book-open-btn").click();
  await visible("#book-preface");
  assert.ok(await page.locator("#preface-contents button").count() >= 6, "Preface should list every chapter");
  await page.screenshot({ path: out + "/mobile-book-preface.png", fullPage: true });
  await page.locator("#preface-contents button").first().click();
  await visible("#story-layout");
  await page.waitForFunction(() => { const img = document.querySelector(".story-image-wrap img"); return img && img.complete && img.naturalWidth > 0; }, { timeout: 15000 });
  assert.match(await page.locator("#chapter-title").textContent(), /Brighter than the afternoon sun/);
  await page.screenshot({ path: out + "/mobile-story-chapter.png", fullPage: true });
  await page.locator("#chapter-contents-btn").click();
  await visible("#book-preface");
  await page.locator("#begin-chapters-btn").click();
  await visible("#story-layout");

  await openDrawerTo("letter");
  assert.ok(await page.locator(".signature").textContent().then(t => t.includes("With love, Bear 🐻")), "Letter sign-off should be present");
  await page.screenshot({ path: out + "/mobile-letter.png", fullPage: true });

  await openDrawerTo("moodboard");
  await page.waitForFunction(() => { const imgs=[...document.querySelectorAll(".album-content:not([hidden]) .mood-tile img")]; return imgs.length>0 && imgs.every(img=>img.complete && img.naturalWidth>0); }, { timeout: 15000 });
  const before = await page.locator(".mood-tile").count();
  assert.ok(before >= 6, "Base memories should render");
  assert.ok(await page.locator(".album-heading").count() > 0, "Month albums should expose their navigation controls.");
  assert.equal(await page.locator(".album-content").first().isVisible(), true, "The current month album should open by default.");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAKAAAABkCAIAAACO1KzYAAACT0lEQVR4nO3dwU0DMRRFUYMoISVQBpWwpixKowSKYGFpFoYZT4I9vu/pnXVEvv+No1mFp9v7Wwlfz6sHiLkS2FwCm0tgcwlsLoHNJbC5BDaXwOYS2FwCm3tZPcB0Xx+34xe8fn5fM8kShoG7RY9fb9bbKvC9aQ/+iE1mh8BDuu79TfXS2oFnpP3zLXQzCz9FX1B3yXuNJXmDl6xb9Crr3eC1l0nuKosFJuyXMMN5SoE5m+VM0iUTmLZT2jx7NAIzt8mcqiEQmLxH8mwVPTB/g/AJ0YHhu9uQ5+QGJm/tN+y03MAxBDQw9kIcYM5MDMzc1BnAyYmBYyBcYOAluAttflzgGCuBzbEC077fHoM6BStwDAcKjPrg/xPnLKDAMUMCm0tgcwlsjhKY81QyCuRElMAxSQKbS2BzCWwugc0lsLkENpfA5hLYXAKbowSW+2mELsiJKIFjkgQ2l8DmEtgcKDDkqWQIzllAgWMGVmDOB/8/UKdgBY7hEtgcLjDq++0BtPlxgWMsYmDaJTgPODkxcEFuqos5MzRwjMINzLwQe7DTcgMX8NYa5DnRgQt7dxV8Qnrgwt4gebZKIHCh7pE5VUMjcOFtkzbPHpnAhbRTziRdSoELY7OEGc4TC1xW71erbhH913Z1yxf/RoJc2krvBm+u3Lho3SJ6gzcXXGXdtJV24GprMLC0eteNQ+DNkAttk7ayClw1hbq9zYo2DAM3vPt1CT9FxxkJbC6BzSWwuQQ2l8DmEthcAptLYHMJbC6BzSWwuQQ2l8DmEthcApv7AY7BkzZM30IfAAAAAElFTkSuQmCC", "base64");
  await page.locator("#add-memory-btn").click();
  assert.equal(await page.locator("#panel-studio-auth").isVisible(), false, "Adding a memory must not require a sign-in screen");
  assert.equal(await page.locator("#panel-moodboard").isVisible(), true, "The Memories view should stay open when adding photos");
  await page.locator("#quick-memory-files").setInputFiles({ name: "IMG-20261227-WA0001.png", mimeType: "image/png", buffer: png });
  await page.waitForFunction(count => document.querySelectorAll(".mood-tile").length > count, before, { timeout: 15000 }).catch(async error => {
    const details = await page.evaluate(() => ({
      toast: document.querySelector("#toast")?.textContent,
      button: document.querySelector("#add-memory-btn")?.textContent,
      tileCount: document.querySelectorAll(".mood-tile").length,
      db: indexedDB.databases ? indexedDB.databases().then(x => x.map(y => y.name)) : "unavailable"
    }));
    throw new Error("Memory upload did not add a tile: " + JSON.stringify({ details, errors, consoleErrors, original: error.message }));
  });
  const lastImage = page.locator(".mood-tile img").last();
  await lastImage.waitFor({ state: "attached" });
  await page.waitForFunction(() => [...document.querySelectorAll(".mood-tile img")].some(img => img.complete && img.naturalWidth > 0 && img.src.startsWith("blob:")));
  await page.screenshot({ path: out + "/mobile-memories.png", fullPage: true });
  await page.locator('.mood-tile:has(img[src^="blob:"])').first().click();
  await visible("#memory-viewer.open");
  assert.ok((await page.locator("#viewer-image").getAttribute("src")).startsWith("blob:"));
  assert.equal(await page.locator("#viewer-chapter").isVisible(), false, "User-added memories must not become story chapters");
  assert.equal(await page.locator("#viewer-download").isVisible(), true, "User-added photographs should offer the original file.");
  await page.locator("#viewer-download").click();
  await page.waitForFunction(() => document.querySelector("#toast")?.classList.contains("show"), { timeout: 5000 });
  assert.match(await page.locator("#toast").textContent(), /Original media ready to save/, "Memory export should retrieve the retained original file.");
  await page.locator("#viewer-close").click();
  const starterPhotoTiles = page.locator('.mood-tile:not(:has(img[src^="blob:"]))');
  assert.ok(await starterPhotoTiles.count() >= 6, "Six starter photographs should appear independently in the Memories albums");
  await starterPhotoTiles.first().click();
  await visible("#memory-viewer.open");
  assert.equal(await page.locator("#viewer-chapter").isVisible(), false, "Starter photographs must remain separate from story chapters");
  await page.locator("#viewer-autoplay").click();
  assert.equal(await page.locator("#viewer-autoplay").getAttribute("aria-pressed"), "true");
  await page.waitForTimeout(3300);
  await page.locator("#viewer-autoplay").click();
  assert.equal(await page.locator("#viewer-autoplay").getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator("#viewer-chapter").isVisible(), false, "Starter photographs must not route into story chapters");
  await page.locator("#viewer-close").click();
  await page.reload({ waitUntil: "domcontentloaded" });
  await openDrawerTo("moodboard");
  await page.waitForFunction(() => [...document.querySelectorAll(".mood-tile img")].some(img => img.src.startsWith("blob:") && img.complete && img.naturalWidth > 0), { timeout: 15000 });
  assert.ok(await page.locator('.mood-tile:has(img[src^="blob:"])').count() > 0, "IndexedDB memory should survive reload");

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await visible("#panel-landing.active");
  await page.waitForFunction(() => {
    const a = document.querySelector(".sleigh-art");
    const v = document.querySelector(".village-image");
    return a && a.complete && a.naturalWidth > 0 && v && v.complete && v.naturalWidth > 0;
  });
  await openDrawerTo("story");
  await page.locator("#book-open-btn").click();
  await page.locator("#preface-contents button").first().click();
  await visible("#story-layout");
  await page.waitForFunction(() => { const img=document.querySelector(".story-image-wrap img"); return img && img.complete && img.naturalWidth>0; });
  assert.equal(await page.locator(".story-image-wrap img").evaluate(img => getComputedStyle(img).objectFit), "contain", "Desktop chapters should preserve the full photograph");
  await page.screenshot({ path: out + "/desktop-story-chapter.png", fullPage: true });
  await openDrawerTo("moodboard");
  const desktopColumns=await page.locator(".album-content:not([hidden])").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length);
  assert.ok(desktopColumns>=5,"Desktop mood board should use a wide gallery grid");
  await page.screenshot({ path: out + "/desktop-memories.png", fullPage: true });
  await openDrawerTo("calendar");
  await visible("#panel-calendar.active");
  await page.screenshot({ path: out + "/desktop-calendar.png", fullPage: true });

  assert.deepEqual(errors, [], "Browser runtime should not throw uncaught errors: " + consoleErrors.join(" | "));
  console.log("BROWSER SMOKE TESTS PASSED: mobile landing, drawer navigation, storybook, letter, upload, IndexedDB restore, independent memory and story navigation and desktop navigation.");
} finally {
  await browser.close();
}
