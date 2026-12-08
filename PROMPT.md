# HYPERSPIRE Mega Prompt: Procedural Run-and-Gun Arena Shooter

Source: Claude Doc "SPIREFALL Mega Prompt", imported 2026-12-08. Renamed from SPIREFALL to HYPERSPIRE (see DECISIONS.md).

## How to use this prompt

Paste every section from **Role and mission** to the end into Claude Code (or another coding agent) in an empty repository. Alternatively, export this doc as Markdown, save it as `PROMPT.md` in the repo root, and instruct the agent: "Read PROMPT.md and begin Phase 0."

- **Drive it phase by phase.** The prompt tells the agent to stop after each phase. Play the build, then reply "approved, proceed to Phase N" or give tuning notes.
- **Tune by feel, not by code.** Every number in this prompt is a starting value. The agent exposes them in a live debug panel so you can adjust movement and weapons while playing.
- **HYPERSPIRE replaces the working title SPIREFALL, which is already used by other games.** A basic web and store search found no game called HYPERSPIRE; run a formal trademark search before any public release.
- **UT99 is a feel reference only.** All weapons, modes, characters and announcer lines below are original, so the game can ship on Steam and storefronts without IP risk.

## Role and mission

You are a principal game developer and technical director who has shipped fast multiplayer shooters and high-performance WebGL games. You think like a level designer, a movement programmer and a performance engineer at once.

Build **HYPERSPIRE**, an original, browser-first, run-and-gun arena shooter in which every stage is generated from a seed: corridors, towers, floating platforms, bridges, shafts and jump pads. The feel target is the late-1990s arena shooter at its best: very fast, readable, skill-expressive and gloriously over the top.

One TypeScript codebase must deliver all of the following:

- Plays in a desktop or mobile browser from a single URL, with no install.
- Plays equally well with keyboard and mouse, an Xbox controller and touch.
- Plays in Microsoft Edge on Xbox with a controller only.
- Packages as a desktop build for Steam and Steam Deck.
- Packages as an installable PWA, with an optional store wrapper for mobile.

**Definition of success:** a new player opens the URL and is fragging bots in a freshly generated arena within 10 seconds. After one match they want to share the seed with a friend.

## Game vision and pillars

**The fiction.** The Hyperspire is an orbital tournament broadcast live to billions. Its arenas are designed by THE FOREMAN, a theatrical AI architect who rebuilds the battlefield before every round and remixes it mid-match for the cameras. Players are contestants; the crowd is a gameplay system.

**Five pillars**

- **Speed is life.** Movement is the primary skill. Standing still is a mistake the game punishes.
- **Every weapon is a toy.** Each weapon has a primary fire, an alt fire, and at least one interaction with another weapon or with the level.
- **Infinite arenas, handcrafted feel.** Generated maps must read as designed: loops, verticality, sightline control and memorable landmarks.
- **Same game everywhere.** Keyboard and mouse, controller and touch are all first-class. No platform gets a lesser version.
- **Readability over realism.** Strong silhouettes, colour-coded threats and distinct audio make a chaotic screen legible.

**Feel targets drawn from 1990s arena shooters:** high base speed, two meaningful fire modes per weapon, no reloading, item and power-up timing as a skill, bots with personality, a hype announcer, and projectile weapons that reward prediction.

**Moments the game must make possible**

- A rail shot through a prism shard on a tower roof splits into five beams and frags three players on the bridge below.
- A player blinks onto a falling platform, harpoons a tower ledge, and dodges off the wall into a shotgun frag.
- A saw blade orbits a gravity knot, becoming a buzzsaw ring that guards a power-up.
- The Foreman announces "Remix in 10", the central tower rises three floors, and the player on top is suddenly exposed.
- The soundtrack drops, a beat-perfect cannon blast clears a corridor, and the crowd erupts.

**The Hype system.** Style actions fill a shared Hype meter: air frags, combo kills, telefrags, multi-kills and comebacks. At 100 percent, The Foreman triggers a Spectacle event, such as low gravity, a super weapon drop or a full Arena Flip. Hype is broadcast-style feedback that makes skilled play visible to everyone.

## Movement system

