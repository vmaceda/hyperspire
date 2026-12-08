# HYPERSPIRE design values

Every tunable starting value, in one place. These are starting points to be tuned by feel; the live values sit in typed config modules (`src/core/config.ts` and, from later phases, per-system config files) and are exposed in the debug panel (F1). When a value changes in code, update it here.

Legend: **[live]** means the value is already implemented and tunable.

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
| Double-tap dodge window | 250 ms | Adjustable, can be turned off (Phase 1) |
| Aim assist (controller, touch) | slowdown 0.5 near target, light magnetism | On by default (Phase 3) |

## Camera and comfort

| Value | Start | Notes |
|---|---|---|
| FOV | 100° horizontal **[live]** | Slider 80 to 120 |
| Speed FOV kick | up to +6° | Off in Reduced Motion |
| Landing dip | small | No head bob by default |
| Screen shake | 100% budget | 0 to 100% slider |

## Phase 0 debug camera

| Value | Start |
|---|---|
| Max speed | 12 m/s **[live]** |
| Acceleration | 70 m/s² **[live]** |
| Friction | 8 **[live]** |
| Boost (Dodge held) | ×2.5 **[live]** |

## Movement (Phase 1)

| Move | Start |
|---|---|
| Run | 9.5 m/s max, ground accel 80 m/s², friction 8 |
| Air control | 35% of ground accel, strafe-jump gains capped at 13 m/s |
| Jump | 1.25 m apex, coyote time 100 ms, jump buffer 120 ms |
| Double jump | 70% strength, resets on landing |
| Dodge | 14 m/s horizontal burst with small hop, 0.35 s cooldown |
| Wall dodge | Once per airtime |
| Slide | Keeps momentum, accelerates downhill, 1.0 s max on flat |
| Mantle | Ledges up to 1.2 m in 0.25 s |
| Step-up | 0.45 m |
| Boost ring | +6 m/s along its axis |
| Fall damage | Only above 8 m; never kills from full health |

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
| Grid cell / storey height | 4 m / 4 m |
| Corridor width | 3 to 6 m |
| Ceiling height | 4 to 16 m |
| Tower height | 3 to 6 storeys |
| Height layers | At least 3 |
| Exits per room | At least 2 |
| Loops (arena modes) | At least 2, no dead end deeper than one room |
| Max uncovered sightline | 60 m (except sniper lanes) |
| Spawn-to-weapon fairness | Path distances within 15% |
| Retry on failed validation | Deterministic: seed + attempt index |
| Generation time budget | Under 300 ms desktop, under 900 ms mid-range phone (Frenzy map) |
| Arena assembly intro | 3 s, skippable |
| Seed format | WORD-WORD-WORD-NN, 128 words **[live]** |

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
