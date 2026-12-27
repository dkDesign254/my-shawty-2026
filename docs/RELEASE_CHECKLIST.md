# Release Checklist

Do not merge or announce a release until the relevant checks are complete.

## Static checks

- [ ] JavaScript syntax checks pass for every shipped script.
- [ ] No duplicate HTML IDs.
- [ ] Every literal JavaScript `$("id")` reference resolves to an HTML element.
- [ ] Every `data-view` destination has a matching `panel-<destination>`.
- [ ] Every local image/font/script reference exists in the repository.
- [ ] data/memories.json matches the chapter content in data/schedule.js.
- [ ] No unverified third-party image URL is a critical visual dependency.
- [ ] Diff reviewed for duplicate listeners, CSS override accumulation, accidental deletions and unrelated changes.

## Interaction checks

- [ ] Hamburger opens and closes on touch and mouse.
- [ ] Drawer links open the intended views.
- [ ] Backdrop and Escape close the drawer.
- [ ] Bottom navigation opens every intended view.
- [ ] Story cover, animated preface, live contents, chapters and Contents/back controls work.
- [ ] Memory viewer's Explore this chapter action opens the matching chapter.
- [ ] Memory viewer opens, navigates and closes.
- [ ] User-added memories remain separate from the six authored chapters.
- [ ] Month/year album folders expand and collapse; recent highlights open the correct photo.
- [ ] Viewer autoplay starts, pauses and stops cleanly when the viewer closes.
- [ ] Dates & Moments only enables previews for arrived events; future events show a countdown teaser.
- [ ] New Year, Valentine's Day and birthday palettes are visually distinct from Christmas.
- [ ] Add-memory flow accepts photos without a text form and gives truthful success/failure feedback.
- [ ] Uploaded photo Blob URLs render immediately and IndexedDB photos restore after a reload.
- [ ] Photo date uses EXIF when available and falls back to file modification date.
- [ ] Gallery card, full-screen viewer and chapter use the same memory record.
- [ ] Shared/cloud storage is not implied unless a protected upload backend has been configured.
- [ ] Letter scrolls independently; other main views remain within the intended viewport.
- [ ] Light and dark themes remain readable.

## Visual and performance checks

- [ ] Phone viewport tested at 360–390 CSS px wide.
- [ ] Desktop viewport tested at 1280 CSS px and above.
- [ ] Transparent sleigh WebP loads from the repository and both staggered flight paths remain visible.
- [ ] Village/snowman WebP loads from the repository and local JPEG fallback works.
- [ ] Hero artwork is visible immediately, not clipped or hidden during animation.
- [ ] No horizontal overflow or unintended page scrolling.
- [ ] Images have measured dimensions and file sizes; hero loading is prioritised and off-screen images are lazy-loaded.
- [ ] Reduced-motion preference is respected.
- [ ] No severe console errors or failed critical network requests.

## Release record

- [ ] Pull request diff and CI result reviewed.
- [ ] Browser test evidence recorded.
- [ ] Changelog updated with EAT timestamp, commit SHA, checks and remaining risks.
- [ ] Merge only after review; then verify the published GitHub Pages site.