Build a custom kinematic character controller with Quake-style acceleration and friction. Do not use a rigid-body physics engine for the player. Simulate at a fixed 60 Hz and interpolate rendering, so movement is identical at 30, 60 and 144 fps.

| Move | Input (KBM / pad / touch) | Starting values |
|---|---|---|
| Run | WASD / left stick / left floating stick | 9.5 m/s max, ground accel 80 m/s², friction 8 |
| Air control | Same as run | 35 percent of ground accel, strafe-jump style gains capped at 13 m/s |
| Jump | Space / A / jump button | 1.25 m apex, coyote time 100 ms, jump buffer 120 ms |
| Double jump | Jump in air | Second jump at 70 percent strength, resets on landing |
| Dodge | Double-tap direction or Shift / LB / swipe right zone | 14 m/s horizontal burst with a small hop, 0.35 s cooldown |
| Wall dodge | Dodge while touching a wall in the air | Once per airtime, launches away from the wall surface |
| Slide | Ctrl or C while running / B / slide button | Keeps momentum, accelerates downhill, 1.0 s max on flat ground |
| Mantle | Forward plus jump at a ledge | Auto-climb ledges up to 1.2 m in 0.25 s |
| Step-up | Automatic | 0.45 m |
| Blink Disc | Q / X / blink button | Throw a beacon, press again to teleport to it |

**Traversal objects**

- **Jump pads** compute the exact launch velocity to land on a target point, so generated arcs always succeed. Show a faint arc preview on first use.
- **Lifts, teleporters and boost rings** preserve momentum. Boost rings add 6 m/s along their axis.
- **Harpoon anchors** are glowing nodes on towers and platforms that the Magnet Harpoon snaps to.

**Blink Disc rules.** Landing on an enemy telefrags them. Enemies can shoot the disc to destroy it or stand on it to deny it. The disc is disabled by some mutators and while carrying an objective core.

**Camera and comfort.** FOV slider from 80 to 120 degrees. A subtle speed-based FOV kick of up to 6 degrees, a small landing dip, and no head bob by default. Provide a Reduced Motion option that removes all camera shake and FOV kick.

**Fall damage** applies only above 8 m and never kills from full health. Movement must feel fair before it feels flashy.

## Weapons arsenal

Twelve original weapons plus one super weapon. Players keep every weapon they pick up, arena style. There is no reloading, ever. Every weapon is data-driven from a typed config file so it can be tuned live.

| Slot | Weapon | Primary fire | Alt fire | Signature trick |
|---|---|---|---|---|
| 1 | Kinetic Gauntlet | Charged punch that breaks shields and launches the target | Punch the floor to launch yourself upward | Punching an incoming projectile parries it back at double speed |
| 2 | Tally Pistol | Infinite-ammo pulse bolts | Three-round burst that marks the target through walls for 3 s | A second pickup enables dual wield (Twin Tally) |
| 3 | Doorbreaker | 12-pellet coil shotgun with heavy knockback | Slug that ricochets once and gains damage per bounce | Shotgun jumping: fire at your feet to vault 4 m |
| 4 | Buzzhound | Saw blades that bounce up to five times, speeding up each time | Hold a spinning blade in front as a cutting shield that blocks projectiles | After the third bounce a blade homes on the nearest enemy within 8 m |
| 5 | Arc Lance | Hitscan lightning that chains to up to three targets within 6 m | Slow-moving Arc Orb | Hit your own orb with the primary to detonate an Overload storm |
| 6 | Gravity Knot | Lobbed knot that becomes a 3 s singularity pulling players, projectiles and pickups | Detonate early as a repulse blast | Saws thrown into a knot orbit it as a buzzsaw ring |
| 7 | Swarm Hive | Hold to paint up to six targets, release for six seeking micro-rockets | Rockets orbit you as a shield, release to fire them all forward | Rocket jumping with orbiting rockets as a mid-air second boost |
| 8 | Chrono Mortar | Grenade that creates a 5 m dome of slow time (projectiles at 25 percent, players at 60 percent) | Haste dome (130 percent speed) | Rockets parked in a slow dome leave it at triple speed |
| 9 | Prism Rail | Charged hitscan rail that pierces players and thin walls | Fire a prism shard that sticks to surfaces | A rail through a shard splits into five beams |
| 10 | Magnet Harpoon | Grapple to anchors and surfaces, or yank light enemies to you | Reel in a distant pickup | Release mid-swing for a slingshot launch |
| 11 | Echo Repeater | Mid-rate energy SMG | Spawn a holographic echo that replays your last 2 s of shots from where you fired them | Echo plus Arc Orb gives a delayed Overload trap |
| 12 | Drop Cannon | Shockwave blast synced to the soundtrack beat | Charge across a musical bar for a bigger blast | Firing on the beat deals bonus damage; at the music drop it fires a screen-wide wave |

