# Decisions log

One line per default chosen, with the reason. Newest phase at the bottom.

## Naming

- **Title is HYPERSPIRE, replacing the working title SPIREFALL.** A web and store search on 2026-12-08 found "Spirefall" already used by a roguelite deckbuilder on Steam (planned 2027) and a 2015 iOS endless jumper. The alternatives Fragforge (a browser FPS on Playgama) and Seedstorm (a game-jam title) were also taken. No game called HYPERSPIRE turned up, and the name ties together the Hype system and the arena towers.
- **HYPERSPIRE still needs a formal trademark search before any public release.** The check above was an informal web search only, not a trademark registry search.
- **In-fiction renames:** "The Spirefall" tournament becomes "The Hyperspire". Mode names (King of the Spire), themes (Storm Spire) and enemies (Sniper Spires) keep "Spire" because it now echoes the title.

## Phase 0

- **pnpm 10 + Vite 8 + TypeScript 7 (strict, `noUncheckedIndexedAccess`).** These were the latest stable versions at scaffold time, and the lockfile pins them as the brief asks.
- **Three.js 0.187 WebGL2 renderer only; WebGPU flag not wired yet.** WebGL2 runs on every target today. A WebGPU path adds risk without Phase 0 benefit, so it is revisited in Phase 6.
- **The simulation samples input once per tick; mouse and touch look deltas accumulate between ticks.** This keeps the sim deterministic and replayable.
- **The renderer adds unconsumed look delta on top of the last tick's view angles.** Aim therefore has zero added latency at 144 Hz while the sim stays at 60 Hz. Position is interpolated; view angles are not, because look must feel instant.
- **Button presses are latched between ticks.** A tap that starts and ends inside one 16.7 ms tick is never lost.
- **Mouse sensitivity is stored as cm/360 with an assumed 800 DPI** (debug panel lets you set your DPI). Browsers report raw counts, not physical distance, so DPI is needed for the conversion.
- **Pointer Lock requests `unadjustedMovement: true` first and falls back to standard lock.** Raw input is unsupported on some browsers and OSes.
- **Radial stick deadzones (inner 0.12, outer 0.95) with a quadratic look curve.** Radial deadzones keep diagonals round; a quadratic curve gives fine aim near centre.
- **Stick look rate is 260 °/s yaw and 180 °/s pitch.** These are typical console-shooter defaults, tunable live.
- **The FOV setting is horizontal (default 100°) and converted to vertical for three.js.** This is the shooter convention, so FOV feels the same on 16:9 and ultrawide.
- **The Edge-on-Xbox cursor emulation opt-out is `navigator.gamepadInputEmulation = 'gamepad'`.** Without it the controller drives a mouse cursor instead of the game.
- **Touch input uses Pointer Events filtered to `pointerType` touch/pen.** Hybrid laptops keep mouse behaviour and tablets get touch controls.
- **The test scene is seeded and instanced (about 23 draw calls).** It proves the seed path end to end and leaves the draw-call budget untouched.
- **A `?seed=` URL parameter is written back on every seed change.** The address bar is always a share link. `?daily` loads the Daily Seed; `?perf` opens the overlay.
- **Desktop budget defaults to the integrated-GPU row.** It is the stricter target, so passing it implies passing the discrete row's limits on calls and triangles.
- **CI is GitHub Actions; hosting is GitHub Pages from a `gh-pages` branch.** PR previews go to `/pr-preview/pr-N/` via `rossjrw/pr-preview-action`. This needs no third-party accounts or secrets. Pages on a **private** repository requires a paid GitHub plan; otherwise make the repo public or switch the deploy step to Cloudflare Pages or Netlify (needs an API token secret).
- **No `LICENSE` file yet.** The repo is private and the licence is the owner's call; add one before going public.
- **The Playwright version is pinned to 1.63.0.** It matches the preinstalled browser in the cloud dev container; CI installs its own Chromium.
- **The smoke test uses software WebGL (SwiftShader).** CI runners have no GPU. Frame-rate budgets are therefore measured on real hardware, not in CI.
- **Two starting values not given in the brief:** a 250 ms double-tap dodge window and 0.5 aim-assist slowdown. Both are common genre defaults, recorded in DESIGN.md and to be tuned in Phases 1 and 3.
