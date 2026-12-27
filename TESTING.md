# Verification report

The Render service reached live on commit c2c242f. Later documentation and the standalone packaging script do not change the hosted service's API. Browser checks used Linux Chromium via Playwright. The PC and Android widths are emulations.

| Check | Result | Scope |
|---|---|---|
| Production build | Pass | Vite and TypeScript. Nonfatal library directive and chunk warnings. |
| Unit tests | 4 passed | Catalog integrity, actions, streamed adapter with fixture, server validation and private endpoint gates. |
| Navigation | 128 passed | Each ID resolves, opens a model or diagram and advances to step two. This is a routing check. |
| Live Render | Pass here | HTTP 200 at /health with 128 topics. Homepage and assets loaded. A separate Windows connection timed out. A private Sites copy and a standalone build are available. |
| WebGL | Pass | Drag, zoom, reset, select and isolate nucleus, DNA and pump. Final cutaway and a 390 × 844 3D view were inspected on the live site. |
| Fallback | Pass | Disabled WebGL intentionally. Fallback image, selection, step navigation and mobile controls. |
| Quiz | Pass | Both cell questions correct, 2/2 and completion after reload. |
| Tools | Pass | 23 lab choices, editable Punnett cross, add child to pedigree, replication fork and side-by-side division. |
| Language | Pass | Roman Hinglish and Devanagari. Hindi exam PDF downloaded, rendered with Poppler and inspected for glyphs and overflow. PDFs use rasterized pages. |
| Offline | Pass within scope | PWA reload after network cut. Single HTML served from in-memory browser interception with networking disabled. Nucleus selection, PDF download and reload passed. Direct file navigation is blocked by the test computer's browser policy. |
| AI, speech and Atlas | Partial | Guided commands work. No paid inference. Live model, real microphone and speaker timing, cloud backup and provider billing remain unverified. |
| Render config | Pass | YAML parsed and checked with Render JSON Schema. CLI unavailable. Deployment created through the Render connector. |

## Reproduce

1. Install Node 24 and Chromium. Run npm ci --include=dev, npm run build and npm test.
2. Create sibling folders named screenshots and scratch. Start the server using npm start. For the browser checks set BASE_URL to http://localhost:3000 and CHROMIUM to the browser executable. The default test server is port 4173.
3. Run node tests/browser.mjs and node tests/model.mjs. The first intentionally disables WebGL and disconnects networking for one reload. The second uses WebGL. The optional tests/demo.mjs recorder additionally requires Playwright's FFmpeg and a compatible local Chromium installation.

## Scope of scientific review

The scans map to 31, 32, 17, 24 and 24 individually selectable entries. The 90 teaching hours are the syllabus allocation. They do not indicate 90 hours of produced narration. The reference check retrieved OpenStax Biology 2e chapter pages and matched gene/chromosomal cause and inheritance against the eleven linked MedlinePlus Genetics pages. NCBI displayed a browser-verification page. Citation availability alone does not verify each scientific claim.

The study material consists of concise summaries, stage sequences and shared interactive diagrams with dedicated models for selected topics. Coverage flags distinguish that from a complete reviewed postgraduate course. Additional authored mechanisms, named historical primary texts and citations, model accuracy review, clinical diagrams, comprehensive mark-specific answers, original drawing guides and broader assessment banks remain open. The code game uses a subset of codons. The pedigree tool edits one family across two generations. Viva and teach-back use keyword comparison. Free-form AI correction and premium speech integration have not been verified or delivered as core offline features.
