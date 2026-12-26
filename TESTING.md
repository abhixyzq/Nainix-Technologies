# Nainix Technologies · Release checks

19 December 2026 · Private preview · No external deliveries

## Results

| Check | Observed result |
| --- | --- |
| Build and static analysis | Production build wrote 23 routes and a 404. Strict type checking and ESLint passed. |
| Automated tests | 11 passed, including repeatable moving water at two resolutions. Price rules, missing fees, dependency removal, geometry, draft encoding, inbox validation, idempotency, simulated failure, origin, throttling, reflection timing, reversibility and project identity are covered. |
| Local browser | All 23 pages loaded directly and again on refresh. There were 23 distinct primary headings, 23 distinct titles and a real 404 for a missing route. |
| Layout | No root horizontal overflow at the seven emulated sizes below. The doubled-root-font run also completed without overflow. |
| Accessibility | The second axe-core run reported no violations in the selected WCAG 2.0/2.1 A and AA rule tags on the default route states. Footer contrast and the logo’s accessible name were corrected after the first run. This is automated coverage only. The handoff button measured 5.00 to 1. |
| Navigation | Paid trial selected in contact, browser Back closed the menu and restored the work filter, and a RAIN case-study return restored its selected world. |
| Builder | Review, feature dependency, edited message, copy success and fallback, plain-text Blob contents, print invocation and clear passed in the dev harness. The clipboard and print functions were test doubles. No system printout or real file save was required. |
| Proof controls | Width change and reset, basket prices, RAIN retry, empty product and campus results, queue movement, duplicate detection and sample receipt were exercised. |
| Labs continuity | Five in-page journeys preserved an edited brief, restored the chapter after the playground and removed the canvas on exit. Simulated context loss showed fallback links and a synthetic restore brought back the renderer. This does not measure GPU memory. |
| Graphics | The managed browser had no WebGL 2 context. Its Canvas path was inspected above and below the water. Metal, water and background shader pairs compiled and linked in Mesa llvmpipe through a standalone GLES 3 harness. The analytic pose test confirmed 850 ms separation. |
| Asset audit | Built paths and data URLs passed the media checks. The browser harness found no unexpected external resources or early 3D renderer requests. Internal route and fragment targets, IDs, titles and descriptions passed the static checks. |
| QA film | 16 seconds, 1280 × 720, 384 video frames at 24 fps. A deterministic Canvas render with QA captions shows assembly, the reflected movement, the crossing and the return. It is a separate silent export, not a screen capture or a performance benchmark. |

### Viewports

320 × 740, 360 × 800, 390 × 844, 768 × 1024, 844 × 390 landscape, 1366 × 768 and 1440 × 900. Browser frames were emulated. Visual inspection included home, paid trial, contact, estimate review, VISHUDDHAM, Figma to code, the ocean, the city, GOD MODE and portfolio worlds. The final mapping ties both renderers to project IDs.

### Production payload

Cold entry sizes from node tests/size.ts, in bytes. Total includes the page HTML, same-origin styles and scripts, both WOFF2 fonts and settings when requested. The script applies gzip to text and counts fonts in their saved compressed form. Figures exclude headers, favicon, follow-on navigation and any platform wrapper.

| Entry | Total bytes | JavaScript bytes |
| --- | ---: | ---: |
| Home | 81,694 | 10,050 |
| VISHUDDHAM | 79,056 | 10,050 |
| Estimate | 84,845 | 16,002 |
| Labs index | 85,138 | 13,854 |
| Project 2057 with Canvas | 92,592 | 19,965 |
| Project 2057 with WebGL | 232,688 | 160,061 |

### Moonlit ocean update

The homepage and Labs invitation both passed the browser pixel-change check for automatic motion, stable pause and renewed movement at 390 and 1440 CSS pixels. The homepage loads an additional 3,804 gzip bytes as the ocean approaches the viewport and the worker starts. That asset cost is already included above for the Labs index. Browsers without the worker path use a slightly smaller Canvas module.

### Coverage limits

The workspace Chromium launcher lacked its executable. The supplied standalone Playwright command could not run here. The independent development harness was run in the managed Chrome browser. The shader harness validates program compilation and linking, not the complete WebGL draw path. Real WebGL device output and context restoration, physical mobile keyboards, hardware sound output, reduced-motion OS preferences, screen readers, sustained frame rates, long-session memory, LCP, CLS and real-user latency remain unverified. The 200% run changes root text sizing, not the operating system zoom setting.

No account, domain, inbox, public product URL or price sheet has been assumed. No live submission, purchase or callback was made. The listed studies are interactive illustrations, concepts or prototypes based on the supplied descriptions. See README.md for owner configuration and launch steps.