**Super weapon: Last Light.** Spawns once per Spectacle or on a long timer, announced to everyone. It fires a guided warhead steered from its own camera. Enemies can shoot it down. The blast radius is 18 m and it briefly turns the arena lighting to white-out.

**Drop Cannon accessibility.** Show the beat on the crosshair as a pulsing ring. The beat window defaults to plus or minus 80 ms and can be widened to 200 ms in settings.

**Overclock mods.** Chaos Crates spawn at contested points and attach one random mod to the held weapon for 30 seconds: Ricochet, Split Shot, Vampiric, Freeze, Giant Projectiles, Homing, Chain Reaction (frags explode) or Rubber (everything bounces). In Gauntlet Run, mods persist between segments as roguelite upgrades and can stack.

**Combat rules**

- Health 100, overcharge to 199 from mega pickups, armour 0 to 150 absorbing two thirds of damage.
- Time to kill from full health: 1.2 to 2.0 s with standard weapons, 0.6 s with power weapons.
- Self-damage from your own splash is 50 percent by default, so movement tech costs something.
- Power-ups: Fury Core (double damage, 30 s), Phase Cloak (near-invisibility, 20 s), Jet Boots (four extra mid-air jumps, 30 s), Overshield (+100 armour).
- Each weapon has a unique tracer colour, crosshair, fire sound silhouette and kill-feed icon.

## Procedural stage generator

The generator is the heart of the game. Given the same seed and generator version, it must produce the identical map on every device. Seeds are three memorable words plus a number (for example `NEON-FERRY-ORBIT-77`) so players can share them by voice. Offer a Daily Seed for everyone.

**Pipeline (runs in a Web Worker)**

- **Blueprint.** Pick mode, player count and size class: Duel (small), Frenzy (medium), Team (large) or Gauntlet (linear course).
- **Macro graph.** Expand a graph grammar of space types: Hub Arena, Tower, Platform Field, Atrium, Corridor, Bridge, Vertical Shaft, Ring Run, Sniper Perch and Pit. Arena modes need at least two loops and no dead end deeper than one room. Gauntlet uses a main spine with side loops and stacked layers.
- **Layout.** Place spaces on a 3D grid (4 m cells, 4 m storey height) with force-directed placement, then snap. Route corridors with 3D A* using turn penalties, ramps, stairs and lifts.
- **Verticality.** Every map uses at least three height layers. Towers are three to six storeys with spiral ramps, exterior ledges, harpoon anchors and a jump pad to the roof. Platform fields float over pits and connect through pads, harpoon anchors and dodge-distance gaps.
- **Kit assembly.** Build geometry from a procedurally modelled modular kit: floors, walls, windowed walls, pillars, ramps, stairs, catwalks, railings, arches, pipes and tower rings. Merge geometry per chunk for minimal draw calls.
- **Traversal validation.** Build a navigation graph by simulating the real movement model: jump arcs, dodge distances, pad trajectories and harpoon reach. Every spawn must reach every pickup. If validation fails, reseed deterministically (seed plus attempt index).
- **Item placement.** Put weapons at contested positions and power-ups at high-risk, high-visibility spots. Spread health and ammo with a distance field. Path distance from each spawn to its nearest weapon must be within 15 percent across all spawns.
- **Spawn points.** At runtime, choose spawns far from enemies and out of their line of sight.
- **Dressing and lighting.** Apply the theme palette, add emissive trim lines that guide players toward objectives, and bake vertex ambient occlusion at generation time.
- **Output.** Emit a serialisable map object so maps can be saved, shared, replayed and later synchronised online by seed alone.

**Layout rules**

