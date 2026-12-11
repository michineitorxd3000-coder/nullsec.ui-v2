# Nullsec Desktop v2.1 — Repository and Performance Audit

**Status:** The public `main` branch is deployed through GitHub Pages. The latest performance pass passed static JavaScript syntax checks for the core system and app entrypoints. No real-browser FPS benchmark has been run, so runtime performance gains have not been measured.

## Changes made

### Retired A-90
- Removed `a90.js` and `script/Apps/A90/index.html`.
- Removed the script include, settings toggle, terminal commands, FAQ entry, and update-log reference.
- Removed MP4 boot playback and deleted `Videos/Boot.mp4` and `Videos/QuickBoot.mp4`.
- Replaced the boot video with a CSS-driven initialization effect.

### Removed fake account authentication
- Removed the profile picker/login implementation and deleted `auth.js`.
- Removed the nested auth script include from the game library and the stale auth translation hook.
- Removed account-profile UI and account-dependent terminal commands.
- Reason: the previous profile system stored profile records and password hashes in browser storage. It was not server authentication and could not enforce permissions. Nullsec now starts directly without a profile prompt.

### UI and mobile
- Added mobile-first layout rules, dynamic viewport sizing, safe-area padding, reduced-motion handling, and a compact scrollable dock.
- App windows become full-screen on narrow/touch layouts.
- Converted drag interactions from mouse events to Pointer Events for touch-capable devices.
- Added a mobile press-and-hold boot skip; desktop retains the double-Enter skip.
- Added a visible Ciri launcher so mobile users do not need the keyboard shortcut.
- Added responsive layout rules to the game library.

### AI assistant
- Implemented the previously unwired Ciri composer, send action, and mode toggle.
- Added local conversation persistence and clear-conversation support.
- Added FAST, THINKING, and HOMEWORK response modes.
- Uses Ollama's `/api/chat` endpoint on the local device; messages are rendered with `textContent`, not injected HTML.
- Rebuilt the standalone Ciri app with multiple saved conversations, a configurable model name, and responsive layout.

### App cleanup
- Removed the Android pseudo-emulator launcher (it depended on unverified proxy hosts and a no-CORS ping that could not establish service health).
- Removed the Rocket League launcher that used an insecure HTTP URL.
- Replaced Roblox, Crunchyroll, Fortnite, GeForce NOW, Xbox, and cloud-PC iframe wrappers with direct launchers for their provider websites.
- Replaced the fake “proxy” page with an honest Web Launcher; it does not claim to proxy or bypass network controls.
- Replaced the old Cine MP4/redirect page with a local Nullsec Hub.
- Removed unused duplicate Netflix MP4 assets and stale backup/checkpoint files.

### Security and compatibility
- Hardened notification rendering to use DOM text nodes instead of interpolating notification text into HTML.
- Escaped remote music metadata and playlist labels, restricted artwork URLs to HTTPS, validated persisted playlist data, and handled storage write failures.
- Escaped imported game catalog metadata, restricted artwork URLs to HTTPS or image data URLs, and sandboxed locally imported HTML games.
- Hardened the main game launcher to allow only HTTP(S) URLs or inline HTML data URLs; inline HTML runs in a sandboxed iframe.
- Hardened the game-library launcher: remote games open as top-level URLs, while imported HTML is isolated in a sandboxed iframe.
- Tightened Electron BrowserWindow settings: context isolation, disabled Node integration, sandboxing, web security, and a smaller minimum window size.
- Removed tab-cloaking, panic-redirection, and GoGuardian-related settings.

## Verified by repository inspection

- The active `index.html`, `script.js`, `lang.js`, `style.css`, `terminal.css`, Electron entry point, Ciri app, Cine hub, and PS5/game-library page were read back from the preview branch after edits.
- Static scans of the active core files found no remaining A-90, `NullsecAuth`, `auth.js`, boot-video, or old stealth-setting references.
- Confirmed the A-90 module, auth module, boot MP4 assets, old app wrappers, and named backup/checkpoint files are absent from the preview branch tree.
- Confirmed the GitHub connector accepted the file writes and subsequent reads.
- Parsed the main JavaScript files and inline scripts in the game library, Ciri, Spotify, and Web Launcher without syntax errors.
- Checked CSS brace balance and verified all local app paths and local script references resolve in the preview branch tree.
- Scanned key source files for common hard-coded API-key/token patterns; no matches were found.

