# Dev tools

Small scripts used while building the generator and combat. Run them with `pnpm exec tsx`.

| Script | What it does |
|---|---|
| `diag.ts [seed]` | Generate one seed and print attempts, stage timings, stats, failures and spaces. Env overrides: `MODE`, `SIGHT` (max sightline), `ATT` (max attempts), `LM` (landmark threshold). |
| `diag3.ts [n]` | Run attempt 0 of n random seeds leniently and tally which validation stages fail. Env: `MODE`, `START`, `SIGHT`, `LM`. |
| `info.ts [seed] [attempt]` | One attempt with sightline and landmark checks off; print its first failures. |
| `svg.ts seed attempt cx cz [r] [y0] [y1] [out]` | Top-down SVG of part of a map: boxes and nav nodes coloured by strongly connected component. Good for finding traps. |
| `match.ts [seed] [seconds]` | Run a headless Frenzy match (idle player plus drones) and print frags, event counts and sim ms per tick. Env: `DRONES` (count). |

For whole-batch checks use `pnpm seeds` (see `tools/seed-batch.ts`).
