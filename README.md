# Spark Estimator

A mobile-first repair-cost estimator PWA built for the Spark Homes Developer Contest. Built for acquisition agents to walk a distressed property, check off needed repairs room by room, and walk out with a structured cost estimate — no signal required.

## Running it

No build step, no server required. Two ways to use it:

1. **Quickest:** open `index.html` directly in a mobile browser (or desktop, with dev tools in mobile-emulation mode).
2. **Full PWA experience** (installable to home screen, offline service worker): service workers require `http(s)`, not `file://`. Serve the folder with any static server, e.g.:
   ```bash
   cd dist
   python3 -m http.server 8080
   # then open http://localhost:8080 on your phone (same Wi-Fi) or http://localhost:8080 locally
   ```
   Any static host works the same way (`npx serve`, GitHub Pages, Netlify drop, etc.) — the app has no backend and no build pipeline.

On first load with a connection, the service worker caches the app shell plus every third-party library (Tailwind, the Excel/ZIP exporter, the OCR engine) as they're used. After that first load, the app works fully offline, including export and the photo-OCR assist.

## What's included

| File | Purpose |
|---|---|
| `index.html` | The entire application — markup, styles, and JS in one file, per the brief |
| `manifest.json` | PWA manifest (install metadata, icons) |
| `sw.js` | Service worker — cache-first app shell, cache-as-you-go for CDN libraries |
| `icon-*.png` | App icons generated from the Spark Group logo (standard + maskable, 192/512px) |

## Feature checklist (brief → implementation)

- **Project management** — create/rename/delete/switch projects from the side panel; each project carries its own selections, quantities, photos, and price overrides in `localStorage`.
- **75+ priced line items, 19 groups, 5 sections** — the full `repair-items.csv` (108 items) is mapped into Interior/General, Kitchen, Bathrooms, Systems & Structure, and Exterior, with every group carrying a "No Action Needed" toggle. Coverage is checked by an automated assertion at load time (`validateCatalogCoverage`).
- **Adjustable rooms** — Kitchens, Bathrooms, Bedrooms, and Living/Common Areas can be added, renamed, and removed freely. Bedroom and Living Area groups reuse the same priced catalog items as Interior/General, scoped per room instance, rather than duplicating pricing data.
- **Pricing** — two distinct layers: a **global price list** (Settings → Price List Settings; rolls out to every project) and a **per-project override** (tap the price on any line item; only affects the project you're in). Items can be added or deleted from the global catalog the same way.
- **Progress tracking** — a radial progress ring counts completed groups across every section and every room instance.
- **Photos** — general property photos plus a dedicated capture button on equipment line items (furnace, condensing unit, water heater, range, etc.). Equipment photos are run through Tesseract.js (loaded on demand, cached for offline reuse) to attempt to auto-fill a serial number; the field always stays editable.
- **Export** — one tap bundles an Excel cost breakdown (via SheetJS/xlsx-js-style) and every photo into a ZIP (via JSZip), downloaded automatically. A second worksheet logs which groups were reviewed and marked "No Action Needed," as an audit trail.
- **Creative addition — Deal Analyzer** — a fourth tab that takes ARV and purchase price, applies editable holding/closing/selling/contingency assumptions, and pulls the live repair total straight from the walkthrough to surface a profit/ROI verdict on the spot.
- **PWA / offline** — installable manifest + service worker; see "Running it" above.

## Architecture notes

- **No framework.** Vanilla JS, a single in-memory `state` object, and a `render()` that rebuilds `#app` from scratch on most interactions. Text inputs (quantities, serials, deal fields, price edits) bypass full re-render and patch the DOM directly via `data-total`/`data-progress` markers, so typing never loses focus.
- **Event delegation.** One `click` and one `input` listener on `document`, dispatching on `data-action` attributes. No per-render rebinding.
- **Catalog vs. project data.** `DEFAULT_ITEMS` (from the CSV) is the immutable base price list. A `globalCatalog` object (its own `localStorage` key) layers edits/deletions/additions on top, shared by every project. Each project then layers its own `priceOverrides` on top of that. `effectivePrice()` resolves the stack.
- **Room scoping.** Every stateful value is addressed by `stateId`, which is either a bare item id (whole-house groups) or `${roomInstanceId}:${itemId}` (room-scoped groups). This is what lets Bedroom 1, Bedroom 2, and the Living Room track independent quantities for the exact same catalog item without duplicating data.

## Known limitations

See the PDF writeup (question 2) for the full, honest list — in short: the serial-OCR is a heuristic with no validation model; the CDN-hosted libraries (Tailwind/Excel/ZIP/OCR) need one successful online load before they're cached for offline use; and photo-heavy projects can approach the browser's `localStorage` quota.

## Libraries used (all via CDN, no install step)

- [Tailwind CSS](https://tailwindcss.com/) (CDN build, custom theme config inline)
- [xlsx-js-style](https://github.com/gitbrent/xlsx-js-style) — Excel generation with basic cell styling
- [JSZip](https://stuk.github.io/jszip/) — ZIP bundling for export
- [Tesseract.js](https://github.com/naptha/tesseract.js) — on-device OCR for the serial-number assist, lazy-loaded
- Google Fonts (Manrope / Inter)

## AI tool usage

Built with Claude (Anthropic) from the project brief, the price-list CSV, and the reference app provided as scope inspiration — architecture, all application code, asset processing, and an automated headless-browser test pass across every interaction path. See the PDF writeup for the full note.