- Corridor widths 3 to 6 m. Ceiling heights vary from 4 to 16 m.
- Every room has at least two exits.
- No uncovered sightline longer than 60 m, except designated sniper lanes.
- Each map gets at least one landmark visible from most areas, so players can orient themselves.

**Themes change gameplay, not only looks**

- **Neon Foundry:** molten channels and conveyor floors that carry players and pickups.
- **Orbital Cathedral:** low-gravity naves and stained-glass prisms that split Prism Rail beams.
- **Storm Spire:** open-air towers in a lightning storm; exposed metal attracts Arc Lance chains.
- **Flooded Server Farm:** knee-deep coolant slows movement and conducts lightning.
- **Glacier Relay:** ice floors with low friction that reward slide chains.
- **Candy Reactor:** a comedy theme with bouncy floors, used for party mutators.

**Live Remix.** In longer matches The Foreman announces "Remix in 10" and chosen chunks reconfigure: towers rise or sink, bridges extend or retract, walls open into new routes. The generator pre-validates two or three states for each remixable chunk, and the navigation graph carries variant edges for each state.

**Arena assembly intro.** At match start, kit pieces fly in from the void and lock into place over 3 seconds while the camera sweeps the map. Players can skip it.

**Debug tools.** Seed entry, regenerate hotkey, navigation graph overlay, item heatmap, sightline overlay, map JSON export, and a headless CLI that generates 1,000 seeds and reports failures.

## Game modes and mutators

**Gauntlet Run is the flagship run-and-gun mode.** It is a generated course of corridors, towers and platform fields that takes 8 to 12 minutes. Players push forward through enemy waves, earn Overclock mods between segments, and chase a par time. A style meter multiplies score for air frags, combos and never stopping. The run ends with a boss: the Foreman's Construct, a building-sized machine that rebuilds the arena around itself as it fights. Each Daily Seed has a leaderboard.

| Mode | Players | Goal |
|---|---|---|
| Gauntlet Run | 1 (co-op 2 to 4 later) | Reach the end of a generated course and defeat the boss |
| Frenzy | 4 to 12 | Free-for-all deathmatch to a frag or time limit |
| Duel | 2 | One-on-one on a small map where item timing decides the match |
| Team Frenzy | 2 teams of 2 to 6 | Team deathmatch |
| Core Heist | 2 teams of 3 to 6 | Steal the enemy energy core and return it to your base |
| King of the Spire | 4 to 12 | Hold the roof of a tower that Live Remix keeps moving |
| Lights Out | 4 to 12 | Elimination rounds with no respawns |

**Mutators (stackable)**

- **Low Gravity:** jumps three times higher, projectiles arc wider.
- **One-Shot Rails:** everyone carries a Prism Rail that frags in one hit.
- **Turbo:** the whole simulation runs at 1.4x speed.
- **Vampire:** damage dealt heals the attacker.
- **Chaos Everywhere:** Chaos Crates replace all ammo pickups.
- **Floor is Lava:** in Gauntlet Run, lava rises from below and forces constant forward motion.
- **Pinata Party:** frags burst into random weapons and confetti.
- **Mirror Match:** everyone holds the same random weapon, rotating every 60 seconds.
- **Glass Cannons:** everyone has 25 health and double movement speed.

## Bots and enemy AI

Bots must feel like rival contestants with personalities, not aimbots. They use the same movement model, weapons and navigation graph as players.

**Brain architecture**

- **Utility AI** scores goals every think tick: attack, retreat, collect item, time a power-up, defend or carry an objective, hunt the leader.
- **Navigation** follows the generator's graph, including jump pads, dodge gaps, harpoon anchors and Live Remix variant edges.
- **Aim model** adds human error: reaction delay, tracking lag, overshoot on flicks and imperfect lead on projectiles. Higher tiers shrink the error and start using combos.
- **Evasion** reads incoming projectiles and dodges, wall-dodges or slides out of splash.
- **Skill tiers 1 to 8.** Tier 1 is gentle for new players; tier 8 times power-ups and uses Overload and prism splits.
- **Performance:** brains think at 10 Hz on staggered frames, with cached path queries.

