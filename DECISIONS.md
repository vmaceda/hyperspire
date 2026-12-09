# Decisions log

One line per default chosen, with the reason. Newest phase at the bottom.

## Naming

- **Title is HYPERSPIRE, replacing the working title SPIREFALL.** A web and store search on 2026-12-08 found "Spirefall" already used by a roguelite deckbuilder on Steam (planned 2027) and a 2015 iOS endless jumper. The alternatives Fragforge (a browser FPS on Playgama) and Seedstorm (a game-jam title) were also taken. No game called HYPERSPIRE turned up, and the name ties together the Hype system and the arena towers.
- **HYPERSPIRE still needs a formal trademark search before any public release.** The check above was an informal web search only, not a trademark registry search.
- **In-fiction renames:** "The Spirefall" tournament becomes "The Hyperspire". Mode names (King of the Spire), themes (Storm Spire) and enemies (Sniper Spires) keep "Spire" because it now echoes the title.

## Phase 0

- **pnpm 10 + Vite 8 + TypeScript 7 (strict, `noUncheckedIndexedAccess`).** These were the latest stable versions at scaffold time, and the lockfile pins them as the brief asks.
- **Three.js 0.187 WebGL2 renderer only; WebGPU flag not wired yet.** WebGL2 runs on every target today. A WebGPU path adds risk without Phase 0 benefit, so it is revisited in Phase 6.
- **The simulation samples input once per tick; mouse and touch look deltas accumulate between ticks.** This keeps the sim deterministic and replayable.
- **The renderer adds unconsumed look delta on top of the last tick's view angles.** Aim therefore has zero added latency at 144 Hz while the sim stays at 60 Hz. Position is interpolated; view angles are not, because look must feel instant.
- **Button presses are latched between ticks.** A tap that starts and ends inside one 16.7 ms tick is never lost.
- **Mouse sensitivity is stored as cm/360 with an assumed 800 DPI** (debug panel lets you set your DPI). Browsers report raw counts, not physical distance, so DPI is needed for the conversion.
- **Pointer Lock requests `unadjustedMovement: true` first and falls back to standard lock.** Raw input is unsupported on some browsers and OSes.
- **Radial stick deadzones (inner 0.12, outer 0.95) with a quadratic look curve.** Radial deadzones keep diagonals round; a quadratic curve gives fine aim near centre.
- **Stick look rate is 260 °/s yaw and 180 °/s pitch.** These are typical console-shooter defaults, tunable live.
- **The FOV setting is horizontal (default 100°) and converted to vertical for three.js.** This is the shooter convention, so FOV feels the same on 16:9 and ultrawide.
- **The Edge-on-Xbox cursor emulation opt-out is `navigator.gamepadInputEmulation = 'gamepad'`.** Without it the controller drives a mouse cursor instead of the game.
- **Touch input uses Pointer Events filtered to `pointerType` touch/pen.** Hybrid laptops keep mouse behaviour and tablets get touch controls.
- **The test scene is seeded and instanced (about 23 draw calls).** It proves the seed path end to end and leaves the draw-call budget untouched.
- **A `?seed=` URL parameter is written back on every seed change.** The address bar is always a share link. `?daily` loads the Daily Seed; `?perf` opens the overlay.
- **Desktop budget defaults to the integrated-GPU row.** It is the stricter target, so passing it implies passing the discrete row's limits on calls and triangles.
- **CI is GitHub Actions; hosting is GitHub Pages from a `gh-pages` branch.** PR previews go to `/pr-preview/pr-N/` via `rossjrw/pr-preview-action`. This needs no third-party accounts or secrets. Pages on a **private** repository requires a paid GitHub plan; otherwise make the repo public or switch the deploy step to Cloudflare Pages or Netlify (needs an API token secret).
- **No `LICENSE` file yet.** The repo is private and the licence is the owner's call; add one before going public.
- **The Playwright version is pinned to 1.63.0.** It matches the preinstalled browser in the cloud dev container; CI installs its own Chromium.
- **The smoke test uses software WebGL (SwiftShader).** CI runners have no GPU. Frame-rate budgets are therefore measured on real hardware, not in CI.
- **Two starting values not given in the brief:** a 250 ms double-tap dodge window and 0.5 aim-assist slowdown. Both are common genre defaults, recorded in DESIGN.md and to be tuned in Phases 1 and 3.

