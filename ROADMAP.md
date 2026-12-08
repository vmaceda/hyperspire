# HYPERSPIRE roadmap

The full brief is in [PROMPT.md](PROMPT.md). This is the plan restated, with what "done" means for each phase. The game is playable at the end of every phase, and each phase stops for human approval before the next one starts.

## Goal

A browser-first run-and-gun arena shooter in which every stage is generated from a shareable seed. One TypeScript codebase serves the browser (desktop and mobile), Xbox (Edge browser), Steam and Steam Deck (Electron), and installable PWA and mobile store wrappers. Definition of success: a new player opens the URL and is fragging bots in a fresh arena within 10 seconds, and after one match wants to share the seed.

## Phases

| Phase | Scope | Accept when | Status |
|---|---|---|---|
| 0. Foundation | Repo scaffold, fixed-timestep loop, seeded RNG, input abstraction (keyboard and mouse, controller, touch), debug panel, performance overlay, CI and preview deploys | A test scene runs at 60 fps on desktop and a mid-range phone; keyboard, controller and touch all move a debug camera | Approved |
| 1. Movement sandbox | Kinematic controller (run, air control, jump, double jump, dodge, wall dodge, slide, mantle, step-up), jump pads, boost rings, harpoon anchors, Blink Disc, graybox test map, all tunable live | Dodge chains, wall dodges and slides feel crisp; movement identical at 30, 60 and 144 fps (automated replay test) | Approved |
| 2. Generator v1 | Macro graph grammar, 3D layout, kit assembly, towers, platform fields, traversal validation, item placement, three themes, seed UI, debug overlays, 1,000-seed batch CLI | 1,000 seeds: zero unreachable items, under 1% need more than five retries, time budget met | Approved |
| 3. Combat core | Kinetic Gauntlet, Tally Pistol, Doorbreaker, Buzzhound, Arc Lance, Prism Rail; health, armour, power-ups, frags, respawns, HUD, kill feed, announcer v1 | Time to kill in band; every alt fire and signature trick works; hit registration passes automated tests | Awaiting approval |
| 4. Bots and arena modes | Navigation from the generator, utility brains, eight personalities, Frenzy, Duel, Team Frenzy, scoreboard, Hype meter | Tier 4 bot beats a novice and loses to an experienced player; bots use pads, dodges, pickups; 11 bots at 60 fps on integrated GPU | Not started |
| 5. Gauntlet Run and full arsenal | Remaining six weapons, Last Light, Overclock mods, Gauntlet enemies, encounter director, the Foreman's Construct boss, six themes, Live Remix, arena assembly intro, adaptive music, local Daily Seed leaderboard | Daily Seed run lasts 8 to 12 minutes; every mutator works; remixes never strand anyone | Not started |
| 6. Platform polish | PWA, touch layout editor, gyro aim, Xbox Edge 10-foot pass, Electron and Steamworks build, accessibility, quality tiers, thermal handling | Every budget met on reference devices; full menu flow without a mouse; Steam build launches with achievements in dev mode | Not started |
| 7. Online (optional) | Authoritative server, prediction and reconciliation, lag compensation, lobbies with seed voting, Core Heist and King of the Spire online | 8 players at 100 ms simulated latency feel responsive; hitscan rewinds agree within one tick | Not started |

## Phase 3 deliverables (this phase)

- `src/game/combat/`: the combat simulation, stepped at the fixed 60 Hz with movement and fully deterministic (no `Math.random`; shotgun spread is a golden-angle disc rotated per tick).
  - **Fighters** (`types.ts`, `combat.ts`): the player and every opponent are the same `Fighter` driven by input frames through the same movement controller and weapon code. Health 100 with overcharge to 199 (decays 1/s), armour to 150 absorbing two thirds, self damage 50%, friendly fire off in team modes, 1.5 s spawn protection.
  - **Frags and respawns**: multi-kills inside 3 s, streaks, first frag, air frags, telefrags (teleporter or Blink into someone), falls and hazard deaths credited to whoever hit you in the last 4 s. Respawn after 1.2 s (press fire, or automatic at 4 s) at the spawn farthest from enemies.
  - **Pickups and power-ups**: weapons (a second Tally pickup gives Twin Tally), health, Mega, armour, ammo, and the four power-ups (Fury Core, Phase Cloak, Jet Boots, Overshield) on the generator's item spots, with respawn timers.
  - **Hit registration** (`hits.ts`): hitscan rays against vertical capsules (0.5 m radius, head is the top 0.38 m); projectiles as swept spheres against the level and every capsule each tick, so fast bolts cannot tunnel.
