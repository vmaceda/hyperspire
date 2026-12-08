# HYPERSPIRE roadmap

The full brief is in [PROMPT.md](PROMPT.md). This is the plan restated, with what "done" means for each phase. The game is playable at the end of every phase, and each phase stops for human approval before the next one starts.

## Goal

A browser-first run-and-gun arena shooter in which every stage is generated from a shareable seed. One TypeScript codebase serves the browser (desktop and mobile), Xbox (Edge browser), Steam and Steam Deck (Electron), and installable PWA and mobile store wrappers. Definition of success: a new player opens the URL and is fragging bots in a fresh arena within 10 seconds, and after one match wants to share the seed.

## Phases

| Phase | Scope | Accept when | Status |
|---|---|---|---|
| 0. Foundation | Repo scaffold, fixed-timestep loop, seeded RNG, input abstraction (keyboard and mouse, controller, touch), debug panel, performance overlay, CI and preview deploys | A test scene runs at 60 fps on desktop and a mid-range phone; keyboard, controller and touch all move a debug camera | Approved |
| 1. Movement sandbox | Kinematic controller (run, air control, jump, double jump, dodge, wall dodge, slide, mantle, step-up), jump pads, boost rings, harpoon anchors, Blink Disc, graybox test map, all tunable live | Dodge chains, wall dodges and slides feel crisp; movement identical at 30, 60 and 144 fps (automated replay test) | Not started |
| 2. Generator v1 | Macro graph grammar, 3D layout, kit assembly, towers, platform fields, traversal validation, item placement, three themes, seed UI, debug overlays, 1,000-seed batch CLI | 1,000 seeds: zero unreachable items, under 1% need more than five retries, time budget met | Not started |
| 3. Combat core | Kinetic Gauntlet, Tally Pistol, Doorbreaker, Buzzhound, Arc Lance, Prism Rail; health, armour, power-ups, frags, respawns, HUD, kill feed, announcer v1 | Time to kill in band; every alt fire and signature trick works; hit registration passes automated tests | Not started |
| 4. Bots and arena modes | Navigation from the generator, utility brains, eight personalities, Frenzy, Duel, Team Frenzy, scoreboard, Hype meter | Tier 4 bot beats a novice and loses to an experienced player; bots use pads, dodges, pickups; 11 bots at 60 fps on integrated GPU | Not started |
| 5. Gauntlet Run and full arsenal | Remaining six weapons, Last Light, Overclock mods, Gauntlet enemies, encounter director, the Foreman's Construct boss, six themes, Live Remix, arena assembly intro, adaptive music, local Daily Seed leaderboard | Daily Seed run lasts 8 to 12 minutes; every mutator works; remixes never strand anyone | Not started |
| 6. Platform polish | PWA, touch layout editor, gyro aim, Xbox Edge 10-foot pass, Electron and Steamworks build, accessibility, quality tiers, thermal handling | Every budget met on reference devices; full menu flow without a mouse; Steam build launches with achievements in dev mode | Not started |
| 7. Online (optional) | Authoritative server, prediction and reconciliation, lag compensation, lobbies with seed voting, Core Heist and King of the Spire online | 8 players at 100 ms simulated latency feel responsive; hitscan rewinds agree within one tick | Not started |

## Phase 1 deliverables (this phase)

- `src/world/level.ts`, `src/world/collision.ts`: level format (boxes, ramps, pads, rings, anchors, teleporters, signs) merged into one BVH (three-mesh-bvh) for capsule collision, raycasts and line of sight.
- `src/world/maps/movementLab.ts`: the hand-built MOVEMENT LAB graybox map with labelled lanes: speed strip, step and mantle ladder, 15°/30°/45° ramps, wall-dodge corridor, a tower with ledges, anchors and a roof pad, a Blink wall, a gap course over the void, and a sky garden of floating platforms linked by pads, rings, anchors and a teleporter.
- `src/game/movement/`: the kinematic controller (run, air control, jump, double jump, dodge, wall dodge, slide, crouch, mantle, step-up, fall damage), jump pad launch solver, boost rings, teleporters, harpoon and Blink Disc. Every value is in `tunables.ts` and the debug panel.
- Two feel variants behind toggles, for a human to choose: dodge A/B and air control A/B.
- Dodge by Shift/LB, by double-tapping a direction (adjustable window, can be turned off) or by a touch swipe.
- `src/game/sim.ts`, `src/game/replay.ts`: deterministic GameSim and input replays (record, play, export JSON from the debug panel).
- `src/render/levelView.ts`: graybox rendering, pad arc previews, glowing anchors, rope and disc. Camera feel: speed FOV kick, landing dip, smoothed step-up and crouch, all off in Reduced Motion.
- HUD: speedometer, movement state, ability pips, health, harpoon-ready crosshair, device-aware hints.
- Tests: 64 unit tests, including the acceptance test (a scripted run is bit-identical at 30, 60 and 144 fps; a recorded replay reproduces it exactly) and every pad on the map landing on its target. The browser smoke test now also checks that a replay recorded live reproduces the run.

## Phase 0 deliverables

- `src/core/loop.ts`: fixed 60 Hz simulation with render interpolation and a spiral-of-death guard.
- `src/core/rng.ts`, `src/core/seed.ts`: sfc32 RNG with independent named streams; three-word seeds; Daily Seed.
- `src/input/`: one action layer for keyboard and mouse (Pointer Lock, raw input), Xbox controller (standard mapping, radial deadzones, response curve, Edge-on-Xbox cursor opt-out), touch (floating stick, drag look, buttons). Mid-match device switching with instant glyph swap. Remappable bindings.
- `src/ui/debugPanel.ts`: lil-gui live tuning of every Phase 0 tunable (F1).
- `src/ui/perfOverlay.ts`: FPS, frame time, sim rate, draw calls, triangles, memory, measured against the detected platform's budget (F3, or hold View for 2 s).
- `src/render/`: Three.js WebGL2 renderer with bloom, quality tiers and render scale; a seeded neon graybox test arena.
- Tests: Vitest unit tests (RNG determinism, seeds, loop, input mapping, frame-rate independence) and a Playwright smoke test that drives the camera with keyboard, an emulated controller and emulated touch.
- CI on every push; deploy of `main` to GitHub Pages; per-PR preview URLs.

## Repository layout

```
/src/core        loop, fixed timestep, rng, seeds, config
/src/input       action map, devices, glyphs, (aim assist from Phase 3)
/src/render      renderer, materials, post, quality tiers
/src/world/gen   grammar, layout, kit, validation, themes, remix (Phase 2)
/src/world/nav   navigation graph and path queries (Phase 2)
/src/game        player, movement, weapons, items, modes, mutators, hype
/src/ai          bot brains, personalities, encounter director (Phase 4)
/src/audio       synth presets, music sequencer, announcer (Phase 3)
/src/ui          menus, HUD, touch layout editor
/src/platform    web, steam, xbox-edge, mobile adapters
/tools           seed-batch CLI, map viewer (Phase 2)
/tests           unit, generator invariants, smoke tests
```