## Not yet verified — do not treat as release-ready

1. **Browser runtime:** No real browser/device end-to-end test has been run against the preview branch. HTML/CSS/JS behavior still needs desktop Safari/Chrome and mobile Safari/Chrome checks.
2. **Ollama connection:** The AI endpoint has not been tested against a running Ollama server. CORS policy, model availability, response quality, and device performance remain environment-dependent.
3. **Hosted AI:** GitHub Pages is static hosting. A shared online AI assistant requires a separate backend service with server-side API credentials. No backend server was started or deployed.
4. **Games:** Mobile controls and performance depend on each external game's own implementation. Nullsec can make the launcher responsive but cannot add touch controls to a third-party game it does not own.
5. **Third-party apps:** External services can change URLs, require accounts/subscriptions, block embedded use, or be unavailable in certain regions. Launchers now open official provider pages instead of relying on fragile embeds.
6. **Authorization:** Nullsec remains a client-side application without server-enforced user roles or access control. The removed local profile system was not a security boundary.
7. **Electron packaging:** The repository's `package.json` does not currently define an Electron dependency or start/build scripts. The Electron entry point was hardened, but desktop packaging still needs a reproducible dependency/build setup.
8. **Automated tests:** The repository has no existing test suite or test scripts. A syntax/lint/build pipeline has not been run.

## Performance pass — 2026-12-10

- Matrix rain now stops its animation loop when the optimized-background setting is enabled or the browser tab is hidden. Its glow state is applied per frame rather than toggled for every glyph.
- The interactive NULLSEC logo remains one horizontal word with its existing 5×7 glyph patterns and diagonal N. Dot radius increased from 5.15 to 5.3; the grid pitch and letter gap were preserved. The canvas clears only the previous dot bounds and pauses while the tab is hidden.
- Face-background particles are rendered into a cached layer on enable/resize instead of regenerating 22,000 particle positions on every animation tick. Its animation pauses in hidden tabs.
- The media visualizer no longer runs continuously while idle. It runs only while media is playing, with a 25 FPS render cap and cached canvas sizing.
- Removed unused global Marked and MathJax downloads from the home page.
- Added an automatic low-FPS fallback that disables Matrix rain and expensive blur/glow effects after sustained frame drops.
- The soundboard renderer now creates 72 pads at a time from its 1,800-entry catalog, appends more as the user scrolls, debounces search, reuses paused audio elements, and removes ended sounds from its active list.
- Inspected all app entrypoints: Cine Hub, Ciri, Discord, Fortnite, GeForce NOW, PS5 library, Roblox, Spotify, Cloud PC, Web Launcher, and Xbox. Inline JavaScript syntax checks passed. The larger PS5 and Spotify apps load only when opened; lightweight launchers have no continuous animation loops.

## Verification

- Core `script.js`, `facebg.js`, the optimized soundboard module, and inline scripts in app pages passed JavaScript syntax parsing.
- `style.css` and `terminal.css` passed brace-balance checks.
- GitHub Actions deployment run #13 completed successfully for commit `28d1b700caccd1b64f8fabc5ec60aa60327be2dc`.
- Public site: https://michineitorxd3000-coder.github.io/nullsec.ui-v2/

## Publication status and remaining limitations

The static frontend is deployed and future pushes to `main` trigger deployment automatically. This is not a production runtime certification: no live desktop/mobile browser FPS benchmark or end-to-end sound playback test was run in this pass. Third-party app availability and compatibility remain controlled by their providers. GitHub Pages does not host the Ollama backend; Ciri still requires Ollama on the visitor's own device or a separately hosted backend.
