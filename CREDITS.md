# Credits

HYPERSPIRE ships only code-generated assets, assets created in this repository, or CC0 assets listed here with their source and licence.

## Third-party code (npm dependencies)

| Package | Use | Licence |
|---|---|---|
| three | 3D rendering, post-processing | MIT |
| three-mesh-bvh | Fast ray and capsule queries against level geometry | MIT |
| lil-gui | Debug panel | MIT |

Game server only (`server/`, not in the web build):

| Package | Use | Licence |
|---|---|---|
| ws | WebSocket server | MIT |

Desktop build only (`desktop/`, not in the web build):

| Package | Use | Licence |
|---|---|---|
| electron | Desktop shell for Steam | MIT |
| steamworks.js | Steamworks API (achievements, rich presence, Cloud, overlay) | MIT |
| @electron/packager | Packaging Windows, Linux and macOS depots | BSD-2-Clause |

Development-only tools (TypeScript, Vite, Vitest, Playwright) are not shipped in the build.

## Assets

None yet. The PWA icons (`public/icons/`) are drawn by `tools/build/icons.ts`. Every surface, light, sound effect (including the crowd bed), the soundtrack (an original procedural track sequenced in code, `src/audio/music.ts`), every enemy model and the favicon are generated in code or written by hand in this repository. Announcer lines are original and spoken by the browser's built-in speech synthesis (Web Speech API); no voice recordings ship.

Bot names, personalities and taunts, Gauntlet enemy names, The Foreman's lines and every weapon, mutator and theme name are original to this project.
