# BioVerse AI

A personal CC-12 study space for M.Sc. Zoology, Paper II, Semester 1. Start with the cell, then select a structure, step through a process, or open Virtual Lab. Change the reading language in the top bar. Set a display name in Settings. No account or paid provider is needed for the built-in course.

## Study workflow

1. Drag the animal cell, scroll or pinch to zoom and tap a label. The stacked layers icon controls visibility, transparency, cross-section, isolation and the working diagram. The scale menu moves from body to molecular components. Sizes, durations, protein shapes and colours are illustrative.
2. Try DNA replication, the sodium–potassium pump or meiosis. The player can pause, replay one step or jump along the timeline. Turn on narration for subtitles. Speech requires supported browser voices. Try installing an OS Hindi voice when none appears. Recognition may send audio to the browser provider.
3. In guided mode, type a command such as “Golgi dikhao”, “play”, “slow”, “exam” or “quiz”. Free-form answers require the optional live provider. For an exact step, pause before asking.
4. Answer both lesson questions correctly to record completion. My Progress shows study time while the tab is visible, weak topics, bookmarks and revision due after 24 hours. Adjust the daily goal in Settings. Exam Prep offers practice answers and PDFs for 2, 5, 10 and 15 marks. These are study formats only.
5. Export your progress before switching domains, browsers or devices. Each origin keeps its own local data. Export includes personal chat history, so keep the file private. Import replaces local study data after confirmation.

## Run on Windows, Linux or macOS

Install Node.js 24 LTS and Git. In a terminal run

```sh
git clone https://github.com/aakashchoure5/bioverse-ai.git
cd bioverse-ai
npm ci --include=dev
npm run build
npm start
```

Open http://localhost:3000. To edit with hot reload, stop the production server and run `npm run dev`. Use a current Chrome or Edge browser. Try Medium, Low or 2D in Settings if rendering is slow. Hardware acceleration helps on integrated graphics. The installed web app caches reading material and assets after its service worker finishes downloading them. Network-only features stay unavailable offline.

To create a self-contained copy, run `node scripts/portable.mjs ../BioVerse-Offline.html`. Save it to a permanent folder and open in Chrome. This embeds scripts, fonts and fallback artwork. No API connection is made. Local-file storage depends on browser policy. Use export for durable progress. Changing the file location can change its storage scope.

## Render

The existing deployment is a single Node web service in Singapore on Free. The URL is https://bioverse-ai-gnjh.onrender.com/. Auto-deploy is off. The existing service is managed directly. To release changes, push to main, choose Manual Deploy and Deploy latest commit, and verify /health, /api/status and a browser session. Do not create a duplicate from the Blueprint.

To create an independent deployment in a different workspace, connect your fork using New → Blueprint with the root render.yaml, verify Free and the commands before applying. Alternatively choose New → Web Service and use Node with the commands below. Check the live plan and included usage first.

| Setting | Value |
|---|---|
| Build | npm ci --include=dev && npm run build |
| Start | npm start |
| Health | /health |
| Runtime | Node 24 |
| Region | Singapore |
| Auto-deploy | Off |

The host supplies PORT. The service binds to 0.0.0.0. Set APP_ORIGIN to the exact HTTPS origin without a trailing slash if using a custom domain. On Render the default is RENDER_EXTERNAL_URL. The app is public. Optional data and provider endpoints require the owner code. Use HTTPS for remote access.

