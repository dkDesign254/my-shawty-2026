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

**Commits in this branch:**
- `5b765e4f9d7ca876ffd80dc0a18e3c1015b2e30b` — stabilise section navigation.
- `2ac5ef76fc80f3801c9de2a2ab40ba6a5aa36ea0` — restore repository-hosted artwork.
- `3232a1192e61f35f0eb6ead3f11a5b8bf08ecba3` — remove conflicting overrides and restore drawer/artwork layers.
