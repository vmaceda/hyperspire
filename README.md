# HYPERSPIRE

A browser-first, run-and-gun arena shooter in which every stage is generated from a seed you can share by voice, such as `NEON-FERRY-ORBIT-77`. It plays with keyboard and mouse, an Xbox controller or touch, and later ships to Steam, Steam Deck, Xbox (Edge) and mobile from one TypeScript codebase.

**Status: Phase 0 (foundation).** What runs today is a seeded neon test arena with a free-flying debug camera. It proves the fixed-timestep loop, seeded generation, the input layer on all three device types, live tuning and performance measurement. See [ROADMAP.md](ROADMAP.md) for the plan and [PROMPT.md](PROMPT.md) for the full design brief.

## Run it

Requires Node 22+ and pnpm 10 (`corepack enable` installs pnpm).

```bash
pnpm install
```

```bash
pnpm dev
```

Open the printed URL. To test on a phone or an Xbox on the same network, open the "Network" URL that Vite prints.

## Controls (Phase 0 debug camera)

| Action | Keyboard and mouse | Xbox controller | Touch |
|---|---|---|---|
| Move | WASD | Left stick | Drag on left half |
| Look | Mouse (click to capture) | Right stick | Drag on right half |
| Fly up / down | Space / Ctrl or C | A / B | JUMP / SLIDE buttons |
| Boost | Shift | LB | DODGE button |
| New random seed | R | Y | |
| Debug panel | F1 or ` | | |
| Performance overlay | F3 | Hold View for 2 s | |

You can switch device at any time; the on-screen hints change to match.

## Seeds and share links

The current seed is shown top-left and is always in the address bar (`?seed=NEON-FERRY-ORBIT-77`), so copying the URL shares the arena. `?daily` loads the Daily Seed, which is the same for everyone on a given UTC date. `?perf` opens the performance overlay on load, and `?quality=low|medium|high` sets the starting quality tier.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server with hot reload |
| `pnpm build` | Typecheck and production build to `dist/` |
| `pnpm preview` | Serve the production build on port 4173 |
| `pnpm test` | Vitest unit tests |
| `pnpm e2e` | Playwright smoke test against the production build (run `pnpm build` first) |
| `pnpm typecheck` | TypeScript only |

## Deploys

- Every push and pull request runs CI: typecheck, unit tests, build and the smoke test.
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
