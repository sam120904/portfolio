# Portfolio studio

## Review on localhost

Use Node 24.12 or later in the 24.x line, npm, Chrome, the Firebase CLI and Java 21. Run `npm ci` first. Keep one terminal running `npm run emulators` and a second running `npm run demo`. Run `npm run demo:account` in a third terminal. It generates a new local password for the emulator owner and prints it once. Open [the studio](http://127.0.0.1:5192/admin) and [the portfolio](http://127.0.0.1:5192/#home).

This demo uses volatile data. It does not need a cloud project. Clear any conflicting environment overrides before starting. Plain `npm run dev` uses .env.local and serves the embedded content if Firebase is unconfigured. The Vite preview command only serves static assets.

## Stages and architecture

1. Audited the single React 19, Vite 7 and Tailwind 4 site at 368eeed. It had 10 hash sections, 5 projects, 15 skills, 2 positions, 1 degree, 2 hackathon results, 4 credentials, 3 learning entries and 5 contact links. It had no server or database. Keep the existing scroll container, video, audio controls, saved preferences, GSAP and canvas guides, Three.js assembly, reduced motion and responsive layouts. The prior screenshot archive is historical.
2. The public entry in src/main.jsx loads src/Public.jsx. src/App.jsx, src/engineering.css, src/components/{IntroOverlay,ProjectCard,MediaImage}.jsx and flight/{FlightGuide,SuitScene}.jsx use structured hero copy, stable project IDs, responsive media and general fallbacks. src/data/portfolio.js is the original public baseline and first migration source. The YOLO repository is still unspecified. The updated PDF stays byte-identical to the Git blob via .gitattributes.
3. src/admin holds the login and studio with overview, identity, about, projects, skills, experience, education, achievements, credentials, learning, contacts, documents, SEO, media and assistant screens. index.html skips the intro on /admin. vite.config.js and vercel.json route to one Node API in api/content.js. The API authenticates, validates and authorizes all editor actions via server/{firebase,store}.js and shared/content.js. The browser loads the Firebase app and auth modules only on admin. Zod validates both the editor and service. Deploy firestore.rules before enabling the API.
4. server/media.js handles Cloudinary uploads. src/admin/Fields.jsx supports galleries, sorting, upload previews and file replacement. The media library shows the latest 100 assets.
5. mcp/server.js uses the official MCP SDK over stdio. shared/tools.js defines the public tool schemas. server/tools.js applies the same checks and draft persistence as the dashboard.
6. src/components/Search.jsx and search.css render results. shared/search.js handles ranking, tag matches and source excerpts. server/search.js uses the same ranking for direct API clients.
7. The package scripts, tests, ESLint config, Firebase emulator config and Vercel rewrites support local and hosted checks. Use separate preview and production credentials.

## Connect production

1. Create a dedicated Firebase project with a default Firestore database, register a web app, enable email/password authentication and create the single administrator. Copy that account's immutable UID. Disable unused providers and restrict signup where available. Use a dedicated server service account with the minimum Firestore read/write and Firebase Auth user lookup permissions. Direct client database access is denied. Server credentials use IAM and the API verifies revocation and the UID.
2. Review the target project and apply the deny-all client rules with `firebase deploy --only firestore:rules --project YOUR_DEDICATED_PROJECT_ID`. These rules cover the entire database. Do not apply them to an unrelated shared database.
3. Set the names in .env.example in the Vercel environment or .env.local. FIREBASE_SERVICE_ACCOUNT is a one-line JSON service-account object. FIREBASE_WEB_API_KEY and FIREBASE_PROJECT_ID are public Firebase client identifiers. Keep ADMIN_UID and service secrets server-side. Never use VITE_ for secrets or configure emulator hosts on Vercel.
4. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET for server uploads. In a dynamic-folder environment, create the `portfolio` folder and a dedicated Media Library User key. Grant that key Manager on this folder only via [Cloudinary folder operations](https://cloudinary.com/documentation/admin_api_folder_operations) so the CMS can upload and remove files. Keep the root key out of Vercel. Verify PDF delivery in Cloudinary security settings. Upload only public portfolio media. Even unpublished uploads have public delivery URLs. PNG, JPEG, WebP and PDF are accepted subject to their destination. The 2.9 MB cap allows for base64 overhead. Upload only trusted PDFs. Header checks do not sanitize active PDF content. Detach old media, publish and remove it from Media. A new résumé should be verified by opening the delivered PDF.
5. Portfolio search runs in the browser over the loaded published content. No search provider or key is needed. Direct API searches have a separate 24-request limit per client per minute.
6. Deploy using the existing Vercel Git integration. Set Node 24.x, build with `npm run build` and serve dist with the api directory enabled. Sign in at /admin. The original public baseline loads when the database is empty. Review the counts and Preview, then select Publish once to migrate. Existing data takes precedence on every subsequent load. Save draft never replaces live content. A project marked Draft is excluded from the next publication, including an existing project previously published. Preview shows the result of publishing. Editing a project title preserves its drawing and guide mapping. Review custom guide dialogue when changing underlying facts.
7. Check the admin denial path, uploads, downloads, search, keyboard navigation, both themes and the ten sections on preview before promotion. Keep backups of the Firestore documents and Cloudinary assets. A code rollback does not undo a publication.

## Firestore schema

| Path | Purpose |
| --- | --- |
| portfolio/draft | Validated working copy, revision and 20 recent actions |
| portfolio/live | Atomic public snapshot and matching revision |
| media/{id} | URL, kind, format, size, public ID, creation time and version |
| access/assistant | Owner and one Windows public key with recent request IDs, or one temporary key digest with its expiry |
| access/pending | One pending change with a 15-minute review window |
| limits/{hash} | Request count and expiry window |

The snapshots contain serialized structured data bounded to 400 KB each. This keeps a personal site to one read and makes reordering and publication atomic. Revision checks prevent silent overwrites. The public copy excludes project drafts and editor history. Identity includes contact copy, hero and résumé URL. Education records also supply the About degree. Project entries hold featured state, stack, tags, highlights, notes and links. Certifications also feed Wins. Media metadata stays separate.

The public bundle always contains the original public information, including the original contacts and résumé. The baseline may briefly display during fetch or during outages. For permanent removal of previously public data, update the baseline, assets and caches too. SEO edits update the browser title and description. Static HTML metadata for crawlers that skip JavaScript remains in index.html.

## Update the portfolio from Codex

### Windows checkout

1. Start a new Codex chat in the trusted portfolio folder. The local `.codex/config.toml` registers the server for this project only. Run `codex mcp get portfolio` to inspect the registration.
2. Run `npm run mcp:pair` in this folder on your own Windows account. Windows creates or reuses a non-exportable signing key in the current user's software key store. The command displays only the public pairing code.
3. Sign in to [Portfolio Studio](https://portfolio-nu-three-31.vercel.app/admin) as the owner. Open **Assistant**, paste the code from your terminal and choose **Pair Windows account**. Resolve pending proposals first. Pairing replaces the previous assistant key. Never accept a code supplied by another person.
4. Ask Codex, “Use the portfolio MCP server to list my projects and the current draft revision.” Then try “Read the latest draft and propose a new subtitle for FoodSaver using the portfolio MCP. Leave everything else unchanged.” Provide the new text you want.
5. For existing entries, use **Assistant → Refresh pending changes → Apply to draft** within 15 minutes. Only one proposal can be pending. Save any open edits first. New projects are private drafts immediately. Reload after creation and change the project status to Published when ready. Check **Preview**, then **Publish** yourself.
6. Leave the account paired for recurring use. Choose **Assistant → Revoke** to disconnect the PC and clear pending requests. If you lose the PC, revoke from another trusted device. Resetting your Firebase password or disabling the owner blocks the pairing. To pair again, repeat steps 2–3.

Windows signs individual requests for the production portfolio. The server checks the current owner, signature, timestamp and unused request ID. Keep the PC clock synchronized. Programs running as your Windows user can request signatures, so lock your PC when away and use a separate account on shared computers. The pairing does not require a Windows Hello prompt.

Only the Firebase UID in `ADMIN_UID` can use the dashboard. Keep Firebase Authentication → Settings → User actions → Enable create (sign-up) off. The login screen is public. The server checks every editor action, and the assistant never receives a Firebase service account or permission to publish.

### Recreate the project registration

The absolute Windows paths in this local configuration are specific to this PC. Use your actual trusted checkout and Node executable if you move the project. Keep this machine-specific file out of Git.

```toml
[mcp_servers.portfolio]
command = "C:/Program Files/nodejs/node.exe"
args = ["C:/Users/Samarth/Downloads/portfolio/mcp/server.js"]
cwd = "C:/Users/Samarth/Downloads/portfolio"
startup_timeout_sec = 20
tool_timeout_sec = 35

[mcp_servers.portfolio.env]
PORTFOLIO_URL = "https://portfolio-nu-three-31.vercel.app"
PORTFOLIO_WINDOWS_DEVICE = "1"
```

For temporary access, revoke any current pairing first. Under **Assistant → Temporary access for another MCP client**, generate a one-hour key. Omit `PORTFOLIO_WINDOWS_DEVICE`. Use `PORTFOLIO_WINDOWS_KEY = "1"` and `npm run mcp:connect` for a Windows encrypted temporary key. Other clients can run `node mcp/server.js` with only `PORTFOLIO_URL` and `PORTFOLIO_TOKEN` supplied privately in the environment. Keep temporary keys out of chat and config files. For emulators use `http://127.0.0.1:5192` and an emulator key.

Read tools include get_portfolio_profile, list_projects, get_project, list_skills, get_experience, get_education and get_portfolio_content. Write tools include create_project, update_project, delete_project, update_profile, update_skills, update_experience, update_education and update_resume. Always read the latest revision before submitting a write. Creating a project adds a draft. Existing records require review under Assistant → Refresh pending changes → Apply to draft. Deletion also requires the exact project name. Resolve one proposal at a time because the next replaces it. Review all drafts before manually publishing.

## Verification

- Run `npm run lint`, `npm test`, `npm run build` and `npm audit`.
- With disposable local emulators and the demo running, `npm run test:emulator` replaces **demo** content, rotates demo credentials, tests rules, permissions, revisions, real stdio MCP, project editing, publishing, search and browser layouts. Run `npm run demo:account` afterward to rotate the local password.
- `node --env-file=scripts/emulator.env tests/providers.js` checks local search and the media adapter with stubbed uploads and a real local Firestore emulator.
- Search ranks exact matches, tags and related concepts. Queries entered in the portfolio stay in the browser. Results link to the relevant published sections.
