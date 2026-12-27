# Application Architecture

_Last reviewed: 2026-12-27 (Africa/Nairobi)_

## Runtime

The project is a static, mobile-first website served through GitHub Pages. The main entry point is `index.html`; presentation lives in `css/styles.css`; client-side interaction lives in `js/app.js`; seasonal and chapter content is maintained in `data/schedule.js`.

The browser is the runtime. There is currently no first-party application server or authenticated upload API configured for this GitHub Pages deployment.

## Navigation and views

- The site uses view panels identified by `panel-<view-name>`.
- Navigation controls declare their destination with `data-view`.
- `showView(name)` is the single view-transition function and manages active state, inert panels, accessibility attributes and view-specific rendering.
- The drawer uses `#menu-btn`, `#drawer` and `#drawer-backdrop`. Keep the menu trigger above the backdrop in the stacking order so it remains operable.
- Do not add competing pointer, click and inline handlers for the same control. Use one deliberate event path.

## Seasonal landing artwork

- The landing scene and its artwork must use repository-hosted assets, not temporary third-party CDN URLs.
- The current Santa/reindeer artwork is a JPEG at `assets/images/santa-claus-reindeer-flying-through-starry-christmas-night.jpg`.
- This is a flattened image, not a verified transparent character layer. Its background has not been separated in this stabilisation change.
- Motion must not hide the image at initial load. Respect `prefers-reduced-motion`.
- A true transparent cut-out should be introduced only after the generated file is committed to the repository and its alpha channel, dimensions, file size and rendered appearance have been checked.

## Memories and persistence

- The current static-site memory upload path uses browser IndexedDB. This is local to that browser profile and is not GitHub repository storage.
- It does not provide cross-device synchronisation or publish photos to the repository.
- Do not imply otherwise in the UI or release notes.
- A shared memory library requires a server-side upload endpoint and protected credentials. Never place a GitHub token in browser JavaScript or static HTML.
- Until that backend exists, label the local-only behaviour accurately.

## Performance

- Avoid adding large image files without measuring their dimensions and byte size.
- Prefer responsive AVIF/WebP derivatives with a JPEG fallback where practical, explicit dimensions, lazy loading for off-screen content, and eager loading only for the primary hero.
- Avoid third-party image CDNs as a runtime dependency unless availability, caching and fallback behaviour are verified.
- Keep animation compositor-friendly (transform/opacity), avoid layout-thrashing and provide a reduced-motion state.

## Deployment

GitHub Pages publishes the repository's configured branch. Changes must be proposed on a branch and reviewed through a pull request. A successful Git commit is not proof of a successful deployment or browser interaction test.