**Budget.** Estimated incremental fixed cost is USD 0 per month for Render Free and Atlas M0 within included allowances. Live AI is disabled by default and costs USD 0 in that state. Free compute can sleep. Build minutes, bandwidth and free instance hours may be shared with other services. Review [Render usage and limitations](https://render.com/docs/free) and check billing before increasing usage. Credit balance, remaining allowances and individual credit eligibility are unverified. Hosting credits do not pay for AI tokens. Never switch on paid add-ons or increase limits without explicit approval.

## Configuration

Local server secrets belong in a gitignored .env, copied from .env.example. Configure hosted values in Render → Environment. Never add secrets to VITE_ variables, static HTML, screenshots or Git. No database or provider settings are required for local lessons.

| Variable | Meaning |
|---|---|
| STUDY_CODE_SHA256 | SHA-256 hexadecimal digest of a long, unique owner access code. Takes precedence over STUDY_CODE. |
| STUDY_CODE | Alternative high-entropy server-only owner code for local development. |
| MONGODB_URI | Optional Atlas SRV URI using a dedicated user. Database is bioverse. |
| AI_API_KEY, AI_MODEL | Server-only provider credential and model name. Leave empty until approved. |
| AI_BASE_URL | Compatible base URL. Default https://api.openai.com/v1. Use a trusted HTTPS provider. |
| AI_DAILY_USAGE_LIMIT | Max calls per UTC day, default 10. |
| AI_MONTHLY_BUDGET_USD | Monthly request reservation ceiling. Default 0 blocks all paid calls. |
| AI_MAX_REQUEST_USD | Conservative maximum estimate per request in USD. Default 0 blocks all calls. Set from approved token prices before enabling. |
| PORT, APP_ORIGIN | Local port, allowed origin. |

Use your password manager for an owner code of at least 32 random characters. Enter the owner code under Settings only on a trusted device when live AI is enabled. The provider key stays server-side. The app sends the question, recent history, learning state and relevant lessons to the configured provider only for live questions. The browser never evaluates generated code. Only enumerated, validated actions can change the viewer. Do not enter private medical information.

The server charges a request reservation before contacting a model, including failed requests. Approximate monthly cost equals input tokens × input price plus output tokens × output price, using matching price units. The app limits requests and estimated reservations, not the provider invoice. File counters are ephemeral on Free. When MongoDB is enabled the monthly ledger also enforces atomic reservations across restarts. Set provider-level limits as well. Usage shown in Settings can lag after restart. No paid live request was made during verification.

## Activating optional private backup

The Free Atlas cluster exists. The Atlas tool rejected creation of its application user. Credentials and network access have not been provisioned. The deployed Render service holds only a digest of a private owner code. Keep the separate owner-code file outside this repository.

1. In Atlas → Project 0 → Database Access create a password user restricted to the BioVerse cluster with readWrite on **bioverse** only. Do not grant administration privileges.
2. In the Render service choose Connect → Outbound. Copy its current outbound ranges to the Atlas project's IP Access List. These ranges are shared regionally. Do not open access to the entire internet.
3. In Atlas choose Connect → Drivers → Node.js. Put the SRV URI with correctly percent-encoded credentials in the **Render service environment** as MONGODB_URI. Save and redeploy. Never paste a password into chat. If replacing the owner code, update STUDY_CODE_SHA256 too.
4. After a successful deployment verify that /api/status reports cloud enabled. In My Progress → Private cloud backup, save and restore a test profile after first exporting the current one. Cloud backup is explicit and single-user. It stores completion, recent lesson IDs, minutes, quiz results and bookmarks. Name and chat history stay local. Only use it after an authenticated round trip succeeds. The standalone and mirror versions use local storage only.

## Adding a subject

The current content is built from data/tree.txt, data/lessons.txt and data/hinglish.json. Each unit starts with # followed by its title and hours. Each group starts with @ and contains its title, OpenStax section slug and diagram kind separated by vertical bars. Each lesson has a unique lowercase identifier followed by its name. Match that identifier in the lesson file, whose fields are ID, ordered stages separated by >, English explanation and Hindi explanation. Add new pronunciation mappings in the dictionary. Verify Roman Hindi manually.

Run `node scripts/catalog.mjs`, review src/catalog.json and SYLLABUS_COVERAGE.json, and add topic-specific steps and references in src/learning.ts. Add visual rules in Lab.tsx, Mechanisms.tsx or models.ts. Include keyboard and mobile checks and distinct assessment items. Keep review flags false until evidence exists. Retest topic selection before adding IDs to data/smoke-tested.json.

For another semester, create a separate content pack, scope identifiers and local storage keys by course, supply the new course metadata, and update the course selector, server validation and tests. The lesson player, rendering engine and UI are reusable. This release ships one course. It does not automatically transcribe uploaded syllabus scans.

See TESTING.md and PROJECT_PROGRESS.md for the release boundary. Educational illustrations are schematic. Historical discussions are not scientific evidence. Medical content is for study, never for personal diagnosis.