## Phase 1

- **Collision is a capsule against one merged BVH (three-mesh-bvh), not a physics engine.** The brief forbids a rigid body for the player; a BVH gives fast exact closest-point queries and raycasts, and the generator in Phase 2 can emit merged geometry straight into it.
- **Moves are sub-stepped at half the capsule radius per sub-step.** A 30 m/s dodge-pad combo moves 0.5 m per tick, so without sub-steps the capsule could tunnel through 0.3 m walls.
- **Gravity is integrated exactly (velocity Verlet: position uses the average of start and end velocity).** Jump apex then matches the tuned 1.25 m exactly at 60 Hz instead of drifting by a few centimetres.
- **Step-up finds the step top with a downward ray, and a short "step grace" keeps the player grounded across the lip.** The first approach (lift, move, drop) snagged on box corners.
- **Ground snap bisects downward for the floor (up to the step height) instead of a single probe.** A single probe missed on slopes and caused hopping down ramps.
- **The slide projects velocity onto the ground plane instead of clamping vertical speed.** Clamping killed downhill acceleration.
- **Mantle probes from the feet plus 0.1 m with reach r + 0.7 m, and works rising or falling.** Earlier probes missed ledges when arriving at the peak of a jump.
- **Jump pads solve the launch analytically** from start, target, apex height and gravity (see `traversal.ts`), so every pad lands exactly where the level says. A unit test checks every pad on the map.
- **In the sandbox, the harpoon is on Fire.** The Magnet Harpoon is a weapon (slot 10, Phase 5); until the arsenal exists, Fire drives it so anchors can be tested.
- **Harpoon pull raised from a first guess of 30 to 50 m/s².** At 30 it could not lift the player to the tower ledges against gravity 20.
- **Two feel variants are toggles, not decisions:** dodge A (14 m/s, low 3 m/s hop, per the brief) versus B (12 m/s, floatier 4.5 m/s hop), and air control A (Quake strafe gains, capped 13 m/s, per the brief) versus B (direct steering). A is the default for both; the human picks after playing.
- **Gravity 20 m/s² and a 1.8 m capsule** were not given in the brief. A faster-than-real gravity is the arena-shooter norm and keeps jumps snappy at a 1.25 m apex.
- **Replays store the starting player state plus one InputFrame per tick.** Because the sim is deterministic, this is enough to reproduce a run exactly, and it is the same format the netcode (Phase 7) and bot recordings can reuse.
- **Camera effects are render-only.** FOV kick, landing dip and step smoothing read the sim but never write to it, so they cannot affect determinism, and Reduced Motion turns them off.
- **The debug panel starts hidden** (F1 or `?debug` opens it) so it does not cover the HUD on small screens.
- **The seed UI is parked until Phase 2.** The movement sandbox is a single hand-built map; seeds return with the generator.

## Phase 2

