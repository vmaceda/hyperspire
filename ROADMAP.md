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
| 3. Combat core | Kinetic Gauntlet, Tally Pistol, Doorbreaker, Buzzhound, Arc Lance, Prism Rail; health, armour, power-ups, frags, respawns, HUD, kill feed, announcer v1 | Time to kill in band; every alt fire and signature trick works; hit registration passes automated tests | Approved |
| 4. Bots and arena modes | Navigation from the generator, utility brains, eight personalities, Frenzy, Duel, Team Frenzy, scoreboard, Hype meter | Tier 4 bot beats a novice and loses to an experienced player; bots use pads, dodges, pickups; 11 bots at 60 fps on integrated GPU | Approved |
| 5. Gauntlet Run and full arsenal | Remaining six weapons, Last Light, Overclock mods, Gauntlet enemies, encounter director, the Foreman's Construct boss, six themes, Live Remix, arena assembly intro, adaptive music, local Daily Seed leaderboard | Daily Seed run lasts 8 to 12 minutes; every mutator works; remixes never strand anyone | Approved |
| 6. Platform polish | PWA, touch layout editor, gyro aim, Xbox Edge 10-foot pass, Electron and Steamworks build, accessibility, quality tiers, thermal handling | Every budget met on reference devices; full menu flow without a mouse; Steam build launches with achievements in dev mode | Approved |
| 7. Online (optional) | Authoritative server, prediction and reconciliation, lag compensation, lobbies with seed voting, Core Heist and King of the Spire online | 8 players at 100 ms simulated latency feel responsive; hitscan rewinds agree within one tick | Awaiting approval |

## Phase 7 deliverables

