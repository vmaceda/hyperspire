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

Phase 5 uses the twelve-slot layout below (Prism Rail on 9). All weapons are live; numbers are in `combatTunables` and the debug panel's Weapons folder.

| Slot | Weapon | Key numbers |
|---|---|---|
| 1 | Kinetic Gauntlet **[live]** | Tap 26, charged 70 after 0.8 s, refire 0.45 s, reach 2.4 m, armour damage 2x; floor launch 13 m/s (1 s cooldown); parry within 3 m and 50° returns projectile at 2× speed |
| 2 | Tally Pistol **[live]** | 12 per bolt at 110 m/s, refire 0.2 s, infinite; alt 3-round burst (10 each, 0.07 s apart) marks target through walls for 3 s; Twin Tally: refire ×0.5, damage ×0.75 |
| 3 | Doorbreaker **[live]** | 12 pellets × 3.5 in 5°, refire 0.7 s; slug 40 ricochets once (+50%); shotgun jump vaults 4 m when aiming down within 2.6 m |
| 4 | Buzzhound **[live]** | 28 per blade at 34 m/s, refire 0.5 s; bounces up to 5 times, ×1.12 speed and +4 damage each; homes after bounce 3 within 8 m; shield 60 dps, 1.8 m |
| 5 | Arc Lance **[live]** | 70 dps, 30 m; chains to up to 3 targets within 6 m at 60%; orb 45 splash in 3.5 m; Overload storm 5 m, 2.5 s, 55 dps plus 40 burst |
| 6 | Gravity Knot **[live]** | Lobbed at 24 m/s, opens after 0.9 s into a 3 s singularity: pull 22 m/s² within 7 m, core 45 dps within 1.6 m, collapse 35 in 4 m; alt repulse 30 in 6 m (knock 16); bends projectiles, pulls pickups; refire 0.9 s |
| 7 | Swarm Hive **[live]** | Paint 0.15 s per lock in an 8° cone to 70 m, up to 6 locks; rockets 36 m/s, 22 + 10 splash in 2.5 m, proximity fuse 1.2 m; orbit shield up to 6 at 1.4 m; airborne orbit release boosts 11 m/s |
| 8 | Chrono Mortar **[live]** | 2.5 s fuse; 5 m dome for 6 s (two at a time); slow: projectiles 25%, players 60%; haste 130%; parked rockets exit at 3× |
| 9 | Prism Rail **[live]** | Charge 0.6 s for 45 to 100, refire 1.3 s, pierces players and one wall up to 0.7 m; shard splits rail into 5 beams (80% damage, 9° cone), two shards at a time |
| 10 | Magnet Harpoon **[live]** | 45 m; yank 15 damage at 16 m/s; alt reels a pickup within 40 m and 8° (5 s cooldown); slingshot on release |
| 11 | Echo Repeater **[live]** | 7 per bolt, 10 shots/s, 1.2° spread, 80 m; echo replays the last 2 s of shots (8 s cooldown) |
| 12 | Drop Cannon **[live]** | 24 in a 22° cone to 14 m, refire 0.38 s; ×1.3 inside ±80 ms of the beat (150 BPM); alt charges 4 beats (up to ×2.5); during The Drop a 60 m, 60-damage wave |
| — | Last Light **[live]** | Guided warhead at 26 m/s for 8 s; 300 damage in 18 m; drops every 240 s or from a Spectacle |

Overclock mods (Chaos Crates, 30 s, every weapon; crates respawn after 30 s): Vampiric heals 30% of damage, Freeze slows to 60% for 1.5 s, Giant ×2.5 projectiles, Homing within 12 m, Chain Reaction 50 in 4 m, Rubber 3 bounces, Split Shot ±6°, Ricochet.

## Mutators (Phase 5) **[live]**

`src/game/mutators.ts`; `?mut=` or the debug panel's Mutators folder. Any combination stacks.

| Mutator | Start |
|---|---|
| Low Gravity | Gravity ×1/3 |
| One-Shot Rails | Prism Rail only, one hit frags |
| Turbo | Everything ×1.4 speed |
| Vampire | Heal 50% of damage dealt |
| Chaos Everywhere | Every ammo pack is a Chaos Crate |
| Floor is Lava | Rises 0.08 m/s after 20 s, 30 dps; spawns kept 0.5 m above it |
| Pinata Party | Every frag drops a weapon (15 s) |
| Mirror Match | Everyone's weapon changes every 30 s |
| Glass Cannons | 25 health, ×1.6 speed |

