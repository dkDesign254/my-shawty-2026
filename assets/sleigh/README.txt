Santa/reindeer source artwork and prepared cut-outs.

- Original flattened source: santa-claus-reindeer-flying-through-starry-christmas-night.jpg
- Transparent archival cut-out: santa-reindeer-cutout.png
- Runtime transparent cut-out: santa-reindeer-cutout.webp
- Optimised non-transparent fallback: santa-reindeer-fallback.webp

The transparent cut-out was generated from the original JPEG with background removal. The workflow .github/workflows/sync-sleigh-cutout.yml verifies alpha transparency, crops empty margins, caps dimensions and publishes both PNG and WebP files. The site uses the repository-hosted WebP, never the temporary generation URL.
