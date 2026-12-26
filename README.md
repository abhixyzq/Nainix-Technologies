# Nainix Technologies

An independently addressable, 23-page studio site with Nainix Labs and Project 2057. The source archive contains the site, the optional Node inbox, local font licences, tests and a lockfile. The separate film is QA evidence and is never loaded by the site.

## Run the site

Use Node.js 24. The project uses native TypeScript stripping and the built-in SQLite module. Run commands from the folder containing package.json. No account, external font service or paid API is required.

```sh
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:3000/). The dev command builds the pages, starts the server and watches the server entry. After editing pages, styles or browser modules, run `npm run build` in another terminal and refresh. Restart the server when changing settings. Opening the HTML files from disk bypasses the route and module server.

### Production and checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
node tests/size.ts
npm start
```

Stop the dev server before using the same port for production. Set PORT and HOST as needed. The Node runtime serves dist, applies response headers and gzip, and optionally handles POST /api/enquiry. Static hosting only needs dist after the production build. Serve the site at the origin root, resolve directory index.html files, serve 404.html with a 404 status, and apply the response policy in public/_headers if the host does not read it automatically. Keep the inbox disabled on static hosts. The private preview is a static build.

An independent Playwright driver is included for developer machines. With the server running in one terminal, use another terminal for the following commands.

```sh
npx playwright install chromium
npm run qa
```

