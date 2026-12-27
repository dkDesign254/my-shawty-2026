# Release Checklist

Do not merge or announce a release until the relevant checks are complete.

## Static checks

- [ ] JavaScript syntax checks pass for every shipped script.
- [ ] No duplicate HTML IDs.
- [ ] Every literal JavaScript `$("id")` reference resolves to an HTML element.
- [ ] Every `data-view` destination has a matching `panel-<destination>`.
- [ ] Every local image/font/script reference exists in the repository.
- [ ] No unverified third-party image URL is a critical visual dependency.
- [ ] Diff reviewed for duplicate listeners, CSS override accumulation, accidental deletions and unrelated changes.

## Interaction checks

- [ ] Hamburger opens and closes on touch and mouse.
- [ ] Drawer links open the intended views.
- [ ] Backdrop and Escape close the drawer.
- [ ] Bottom navigation opens every intended view.
- [ ] Story cover, preface, chapters and chapter controls work.
- [ ] Memory viewer opens, navigates and closes.
- [ ] Add-memory flow gives truthful success/failure feedback.
- [ ] Letter scrolls independently; other main views remain within the intended viewport.
- [ ] Light and dark themes remain readable.

## Visual and performance checks

- [ ] Phone viewport tested at 360–390 CSS px wide.
- [ ] Desktop viewport tested at 1280 CSS px and above.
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