## Themes, Live Remix and music (Phase 5) **[live]**

| Value | Start |
|---|---|
| Storm Spire lightning | Every 9 s; 1.2 s warning ring; 50 damage in 4 m; conducts 50% to fighters within 14 m |
| Flooded Server Farm coolant | Speed and acceleration ×0.7 over the middle 60% of open floors |
| Candy Reactor bounce pads | Bounce 0.85 |
| Orbital Cathedral prisms | 0.8 m, two per atrium at +5 m; a rail through one splits |
| Live Remix plan | 4 states; up to 2 gates (3.4 m) and 2 risers (2.4 m) per state; each element active with chance 0.5 |
| Live Remix schedule | Every 60 s, 10 s warning, 1.2 s move |
| Arena assembly intro | 3 s; chunks rise from 60 m below, centre first |
| Music | 150 BPM, A minor; levels 0 to 4; snaps to the sim clock past 80 ms drift; scheduled 0.25 s ahead |
| Spectacles | Low Gravity, Supply Drop, The Drop (12 s), Arena Flip (an immediate remix) |

## Gauntlet Run (Phase 5) **[live]**

`src/game/gauntlet/`; debug panel: Gauntlet Run.

| Value | Start |
|---|---|
| Enemy pool / alive at once | 18 / 14 |
| Wave budget | (3 + 1 per room) × intensity (0.6 to 1.4); 2 waves per room, 3 from the middle on |
| Next wave | When 1 enemy is left, or after 28 s |
| Spawn distance | At least 10 m from the hero, on course nodes only |
| Fairness | Unseen 15 s → redeploy into view (burn out at 30 s); untouched 30 s → redeploy, burn out after two; off-course 4 s → back to the checkpoint |
| Between fights | +10 health per second up to 100 |
| Score | Enemy value × style multiplier (1 + style / 25); +500 per room; -250 per death; +20 per second under par |
| Par | Room-to-room path / 6 m/s + 22 s per wave + 80 s for the boss |
| Mines | Arm 0.8 s; trigger 2.2 m; 45 damage in 3.5 m; chain 4.5 m |
| Construct | 2,600 health; rail; rockets every 6 s (14 each); drones every 16 s; remixes at 2/3 and 1/3 |

| Enemy | Health | Notes |
|---|---|---|
| Drone | 22 | Flies in packs, orbits at 7.5 m, 3 m up |
| Turret Pod | 120 | Anchored; 85% front shield |
| Shield Brute | 260 | 75% front shield; walks you down |
| Blink Stalker | 80 | Violet tell, then blinks behind you |
| Sniper Spire | 90 | Anchored; 1.6 s visible charge line, then a rail |
| Mine Layer | 70 | Keeps 12 m away and seeds mines |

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
| Quality setting | Auto (first-run benchmark tier; without one: medium on mobile, high elsewhere) |
| Render scale | 1.0, dynamic 0.6 to 1.0 on mobile, 0.75 to 1.0 elsewhere |
| Bloom strength | 0.9 |
| Tone mapping | ACES filmic |

## Performance scaling (Phase 6) **[live]**

All in `src/render/scaler.ts`, tunable in the debug panel's Scaling folder.

| Value | Start | Notes |
|---|---|---|
| Frame budget | 1 / display refresh (learned over the first 90 frames, capped 60 Hz on mobile) | |
| Frame-time smoothing | EMA, α 0.1 | |
| Step down | scale −0.1 after 0.5 s over budget | Floor 0.6 mobile, 0.75 desktop |
| Step up | scale +0.05 after 2 s under 80% of budget | |
| Benchmark | 20 warm-up + 60 measured frames at High, GPU-synchronised | Once, stored in the profile |
| Benchmark tier pick | High if ≤ 0.7× budget, Low if > 1.4×, else Medium | |
| Thermal baseline | median frame time over the first 60 s of play (mobile only) | |
| Thermal step-down | 20 s window median > 1.3× baseline for 20 s, at the resolution floor | Drops one tier for the session |