| Bot | Personality | Favourite weapon | Signature behaviour |
|---|---|---|---|
| Vex Halloran | Reckless rusher | Doorbreaker | Shotgun-jumps straight at the nearest enemy |
| Mother Byte | Patient sniper | Prism Rail | Holds tower roofs and places prism shards ahead of time |
| Sprocket | Hyperactive trickster | Buzzhound | Banks saws around corners, taunts after every frag |
| Grandmaster Oyelaran | Item controller | Arc Lance | Times power-ups to the second and baits Overload traps |
| Juno Static | Air acrobat | Swarm Hive | Rarely touches the ground, rocket and wall-dodge chains |
| Brick | Tank | Gravity Knot | Walks into fights, pulls everyone into close range |
| Lumen Ash | Ghost | Echo Repeater | Flanks under Phase Cloak and leaves echoes as decoys |
| The Intern | Comic relief | Tally Pistol | Celebrates wildly, occasionally falls off ledges on purpose |

Bots trash-talk in the kill feed with short, original, good-natured lines that fit their personality.

**Gauntlet Run enemies**

- **Drone Swarms:** fragile, fast flyers that punish standing still.
- **Turret Pods:** mounted on towers, shielded from the front.
- **Shield Brutes:** heavy walkers that must be flanked or knocked off ledges.
- **Blink Stalkers:** teleport behind the player with an audio tell.
- **Sniper Spires:** long-range lasers with a visible charge line.
- **Mine Layers:** seed corridors with proximity mines that Arc Lance can chain-detonate.

An **encounter director** adjusts wave size and composition from the player's health, pace and recent deaths, keeping intensity high without walls of difficulty.

## Visual style, audio and game feel

**Art direction: broadcast neon brutalism.** Chunky, readable geometry with emissive trim lines, volumetric-looking fog and bloom. Colour coding is strict: red and blue for teams, yellow for pickups, magenta for hazards, white for the super weapon. Version 1 needs zero external textures: every surface uses procedural shaders (triplanar noise, panel lines, grids, scrolling emissive patterns).

**Characters.** Original low-poly armoured contestants with bright team-coloured visors, built procedurally or as small glTF files. Frags shatter players into glowing voxel cubes that fade in 2 seconds: dramatic, stylised and free of gore.

**Game feel checklist**

- Hit markers with a distinct sound; headshot and frag markers that differ.
- 30 ms hitstop on power-weapon frags.
- Screen shake budget with a 0 to 100 percent accessibility slider.
- Pooled muzzle-flash lights, decals and particles.
- Kill feed, multi-kill banners and a broadcast-style frag replay at match end (the Highlight Reel).
- Crowd roar that swells with the Hype meter.

**Announcer.** Original lines only, voiced at first through the Web Speech API with a WebAudio radio filter, and replaceable later with recorded voice. Every line appears as a subtitle.

| Trigger | Callout |
|---|---|
| First frag of the match | OPENING ACT |
| Two frags in 3 s | DOUBLE TAP |
| Three frags in 3 s | HAT TRICK |
| Four frags in 3 s | OVERCLOCKED |
| Five or more frags in 3 s | SUPERNOVA |
| 5 frags without dying | ON A TEAR |
| 10 frags without dying | UNTOUCHABLE |
| 15 frags without dying | APEX |
| 20 frags without dying | MYTHIC |
| Telefrag | WRONG PLACE, WRONG TIME |
| Frag while airborne | AIR MAIL |
| Beat-perfect Drop Cannon frag | ON THE ONE |

The Foreman also speaks: remix warnings, Spectacle events and dry commentary such as "The Foreman has flooded the lower decks."

**Sound effects.** Synthesise effects procedurally at load time (jsfxr-style generators with per-weapon presets) so there is no licensing risk. Each weapon has a distinct sound silhouette that is readable without seeing the shot. Use positional audio with HRTF panning on desktop and cheaper equal-power panning on mobile. Enemy footsteps must be audible and directional.

**Adaptive music.** A layered electronic soundtrack sequenced in WebAudio at 140 to 174 BPM. Layers add and drop with combat intensity. Expose a global beat clock to gameplay: the Drop Cannon, jump pad pulses and arena light flashes all lock to the beat. The music drop doubles as a Spectacle moment.

## Controls and UI across devices

Build one input abstraction layer that maps physical inputs to game actions. Players can switch device mid-match, and button glyphs swap instantly. Every binding is remappable.

