# HYPERSPIRE

A browser-first, run-and-gun arena shooter in which every stage is generated from a seed you can share by voice, such as `NEON-FERRY-ORBIT-77`. It plays with keyboard and mouse, an Xbox controller or touch, and later ships to Steam, Steam Deck, Xbox (Edge) and mobile from one TypeScript codebase.

**Status: Phase 4 (bots and arena modes).** Every load builds a fresh arena from a seed (today's Daily Seed by default) and starts a match against bots: Frenzy (free-for-all), Duel (one on one) or Team Frenzy (RED vs BLUE), picked by the map's mode. Eight original contestants with their own personalities, signature moves and taunts, at skill tiers 1 to 8. A 3-2-1 countdown, a match clock and frag limit, a Hype meter that triggers spectacles (Low Gravity, Supply Drop), and a results screen with rematch. Six weapons with alt fires and signature tricks, power-ups, synthesised sound and an announcer. The Phase 1 MOVEMENT LAB (no combat) is still at `?map=lab`. See [ROADMAP.md](ROADMAP.md) for the plan and [PROMPT.md](PROMPT.md) for the full design brief.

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
| Weapons | 1 to 6, mouse wheel | RB next, Y last weapon | WPN button |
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
- The URL holds the current map: `?seed=PEBBLE-TITAN-HAWK-18&mode=duel&theme=glacier-relay`. Modes are `frenzy`, `duel`, `team` and `gauntlet`; themes are `neon-foundry`, `orbital-cathedral` and `glacier-relay` (left out, the seed picks one).
- The seed screen (M) has Random, Daily Seed, Copy link and your recent seeds.
- The debug panel's **Map generator** folder has the overlays, JSON export and the generator tunables.

## Trying the bots and modes

- `?mode=frenzy|duel|team` picks the mode (with the seed, as above). `?bots=N` sets the bot count (0 to 11) and `?tier=T` their skill (1 = beginner, 4 = default, 8 = expert).
- The debug panel's **Bots** folder has count, tier, mixed tiers, shoot back and taunts; **Match and Hype** has the limits, countdown and every Hype weight. **Restart match** applies the changes.
- Tab (or View) shows the scoreboard with each bot's role and tier. When the match ends, fire or Enter starts a rematch on the same arena and G builds a new one.
- `pnpm bench:bots` runs headless duels between tiers (`--a 4 --b 2 --seeds 40 --minutes 3`).

## Trying the combat

- Weapons lie on the map; walk over one to pick it up. A second Tally Pistol makes Twin Tally.
- The tricks: punch an incoming projectile (parry); aim at your feet with the Doorbreaker (shotgun jump, about 4 m); bounce a Buzzhound blade three times and it homes; fire an Arc Orb and hit it with the beam (Overload); fire a prism shard with the Prism Rail's alt, then rail through it (five beams).
- The debug panel has **Combat**, **Weapons** and **Audio** folders.
- Screen shake has a slider under **Camera and comfort**; Reduced Motion turns it off.

## Trying the movement

- The debug panel's **Feel variants** folder switches dodge A/B and air control A/B. These are the two open feel choices for Phase 1.
- **Sandbox** in the debug panel records a replay, plays it back and exports it as JSON.
- **Camera and comfort** has Reduced Motion (turns off FOV kick and landing dip), FOV and the individual effects.
- `?perf` opens the performance overlay on load, and `?quality=low|medium|high` sets the starting quality tier.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server with hot reload |
| `pnpm build` | Typecheck and production build to `dist/` |
| `pnpm preview` | Serve the production build on port 4173 |
| `pnpm test` | Vitest unit tests |
| `pnpm e2e` | Playwright smoke test against the production build (run `pnpm build` first) |
| `pnpm typecheck` | TypeScript only |
| `pnpm bench:bots` | Headless duels between bot tiers; prints wins, frags and accuracy (`--a`, `--b`, `--seeds`, `--minutes`) |
| `pnpm seeds` | Generate 1,000 seeds headless and report failures, retries and timings (`--count`, `--mode`, `--theme`, `--budget`, `--out`) |

## Deploys

- Every push and pull request runs CI: typecheck, unit tests, build, the smoke test, and a generator batch (200 Frenzy seeds and 50 of each other mode).
- `main` deploys to GitHub Pages from the `gh-pages` branch.
- Each pull request gets a preview at `/pr-preview/pr-<number>/` with a link posted on the PR.

GitHub Pages must be enabled once (Settings, Pages, deploy from branch `gh-pages`). Pages on a private repository needs a paid GitHub plan; see [DECISIONS.md](DECISIONS.md).

## Platform builds

Coming in Phase 6: PWA install, Electron + Steamworks for Steam and Steam Deck, the Xbox Edge 10-foot pass, and a Capacitor wrapper for the mobile stores. The browser build stays the source of truth; adapters live in `src/platform`.

## Project docs

- [PROMPT.md](PROMPT.md): the full design brief.
- [ROADMAP.md](ROADMAP.md): phases and acceptance criteria.
- [DESIGN.md](DESIGN.md): every tunable starting value.
- [DECISIONS.md](DECISIONS.md): defaults chosen and why.
- [CREDITS.md](CREDITS.md): third-party code and asset licences.