- `src/game/combat/weapons.ts`: six weapons, each with primary, alt fire and signature trick.
  - Kinetic Gauntlet: tap or charged punch (breaks armour at 2x and Buzzhound shields), floor-punch launch, **parry** returns projectiles at 2x speed. Quick melee (V / RS) with any weapon.
  - Tally Pistol: infinite bolts; 3-round burst that **marks** through walls for 3 s; **Twin Tally**.
  - Doorbreaker: 12-pellet shotgun with knockback; ricochet slug (+50% after the bounce); **shotgun jump** vaults about 4 m.
  - Buzzhound: blades bounce 5 times, 12% faster each time; cutting shield blocks projectiles; **homing** after the third bounce within 8 m.
  - Arc Lance: lightning chains to 3 more targets within 6 m; Arc Orb; beam your own orb for an **Overload** storm.
  - Prism Rail (power weapon): charge 0.6 s for 45 to 100 damage, pierces players and one thin wall; prism shard alt (two at a time); a rail through a shard **splits into five beams**.
- `src/ai/drone.ts`: target drones, so there is someone to fight before the Phase 4 bots. Five drones path over the generator's nav graph (A*, hazards avoided), think at 10 Hz staggered, strafe, pick up items, sense ledges and recover from falls, and shoot back with turn-rate-limited, slightly wandering aim. Count, reaction, aim error and whether they shoot are in the debug panel.
- Presentation: contestant meshes with a visor colour, mark outline and shield ring (`src/render/combatView.ts`); procedural first-person weapon models with bob, sway, recoil and charge glow (`viewModel.ts`); tracers, sparks, lightning, projectiles, storms, pooled lights, frag shatter cubes (2 s).
- HUD (`src/ui/combatHud.ts`): health and armour, power-up timers, ammo and slots, per-weapon crosshair with charge ring, hit markers (headshot variant), damage direction, score and rank, kill feed, death screen with the killer, scoreboard (Tab / View).
- Audio (`src/audio/`): every sound synthesised in code from presets (`synth.ts`), positional (HRTF on desktop, equal-power on touch). Announcer v1: original lines for multi-kills, streaks, air frags, telefrags and the first frag; The Foreman comments on falls and power-ups. Every line has a subtitle; the voice is Web Speech with a radio squelch.
- Feel: 30 ms hitstop on power-weapon frags, screen shake with a 0 to 1 slider (off in Reduced Motion), view kick per weapon.
- Aim assist for controller and touch: look slowdown over targets and a light pull, both tunable and off for mouse.
- Debug panel: Combat, Weapons, Target drones and Audio folders; every number above is live.
- Tests: `tests/unit/combat.test.ts` (53 tests: time to kill per weapon against the real fire code, hit registration, every alt fire and trick, damage rules, pickups, power-ups, frags, respawns, announcer rules, synth presets, whole-match determinism) and a browser e2e that plays 30 s of a match with an emulated controller and fails on any console error.

Measured at the end of Phase 3 (time from the first trigger pull to the frag, every shot landing, `tests/unit/combat.test.ts`):

| Weapon | Range | Time to kill |
|---|---|---|
| Kinetic Gauntlet (taps) | 1.6 m | 1.42 s |
| Tally Pistol | 15 m | 1.72 s |
| Doorbreaker | 5 m | 1.40 s |
| Buzzhound | 12 m | 1.82 s |
| Arc Lance | 15 m | 1.42 s |
| Prism Rail (power) | 30 m | 0.60 s |

Simulation cost: about 0.42 ms per tick for six fighters with drones (Node, one container core, `tools/dev/match.ts`). Rendering a match: 33 to 46 draw calls and about 20k triangles at 1280x720.

