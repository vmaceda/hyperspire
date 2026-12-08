# HYPERSPIRE design values

Every tunable starting value, in one place. These are starting points to be tuned by feel; the live values sit in typed config modules (`src/core/config.ts` and, from later phases, per-system config files) and are exposed in the debug panel (F1). When a value changes in code, update it here.

Legend: **[live]** means the value is implemented in code; most live values are also tunable in the debug panel.

## Simulation and loop

| Value | Start | Notes |
|---|---|---|
| Simulation rate | 60 Hz **[live]** | Fixed step, render interpolated |
| Max substeps per frame | 8 **[live]** | Spiral-of-death guard |
| Max frame time fed to the sim | 0.25 s **[live]** | Longer frames drop time |
| Time scale | 1.0 **[live]** | Debug only (Turbo mutator later uses 1.4) |

## Input

| Value | Start | Notes |
|---|---|---|
| Mouse sensitivity | 30 cm / 360° **[live]** | At assumed 800 DPI **[live]** |
| Invert Y | off **[live]** | |
| Stick inner / outer deadzone | 0.12 / 0.95 **[live]** | Radial |
| Stick look response curve | 2.0 (quadratic) **[live]** | |
| Stick look rate | 260 °/s yaw, 180 °/s pitch **[live]** | |
| Trigger press threshold | 0.3 **[live]** | |
| Touch look | 0.25 ° per CSS px **[live]** | |
| Touch floating stick radius | 64 px **[live]** | Deadzone 0.08 **[live]** |
| Hold View for perf overlay | 2 s **[live]** | |
| Double-tap dodge window | 250 ms **[live]** | Adjustable, can be turned off **[live]** |
| Touch swipe dodge | flick of 60 px or more within 180 ms on the look half **[live]** | Can be turned off |
| Aim assist (controller, touch) | slowdown 0.5 near target, light magnetism | On by default (Phase 3) |

## Camera and comfort

| Value | Start | Notes |
|---|---|---|
| FOV | 100° horizontal **[live]** | Slider 80 to 120 |
| Speed FOV kick | up to +6° **[live]** | Ramps in from run speed (9.5 m/s) to full at 20 m/s; off in Reduced Motion |
| Landing dip | up to 0.35 m, critically damped spring **[live]** | Scales with landing speed; off in Reduced Motion; no head bob |
| Step-up smoothing | camera eases over the step in about 0.1 s **[live]** | Render only |
| Crouch and slide eye height | 1.62 m standing, 0.85 m crouched, eased **[live]** | |
| Screen shake | 100% budget | 0 to 100% slider |

## Phase 0 debug camera

| Value | Start |
|---|---|
| Max speed | 12 m/s **[live]** |
| Acceleration | 70 m/s² **[live]** |
| Friction | 8 **[live]** |
| Boost (Dodge held) | ×2.5 **[live]** |

## Movement (Phase 1)

All values are **[live]** in the debug panel (F1) and live in `src/game/movement/tunables.ts`.

| Move | Start |
|---|---|
| Gravity | 20 m/s² |
| Run | 9.5 m/s max, ground accel 80 m/s², friction 8, stop speed 2.5 m/s |
| Crouch walk | 4.5 m/s |
| Air control (variant A, default) | Quake-style: 35% of ground accel, strafe-jump gains capped at 13 m/s |
| Air control (variant B) | Direct steering toward the input; no speed gain above run speed |
| Jump | 1.25 m apex, coyote time 100 ms, jump buffer 120 ms |
| Double jump | 70% strength, resets on landing |
| Dodge (variant A, default) | 14 m/s horizontal burst, 3 m/s hop, 0.35 s cooldown |
| Dodge (variant B) | 12 m/s burst, 4.5 m/s hop (floatier, longer airtime) |
| Wall dodge | Within 0.35 m of a wall in the air, once per airtime; hop 5 m/s (A) or 6.5 m/s (B), launches along the wall normal |
| Slide | Needs 6 m/s; keeps momentum, accelerates downhill along the slope, 1.0 s max on flat, ends below 3 m/s; steering 6 |
| Mantle | Ledges up to 1.2 m above the feet in 0.25 s (forward + jump, or automatic in the air when holding forward) |
| Step-up | 0.45 m |
| Player capsule | radius 0.4 m, height 1.8 m standing, 1.0 m crouched |
| Walkable slope | normal y ≥ 0.7 (about 45°) |
| Jump pad | Solved launch: the arc hits its target exactly with a chosen apex; momentum is replaced; arc preview until first use |
| Boost ring | +6 m/s along its axis |
| Teleporter | Keeps speed, rotated to the exit facing |
| Harpoon (sandbox: hold Fire) | 40 m range, 9° aim cone to anchors, 50 m/s² pull, reels 7 m/s, release keeps 1.15× speed (slingshot) |
| Blink Disc | Thrown at 30 m/s with gravity, sticks to surfaces, press again to teleport (8 s lifetime, 0.5 s cooldown); fails safely if there is no room |
| Fall damage | Only above 8 m, 6 per metre beyond that; never kills from full health |

