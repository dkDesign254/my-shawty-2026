# Engineering Change Log

All timestamps use Africa/Nairobi (EAT, UTC+3).

## 2026-12-27 — Stabilisation pass initiated

**Branch:** `fix/stabilise-navigation-artwork-and-docs`

**Reason:** The previous implementation introduced an unverified external Picsart image URL, duplicate menu event paths, and multiple appended CSS overrides. The live experience was reported as non-functional and the Santa artwork was no longer visible.

**Changes in this pull request:**
- Replaced the temporary third-party Picsart CDN image reference with the repository-hosted Santa/reindeer JPEG.
- Removed the last conflicting CSS override block, including the hidden-at-start external-image animation.
- Restored a bounded landing-artwork region and continuous horizontal movement using the local asset.
- Replaced competing menu pointer/click handlers with one menu click handler.
- Changed section navigation to a single delegated bubble-phase handler. It no longer stops propagation before target controls can receive their own events.
- Established the `docs/` engineering record and a release checklist.
- Added an automated static audit workflow for JavaScript syntax, duplicate/missing DOM IDs, view destinations and local hero asset existence.

**Important limitations:**
- The restored Santa image is a flattened JPEG with its original background. This pass prioritises a reliably visible local asset; it does not claim a completed transparent extraction.
- The sleigh's movement animates the image as a whole. Character-only animation still requires a validated transparent cut-out.
- Memory uploads remain browser-local through IndexedDB. A secure server-side upload endpoint is still required for GitHub-backed, cross-device memories.
- Actual phone and desktop browser interaction tests are still required before merge/release.

**Verification status:** Static audit to be run on this branch and via GitHub Actions. No claim of completed live browser QA is made in this entry.

