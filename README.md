# HYPERSPIRE

A browser-first, run-and-gun arena shooter in which every stage is generated from a seed you can share by voice, such as `NEON-FERRY-ORBIT-77`. It plays with keyboard and mouse, an Xbox controller or touch, and later ships to Steam, Steam Deck, Xbox (Edge) and mobile from one TypeScript codebase.

**Status: Phase 7 (online).** Play online with up to 8 people against an authoritative server (`pnpm server`): lobbies with seed voting, client prediction, lag-compensated hitscan, and two new modes, Core Heist and King of the Spire (also offline against bots). Phase 6 added: a bare launch opens a controller-, keyboard- and touch-navigable main menu (Quick Play is one press), with Settings, remappable bindings, accessibility options, a profile stored in IndexedDB, achievements, a PWA that plays offline, and an Electron/Steam build in `desktop/`. Phase 5 added: Every load builds a fresh arena from a seed (today's Daily Seed by default). Arena modes pit you against bots: Frenzy, Duel or Team Frenzy, with eight original contestants at skill tiers 1 to 8. The new **Gauntlet Run** (`?mode=gauntlet`) is a solo run through sealed rooms of enemies to the Foreman's Construct, against the clock and par, with a style multiplier and a local Daily Seed leaderboard. Twelve weapons plus the Last Light super weapon, Overclock mods from Chaos Crates, nine stackable mutators, six themes, Live Remix (the arena rebuilds itself every minute), an arena assembly intro and an adaptive soundtrack on the game's beat clock. The Phase 1 MOVEMENT LAB (no combat) is still at `?map=lab`. See [ROADMAP.md](ROADMAP.md) for the plan and [PROMPT.md](PROMPT.md) for the full design brief.

## Run it

Requires Node 22+ and pnpm 10 (`corepack enable` installs pnpm).

```bash
pnpm install
```

```bash
pnpm dev
```

Open the printed URL. To test on a phone or an Xbox on the same network, open the "Network" URL that Vite prints.

## Controls

| Action | Keyboard and mouse | Xbox controller | Touch |
|---|---|---|---|
| Move | WASD | Left stick | Drag on left half |
| Look | Mouse (click to capture) | Right stick | Drag on right half |
| Jump / double jump | Space | A | JUMP button |
| Slide / crouch | Ctrl or C (while running = slide) | B | SLIDE button |
| Dodge | Shift, or double-tap a direction | LB | DODGE button, or flick on the right half |
| Mantle | Forward + jump at a ledge | | |
| Fire / alt fire | Left / right click | RT / LT | FIRE button |
| Weapons | 1 to 9, 0, -, = (slots 1 to 12), mouse wheel | RB next, Y last weapon | WPN button, or tap a slot |
| Quick punch | V | RS (click) | |
| Scoreboard | Tab (hold) | View | |
| Harpoon (Movement Lab only) | Hold left click, aimed at a glowing anchor | RT | FIRE button |
| Blink Disc | Q (throw, press again to teleport) | X | BLINK button |
| Respawn (after a frag: fire or jump) | R | | |
| New random map | G | | |
| Seed screen (type, share, Daily Seed) | M | | |
| Overlays: nav graph, item heatmap, sightlines | F6, F7, F8 | | |
| Noclip fly | N | | |
| Hide help | H | | |
| Debug panel | F1 or ` (or open with `?debug`) | | |
| Performance overlay | F3 | Hold View for 2 s | |

You can switch device at any time; the on-screen hints change to match.

## Seeds

- A seed looks like `PEBBLE-TITAN-HAWK-18`. The same seed always builds the same map, in every browser.
- The URL holds the current map: `?seed=PEBBLE-TITAN-HAWK-18&mode=duel&theme=glacier-relay`. Modes are `frenzy`, `duel`, `team` and `gauntlet`; themes are `neon-foundry`, `orbital-cathedral`, `glacier-relay`, `storm-spire`, `flooded-server-farm` and `candy-reactor` (left out, the seed picks one).
- The seed screen (M) has Random, Daily Seed, Copy link and your recent seeds.
- The debug panel's **Map generator** folder has the overlays, JSON export and the generator tunables.

## Trying the Gauntlet Run

- Open `?mode=gauntlet` (with any seed; the Daily Seed by default). Clear a room and the next one opens. Each cleared room adds a permanent Overclock stack. Health refills between fights.
- The HUD shows the room, your clock against par, the style multiplier (keep moving, chain frags, frag in the air) and your score. A boss bar appears for the Construct.
- When you finish, the run goes on this browser's board for the seed (top 10). Fire or Enter runs it again; G picks a new seed.
- The debug panel's **Gauntlet Run** folder has the director, par, scoring and fairness tunables, and **Skip room**. A run that used Skip room is not recorded.
- `pnpm exec tsx tools/dev/gauntlet.ts --daily 20` plays 20 Daily Seeds with the runner bot and reports run lengths.

## Trying the arena extras

- `?mut=lowgrav,turbo` stacks mutators: `lowgrav`, `rails`, `turbo`, `vampire`, `chaos`, `lava`, `pinata`, `mirror`, `glass`. They are also in the debug panel's **Mutators** folder.
- Live Remix: the arena changes every 60 s after a 10 s warning. The debug panel's **Live Remix** folder has the schedule and **Remix now**.
- Chaos Crates (on ammo spots) give a 30 s Overclock mod to every weapon. The Last Light drops every 4 minutes or from a Spectacle; steer it with the mouse or stick.

## Trying the bots and modes

- `?mode=frenzy|duel|team|heist|koth` picks the mode (with the seed, as above). `?bots=N` sets the bot count (0 to 11) and `?tier=T` their skill (1 = beginner, 4 = default, 8 = expert).
- The debug panel's **Bots** folder has count, tier, mixed tiers, shoot back and taunts; **Match and Hype** has the limits, countdown and every Hype weight. **Restart match** applies the changes.
- Tab (or View) shows the scoreboard with each bot's role and tier. When the match ends, fire or Enter starts a rematch on the same arena and G builds a new one.
- `pnpm bench:bots` runs headless duels between tiers (`--a 4 --b 2 --seeds 40 --minutes 3`).

## Trying the combat

- Weapons lie on the map; walk over one to pick it up. A second Tally Pistol makes Twin Tally.
- The tricks:
  - Punch an incoming projectile (parry).
  - Aim at your feet with the Doorbreaker (shotgun jump, about 4 m).
  - Bounce a Buzzhound blade three times and it homes.
  - Fire an Arc Orb and hit it with the beam (Overload).
  - Fire a prism shard with the Prism Rail's alt, then rail through it (five beams).
  - Throw saws into a Gravity Knot (saw ring).
  - Park rockets in a Chrono Mortar slow dome (they leave at triple speed).
  - Let go of the Magnet Harpoon mid-swing (slingshot).
  - Leave an echo next to an Arc Orb (delayed Overload).
  - Fire the Drop Cannon on the beat ("ON THE ONE").
- The debug panel has **Combat**, **Weapons** and **Audio** folders.
- Screen shake has a slider under **Camera and comfort**; Reduced Motion turns it off.

## Trying the movement

- The debug panel's **Feel variants** folder switches dodge A/B and air control A/B. These are the two open feel choices for Phase 1.
- **Sandbox** in the debug panel records a replay, plays it back and exports it as JSON.
- **Camera and comfort** has Reduced Motion (turns off FOV kick and landing dip), FOV and the individual effects.
- `?perf` opens the performance overlay on load, and `?quality=low|medium|high` sets the starting quality tier.

## Menus, pause and settings

- A bare URL opens the main menu; **Quick Play** starts the arena already built behind it. `?play` skips the menu, and `?seed=` share links go straight into that seed.
- **Pause:** Esc, the controller's Menu button, or the pause button on touch. Pause has Settings, Share seed, Favourite and Quit.
- Menus work with a controller (D-pad/stick, A, B, LB/RB for tabs), the keyboard (arrows or WASD, Enter, Esc, Q/E) or touch alone.
- **Profile → Profile code** exports or imports your whole profile (settings, bindings, stats, seeds, boards, achievements) as text.

## Playing online

Online play needs the game server running somewhere:

```bash
pnpm server
```

It listens on port 8787 (`PORT` to change) with WebSockets on `/ws` and a health check on `/healthz`. With `pnpm dev` or `pnpm preview` running on the same machine, the game finds it at the default address, because both proxy `/ws` to port 8787. Otherwise enter the address in *Play online → Server* (`host:8787`, or `wss://…` behind TLS) or add `?server=host:8787` to the URL.

In the game: Main menu → **Play online** → **Quick Match** (any open room) or **Create room** (share the four-letter code) or **Join by code**. In the lobby, vote for one of three seeds and modes, then **Ready**. When everyone is ready a 3 s countdown starts. Bots fill the empty seats, and after the results the room votes again.

The modes online are Frenzy, Team Frenzy, Core Heist and King of the Spire (and Duel with exactly two players). Core Heist and King of the Spire are also in *Custom match* offline against bots.

To try latency without a network, `pnpm net:harness` runs 8 simulated clients at 100 ms against an in-process server and prints corrections, rewind agreement, bandwidth and server tick time (`--clients`, `--rtt`, `--jitter`, `--seconds`, `--mode`, `--nofire`).

## Install as an app (PWA)

The production build is a PWA. In Chromium browsers use *Install* in the main menu; on iOS use Share → Add to Home Screen. After one visit the game plays offline against bots, share links included.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server with hot reload |
| `pnpm build` | Typecheck and production build to `dist/` |
| `pnpm preview` | Serve the production build on port 4173 |
| `pnpm test` | Vitest unit tests |
| `pnpm e2e` | Playwright tests against the production build and a local game server (run `pnpm build` first) |
| `pnpm typecheck` | TypeScript only |
| `pnpm bench:bots` | Headless duels between bot tiers; prints wins, frags and accuracy (`--a`, `--b`, `--seeds`, `--minutes`) |
| `pnpm exec tsx tools/dev/perfBudget.ts` | Peak draw calls, triangles and heap per mode and tier (against a running dev server on 5199, or `--url`) |
| `pnpm server` | Game server for online play (port 8787 or `PORT`) |
| `pnpm net:harness` | Simulated 8-client latency test against an in-process server |
| `pnpm seeds` | Generate 1,000 seeds headless and report failures, retries and timings (`--count`, `--mode`, `--theme`, `--budget`, `--out`) |

## Deploys

- Every push and pull request runs CI: typecheck, unit tests, build, the e2e tests (including two browsers playing online against a local game server), and a generator batch (200 Frenzy seeds and 50 of each other mode).
- `main` deploys to GitHub Pages from the `gh-pages` branch.
- Each pull request gets a preview at `/pr-preview/pr-<number>/` with a link posted on the PR.

GitHub Pages must be enabled once (Settings, Pages, deploy from branch `gh-pages`). Pages on a private repository needs a paid GitHub plan; see [DECISIONS.md](DECISIONS.md).

## Platform builds

The browser build stays the source of truth; adapters live in `src/platform`.

- **PWA:** built by `pnpm build` (manifest, icons, `sw.js`).
- **Xbox (Edge):** open the site; the 10-foot UI, TV safe zone and controller-only menus switch on automatically.
- **Steam / Steam Deck** (Electron + steamworks.js, in `desktop/`, its own package):

```bash
cd desktop && pnpm install --ignore-workspace && pnpm build:web && pnpm smoke
```

`pnpm start` runs it in a window (development mode, Spacewar app id 480; unlocks are logged to `dev-achievements.json` in the user data folder, and Steam is mocked when no client is running). To package all three platforms and write the `steamcmd` depot scripts:

```bash
cd desktop && node scripts/build-depots.mjs
```

Then upload with `steamcmd +login <account> +run_app_build steam/output/app_build.vdf +quit` after replacing app id 480 and the depot ids with the real ones.

## Project docs

- [PROMPT.md](PROMPT.md): the full design brief.
- [ROADMAP.md](ROADMAP.md): phases and acceptance criteria.
- [DESIGN.md](DESIGN.md): every tunable starting value.
- [DECISIONS.md](DECISIONS.md): defaults chosen and why.
- [CREDITS.md](CREDITS.md): third-party code and asset licences.