## Phase 2 deliverables

- `src/world/gen/`: the generator pipeline (see the comment at the top of `generate.ts`).
  - **Blueprint and grammar** (`grammar.ts`): mode, theme, player count and room count from the seed; a macro graph grown by START, SUBDIVIDE, CHORD and PERCH rules until arena modes have at least two independent loops. Gauntlet grows a climbing spine with looping side rooms.
  - **Layout and routing** (`layout.ts`, `route.ts`): force-directed placement snapped to the 4 m grid and stacked into storeys, then connectors routed by 3D A* over cells (corridors, bridges, ramps and shafts).
  - **Kit and spaces** (`kit.ts`, `spaces.ts`): hubs (pits, rings, balconies, a tower), towers, platform fields, atriums, perches and ring runs, all built from boxes and ramp wedges as an ordinary `LevelDef`. Doors, windows, railings, arches and emissive guide trims that run toward the hub.
  - **Themes** (`themes.ts`): Neon Foundry (conveyor corridors, molten pits), Orbital Cathedral (low-gravity naves), Glacier Relay (ice floors and bridges).
  - **Sightlines and landmark** (`sightlines.ts`): the Hyperspire, a beacon tower visible from most open rooms; long sightlines broken by monoliths, floating monoliths, cover pillars or chicanes. Lanes held by a perch count as sniper lanes.
  - **Items and spawns** (`items.ts`): weapons at contested nodes (best closeness to the rest of the map, kept apart), power-ups at exposed, high-visibility spots (tower roofs, platforms, ledges, pits), health, armour and ammo spread by a path-distance field. Spawns are spread out and fair: every spawn's path to its nearest weapon is within 15% of the others.
- `src/world/nav/`: a navigation graph built from the real collision geometry (walk, step, drop, jump-gap, pad and teleporter edges). Every pad and gap edge is proven by running the real player controller (`traversal.ts`). The map must form one strongly connected component (no one-way traps); pockets are repaired with a launch pad back to the main area.
- Validation and retries: layers, loops, sightlines, landmark, spawn fairness and reachability are checked on every map. A failed attempt reseeds with `${seed}#${attempt}`, so retries are deterministic.
- Output: one serialisable `GeneratedMap` (level, items, spawns, nav, stats) with a stable hash. JSON export from the debug panel; the browser and Node produce the same hash.
- Generation runs in a Web Worker (`worker.ts`, `client.ts`). The worker also builds the render mesh: 32 m chunks with baked per-vertex ambient occlusion (`src/render/mapMesh.ts`).
- Seed screen (M): type a seed, random, Daily Seed, copy link, mode and theme, recent seeds. G makes a new map; the URL always holds the current seed.
- Debug overlays (7, 8, 9 or the debug panel): nav graph by edge kind, item heatmap, sightlines and sniper lanes. Generator tunables are in the panel too.
- `pnpm seeds`: headless batch CLI (`tools/seed-batch.ts`); CI runs 200 Frenzy seeds and 50 of each other mode on every push.
- Tests: generator invariants for every mode (determinism, golden hash, reachability, no traps, loops, layers, sightlines, landmark, fairness, pads re-simulated, JSON round trip) and a browser smoke test that checks the worker's map matches Node's.

Measured at the end of Phase 2 (Node 22, one desktop-class container core; `pnpm seeds`):

| Batch | Failed | Need more than 5 retries | First-attempt pass | Time mean / p50 / p95 / max (ms) |
|---|---|---|---|---|
| Frenzy, 1,000 seeds | 0 | 0 | 87.6% | 240 / 219 / 409 / 1,085 |
| Duel, 200 seeds | 0 | 0 | 90.5% | 104 / 93 / 173 / 421 |
| Team Frenzy, 200 seeds | 0 | 0 | 82.0% | 479 / 436 / 897 / 1,591 |
| Gauntlet, 200 seeds | 0 | 0 | 63.5% | 512 / 421 / 1,075 / 1,557 |

In the browser worker (headless Chromium), a Frenzy map takes about 170 to 650 ms to generate plus 20 to 100 ms to mesh. Not yet measured on a phone.

## Phase 1 deliverables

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