- **The generator works on a 4 m cell grid with 4 m storeys, and everything snaps to whole cells.** The nav lattice samples three columns per cell (4/3 m). Balconies and ramps first used 2.5 m and 3.25 m widths, fell between lattice columns and came out unreachable; whole cells fixed that for good.
- **Rooms come from a graph grammar, not from carving a grid.** Loops are a property of the macro graph (cyclomatic number at least 2 in arena modes), so the "two loops, two exits per room" rules hold by construction and only need checking, not repairing.
- **Connectors are routed by 3D A* over cells** after rooms reserve their cells. This gives ramps and shafts between storeys for free and keeps corridors from cutting through rooms.
- **The nav graph is built from the real collision world, not from the generator's intent.** Nodes are capsule-tested columns; a column inside a solid is rejected, and a drop edge is refused when the neighbouring column has a surface at the drop height. Building from geometry is what found the ramp pockets and balcony gaps that intent-based nav would have hidden.
- **Every pad and gap edge is proven by simulation** with the real `PlayerController` and scripted input (hop, then jump, then dodge-jump, braking once past the target edge). If the simulated player does not land, the edge does not exist. This is slower than an analytic check (about 40 ms per map) but cannot disagree with the game.
- **"Zero unreachable items" means one strongly connected component.** Items and spawns are only placed on the main component, and every node of it can reach every other. One-way pockets (a drop you cannot climb back from) are repaired by adding a launch pad back to the main area, validated by simulation; pads never start or land on an existing pad.
- **Sightlines are sampled by column raycasts on a 6 m grid**, not by nav nodes: it is cheaper, stable as blockers are added, and the final check uses the same samples. Pairs already blocked are cached because added geometry can only block views, never open them. Blockers are tried in order: monolith in a free column, floating monolith, cover pillar in a room, chicane in a connector. All are centred on the offending line (lines along cell boundaries otherwise slipped past). Blocker tops are not sampled.
- **The landmark metric is "fraction of open-sky rooms that can see it", threshold 50%.** A room counts if at least a quarter of its samples see the beacon's near face. Counting raw samples punished maps with big roofed interiors, which by design cannot see the sky. The site is the best of six free 2x2 sites.
- **Retries reseed with `${seed}#${attempt}`, but the blueprint (mode, theme, players, room count) always comes from the bare seed,** so a retry is the same kind of map. Up to 24 attempts.
- **Map hash is FNV-1a over generator version, level, items and spawns.** The browser smoke test checks the Web Worker's hash equals Node's for the same seed.
- **Generation runs in a Web Worker, and the worker also builds the render mesh** (32 m chunks, tessellated to about 2 m, per-vertex AO from a 1 m voxel grid). Buffers are transferred, not copied. A new map swaps into the running game in place, so G and the seed screen do not reload the page.
- **The default map on load is the Daily Seed in Frenzy.** The Phase 1 MOVEMENT LAB stays available at `?map=lab`.
- **Phone timing is not yet measured on a real device.** The desktop numbers are from Node and headless Chromium; the 900 ms phone budget needs checking on a reference phone in Phase 6, or sooner if a device is available.

## Phase 3