## Menus and settings (Phase 6) **[live]**

| Value | Start | Notes |
|---|---|---|
| D-pad / stick repeat | first after 0.38 s, then every 0.09 s | |
| Stick navigation threshold | 0.55 in, 0.35 out (hysteresis) | |
| UI scale | clamp(min(w/1280, h/720), 0.72, 2.4) × player UI scale (0.8 to 1.5) | 1.1 on Xbox and Steam Deck |
| TV safe zone | 5% each side | On by default on Xbox |
| Binding capture timeout | 6 s | Esc cancels, Menu and Guide reserved |
| Profile autosave debounce | 400 ms | |
| Colour-blind palettes | off, deuteranopia, protanopia, tritanopia | Teams, enemies, HUD colours |
| Drop Cannon beat window | ±80 ms, slider to ±200 ms | |
| Screen shake | 100%, slider 0 to 150% | |
| Rumble / haptics strength | 100% / on | |
| Gyro aim | off, speed 1.0, deadzone 1.5 °/s | Touch devices |
| Auto-mantle assist | on for touch | |
| Hold or toggle | hold for crouch, alt fire, scoreboard | |
| Enemy outline | off; hull scale 1.12 / 1.05 / 1.12 | High contrast colour from palette |

## Objective modes (Phase 7) **[live]**

All in `src/game/objectives.ts` (`objectiveTunables`).

| Value | Start | Notes |
|---|---|---|
| Core Heist capture limit | 3 | Time limit 600 s |
| Core touch radius | 1.8 m | Take the enemy core, or return your dropped one |
| Capture radius | 2.6 m | Around your own core's home pad, with your core at home |
| Dropped core returns | 20 s | Or at once below the kill plane or in a hazard |
| Heist bot roles | odd seats attack, even seats defend | |
| King of the Spire score limit | 90 | 1 point a second held alone; time limit 600 s |
| Hill radius / height | 4.5 m / 3 m | A cylinder over the site |
| Hill moves | every 60 s and on every Live Remix | |
| Hill sites | 4 highest reachable nav nodes, at least 18 m apart | |

## Online (Phase 7) **[live]**

Server values in `src/net/server.ts` (`serverTunables`); client values in `src/net/client.ts` (`netTunables`, debug panel *Net* folder); rewind in `src/game/lagComp.ts`.

| Value | Start | Notes |
|---|---|---|
| Server tick | 60 Hz | Same fixed step as offline |
| Snapshot rate | every 2 ticks (30 Hz) | |
| Players per room | 8 | Bots fill the arena's seats |
| Lobby countdown / results | 3 s / 8 s | |
| Load timeout | 15 s | The match starts without anyone still generating |
| Bot tier online | 4 | Also takes over leavers |
| Vote | 3 options from Frenzy, Team Frenzy, Core Heist, King of the Spire (+ Duel with exactly 2 players) | |
| Input queue cap | 6 | Older inputs merge (presses kept) |
| Interpolation delay | 50 ms | Others drawn this far behind the newest snapshot, never ahead of it |
| Correction smoothing | 80 ms | Camera offset decay after a reconciliation; snaps above 4 m |
| Target input queue | 2 ticks | Client clock dilation keeps the server's queue here |
| Max clock dilation | ±3% | |
| Lag-comp history | 32 ticks | |
| Max rewind | 200 ms | |
| Teleport detection | > 6 m between snapshots | Interpolation restarts |

## Performance budgets

| Target | Resolution | Frame rate | Draw calls | Triangles | Memory |
|---|---|---|---|---|---|
| Desktop, integrated GPU | 1080p | 60 locked | < 400 | < 1.5 M | < 1 GB |
| Desktop, discrete / Steam | up to 1440p | 120 to 144 | < 400 | < 2 M | < 1.5 GB |
| Steam Deck | 1280×800 | 60 | < 300 | < 1 M | < 1 GB |
| Xbox, Edge | 1080p | 60 | < 300 | < 1 M | < 600 MB |
| Mid-range phone | 0.6 to 1.0 of 720p | 60 target, 30 floor | < 150 | < 400 k | < 400 MB |

Further: initial download under 15 MB compressed; first match within 10 s on 4G; no added frames of input buffering.