An existing Chromium binary can be selected with CHROME. Set QA_URL to a different local server root including its trailing slash. The browser-based checks used for this handoff are also available without installing Playwright. Start the dev server and open [/qa?extra&axe](http://127.0.0.1:3000/qa?extra&axe) and [/qa?routes&large](http://127.0.0.1:3000/qa?routes&large). Keep the tab visible and wait for Complete. These pages exist only in development. The first uses fictional input, a mocked clipboard and a print spy. The second sets the document root font size to 200%. Extra comparison views use /qa?view=mobile, work, shots or lab. None ship in dist.

Optional Linux graphics checks use a local Mesa EGL / GLES installation, Python 3 and FFmpeg with libx264.

```sh
python3 tests/shaders.py
node tests/movie.ts ../Nainix-2057-Crossing.mp4
```

## Owner checklist

Copy .env.example to .env for local settings. The example deliberately has no values. Rebuild and restart after edits. Only enter approved public destinations. Do not put any secrets in the source, public folder or public settings. All fields of src/owner.ts are included in settings.json.

| Setting | Purpose |
| --- | --- |
| SITE_ORIGIN | Approved HTTPS origin used for canonical URLs, robots and all 23 sitemap entries. Leave blank for noindex previews. |
| BUSINESS_EMAIL | Verified public business address for opening an email draft and requesting changes. Required for the optional inbox. |
| WHATSAPP_NUMBER | Verified public WhatsApp number with country code, digits only. |
| CALENDAR_URL | Optional public HTTPS booking link. Displayed only alongside configured contact. |
| ENABLE_INBOX | Set to yes at build and runtime only on a Node server with a persistent volume and a monitored email address. |
| INBOX_DIRECTORY | Server-only directory outside dist. Defaults to data. Keep it out of the repository and protect it with filesystem permissions. |
| RETENTION_DAYS | 1–365 days. The Node inbox defaults to 30. Expiry runs at startup and hourly. Review local backup retention separately. |
| src/owner.ts | Founder bio, verified public project URLs in links, rates in pricing and optional schedule copy in windows. Keys match project or service IDs. Business channels are read from the environment. |
| src/content.ts | Service boundaries, inputs, project status labels, context, decisions and sample descriptions. |
| src/pages.ts | Route inventory, navigation, founder page, operational policies and copy. |
| src/site.css and src/brand.ts | Token definitions, fluid type, four-dot paths, logo, icon paths and sculpture. |

### Launch decisions

1. Confirm the founder details, scope language and status of each project. No public listing, client claim, social account or repository has been assumed. Confirm a current LazyPU listing before adding it. The project identifiers are vishuddham, lazypu, rain, abhikart and lazybill.
2. Confirm a monitored channel. Until then, the action prepares a local message. Visitors can copy, print or download it. They need an existing conversation to deliver it. An external draft still requires the visitor to press Send. Text longer than the URL budget uses a copy-first handoff.
3. Choose the domain, retention and deployment setup. Confirm any confidentiality or transfer terms in an actual project agreement. No DNS or public release has been performed.
4. Test the live destination with permission, including real inbox monitoring, delivery failure and privacy requests. If using the server inbox, give authorised staff a private SQLite viewer. The adapter acknowledges storage only. It sends no notification, forwards no email and accepts no attachment. Use a trusted reverse proxy and an appropriate shared rate limiter if deploying multiple instances. The included limit uses the immediate network peer.
5. Review mobile keyboards, print rendering, assistive technology and 3D timing on the intended devices before public promotion.

### Pricing

The default is Estimate on request. For each service ID, a rate in owner.pricing can supply a base pair, included units, extra pair per additional unit, fees by exact feature name, bundle rules, and an external costs note. Every pair uses minimum and maximum integer paise. Monthly Support is separate. Whole bundles match in listed order. Missing prices return the entire scope to review. Time windows are independent. See src/scope.ts for the Rate definition and tests/commercial.test.ts for isolated fixtures. Test values are never imported by the website.

### Draft and server flow

The draft lives in a single JavaScript module. Internal navigation uses same-origin HTML and History API updates. No personal fields go in paths, storage, cookies or telemetry. A full reload, new tab or close drops the in-memory draft. Copying, downloading or printing makes an independent copy. Manual edits stay in control until the visitor chooses to regenerate. Public service and project slugs are checked against the data model.

When enabled, POST /api/enquiry accepts a JSON object with message, reply, requestId and a blank website honeypot. The handler bounds content, checks origin and type, throttles bursts and validates inputs. A unique request ID in data/leads.sqlite prevents duplicate storage on retries. Failures leave the browser draft intact. No route lists records. To inspect legitimate enquiries locally, use a restricted SQLite connection to the enquiries table. Store and dispose of the database, journals and any backups according to your policy.

## Architecture

The site uses strict TypeScript and esbuild for ahead-of-time HTML generation and small browser modules. This keeps every public route directly readable without a framework server. The Node adapter can be omitted on static hosting. Route definitions and rendered views live in src/pages.ts. The build produces static HTML, same-origin font files, metadata and split ESM modules. The client enhances navigation, demos, menu and proof controls. The estimate and contact editor is imported only when needed.

The agency route never requests the experiment renderer. Project 2057 loads the director on entry, detects WebGL 2 and then requests either Three.js with custom GLSL or the Canvas renderer. The static mark, text and links remain available if graphics loading fails. Both renderers read numeric scope parts, never private draft text.

### Animated invitation

Visit /#ocean or /labs#ocean. A separate Canvas renderer in src/ocean.ts combines directional waves, procedural sky shading and a moonlit reflection. src/tide.ts manages visibility and playback. The sea-thread worker draws frames off the main thread where supported. The section pauses offscreen and begins with a still image for visitors who prefer reduced motion. The round button switches between play and pause.

Open /qa?tides&routes in development to compare live water pixels before, during and after pause. Run `node tests/ocean-preview.ts ../Nainix-Ocean.mp4` with FFmpeg to export eight seconds of the backdrop on its own.

### The ocean crossing

Open /labs/2057#ocean and choose Wake the reflection. The reflected proxy samples the same four motion curves 0.85 seconds ahead and converges during the dive. The WebGL path uses a distinct scene, a reflected world transform and a reduced-resolution render target. It excludes the water from that pass. The Canvas alternative uses a separate pose buffer, reflected scan lines and perspective projection. A seeded triangle-area sampler, instanced windows, reusable geometry and adaptive pixel ratio serve the WebGL path. Rendering pauses in hidden tabs.

Scroll in either direction or use the chapter control. The chapter IDs are origin, ocean, city, heart, worlds, scope and beyond. The heart signal is fictional. The portfolio and districts lead to real studio pages. Choose GOD MODE, hold the mark or type NAINIX outside a field. The seven controls adjust a deterministic simulation with reversible time. Escape, Back and Exit return to the story. Sound is local synthesis and starts muted.

See TESTING.md for measured results and known limits.