**Pull request:** [#1 — Stabilise navigation, restore landing artwork and add release audits](https://github.com/dkDesign254/my-shawty-2026/pull/1)

**Commits recorded (2026-12-27, EAT):**
- 14:11:52 — `5b765e4f9d7ca876ffd80dc0a18e3c1015b2e30b` — single bubble-phase navigation handler.
- 14:11:59 — `2ac5ef76fc80f3801c9de2a2ab40ba6a5aa36ea0` — restore repository-hosted artwork.
- 14:12:13 — `3232a1192e61f35f0eb6ead3f11a5b8bf08ecba3` — remove conflicting overrides and restore drawer/artwork layers.
- 14:12:48 — `852d89d0457ae0651367b8970bcdbb575ccb099e` — documentation index.
- 14:12:50 — `9393d60803e34ba6f77544f77a26a4ce0cdc6a7f` — architecture record.
- 14:12:52 — `757edce3c2852c158796b4c83d50a9529da4e49a` — engineering changelog.
- 14:12:55 — `d82b51f400e70c4c99d470d07ff96bc4f34aca28` — release checklist.
- 14:13:10 — `cd5c7ac82f843f4edaaffa0dcf07e6ba6353fbef` — static audit script.
- 14:13:12 — `e4d82369fe0ac1cbdf7faa8623a80795808dcf13` — GitHub Actions quality workflow.
- 14:13:31 — `7f98fa41c8b7cb2010cb07dfa91deb0af105fc8c` — audit regex correction.
- 14:13:59 — `c71a2dfb0a0fd5727220f5b002d054aae9f74094` — final audit selector and local-asset correction.

**CI status:** GitHub Actions run `52100122699` completed successfully for commit `1f9cc7fb7adbf3f861fc96cfd78759be8fc38b47` at 14:14:45 EAT. A subsequent CSS-only animation-start adjustment was committed as `2a5b7032e2058aa390eda2f5143afe509ec6fb4b` at 14:15:04 EAT; that exact head still needs a fresh CI run. Browser QA has not been completed. Do not merge until the latest head passes CI and phone/desktop interactions have been tested.

## 2026-12-27 — End-to-end experience and asset pass

**Branch:** `feature/complete-memory-book-and-responsive-experience`

**Implementation:**
- Removed the Santa/reindeer background with the image cut-out workflow. The resulting transparent PNG and cropped transparent WebP are committed under `assets/sleigh/`; runtime now references the repository-hosted WebP.
- Added two staggered, continuous left-to-right sleigh passes with subtle vertical motion and a reduced-motion fallback.
- Optimised the snowman/village image from 3.91 MB JPEG to a 127.7 KB WebP derivative. Optimised the flattened Santa fallback from 10.54 MB JPEG to a 150.1 KB WebP derivative. Original source photographs remain in the repository.
- Reworked the landing composition to fit the app viewport beneath the fixed top bar. The image is the main visual; the copy is a compact, legible footnote. The snowman hotspot now triggers a small snow-play animation.
- Repaired the memory image pipeline. Root cause: generated `blob:` URLs were not treated as valid image sources, and IndexedDB photos were not restored into the gallery on a fresh visit.
- Memory uploads now resize to a 1920px maximum edge and encode WebP before saving. JPEG EXIF capture date is used when available; file modification date is the fallback. Photos are added without requiring a text entry and are immediately attached to a memory record.
- The same chapter record drives the gallery card, image viewer and story chapter, preventing title/date/photo drift.
- Rebuilt the storybook progression: cover → animated preface → live contents list → chapters. Added return-to-cover and Contents controls. The memory viewer now opens the selected chapter directly.
- Synchronized `data/memories.json` with `data/schedule.js` and extended the audit to detect future drift.
- Updated architecture and asset documentation and expanded the automated audit.

**Asset verification:**
- Transparent cut-out workflow run: `52103410141` — success.
- Winter WebP optimisation completed successfully in runs `52105307648`, `52105701742`, `52105741165` and `52105881767`. Final run `52105881767` corresponds to the latest feature head.
- The first optimisation run (`52103605876`) generated the assets but its push was rejected because the branch advanced concurrently. The workflow was corrected to fetch/rebase before pushing; the subsequent runs completed successfully.

**Known boundaries:**
- Memory photos are stored in IndexedDB in the current browser profile. This is not a GitHub upload and does not synchronise across devices. A protected server-side upload endpoint and authentication are required for shared/cloud memory storage; no GitHub token is embedded in the public site.
- Automatically generated memory captions use capture date and time-of-day. They do not claim to understand the visual contents of the photo.
- Static syntax and repository checks can be run in CI, but actual touch/mouse interaction and visual checks at phone and desktop sizes still require a real browser session.

**Key commits (2026-12-27, EAT):**
- 14:43:05 — `42152d03b6abdccaeab257f84b3fc367215516e0` — fix blob URL loading, restore IndexedDB memories and compress uploads.
- 14:43:38 — `2c0ac0c47eba241de4e1514be7de509a074f76aa` — add book contents navigation and wire the transparent cut-out path.
- 14:43:45 — `4ab6f2871e1c09e7325b6ad8786ceef523656eab` — add transparent artwork pipeline.
- 14:43:56 — `12a7f2267dbfb61ef5104ae79cccc6911c8655cf` — animated book pages and contents navigation.
- 14:44:20 — `6bd62c234030fbc81447255c71313b75f0e2e63b` — commit verified transparent Santa/reindeer cut-out.
- 14:44:26 — `e63b34518ee9e1e4df2c3285aa35fe682944f3be` — consolidate landing, book and memory styling.
- 14:44:33 — `0d2a86808d481ba039ce343f3324becdc8c55170` — staggered sleigh flights.
- 14:44:43 — `ba0c8a4e959b7f100b725a34693e14284f790606` — memory-to-chapter route and image fallback.
- 14:45:22 — `e7f2153c21a74f135088d3ecf271770e55df4763` — landing viewport and snow-play interaction.
- 14:45:28 — `6e6c831e5d480aa874f58bd54a49d13a67d93fa1` — responsive image optimisation workflow.
- 14:46:56 — `a8e85a0eca7edafb0a7ee30d659b4b7d87cbee67` — generated and committed optimised WebP scene assets.
- 14:47:26 — `f5031d0de943a5e3d07ad90b0d027bea198e9e53` — synchronise the memory manifest.
- 14:47:35 — `633f8632fb970758f77c47ee9f14805a9d42eed6` — document sleigh assets.
- 14:47:41 — `909b7328a98093b3fd2762a3d251f2417b5e5f30` — add chapter-manifest parity audit.

## 2026-12-27 — Browser QA and viewport correction

**Browser test run:** `52105886855` — success on commit `bd5a0c89628b3688abb68d9f33856b8398ba8b8f`.

The first Playwright screenshots exposed a second viewport offset: the app stage already began below the fixed header, but each view added the header offset again. This left the hero CTA below the visible area. The app stage now has a single viewport-height contract and each view fills it from `inset:0`.

**Measured mobile layout (390 × 844 CSS px):**
- App stage: top 52, bottom 844, height 792.
- Landing panel: top 52, bottom 844, height 792.
- Hero copy: top 652, bottom 822.9.
- Primary action: top 773.9, bottom 813.9 — fully visible.
- Document height: 844; no vertical page overflow.
- Bottom navigation: display none on landing.

**Headless browser smoke coverage passed:**
- Mobile landing artwork loads and CTA remains visible.
- Hamburger opens the drawer; drawer navigation changes views.
- Book cover, preface, generated contents and chapter navigation.
- Letter sign-off.
- Memory photo upload, immediate Blob URL rendering, IndexedDB persistence after reload.
- Memory viewer's Explore this chapter opens the matching chapter.
- Desktop drawer and calendar navigation.
- Screenshots were uploaded as GitHub Actions artifact `17974248417`.

**Latest static and browser CI:** `52105886855` — success.

**Release status:** Pull request #2 is ready for merge after review of its complete diff. Browser smoke tests passed; this is headless Chromium QA, not a substitute for final handset-specific testing on the actual phone.


## 2026-12-27 — Six-chapter storybook and independent scrapbook mood board

**Branch:** `feature/moodboard-albums-seasonal-experiences`

**Implementation:**
- Preserved exactly six authored chapters in the storybook. User-added photographs now belong to a separate memory collection and cannot accidentally become chapters.
- Added a responsive mood-board experience with a recent-photo reel and collapsible month/year album groups.
- Added manual previous/next, touch swipe, keyboard navigation and optional autoplay to the full-screen photo viewer.
- Albums use capture date metadata where available and fall back to the photo file date. Uploads remain compressed and stored in browser IndexedDB.
- Added a local `hasini:memories-updated` event after a successful save so in-page modules can respond to a memory addition.
- Updated the Dates & Moments page to distinguish arrived events from upcoming teasers; upcoming annual New Year, Valentine's and birthday milestones are assigned to the next calendar year when appropriate.
- Added separate New Year fireworks-inspired, Valentine's and birthday colour treatments.
- Desktop chapter photographs are fitted to preserve their full composition; existing mobile-specific framing is retained.
- Updated the browser smoke test to distinguish user-added photos from authored chapter photographs and updated the static audit to enforce the six-chapter boundary.

**Limitations retained deliberately:** Photos remain local to the browser profile. The event dispatched after upload is not a cloud webhook and cannot notify ChatGPT. Cross-device albums and AI visual interpretation require a protected backend and an authenticated processing service.

**Validation:** GitHub Actions CI and Playwright browser checks are required before merge. No merge is authorised by this log entry alone.


## 2026-12-27 — Visual QA refinement

- Latest Playwright run before this refinement: `52111516230` — success on mobile and desktop navigation, storybook, memory upload and restore, autoplay, desktop chapter image fit, and album grid.
- Screenshot review confirmed the mobile chapter banner is now smaller and the mobile mood board renders uploaded and original photos. It also showed that the desktop caption could overlap the subject in the portrait composition.
- Moved the desktop caption to the open upper-left image area and prioritised visible album thumbnails for eager loading. Added a browser assertion that visible album photographs load and a desktop gallery-grid check.
- This refinement is on the feature branch; a fresh CI run is required before merge.


**Final verification:** GitHub Actions run `52111834955` completed successfully for the feature branch. Static syntax and DOM/navigation audits passed; Playwright passed mobile and desktop flows including visible album photo loading, upload persistence, independent chapter routing, autoplay, desktop chapter image fitting and five-column desktop gallery layout. Browser screenshots were reviewed; the desktop caption was moved into the open sky area so it no longer obscures the photographed subject. PR #3 remains the controlled merge path.


## 2026-12-27 — Dedicated Neon backend provisioned for shared memories

**Branch:** `feature/shared-memories-neon-backend`

**Infrastructure created:**
- Created the dedicated Neon project **My Shawty Memories** in `aws-eu-central-1` (Frankfurt), project ID `jolly-dew-95299057`, PostgreSQL 17.
- Created database `my_shawty_memories` on default branch `main`.
- Configured a 0.25–0.25 CU compute range and scale-to-zero default to keep the initial footprint small.
- Created private Neon Object Storage bucket `shawty-memories-private`.
- Provisioned Neon Managed Better Auth, trusted the GitHub Pages origin, enabled verified email/password and 15-minute magic links, and disabled public sign-up.
- Created the collection, member allowlist, albums, memories and activity schema. The migration was tested on a temporary branch and then applied to the default branch; the temporary branch was removed.
- Added the versioned SQL migration and backend operations/security documentation.

**Verification:** Confirmed the production branch contains all five application tables, the collection seed row, the private bucket and the trusted origin. The post-merge site-quality workflow `52115916187` completed successfully, including mobile and desktop Playwright smoke tests.

**Security boundary:** No credentials or server keys were committed. The static site still uses IndexedDB; cloud upload and cross-device sync are not live yet. The authenticated API and frontend integration remain to be implemented. Public sign-up is disabled; the two authorised email identities must be supplied before provisioning accounts and membership.


## 2026-12-27 — Memory album upload controls and contrast refinement

- Replaced the ambiguous plus glyph embedded in each month accordion with a dedicated, keyboard-accessible photo-add action for that album; the chevron remains a separate expand/collapse control.
- Added a camera-plus line icon, explicit accessible labels and independent hidden file pickers for each month.
- Increased text contrast across Memories, album headings, upload guidance, photo captions and empty states, including the dark theme.
- Added visible keyboard focus states and improved button hit areas on mobile.
- Photo dates continue to be derived from image metadata or the file-date fallback; albums remain grouped by capture month.
- Verification required: static audit and mobile/desktop browser interaction tests, especially add-photo controls and album expand/collapse.


## 2026-12-27T14:12:52.157Z — Memories navigation, local access and sign-in feedback
- Made the Memories panel independently scrollable so month albums below the fold can be reached on mobile and desktop.
- Prevented unauthenticated cloud refresh attempts from surfacing a misleading shared-memory failure toast; local albums remain usable without sign-in.
- Kept story chapters out of the photo highlights and month albums while retaining the existing chapter navigation separately.
- Added a persistent, readable cloud-sync status and explicit magic-link request feedback that distinguishes service acceptance from confirmed email delivery.
- Cloud photo sync remains unavailable until the Neon function deployment is repaired and verified; the site must not imply otherwise.


## 2026-12-27 — Shared memories API recovery

- Replaced the failed Neon Function deployment with a dependency-free Node.js 24 bundle. The prior deployment failed during module loading; the new deployment completed successfully as deployment 2.
- Enabled Neon Data API for the dedicated memories database using Managed Better Auth JWT validation and the configured JWKS.
- Enabled PostgreSQL RLS across collections, members, albums, memories and activity. Added authenticated-only grants and policies requiring active collection membership. Anonymous access is not granted.
- Deployed the `memoriesapi` routes for private memory listing, upload preparation, authenticated upload proxy and upload completion. Private bucket objects remain private; the browser never receives storage credentials.
- Updated the feature branch to retrieve the Managed Better Auth session access token and upload the compressed WebP blob through the API proxy.
- Added CI checks for API health, injected Data API/storage configuration, unauthenticated denial and strict CORS.

**Verification boundary:** Neon reports function deployment 2 as `completed`. Full browser-based signed-in upload, download, two-account visibility and cross-device restoration have not yet passed; therefore shared cloud sync must not yet be represented as fully live. Local IndexedDB remains available.


## 2026-12-31 — New Year 2027 experience and life archive

- Reworked the New Year's Eve / New Year's Day landing identity around midnight blue, warm gold, fireworks and a three-photo keepsake stack. Christmas village, sleigh and snow effects remain hidden for New Year events.
- Added a year-transition kicker and synchronised the wordmark year, browser title and mobile browser theme colour with the active event.
- Refined the New Year note to remove repeated copy and keep its tone warm, mature, faith-conscious and grounded in actual shared banter.
- Kept the Add memories path direct and login-free. The local-first upload flow remains available without an authenticated session.
- Preserved each original uploaded photo alongside its compressed WebP gallery preview. Added a viewer action to download the original filename and format for later physical-album use.
- Extended browser smoke checks for the New Year image set, message, album accordion and original-photo export.
- Documented the seasonal message taxonomy and future life-milestone editorial workflow in `docs/SEASONAL_MESSAGES_AND_LIFE_ARCHIVE.md`.

**Verification boundary:** PR #12 CI must pass before merge. Local memories are stored in the browser profile. Cross-device cloud sync remains unverified and is not represented as a live feature.

## 2026-12-31 — New Year mobile layout correction v2

**Reason:** The first mobile correction was merged without verified phone-browser evidence. The countdown panel was still reported as expanding over the landing hero.

**Changes:**
- Added a final, high-specificity mobile reset for the New Year's Eve and New Year's Day hero and countdown.
- Explicitly reset all four inset edges and bound the countdown's width and height.
- Added a version query to the stylesheet reference so browsers request the corrected CSS instead of reusing an older cached stylesheet.

**Verification:** Source-level correction committed for deployment. Live phone-browser verification remains outstanding; do not mark the release complete until the deployed page is inspected at mobile and desktop widths.

## 2026-12-31 — Dedicated mobile-first memory archive

**Branch:** `feature/mobile-first-memory-archive`

**Changes:**
- Added a clearly named Memory archive destination in the drawer and mobile bottom navigation.
- Combined preserved event experiences, full message entries, message-attached photographs, story chapter images and saved media in one searchable archive.
- Added category filters for Events, Letters and Media plus a search field covering dates, titles, message text and captions.
- Added separate event actions to revisit the original seasonal experience and read its associated message.
- Added image/video upload support to the local memory store, with a full-screen video player and video thumbnails.
- Added mobile-first one-column archive cards, larger touch controls, horizontal filter chips and safe-area-aware scrolling.
- Documented the IndexedDB boundary: locally uploaded media stays in that browser profile; only authenticated cloud items are shared across devices.

**Verification status:** Source and documentation changes are being prepared for CI. A real-device mobile browser pass and deployed Pages check remain required before release sign-off.


## 2026-12-31 — Installable app foundation

**Branch:** `feature/pwa-install-and-notifications`

**Changes:**
- Added a web app manifest, app icon, standalone display configuration and iOS home-screen metadata.
- Added a dedicated install action in the mobile navigation drawer. It uses the browser install prompt where supported and gives platform-specific instructions on iOS and unsupported browsers.
- Added a service worker with an offline application shell, versioned cache replacement, push event display and notification-click navigation.
- Added a notification opt-in client that deliberately does not request permission until a real VAPID public key and authenticated subscription endpoint are configured.
- Added browser smoke assertions for the manifest, install controls and service-worker asset.

**Important delivery boundary:** This GitHub Pages app is a PWA, not a signed Android APK. Users install it from the browser; it is not an APK download. The reference Kinora sign-in page offers a separately downloadable Android APK, which is a different distribution artifact. No APK has been built or linked here.

**Push-notification boundary:** The service worker can display Web Push messages, and the client can subscribe once configured. Automated delivery is not active: it requires a server-side Web Push sender, VAPID key pair, authenticated subscription storage, notification scheduling/event rules and a production endpoint. The current static GitHub Pages deployment has no such sender. No notification permission is requested until that service exists, to avoid collecting permission that cannot be used.

**Verification:** PWA manifest and service-worker asset checks added to Playwright. A fresh GitHub Actions run and actual iOS/Android installation tests are required before release sign-off.