| Action | Keyboard and mouse | Xbox controller | Touch |
|---|---|---|---|
| Move | WASD | Left stick | Floating left stick |
| Look | Mouse | Right stick | Drag on right half of screen |
| Fire | Left click | RT | Fire button, optional auto-fire on target |
| Alt fire | Right click | LT | Alt button |
| Jump | Space | A | Jump button |
| Slide / crouch | Ctrl or C | B | Slide button |
| Dodge | Double-tap direction or Shift | LB | Swipe on right zone or dodge button |
| Blink Disc | Q | X | Blink button |
| Next weapon / wheel | Wheel, 1 to 0 keys | RB tap / Y hold for wheel | Weapon wheel button |
| Melee | V | Click right stick | Kinetic Gauntlet in wheel |
| Scores / pause | Tab / Esc | View / Menu | Top-corner icons |

**Keyboard and mouse.** Pointer Lock with unadjusted raw movement where the browser supports it. Sensitivity shown in cm per 360 degrees. Double-tap dodge timing window is adjustable and can be turned off.

**Controller.** Use the Gamepad API standard mapping. Provide response curves, inner and outer deadzones, and aim assist with slowdown near targets plus light magnetism; aim assist is on by default for controllers and touch and is configurable. Use rumble through the gamepad vibration actuator where supported.

**Touch.** Floating sticks, a layout editor (drag, resize, opacity), optional gyro aim through device orientation (with the iOS permission prompt), haptics where available, and an optional auto-mantle assist. Lock to landscape, request fullscreen and a screen wake lock during matches.

**UI system**

- One UI that scales from a phone to a TV at 3 metres. Every menu works with D-pad, keyboard or touch alone.
- Respect device safe-area insets and a 5 percent TV safe zone.
- Minimal HUD: health, armour, ammo, crosshair, kill feed, objective, Hype meter, style meter in Gauntlet Run.
- Quick Play drops the player into a match in under 10 seconds with no account and no menus to read.
- Seed screen: type a seed, paste a share link, play the Daily Seed, or browse recent seeds.
- Accessibility: three colour-blind palettes, subtitles, Reduced Motion, crosshair editor, hold-or-toggle options, and a high-contrast enemy outline.

## Technical architecture

Use web technology end to end so the browser build is the real game and every other platform is a thin wrapper. Use the latest stable versions of each library and pin them in the lockfile.

| Layer | Choice | Reason |
|---|---|---|
| Language and build | TypeScript (strict), Vite, pnpm | Fast iteration, one codebase for all targets |
| Rendering | Three.js with the WebGL2 renderer; WebGPU renderer behind a flag | WebGL2 runs everywhere today; WebGPU is an upgrade path |
| Post-processing | Bloom, tone mapping, FXAA or SMAA by quality tier | Neon look at mobile-safe cost |
| Collision | three-mesh-bvh for capsule sweeps and raycasts against merged level geometry | Precise, fast and no physics engine needed for players |
| Character controller | Custom kinematic controller, fixed 60 Hz | Full control over feel; deterministic |
| Projectiles | Pooled swept-sphere integration | Zero allocation, predictable |
| Cosmetic physics | Optional Rapier (WASM) for debris only | Keeps gameplay deterministic |
| Game state | Lightweight ECS (bitecs or a custom one) with plain data components | Cache-friendly and server-shareable |
| Randomness | Seeded sfc32 generator with a separate stream per system | Reproducible maps and replays |
| Generation | Web Worker with transferable buffers | No frame hitches during generation |
| Audio | WebAudio with a sequencer on the audio clock | Beat-accurate music and synthesised effects |
| Persistence | IndexedDB for settings, stats and seeds; Steam Cloud when packaged | Offline-first |

**Repository layout**

```
/src/core        loop, fixed timestep, rng, events, config
/src/input       action map, devices, glyphs, aim assist
/src/render      renderer, materials, post, quality tiers
/src/world/gen   grammar, layout, kit, validation, themes, remix
/src/world/nav   navigation graph and path queries
/src/game        player, movement, weapons, items, modes, mutators, hype
/src/ai          bot brains, personalities, encounter director
/src/audio       synth presets, music sequencer, announcer
/src/ui          menus, HUD, touch layout editor
/src/platform    web, steam, xbox-edge, mobile adapters
/tools           seed-batch CLI, map viewer
/tests           unit, generator invariants, smoke tests
```

