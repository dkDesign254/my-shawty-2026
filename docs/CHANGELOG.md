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