- **Every fighter is the same thing.** The player and the target drones are `Fighter`s driven by input frames through the same movement controller and weapon code; a drone only differs in where its input frame comes from. Phase 4 bots replace the drone brain without touching combat.
- **Target drones now, real bots in Phase 4.** Phase 3 needs opponents to test time to kill and hit registration in play, so `src/ai/drone.ts` is a deliberately simple brain (A* over the generator's nav graph, strafing, ledge sensing, turn-rate-limited aim with a wandering error). It is not the Phase 4 utility AI and has no personalities.
- **Combat is deterministic, like movement.** No `Math.random`: the shotgun spread is a golden-angle disc rotated by the tick, drone decisions use forked seeded RNG streams, and everything is visited in index order. A whole match with drones replays identically (unit test). This keeps the Phase 7 server and replays possible.
- **Projectiles are swept spheres, approximated.** Each tick a projectile's path is a ray inflated by its radius against the level and against every hit capsule inflated by the same radius. Fast bolts cannot tunnel through a fighter; grazing a corner can be off by up to the projectile radius (0.1 to 0.35 m), which is not noticeable at these speeds.
- **Hit capsules are 0.5 m in radius, wider than the 0.4 m movement capsule,** and the head is the top 0.38 m. Headshots are flagged (hit marker, kill feed) but do not add damage yet; whether they should is a Phase 4 tuning question.
- **Time to kill is measured, not estimated.** The unit test runs each weapon's real fire code against a pinned dummy and asserts the band; the numbers are in ROADMAP.md. Two changes came out of measuring: Buzzhound refire went from 0.55 to 0.5 s (it measured 2.02 s), and refire timers now snap remainders below 1 µs to zero (0.1 s minus six 1/60 s ticks left about 1e-17 in floating point, which cost a whole extra tick per shot).
- **Phase 3 puts Prism Rail in slot 6.** PROMPT.md's final layout has twelve slots with Gravity Knot on 6 and Prism Rail on 9. Phase 3 ships six weapons, so they take keys 1 to 6; Phase 5 moves to the twelve-slot layout. The generator's weapon slot 1 (the Gauntlet, which everyone spawns with) places a Tally Pistol instead, so it is the Twin Tally pickup.
- **Power-ups map from the generator as `(slot + node) % 4`.** The generator gives each power-up spot an index; mixing in its nav node spreads all four kinds across maps instead of always placing Fury Core first.
- **Y / weapon wheel is "last weapon" for now.** The radial weapon wheel for controllers arrives with the full arsenal in Phase 5; with six weapons, RB/LB-style cycling plus quick swap is enough. Number keys 1 to 6 and the mouse wheel switch on desktop; touch has a WPN button that cycles.
- **Fire no longer drives the harpoon on generated maps.** In a match Fire is the weapon; the harpoon stays on Fire in the Movement Lab (`?map=lab`), which remains a combat-free sandbox. The Magnet Harpoon weapon (Phase 5) will bring it back as a weapon.
- **Overlay keys moved from 7, 8, 9 to F6, F7, F8,** because the number keys now pick weapons.
- **Hitstop is render-only.** On a power-weapon frag the renderer holds the frame for 30 ms; the fixed-step simulation keeps running and catches up. Freezing the sim would desynchronise replays and, later, online play.
- **The announcer uses Web Speech plus a WebAudio squelch.** Speech synthesis output cannot be routed through WebAudio, so the "radio filter" is a synthesised squelch before each line and a lower, faster delivery. Every line is also a subtitle, so it works with voice off. Recorded lines can replace the voice later without changing the rules, which are a pure, unit-tested function.
- **All sound is synthesised in code** from small presets rendered to buffers once at start-up (no audio assets, nothing to license). Desktop uses HRTF panning; touch devices use cheaper equal-power panning.
- **Aim assist is controller and touch only,** applied inside the deterministic sim from sim state only (slowdown inside a 5° cone, light pull while moving or looking). Mouse never gets assist.

## Phase 4

- **Bots replace the drones and still only press buttons.** `src/ai/bot.ts` writes an `InputFrame` per bot each tick; the shared controller and weapon code do the rest. Bots cannot move faster, see through walls (except a Tally mark, which the player also sees) or fire faster than a person could. The drone brain is deleted.
- **Gap jumps are planned by simulation, not by formula.** At load every gap edge is flown with the real controller using three techniques (hop, jump, dodge); the first that lands is cached, and edges none can cross are left out of pathing. Some gap edges come from the generator mirroring an equal-height gap without its run-up, and a few of those cannot be crossed from a standing start. Planning costs about 1 ms per edge at load and removes a whole class of "bot jumps into the void" bugs. One edge in 54 across four test seeds (a 4 m rise) still falls short.
- **Jump pads centre the jumper before launch.** The pad solves its launch arc from the pad centre, so launching from wherever you touched it could clip the destination ledge. The controller now snaps to the centre on trigger, for players and bots alike; it is invisible at pad radius and made pad rides 13 of 13.
- **The skill acceptance test uses tier proxies.** "Beats a novice and loses to an experienced player" needs human playtests. Until then, `pnpm bench:bots` and a unit test pit tier 4 against tier 1 (the novice stand-in) and tier 8 (the experienced stand-in) in duels on generated Duel maps, swapping sides and rotating personalities. The tier curve should be re-tuned after the first real playtests.
- **Phase 5 weapons have stand-in favourites.** Juno Static (Swarm Hive), Brick (Gravity Knot) and Lumen Ash (Echo Repeater) favour Buzzhound, Doorbreaker and Tally Pistol until those weapons exist; `phase5Favourite` records the intended weapon. (Phase 5: they now favour their real weapons.)
- **Arena Flip waits for Phase 5.** PROMPT.md lists more spectacles; Phase 4 ships the two that need no new systems (Low Gravity, Supply Drop). Arena Flip needs Live Remix. (Phase 5: Arena Flip and The Drop are in.)
- **The world freezes on the results screen.** After the limit, the sim keeps ticking (so the countdown, replay and online models stay simple) but no fighter moves; fire or Enter starts a rematch on the same seed, G a new arena.
- **Hype is checked before it decays.** The meter clamps at 100; decaying first in the same tick left it a hair below the threshold and no spectacle ever started (found by the browser check; covered by a unit test now).
- **Taunts are text, not voice.** Bot taunts go to the kill feed, so they never fight the announcer for the speech channel.
- **Shots and hits count events, not trigger pulls.** The Arc Lance beam registers a hit per tick, so a bot's hits can exceed its shots; bench accuracy is a relative figure for comparing tiers.

## Phase 5

- **Live Remix is planned and proven by the generator, run by the match.** The generator picks gates, risers and bridges and four arena states, and rejects any state (or pair of consecutive states) that breaks mutual reachability between spawn areas on the nav graph. Nodes under risers and gates are never targets. The match only animates between proven states, so "remixes never strand anyone" is a generator invariant, not a runtime hope. Bots re-plan when the nav version changes.
- **Moving geometry is a short list of boxes.** Remix elements, Gauntlet seals and the boss risers are `Mover` AABBs the collision world checks next to the static BVH (capsules, rays, line of sight). Risers carry bodies standing on them; gates push bodies out. A handful of boxes costs nothing next to the BVH, and the static mesh never rebuilds.
- **Generator version 3.** Themes now add prisms, strike spots and zones, and arena maps carry a remix plan, so the golden map hash changed once, on purpose.
- **The soundtrack is procedural and locked to the sim beat.** It is an original sequenced track (synth presets, A minor, 150 BPM) rather than recorded stems: nothing to license, it ships at zero bytes, and the Drop Cannon's beat window and the music agree by construction. Audio is scheduled 0.25 s ahead and its offset to sim time is smoothed, snapping past 80 ms of drift (tab switches, hitches).
- **Gauntlet enemies are Fighters.** Enemies reuse the Fighter, combat, hit and damage code with a few flags (anchored, flyer, front shield, hit scale, damage scale, no respawn) and their own brain (`EnemyBrain`). Every weapon, mod and trick works on them for free, and the run stays deterministic.
- **A Gauntlet Run must always be finishable.** Generated courses have pockets, ledges only reachable one way, and corridors that brush other rooms' doors. Rather than hoping the generator never does this, the run enforces it:
  - enemies spawn and redeploy only on course nodes;
  - hidden or untouchable enemies redeploy into view, then burn out;
  - checkpoints snap to the room floor;
  - a hero stuck off the course is put back;
  - a seal on the route to the next room opens.

  Found by the runner bot across 20 Daily Seeds: before these rules, 8 of 20 runs stalled; after them, 1.
- **The "8 to 12 minute Daily Seed" check uses the runner bot as a proxy.** `tools/dev/gauntlet.ts --daily 20` plays the first 20 Daily Seeds of December 2026 at tiers 4, 6 and 8. It needs human playtests to confirm. The bot dies far more than a person would (about 20 deaths per run), and it doesn't use movement tricks to skip fights.
- **Runs that used the debug room skip are not recorded** on the leaderboard (practice runs).
- **The leaderboard is local only.** The top 10 per seed live in localStorage, ranked by score, then time, then age. Records already carry seed, score, time, par, kills, deaths, date and a name, so an online board (Phase 7) can sync them unchanged.
- **The runner bot gained two traversal fixes that help every bot.** It backs off for a run-up before ledges taller than a standing jump reaches, and it holds jump in the air so the controller mantles. Climbs that failed from a standstill now succeed.
- **The Construct is a set piece, not a navigating boss.** It stays anchored over the finale pit and threatens with a rail, rocket salvos and drones. Its phases rebuild the pit with a small Live Remix of risers, which gives the room new cover and angles without new pathfinding problems.
- **Enemy silhouettes are code-built.** Each kind has its own merged-box shape and glow colour at real size, so it reads at range. Pool slots are reused across kinds, so a mesh swaps shape when its fighter's kind changes.


## Phase 6

- **A bare launch opens a main menu over an arena that is already built.** The generator runs behind the menu, so Quick Play only closes the menu and starts the countdown. `?play`, `?seed=`, `?map=` and PWA shortcuts skip the menu entirely. This keeps "Quick Play under 10 s with no menus" true for links and one press from the menu.
- **One menu system for every device.** Screens are data (rows of buttons, settings, values, inputs) rendered into one DOM layer. D-pad, keyboard and touch all drive the same focus model. The UI scales with a `--ui` factor from the viewport, so one layout serves phones and TVs. Menus capture input at the window level, so gameplay keys never leak through.
- **Pause stops the simulation.** Bots are offline, so opening any menu, the touch editor, losing pointer lock or hiding the tab freezes the fixed-step loop, and it resets the accumulator on resume so no time catches up.
- **The profile is one IndexedDB record** (fallback localStorage, then memory), saved 400 ms after the last change. Earlier phases' localStorage seeds and boards migrate once. The export code is `HSP1.` + `z` (deflate-raw) or `j` (plain JSON, when CompressionStream is missing) + base64url + an FNV-1a checksum, so a mistyped code fails cleanly. Imports go through the same sanitiser as loads.
- **Settings are a typed record plus a schema.** The schema drives the menu rows and validates imports. `applySettings` writes into the live tunables (`config.input`, `config.render`, combat, audio), so the debug panel and the menus edit the same values.
- **Service worker strategy:** the build emits `sw.js` with the exact file list, versioned by a hash of it. Navigations are network-first with the cached `index.html` as fallback; hashed assets are cache-first with `ignoreSearch` and `ignoreVary` (module requests carry an Origin header that otherwise fails Vary matching offline). It registers only in production over http(s) and never inside Electron.
- **Xbox Edge:** Edge maps the controller to `Gamepad*` key events when the page does not read the Gamepad API first. Those keys feed an emulated pad, so both paths give the same input. The TV safe zone and a 1.1 UI scale default on for Xbox.
- **Steam build uses Electron + steamworks.js** serving the web build over a privileged `app://` scheme (so IndexedDB, the service worker check and module loading behave like https). The page talks to Steam only through a preload bridge. **Development mode** (unpackaged or `--dev`) uses Spacewar (480) and logs unlocks to `dev-achievements.json`. If the Steam client is missing, Steam and Cloud are mocked locally, so the build always launches. Steam Cloud stores the profile as one file and the newer copy wins at boot.
- **desktop/ is a separate package with a hoisted node-linker,** because @electron/packager cannot prune pnpm's symlinked layout. It is outside the pnpm workspace so the web build's lockfile and CI are untouched.
- **Colour-blind palettes change roles, not just hues.** Each palette sets team colours and names (RED/BLUE, ORANGE/BLUE, AMBER/BLUE, RED/TEAL), enemy glow, visor colours, HUD health/armour/hit/danger colours and the outline colour. A unit test checks team colours stay distinct under each simulated deficiency.
- **The enemy outline is an inverted hull** (back-face mesh scaled up) per fighter: one extra draw per visible enemy, no post-process pass, works on the low tier.
- **The benchmark forces GPU completion** with a one-pixel `readPixels` after each render, otherwise `render()` returns before the GPU finishes and every device looks fast. It runs once (20 warm-up, 60 measured frames at High) behind the main menu and stores the tier.
- **The frame budget follows the display.** The refresh rate is learned from the first 90 frames, so a 120 Hz desktop scales against 8.3 ms and a phone against 16.7 ms (mobile capped at 60).
- **Thermal step-down is one-way per session.** Dropping a tier after sustained slowdown and never climbing back avoids oscillating as the device heats and cools.
- **Budgets for calls, triangles and memory were measured headless; frame time was not.** The container has no GPU or reference devices, so frame-time acceptance on phone, Deck, Xbox and integrated GPU remains open (see ROADMAP).

## Phase 7

- **The server runs the same sim as the client.** `GameSim` gained human seats (fighters 0..n-1, stepped from input) and a mirror mode (every fighter, no brains, state written by snapshots). One codebase, one set of rules; bots, items, remixes and objectives behave identically online and off.
- **JSON for control, binary for gameplay.** Lobby, vote and start messages are rare and easier to debug as text. Input (about 50 bytes a tick) and snapshots are hand-packed binary with a fixed schema (`src/net/snapshot.ts`), so no serialiser runs per tick and nothing allocates in the hot path.
- **WebSockets first; WebTransport deferred.** WebSockets work in every target browser (Xbox Edge and Electron included) and through ordinary hosting. WebTransport needs HTTP/3 with TLS on the server and is missing from some targets. The `Link` interface keeps the transport swappable; datagrams for snapshots are the natural next step.
- **Snapshots send my own fighter in full and everyone else's public state.** Private state (ammo, cooldowns, my exact movement state) goes only to its owner, which keeps snapshots smaller and avoids leaking information.
- **Ids are permuted so local fighter 0 is always me.** The client swaps my server id with 0, so every renderer, HUD and audio path written for offline play works unchanged online.
- **Prediction covers movement only.** Weapons, damage, items and objectives come from the server; the client predicts my position with the same controller and replays unacknowledged input after each snapshot. Muzzle flashes, tracers and hits come from the server's events, so they show about one round trip after the trigger pull. Predicting my own shot effects is a tuning item.
- **Lag compensation rewinds hitscan and melee, not projectiles.** Projectiles are simulated on the server from the moment they arrive; rewinding them would let a high-ping player shoot around corners. Rewind is capped at 200 ms so a very laggy shooter cannot hit someone who has long since reached cover.
- **Interpolation 50 ms, never extrapolated.** Others are drawn between the two newest snapshots, 50 ms behind (1.5 snapshot intervals at 30 Hz). Drawing past the newest snapshot would make the server rewind to a moment no one saw; clamping to it is what brings rewind agreement to 99.6%.
- **The client paces itself to the server's input queue.** Each snapshot reports how many of my inputs are waiting; the client stretches its clock by up to ±3% to hold that at two. A short queue absorbs jitter; a longer one would add latency. If the queue runs over six, the oldest inputs merge (presses kept) rather than adding delay.
- **The server repeats the last held buttons when input is late,** with no new look and no new presses, so a lost packet looks like holding still on the trigger rather than letting go.
- **A leaver's fighter goes to a tier-4 bot** (`GameSim.takeOver`), so scores, team sizes and objectives keep working.
- **Map generation blocks the server tick** for the 0.3 to 1 s it takes. Acceptable for a handful of rooms; a worker thread for generation is the fix when a server hosts many rooms.
- **No mutators online yet,** and late joiners wait for the next match. Both keep the first online version simple; mutators need a vote UI and the snapshot already carries their effects.
- **Clients must have the same generator version as the server.** The start message carries it and the client refuses a mismatch, since a different version would build a different arena from the same seed. The client generates with the default generator settings, ignoring debug-panel changes.
- **Deploy target is open.** `pnpm server` runs anywhere Node 22 runs. GitHub Pages serves only static files, so online play from the deployed site needs a separately hosted server (any WebSocket-capable host) and its address in *Play online → Server*.
- **Online matches never pause.** Menus stay usable mid-match but send no input; hitstop is off online, since it would stall the input stream.