## Combat (Phase 3)

| Value | Start |
|---|---|
| Health | 100, overcharge to 199 |
| Armour | 0 to 150, absorbs two thirds of damage |
| Time to kill | 1.2 to 2.0 s standard weapons, 0.6 s power weapons |
| Self splash damage | 50% |
| Fury Core | Double damage, 30 s |
| Phase Cloak | Near-invisibility, 20 s |
| Jet Boots | Four extra mid-air jumps, 30 s |
| Overshield | +100 armour |
| Overclock mod duration | 30 s |
| Drop Cannon beat window | ±80 ms, widen to ±200 ms |
| Last Light blast radius | 18 m |

## Weapons (Phases 3 and 5)

| Slot | Weapon | Key numbers |
|---|---|---|
| 1 | Kinetic Gauntlet | Parry returns projectile at 2× speed |
| 2 | Tally Pistol | Alt: 3-round burst, marks target through walls for 3 s |
| 3 | Doorbreaker | 12 pellets; slug ricochets once; shotgun jump vaults 4 m |
| 4 | Buzzhound | Bounces up to 5 times; homes after bounce 3 within 8 m |
| 5 | Arc Lance | Chains to up to 3 targets within 6 m |
| 6 | Gravity Knot | Singularity lasts 3 s |
| 7 | Swarm Hive | Paints up to 6 targets |
| 8 | Chrono Mortar | 5 m dome; slow: projectiles 25%, players 60%; haste 130%; parked rockets exit at 3× |
| 9 | Prism Rail | Shard splits rail into 5 beams |
| 10 | Magnet Harpoon | Slingshot on release |
| 11 | Echo Repeater | Echo replays last 2 s of shots |
| 12 | Drop Cannon | Beat-synced bonus damage |

## Generator (Phase 2)

| Value | Start |
|---|---|
| Grid cell / storey height | 4 m / 4 m **[live]** |
| Corridor width | 3 to 6 m |
| Ceiling height | 4 to 16 m |
| Tower height | 3 to 6 storeys |
| Height layers | At least 3 **[live]** |
| Exits per room | At least 2 **[live]** |
| Loops (arena modes) | At least 2, no dead end deeper than one room **[live]** |
| Max uncovered sightline | 60 m (except sniper lanes) **[live]** |
| Spawn-to-weapon fairness | Path distances within 15% **[live]** |
| Retry on failed validation | Deterministic: seed + attempt index **[live]** |
| Generation time budget | Under 300 ms desktop, under 900 ms mid-range phone (Frenzy map) |
| Arena assembly intro | 3 s, skippable |
| Seed format | WORD-WORD-WORD-NN, 128 words **[live]** |
| Nav lattice | 3 columns per cell (4/3 m) **[live]** |
| Sightline samples | Column raycasts on a 6 m grid **[live]** |
| Landmark visibility | Seen from at least 50% of open-sky rooms **[live]** |
| Max attempts per seed | 24 **[live]** |
| Render chunks | 32 m, about 2 m tessellation, baked vertex AO **[live]** |

## Bots (Phase 4)

| Value | Start |
|---|---|
| Brain think rate | 10 Hz, staggered |
| Skill tiers | 1 to 8 |

## Game feel

| Value | Start |
|---|---|
| Hitstop on power-weapon frags | 30 ms |
| Frag shatter fade | 2 s |
| Music tempo | 140 to 174 BPM |
| Gauntlet Run length | 8 to 12 minutes |

## Rendering **[live]**

| Value | Start |
|---|---|
| Quality tier | high (low: 1× pixel ratio, no bloom; medium: 1.5×, half-res bloom; high: up to 2×, full bloom) |
| Render scale | 1.0 (dynamic range 0.6 to 1.0 on mobile, Phase 6) |
| Bloom strength | 0.9 |
| Tone mapping | ACES filmic |

## Performance budgets

| Target | Resolution | Frame rate | Draw calls | Triangles | Memory |
|---|---|---|---|---|---|
| Desktop, integrated GPU | 1080p | 60 locked | < 400 | < 1.5 M | < 1 GB |
| Desktop, discrete / Steam | up to 1440p | 120 to 144 | < 400 | < 2 M | < 1.5 GB |
| Steam Deck | 1280×800 | 60 | < 300 | < 1 M | < 1 GB |
| Xbox, Edge | 1080p | 60 | < 300 | < 1 M | < 600 MB |
| Mid-range phone | 0.6 to 1.0 of 720p | 60 target, 30 floor | < 150 | < 400 k | < 400 MB |

Further: initial download under 15 MB compressed; first match within 10 s on 4G; no added frames of input buffering.
