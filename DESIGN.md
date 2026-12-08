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
| Screen shake | 100% budget **[live]** | 0 to 100% slider; off in Reduced Motion; render only |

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

## Combat (Phase 3) **[live]**

Live values are in `src/game/combat/config.ts` (debug panel: Combat and Weapons).

| Value | Start |
|---|---|
| Health | 100, overcharge to 199, decays 1/s above 100 |
| Armour | 0 to 150, absorbs two thirds of damage |
| Time to kill | 1.2 to 2.0 s standard weapons, 0.6 s power weapons (measured in ROADMAP.md) |
| Self splash damage | 50% |
| Friendly fire (team modes) | 0% |
| Hit capsule | 0.5 m radius; head is the top 0.38 m |
| Weapon switch | 0.2 s |
| Respawn | 1.2 s, forced at 4 s; spawn protection 1.5 s |
| Multi-kill window | 3 s |
| Fall credit window | 4 s |
| Pickups | health +25, Mega +100, armour +50 |
| Item respawn | weapon 15 s, health 20 s, armour 25 s, ammo 20 s, Mega 55 s, power-up 60 s |
| Fury Core | Double damage, 30 s |
| Phase Cloak | Near-invisibility, 20 s |
| Jet Boots | Four extra mid-air jumps, 30 s |
| Overshield | +100 armour |
| Aim assist (controller, touch) | slowdown 0.5 inside 5°, range 45 m, pull 2/s |
| Overclock mod duration | 30 s (Phase 5) |
| Drop Cannon beat window | ±80 ms, widen to ±200 ms (Phase 5) |
| Last Light blast radius | 18 m (Phase 5) |

## Weapons (Phases 3 and 5)

Phase 3 uses slots 1 to 6 for the six weapons it ships (Prism Rail on 6). Phase 5 moves to the twelve-slot layout below.

| Slot | Weapon | Key numbers |
|---|---|---|
| 1 | Kinetic Gauntlet **[live]** | Tap 26, charged 70 after 0.8 s, refire 0.45 s, reach 2.4 m, armour damage 2x; floor launch 13 m/s (1 s cooldown); parry within 3 m and 50° returns projectile at 2× speed |
| 2 | Tally Pistol **[live]** | 12 per bolt at 110 m/s, refire 0.2 s, infinite; alt 3-round burst (10 each, 0.07 s apart) marks target through walls for 3 s; Twin Tally: refire ×0.5, damage ×0.75 |
| 3 | Doorbreaker **[live]** | 12 pellets × 3.5 in 5°, refire 0.7 s; slug 40 ricochets once (+50%); shotgun jump vaults 4 m when aiming down within 2.6 m |
| 4 | Buzzhound **[live]** | 28 per blade at 34 m/s, refire 0.5 s; bounces up to 5 times, ×1.12 speed and +4 damage each; homes after bounce 3 within 8 m; shield 60 dps, 1.8 m |
| 5 | Arc Lance **[live]** | 70 dps, 30 m; chains to up to 3 targets within 6 m at 60%; orb 45 splash in 3.5 m; Overload storm 5 m, 2.5 s, 55 dps plus 40 burst |
| 6 | Gravity Knot | Singularity lasts 3 s (Phase 5) |
| 7 | Swarm Hive | Paints up to 6 targets |
| 8 | Chrono Mortar | 5 m dome; slow: projectiles 25%, players 60%; haste 130%; parked rockets exit at 3× |
| 9 | Prism Rail **[live]** | Charge 0.6 s for 45 to 100, refire 1.3 s, pierces players and one wall up to 0.7 m; shard splits rail into 5 beams (80% damage, 9° cone), two shards at a time |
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

## Bots (Phase 4) **[live]**

`src/ai/bot.ts`, `botNav.ts`, `personalities.ts`; debug panel: Bots.

| Value | Start |
|---|---|
| Brain decisions | Every 6 ticks (10 Hz), staggered per bot; steering and aim every tick |
| Skill tiers | 1 to 8, default 4; values interpolate linearly between tier 1 and tier 8 |
| Reaction time | 0.8 s (T1) to 0.16 s (T8) |
| Perception delay | 0.3 s to 0.04 s (32-tick history) |
| Aim error | 11° to 1°, wandering |
| Tracking lag / flick overshoot | 0.4 to 0.05 / 35% to 5% |
| Projectile lead | 20% to 95% |
| Turn rate | 160 to 720°/s |
| Fire cone | 6° to 1° |
| Evasion chance | 0% to 85% |
| Item timing / combos | From tier 5 / from tier 6 |
| Path cache | 512 routes |
| Give up on a route | 12 s; re-path when knocked more than 4.5 m below it |
| Weapon choice | Score by range, favourite +0.25, switch margin 0.15 |
| Hunt the leader | 3+ frags ahead, within 45 m |
| Bot count | Auto: map player count minus one (Duel: 1), up to 11 |

## Match and Hype (Phase 4) **[live]**

`src/game/match.ts`; debug panel: Match and Hype.

| Value | Start |
|---|---|
| Countdown | 3 s |
| Frenzy | 25 frags or 10 min |
| Duel | 15 frags or 10 min |
| Team Frenzy | 50 frags or 10 min; team kill or suicide -1 |
| Hype per frag | 3, +8 air, +6 per extra multi-kill, +15 telefrag, +8 ends a 5+ streak, +10 comeback |
| Hype per combo (Overload, Split) | 6 |
| Hype decay | 0.4 per second |
| Spectacle | 20 s; Low Gravity (40%) or Supply Drop (Prism Rail + power-up); 8 s cooldown |

## Game feel

| Value | Start |
|---|---|
| Hitstop on power-weapon frags | 30 ms **[live]** |
| Frag shatter fade | 2 s **[live]** |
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
