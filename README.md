# Spark Estimator

A mobile-first repair-cost estimator PWA built for the Spark Homes Developer Contest. Built for acquisition agents to walk a distressed property, check off needed repairs room by room, and walk out with a structured cost estimate — no signal required.

## Try it live

**[https://zippy-puppy-1376f1.netlify.app/](https://zippy-puppy-1376f1.netlify.app/)**

Open the link on your phone and install it to your home screen for the full PWA experience (offline support, standalone display, app icon).

**Android (Chrome)**
1. Open the link in Chrome
2. Tap the three-dot menu → **Add to Home screen**
3. Tap **Add** — the app icon will appear on your home screen

**iOS (Safari)**
1. Open the link in Safari (not Chrome — iOS only allows PWA install from Safari)
2. Tap the **Share** button at the bottom of the screen
3. Scroll down and tap **Add to Home Screen**
4. Tap **Add**

Once installed, the app works fully offline. On the first load with a connection, the service worker caches the app shell and all third-party libraries (Tailwind, the Excel/ZIP exporter, the OCR engine). Every subsequent launch — with or without signal — runs from that cache.

---

## Running it locally

No build step, no server required. Two ways:

1. **Quickest:** open `index.html` directly in a browser. Full functionality except the service worker (which requires `https` or `localhost`).
2. **Full PWA experience locally:**
   ```bash
   cd spark-estimator
   python3 -m http.server 8080
   # open http://localhost:8080
   ```
   Any static server works — `npx serve`, Live Server, etc. The app has no backend and no build pipeline.

---

## What's included

| File | Purpose |
|---|---|
| `index.html` | The entire application — markup, styles, and JS in one self-contained file |
| `manifest.json` | PWA manifest (install metadata, icons) |
| `sw.js` | Service worker — cache-first app shell, cache-as-you-go for CDN libraries |
| `icon-*.png` | App icons generated from the Spark Group logo (standard + maskable, 192/512px) |

## Feature checklist (brief → implementation)

- **Project management** — create/rename/delete/switch projects from the side panel; each project carries its own selections, quantities, photos, and price overrides in `localStorage`.
- **75+ priced line items, 19 groups, 5 sections** — the full `repair-items.csv` (108 items) is mapped into Interior/General, Kitchen, Bathrooms, Systems & Structure, and Exterior, with every group carrying a "No Action Needed" toggle. Coverage is checked by an automated assertion at load time (`validateCatalogCoverage`).
- **Adjustable rooms** — Kitchens, Bathrooms, Bedrooms, and Living/Common Areas can be added, renamed, and removed freely. Bedroom and Living Area groups reuse the same priced catalog items as Interior/General, scoped per room instance, rather than duplicating pricing data.
- **Pricing** — two distinct layers: a **global price list** (Settings → Price List Settings; rolls out to every project) and a **per-project override** (tap the price on any line item; only affects the project you're in). Items can be added or deleted from the global catalog the same way.
- **Progress tracking** — a radial progress ring on the home screen plus per-section mini rings and a four-state group indicator (untouched / in progress / done / N/A) across every section and room instance.
- **Photos** — camera capture on every line item for general documentation. Equipment items (HVAC, water heater, appliances) additionally run Tesseract.js OCR on the photo to attempt serial-number extraction; the field always stays manually editable.
- **Export** — one tap bundles an Excel cost breakdown (via SheetJS/xlsx-js-style) and every photo into a ZIP (via JSZip), downloaded automatically. A second worksheet logs groups marked "No Action Needed" as an audit trail.
- **Creative addition — Deal Analyzer** — a fourth tab that takes ARV and purchase price, applies editable holding/closing/selling/contingency assumptions, and pulls the live repair total from the walkthrough to surface a profit/ROI verdict on the spot.
- **PWA / offline** — installable manifest + service worker; see "Try it live" above.

## Architecture notes

- **No framework.** Vanilla JS, a single in-memory `state` object, and a `render()` that rebuilds `#app` from scratch on most interactions. Text inputs (quantities, serials, deal fields, price edits) bypass full re-render and patch the DOM directly via `data-total`/`data-progress` markers, so typing never loses focus.
- **Event delegation.** One `click` and one `input` listener on `document`, dispatching on `data-action` attributes. No per-render rebinding.
- **Catalog vs. project data.** `DEFAULT_ITEMS` (from the CSV) is the immutable base price list. A `globalCatalog` object (its own `localStorage` key) layers edits/deletions/additions on top, shared by every project. Each project then layers its own `priceOverrides` on top of that. `effectivePrice()` resolves the stack.
- **Room scoping.** Every stateful value is addressed by `stateId` — either a bare item id (whole-house groups) or `${roomInstanceId}:${itemId}` (room-scoped groups). This lets Bedroom 1, Bedroom 2, and the Living Room track independent quantities for the exact same catalog item without duplicating data.

## Known limitations

See the PDF writeup (question 2) for the full list — in short: the serial-OCR is a heuristic with no validation model; CDN-hosted libraries need one successful online load before they're cached for offline use; and photo-heavy projects can approach the browser's `localStorage` quota.

## Libraries used (all via CDN, no install step)

- [Tailwind CSS](https://tailwindcss.com/) (CDN build, custom theme config inline)
- [xlsx-js-style](https://github.com/gitbrent/xlsx-js-style) — Excel generation with cell styling
- [JSZip](https://stuk.github.io/jszip/) — ZIP bundling for export
- [Tesseract.js](https://github.com/naptha/tesseract.js) — on-device OCR for the serial-number assist, lazy-loaded
- Google Fonts (Manrope / Inter)

## AI tool usage

Built with Claude (Anthropic) from the project brief, the price-list CSV, and the reference app as scope inspiration — architecture, all application code, asset processing, and an automated headless-browser test pass across every interaction path. See the PDF writeup for the full note.