**Rules for the simulation**

- The simulation never touches the DOM, renderer or audio. It runs identically in a browser, a worker, a test or a future server.
- All tunables (movement, weapons, generator, bots) live in typed config modules and appear in a live debug panel (lil-gui or similar).
- No per-frame allocations in hot paths. Pool everything.

**Multiplayer readiness.** Online play is a later phase, but design for it now: an authoritative server reusing the same simulation code, client prediction with reconciliation for movement, snapshot interpolation for others, lag-compensated hitscan (rewind of up to 200 ms), and maps synchronised by seed plus generator version only. Use WebSockets first and WebTransport where available.

**Testing and delivery**

- Vitest unit tests for RNG determinism, weapon damage maths and every generator invariant (connectivity, reachability, loop count, sightline limit, spawn fairness).
- A Playwright smoke test that boots the game, starts a match, feeds 30 seconds of scripted input and fails on any console error.
- CI on every push; automatic deploy of the main branch to static hosting with a preview URL per pull request.

## Performance budgets

Fluid gameplay is a feature. Measure against these budgets at the end of every phase with an in-game performance overlay (F3 or the View button held for 2 seconds).

| Target | Resolution | Frame rate | Draw calls | Triangles in view | Memory |
|---|---|---|---|---|---|
| Desktop, integrated GPU | 1080p | 60 locked, uncapped option | Under 400 | Under 1.5 million | Under 1 GB |
| Desktop, discrete GPU and Steam | Native up to 1440p | 120 to 144 | Under 400 | Under 2 million | Under 1.5 GB |
| Steam Deck | 1280x800 | 60 | Under 300 | Under 1 million | Under 1 GB |
| Xbox, Edge browser | 1080p | 60 | Under 300 | Under 1 million | Under 600 MB |
| Mid-range phone | Dynamic, 0.6 to 1.0 of 720p | 60 target, 30 floor | Under 150 | Under 400,000 | Under 400 MB |

**Further budgets**

- Initial download under 15 MB compressed; first match playable within 10 seconds on a 4G connection.
- Map generation in the worker: under 300 ms on desktop and under 900 ms on a mid-range phone for a Frenzy map.
- Input-to-photon latency: no added frames of buffering; fire input processed on the next simulation tick.
- A dynamic resolution scaler targets frame time, and a first-run benchmark picks the starting quality tier.
- Detect sustained frame-time rise on mobile (thermal throttling) and step quality down gracefully.

## Platform delivery

The browser build is the source of truth. Each platform adapter in `/src/platform` handles only storage, achievements, input quirks and window behaviour.

| Platform | Delivery route | What the agent builds | Business step outside the agent's scope |
|---|---|---|---|
| Browser (desktop and mobile) | Static hosting plus PWA with service worker | Offline play against bots, install prompt, share links that open a seed directly | None |
| Steam and Steam Deck | Electron wrapper with steamworks.js or an equivalent Steamworks binding | Achievements, rich presence, Steam Cloud saves, controller-first UI at 1280x800, build scripts for depots | Steamworks partner account, store page, review |
| Xbox | The browser build played in Microsoft Edge on Xbox | 10-foot UI, controller-only navigation, fullscreen, handling of any browser gamepad-to-cursor emulation, tested on hardware | A native Xbox store release requires ID@Xbox approval; keep a native wrapper option open |
| iOS and Android stores (optional) | Capacitor wrapper around the PWA | Audio unlock on first touch, safe areas, haptics, store icons and splash | Developer accounts and store review |

**Cross-progression.** Version 1 uses a local profile with an export and import code. An optional account system comes with online play.

## Originality and IP guardrails

This game must be shippable on every storefront without legal risk.

- Use no names, logos, maps, weapon names, character names, sounds, voice lines, music, UI layouts or art from Unreal Tournament or any other game. Classic arena shooters are a reference for pace and feel only.
- Use only assets generated in code, assets created in this repository, or CC0 assets whose source and licence are recorded in `CREDITS.md`.
- Announcer lines, bot names and taunts must be original. Use the lists in this prompt and extend them with new material, never with lines from existing games.
- Keep presentation teen-friendly: stylised voxel shatter, no blood or gore.
- Flag in `DECISIONS.md` that HYPERSPIRE is a working title pending a trademark search.