- **Two new modes, offline and online** (`src/game/objectives.ts`):
  - **Core Heist** (teams, large arenas): each team's core sits at the middle of its spawns. Touch the enemy core to take it, bring it to your own core's pad to capture. Dying, teleporting or falling drops it; it returns home after 20 s or when it falls into a hazard. First to 3 captures, or 10 minutes.
  - **King of the Spire** (free for all): a hill on one of the four highest reachable spots, at least 18 m apart. Standing on it alone scores a point a second; two or more contest it. It moves every 60 s and on every Live Remix. First to 90, or 10 minutes.
  - Bots play both: in Heist odd seats attack and even seats defend, and in King of the Spire they head for the hill. HUD strips, scoreboard columns, Foreman callouts and in-world markers (core octahedrons, pads and beams; the hill ring and beam in the holder's colour).
- **Authoritative server** (`src/net/server.ts`, `server/main.ts`): one Node process, `ws` WebSockets on `/ws`, `/healthz` for checks. The server runs the same deterministic sim at 60 Hz. Bots fill empty seats, and a player who leaves is handed to a bot mid-match.
- **Lobbies with seed voting:** Quick Match (first open room) or a private room with a four-letter code; up to 8 players. Each round offers three seed and mode options (Duel joins the list when exactly two are in the room). When everyone is ready a 3 s countdown starts, and the most-voted option wins. After the results (8 s) the room votes again. Late joiners wait for the next match.
- **Wire format** (`src/net/snapshot.ts`, `protocol.ts`): JSON for control messages; binary for input (about 50 bytes a tick) and 30 Hz snapshots (the full state of my fighter, every other fighter's public state, projectiles, areas, items, objective, match and events).
- **Client prediction and reconciliation** (`src/net/client.ts`): my movement is predicted with the same controller; each snapshot resets me to the server state and replays unacknowledged input. The camera eases out any correction over 80 ms. Everyone else is drawn 50 ms behind, interpolated between snapshots. The client stretches its clock up to ±3% to keep the server's queue of its input at two ticks.
- **Lag compensation** (`src/game/lagComp.ts`): every hitscan and melee from a human rewinds the other fighters to the moment that player saw (32-tick history, at most 200 ms back), then restores them.
- **In the browser:** Main menu → *Play online* (name, server address, Quick Match, Create room, Join by code) → the lobby (code, players with ready state and ping, three votes, Ready, Leave, countdown). Online matches never pause; menus send no input. Rematch, respawn, new seed and noclip keys are off online. The debug panel's *Net* folder tunes interpolation, smoothing and pacing and shows RTT, server queue, corrections and download rate.
- **Latency harness** (`tools/dev/netHarness.ts`, `pnpm net:harness`): N clients with simulated latency and jitter against an in-process server on a virtual clock, scripted to move and fire. It reports corrections, rewind agreement, input delay, bandwidth and server tick time. A unit test runs the acceptance case.

### Measurements (Phase 7)

- **Acceptance harness:** 8 clients at 100 ms round trip (±10 ms jitter), 30 s, every client running and firing hitscan; 4 bots fill the 12 seats.

  | | Frenzy | Core Heist | King of the Spire |
  |---|---|---|---|
  | Hitscan rewinds within one tick of what the shooter saw | 99.7% | 99.5% | 99.6% |
  | Mean rewind error | 0.03 ticks | 0.04 ticks | 0.03 ticks |
  | Snapshots that corrected my position | 5.6% | 2.6% | 4.3% |
  | Correction size, median / 95th percentile | 4 cm / 0.72 m | 3 cm / 0.70 m | 7 cm / 0.49 m |
  | Input applied late (ticks per input) | 0.009 | 0.014 | 0.011 |
  | Download / upload per client | 88 / 3.0 KB/s | 77 / 3.0 KB/s | 90 / 3.0 KB/s |
  | Server tick (12 fighters) | 0.59 ms | 0.47 ms | 0.63 ms |

  Corrections over 0.5 m are knockback from hits, which the client cannot predict. Respawns and teleports snap and are not counted as corrections. Starved ticks (80 per run) all happen during the countdown, before input flows.
- **Two real browsers** (e2e, `tests/e2e/online.spec.ts`): create a room, join by code, vote, ready, play. Each sees the other within 1 m after a run. It passes 6 of 6 times with three in parallel.
- **Seed batches:** 60 Core Heist and 60 King of the Spire seeds with no failures; CI runs 50 of each.
- **Headless bot matches:** Heist ends on captures in 2 to 5 minutes; King of the Spire runs 9 to 10 minutes (see tuning).
- **Tests:** 305 unit tests and 13 e2e tests.

## Phase 6 deliverables

- **Menus that need no mouse** (`src/ui/menu/`). One screen stack drives:
  - the main menu, Custom match, pause, Settings (Controls, Bindings, Video, Accessibility, Crosshair, Audio, Touch, Reset), Profile (Stats, Achievements, Profile code) and Credits;
  - D-pad or left stick with console-style repeat, A/B, LB/RB tabs and Menu; arrows/WASD, Enter, Esc and Q/E; tap or click. Xbox Edge's `Gamepad*` key events are understood too;
  - one UI from phone to TV: a viewport-derived `--ui` scale (0.72 to 2.4) times the player's UI scale; safe-area insets everywhere, raised to a 5% TV safe zone (on by default on Xbox);
  - footer prompts that follow the device in use.
- **Quick Play.** A bare launch shows the main menu over an arena already generated in the background. Quick Play (focused first) just closes the menu. `?play` (also a PWA shortcut) skips the menu. Share links (`?seed=`) still drop straight into the match.
- **Pause.** Esc, the controller's Menu button, the on-screen pause button (touch), losing pointer lock, or hiding the tab pauses the whole simulation. From pause: resume, restart, settings, share the seed (`navigator.share` or copy), favourite it, quit to the menu.
- **Profile in IndexedDB** (`src/platform/storage.ts`, `profile.ts`). One record holds settings, bindings, touch layout, lifetime stats, recent and favourite seeds, the Daily Seed boards, achievements and the benchmark result. It falls back to localStorage, then memory. Phase 2–5 localStorage data migrates once. A **profile code** (`HSP1.…`: deflate, base64url, checksum) exports and imports everything.
- **Settings** (`src/core/settings.ts`): a typed record plus a schema that the menu renders and imports are validated against. Applying writes into the same live tunables the debug panel edits.
- **Remappable bindings.** Keyboard keys, mouse buttons, movement keys and controller buttons, captured live. Esc and Menu always pause.
- **Accessibility:**
  - three colour-blind palettes (deuteranopia, protanopia, tritanopia) for teams, team names, enemies, health/armour, hit markers and danger;
  - subtitles on/off with size;
  - Reduced Motion (defaults from `prefers-reduced-motion`);
  - screen shake slider;
  - crosshair editor (style, size, thickness, gap, colour, opacity, outline, centre dot, live preview);
  - hold or toggle for crouch, alt fire and scoreboard;
  - high-contrast enemy outline (inverted hull);
  - Drop Cannon beat window 80 to 200 ms;
  - UI scale and TV safe zone.
- **Touch:**
  - layout editor (drag, resize, opacity, reset);
  - gyro aim from `devicemotion` rotation rate, with the iOS permission prompt;
  - haptics on damage, death and frags;
  - auto-mantle assist (Jump counts as held for the mantle check only);
  - fullscreen, landscape lock and a screen wake lock during live matches.
- **Controller rumble** on heavy shots, damage, frags and death (dual-rumble where the browser has it), scaled by a setting.
- **Performance scaling** (`src/render/scaler.ts`, all unit-tested):
  - quality tiers in Settings (Auto, Low, Medium, High);
  - dynamic resolution, 0.6 to 1.0 on mobile and 0.75 to 1.0 elsewhere, against the display's refresh rate;
  - a first-run benchmark: 60 GPU-synchronised frames at High pick the Auto tier;
  - mobile thermal step-down: a 20 s median 30% above the learned baseline, for 20 s, while already at the resolution floor, drops one tier.
- **PWA:**
  - manifest with any and maskable icons and Quick Play / Daily shortcuts;
  - a build-generated service worker that precaches every file of the build, so offline play against bots and offline share links work;
  - install button (Chromium) or the iOS Add to Home Screen hint.
- **Steam build** (`desktop/`): Electron 45 + steamworks.js 0.4:
  - an `app://` scheme serving the web build;
  - achievements (14, `src/platform/achievements.ts`), rich presence, Steam Cloud profile sync, overlay, Steam Deck detection, 1280×800 window and Quit;
  - development mode uses app id 480 and logs every unlock to `dev-achievements.json`. Without a Steam client it mocks Steam and Cloud locally, so the build always launches;
  - `scripts/build-depots.mjs` packages Windows, Linux and macOS and writes the `steamcmd` VDFs; `scripts/smoke.mjs` is a headless launch check.

### Measurements (Phase 6)

- **Peak draw calls, triangles and JS heap**, 5 s of play at 1280×720 (`tools/dev/perfBudget.ts`):

  | Mode | Low | Medium / High | Triangles | Heap |
  |---|---|---|---|---|
  | Frenzy (8) | 83 | 97 | 37 k | 31–35 MB |
  | Team (8) | 112 | 126 | 58 k | 34–36 MB |
  | Duel | 39 | 53 | 22 k | 24–25 MB |
  | Gauntlet | 116 | 130 | 53 k | 33–35 MB |

  Every mode and tier is inside even the phone budget (150 calls, 400 k triangles, 400 MB).
- **Frame time is not measured on reference hardware.** None is available here. Headless software WebGL (SwiftShader, CPU) gives 40–120 ms frames, which says nothing about GPUs. Dynamic resolution, the benchmark and thermal step-down are verified by unit tests on synthetic frame times. Device runs (phone, Deck, Xbox, integrated GPU) are the open item for this phase.
- **Download:** about 300 kB gzipped JS + CSS (no other assets).
- **Quick Play:**
  - `?play` is live **3.8 to 4.0 s** after boot on software rendering (budget 10 s);
  - from the main menu, a controller A press to a live match takes under 5 s, including the 3 s countdown;
  - both are checked in e2e.
- **Steam build:** launches headless (xvfb) both from source and as the packaged Linux depot. The page reaches the main menu, `FIRST_FRAG` unlocks through preload → IPC → steamworks.js (mocked: no Steam client in CI) and is logged, and the profile mirrors to the cloud store. Boot to menu takes 3.1 s.
- **Tests:** 289 unit tests and 12 e2e tests. The new e2e tests cover keyboard-only, controller-only and touch-only menu flows, settings persisting in IndexedDB across a reload, Quick Play timing and offline play through the service worker.

## Phase 5 deliverables

- **Full arsenal** (`src/game/combat/weapons2.ts`): the twelve-slot layout (Prism Rail moves to 9). Every new weapon has a primary, an alt fire and a signature trick, and bots use all of them.
  - 6 Gravity Knot: a lobbed knot opens into a 3 s singularity that pulls fighters, projectiles and pickups. Alt detonates it early as a repulse blast. Trick: Buzzhound blades thrown into a knot orbit it as a saw ring.
  - 7 Swarm Hive: hold to paint up to six locks, release for seeking micro-rockets. Alt keeps rockets orbiting you as a shield. Trick: rocket jumps, and spending the orbit as a second boost in the air.
  - 8 Chrono Mortar: a 5 m slow-time dome (projectiles 25%, players 60%). Alt is a haste dome (130%). Trick: rockets parked in a slow dome leave it at triple speed.
  - 10 Magnet Harpoon: grapple anchors and surfaces, or yank a light enemy to you. Alt reels in a distant pickup. Trick: release mid-swing to slingshot.
  - 11 Echo Repeater: an energy SMG. Alt spawns an echo that replays your last 2 s of shots. Trick: echo plus Arc Orb is a delayed Overload trap.
  - 12 Drop Cannon: a shockwave blast with bonus damage inside the beat window ("ON THE ONE"). Alt charges across a bar. During a music drop a shot is a screen-wide wave.
  - **Last Light** super weapon: a guided warhead flown from its own camera, which enemies can shoot down; 18 m blast with a white-out. It drops every 4 minutes, or from a Spectacle.
- **Overclock mods and Chaos Crates**: crates give one of eight 30 s mods to every weapon: Ricochet, Split Shot, Vampiric, Freeze, Giant Projectiles, Homing, Chain Reaction or Rubber.
- **Mutators** (`src/game/mutators.ts`): nine, stackable, from `?mut=` or the debug panel, listed on the HUD. Low Gravity, One-Shot Rails, Turbo, Vampire, Chaos Everywhere, Floor is Lava, Pinata Party, Mirror Match, Glass Cannons.
- **Six themes**: Neon Foundry, Glacier Relay, Orbital Cathedral, plus three new ones.
  - **Storm Spire**: lightning strikes open floors after a warning ring, and arcs between fighters (conduction).
  - **Flooded Server Farm**: coolant pools slow you to 70%.
  - **Candy Reactor**: bouncy floor pads.
  - Orbital Cathedral atriums gain rail prisms: a Prism Rail through one splits.
- **Live Remix** (`src/world/gen/remix.ts`, `src/game/remix.ts`): the generator plans gates, risers and bridges and four arena states. Every state, and every pair of consecutive states, keeps all spawn areas mutually reachable on the nav graph. In a match the arena changes every 60 s after a 10 s warning. Risers carry the fighters on them, and gates push bodies out. Bots re-path when the nav graph changes. The generator version is now 3.
- **Arena assembly intro**: the map's chunks rise into place over 3 s while the countdown runs. Any key or click skips it.
- **Adaptive music** (`src/audio/music.ts`): an original procedural track in A minor on the sim's beat clock (150 BPM). It has five intensity levels, from calm pads to the drop, and the Hype meter drives them. The level geometry pulses on the beat. Two new Spectacles: **The Drop** (12 s; every Drop Cannon shot is a wave) and **Arena Flip** (an immediate remix).
- **Gauntlet Run** (`src/game/gauntlet/`, `?mode=gauntlet`): the course is the generator's spine of rooms, sealed one at a time. The last room is the boss pit.
  - **Enemies** (`enemies.ts`): Drone Swarm, Turret Pod (front shield), Shield Brute (front shield), Blink Stalker (tells, then blinks behind you), Sniper Spire (charge line), Mine Layer (chain-reacting mines), and **The Foreman's Construct**. The Construct is an 11 m boss with a rail, rocket salvos and drone calls, and it remixes its pit at 2/3 and 1/3 health.
  - **Encounter director**: the wave budget grows per room and is scaled by an intensity that reacts to your health, recent deaths and pace against par. Room types weight the enemy mix.
  - **Scoring**: style meter (×1 to ×5 score multiplier from frags, air frags, multi-kills and speed; standing still drains it), par time, a permanent Overclock stack per cleared room, and health regeneration between fights.
  - **Fairness rules** so a run can always be finished: see the header of `run.ts`. Spawns stay on course nodes; hidden or untouchable enemies redeploy into view; checkpoints are safe; there is a pit rescue; and seals on the route open.
  - **Daily Seed leaderboard, local first** (`leaderboard.ts`): the top 10 per seed in localStorage. Runs that used the debug room skip are not recorded.
  - **Presentation**: a distinct silhouette per enemy, mines, sniper charge beams, blink and tell flashes, glowing seals, the HUD (room, clock against par, style, score, boss bar), an end screen with the board, Foreman callouts, and music that follows the fight.
- **Debug panel**: Weapons (every new weapon), Last Light and Overclock, Mutators, Theme hazards, Live Remix (schedule and "Remix now"), Audio (music level), and Gauntlet Run (director, par, scoring, fairness, mines, boss, and "Skip room").
- **Tools**: `tools/dev/gauntlet.ts` (headless runner bot; `--daily N` benches N Daily Seeds) and `tools/dev/gauntletShots.ts` (browser screenshots of a run).
- **Tests**: 7 new unit test files with 66 tests:

  | File | Tests | Covers |
  |---|---|---|
  | `arsenal.test.ts` | 25 | Time to kill and alt fires of the new weapons |
  | `specials.test.ts` | 4 | Last Light, crates and mods |
  | `mutators.test.ts` | 12 | Every mutator alone and stacked |
  | `themes.test.ts` | 5 | Theme hazards |
  | `remix.test.ts` | 9 | Planner safety, movers, and a long bot match across many remixes |
  | `music.test.ts` | 4 | The soundtrack |
  | `gauntlet.test.ts` | 7 | Leaderboard, seals, front shields, determinism, and two full bot runs |

  Two browser e2e tests run a Gauntlet Run to the boss and the end screen, and an 11-bot arena match.

Measured at the end of Phase 5:

| Check | Result |
|---|---|
| Daily Seed run length: tier 6 runner bot, 20 Daily Seeds (1 to 20 December 2026) | Cleared 19 of 20; median 8.4 min; 9 inside 8 to 12 min; range 6.5 to 14.0 min |
| Same, tier 4 runner bot | Cleared 17 of 20; median 13.8 min; 5 inside 8 to 12 min; range 8.7 to 18.7 min |
| Same, tier 8 runner bot | Cleared 18 of 20; median 6.6 min; 1 inside 8 to 12 min; range 3.6 to 19.9 min |
| Mutators | All nine pass alone and stacked (`mutators.test.ts`) |
| Remix safety | Every planned state and transition keeps spawn areas mutually reachable (3 seeds × 3 modes); a long bot match through many remixes strands no one (`remix.test.ts`) |
| Simulation, Gauntlet Run | 0.085 ms per tick on average, worst tick 4.7 ms (the runner bot's sight search; a human run skips it) |
| Simulation, arena match (default roster, remix on) | 0.35 ms per tick |
| Rendering, Gauntlet fight at 1280x720 | 106 draw calls, about 67k triangles |

## Phase 4 deliverables

- `src/ai/botNav.ts`: bot navigation straight from the generator's nav graph. A* with a reusable binary heap and a 512-entry path cache; hazard nodes avoided; walk, climb, drop, jump-pad, gap and teleporter edges. Every gap edge is test-flown at load (`planGap` in `bot.ts`) with the real movement controller using hop, jump and dodge techniques; the first one that lands is stored, and edges no technique can cross are left out of pathing.
- `src/ai/bot.ts`: the utility brain. Bots drive the same `InputFrame`s through the same controller and weapons as the player, so they cannot cheat movement or fire.
  - **Goals** scored every 6 ticks (staggered per bot): Item (value by need and personality focus, divided by travel time), Attack, Retreat, Perch (high ground), Hunt (the leader when three or more frags ahead), Roam, with hysteresis.
  - **Traversal**: walk to a pad's centre and ride it; gaps with the planned technique; teleporters; air recovery, ledge sense, re-path when knocked off the route, give up on a route after 12 s.
  - **Aim model**: a 32-tick history of target positions read with a perception delay, lead on projectiles, wandering error, flick overshoot and first-order tracking capped by a turn rate.
  - **Fight footwork**: strafe rhythm and range-keeping, fight hops and dodges, and evasion (a closest-approach test on incoming projectiles; side-step a charging rail).
  - **Skill tiers 1 to 8**: reaction 0.8 to 0.16 s, perception delay 0.3 to 0.04 s, aim error 11 to 1 degrees, lead 20% to 95%, turn rate 160 to 720 deg/s, evasion 0 to 85%; item timing from tier 5, combos from tier 6.
- `src/ai/personalities.ts`: the eight contestants, each with a role, favourite weapon, behaviour weights (aggression, range, item and power-up focus, air time, perching, flanking, strafing, clumsiness) and a signature move:

  | Contestant | Role | Signature |
  |---|---|---|
  | Vex Halloran | Reckless rusher | Doorbreaker shotgun jump into the fight |
  | Mother Byte | Patient sniper | Prism shard ambush (rail through her own shard) |
  | Sprocket | Hyperactive trickster | Banks Buzzhound blades around corners |
  | Grandmaster Oyelaran | Item controller | Times the Mega and armour; Arc Orb Overload bait |
  | Juno Static | Air acrobat | Chains hops, double jumps and wall dodges |
  | Brick | Tank | Closes in and stays close |
  | Lumen Ash | Ghost | Takes side routes; loves Phase Cloak |
  | The Intern | Comic relief | Trips over ledges, celebrates too long |

  Three extra seats (Sprocket Mk II, Brick Junior, Intern #2) fill rosters past eight. Every name and taunt is original. Swarm Hive, Gravity Knot and Echo Repeater arrive in Phase 5; until then Juno, Brick and Lumen use stand-in favourites (DECISIONS.md).
- `src/game/match.ts`: match flow and the Hype meter.
  - **Modes**: Frenzy (free-for-all, 25 frags or 10 min), Duel (one bot, 15 frags or 10 min), Team Frenzy (RED vs BLUE, 50 frags or 10 min; friendly frags and suicides cost the team a point). A 3 s countdown during which the player can look but nobody moves; on the limit the world freezes on a results screen.
  - **Hype meter**: frags add hype, with bonuses for air frags, multi-kills, telefrags, ending a streak of 5+, comeback frags and weapon combos (Overload, Split); it decays slowly. Full hype triggers a 20 s **spectacle**: Low Gravity (40% gravity for everyone) or Supply Drop (a Prism Rail and a random power-up drop mid-arena with a light column). 8 s cooldown afterwards.
- Seeded rosters: the seed shuffles who shows up; `?bots=N&tier=T` or the debug panel overrides count (0 to 11, auto = map size), tier and mixed tiers.
- HUD: match strip (clock, frag limit, team scores, Hype bar that turns into the spectacle timer), 3-2-1-FIGHT countdown, results screen with placings, role and tier for every bot, rematch (fire or Enter) and new arena (G). Bot taunts appear in the kill feed. The scoreboard shows role and tier.
- Audio: a crowd bed whose level follows the Hype meter and roars during spectacles and on the results screen; announcer banners and Foreman lines for spectacles and the end of the match.
- Debug panel: Bots (count, tier, mixed tiers, shoot back, taunts) and Match and Hype (limits, countdown, every hype weight, spectacle length, gravity scale, cooldown, restart).
- Tools: `pnpm bench:bots` (duel bench between tiers, `tools/bot-bench.ts`), `tools/dev/gaps.ts` (fly every gap and pad edge), `tools/dev/match.ts` and `tools/dev/botdiag.ts` (headless matches with per-bot stats).
- Tests: `tests/unit/bots.test.ts` (15 tests: gap and pad traversal, bots use pads, dodges and pickups in a live match, the tier ladder, the tier 4 vs 1 and 4 vs 8 duel bench, frag and time limits, countdown, Duel and Team Frenzy rosters and team scores, Hype and both spectacles, roster determinism, bot-match replay determinism, 11-bot sim budget) and a browser e2e that runs an 11-bot match through the countdown, the results screen and a rematch.

Measured at the end of Phase 4:

| Check | Result |
|---|---|
| Tier 4 vs tier 1 (novice stand-in), 20 two-minute duels | Tier 4 wins 12, loses 2, draws 6; frags 32 to 5 |
| Tier 4 vs tier 8 (experienced stand-in), 20 two-minute duels | Tier 4 wins 2, loses 16, draws 2; frags -1 to 85 |
| Gap edges crossed (4 seeds, bot placed on each edge) | 53 of 54 |
| Jump pads ridden (4 seeds) | 13 of 13 |
| Per bot in a 5 min, 8-contestant Frenzy | 15 to 25 pickups, 25 to 45 dodges, 0 to 4 pad rides, about 2 spectacles per match |
| Simulation, 12 fighters (player + 11 bots) | 0.41 ms per tick (Node, one container core); 6.5% of a 60 Hz frame at 60 ticks/s |
| Rendering, 12 fighters at 1280x720 | 72 draw calls, about 31k triangles |

## Phase 3 deliverables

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
- `src/ai/drone.ts` (replaced by the Phase 4 bots): target drones, so there is someone to fight before the Phase 4 bots. Five drones path over the generator's nav graph (A*, hazards avoided), think at 10 Hz staggered, strafe, pick up items, sense ledges and recover from falls, and shoot back with turn-rate-limited, slightly wandering aim. Count, reaction, aim error and whether they shoot are in the debug panel.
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
/src/net         wire format, client prediction, authoritative server (Phase 7)
/server          Node entry for the game server (Phase 7)
/tools           seed-batch CLI, map viewer (Phase 2)
/tests           unit, generator invariants, smoke tests
```