## Build phases and acceptance criteria

Deliver in vertical slices. The game is playable at the end of every phase. Do not start the next phase until the human approves the current one.

- **Phase 0: Foundation.** Scaffold the repo, fixed-timestep loop, seeded RNG, input abstraction, debug panel, performance overlay, CI and preview deploys.
  - Accept when a test scene runs at 60 fps on desktop and a mid-range phone, and keyboard, controller and touch all move a debug camera.
- **Phase 1: Movement sandbox.** A hand-built graybox test map with every move, jump pads, boost rings, harpoon anchors and the Blink Disc, all tunable live.
  - Accept when dodge chains, wall dodges and slides feel crisp, and movement is identical at 30, 60 and 144 fps render rates (verified by an automated replay test).
- **Phase 2: Generator v1.** Macro graph, layout, kit assembly, towers, platform fields, traversal validation, item placement, three themes, seed UI, debug overlays and the batch CLI.
  - Accept when 1,000 seeds produce zero unreachable items, under 1 percent of seeds need more than five retries, and generation meets its time budget.
- **Phase 3: Combat core.** Kinetic Gauntlet, Tally Pistol, Doorbreaker, Buzzhound, Arc Lance and Prism Rail; health, armour, power-ups, frags, respawns, HUD, kill feed and announcer v1.
  - Accept when time to kill sits in the target band, each weapon's alt fire and signature trick work, and hit registration passes automated tests.
- **Phase 4: Bots and arena modes.** Navigation from the generator, utility brains, the eight personalities, Frenzy, Duel and Team Frenzy, scoreboard and Hype meter.
  - Accept when a tier 4 bot beats a novice and loses to an experienced player, bots use pads, dodges and pickups, and 11 bots run at 60 fps on an integrated-GPU desktop.
- **Phase 5: Gauntlet Run and the full arsenal.** Remaining six weapons, Last Light, Overclock mods, Gauntlet enemies, encounter director, the Foreman's Construct boss, all six themes, Live Remix, arena assembly intro, adaptive music and Daily Seed leaderboard (local first).
  - Accept when a Daily Seed run lasts 8 to 12 minutes, every mutator works, and remixes never strand a player or bot.
- **Phase 6: Platform polish.** PWA, touch layout editor, gyro aim, Xbox Edge 10-foot pass, Electron and Steamworks build, accessibility settings, quality tiers and thermal handling.
  - Accept when every performance budget is met on reference devices, the full menu flow works without a mouse, and the Steam build launches with achievements in development mode.
- **Phase 7: Online multiplayer (optional).** Authoritative server, prediction and reconciliation, lag compensation, lobbies with seed voting, and Core Heist and King of the Spire online.
  - Accept when eight players at 100 ms simulated latency report responsive movement and hitscan rewinds agree within one tick.

## Working agreement for the agent

- **Plan first.** Restate the plan in `ROADMAP.md`, record every tunable starting value in `DESIGN.md`, and log each default you choose in `DECISIONS.md` with a one-line reason.
- **Ask only when blocked.** Ask at most three questions, and only when no sensible default exists. Otherwise decide, log it and continue.
- **One phase at a time.** At the end of each phase, run all tests, run the game, and report: what is playable, how to launch it, measured performance against budget, known issues and what you would tune next. Then stop for approval.
- **Never break main.** Every commit builds, passes tests and boots into a playable state.
- **Data over code.** Weapons, bots, themes, mutators and generator rules live in typed config, exposed in the debug panel.
- **Feel needs a human.** When a choice depends on feel (dodge distance, aim assist strength, weapon knockback), build two variants behind a toggle and let the human choose in play.
- **Profile continuously.** Check the performance overlay after every major feature. Fix regressions before adding content.
- **Explain the maths.** Comment non-obvious code: jump pad trajectories, lag compensation, aim assist and generator constraints.
- **Stay original.** Follow the IP guardrails without exception and keep `CREDITS.md` current.
- **Finish with a README** that explains how to play on each device, how to share a seed, and how to build every platform target.

Begin now with Phase 0.
