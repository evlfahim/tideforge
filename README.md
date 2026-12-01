# TideForge

A local-first browser runner where tide pressure and heat are the physics that move the player, not decoration.

## Screenshots

No screenshots yet — run `npm run dev` and open the printed URL to see the canvas UI (tide/heat overlays + player marker).

## Why TideForge

| Tool | What it does | What it lacks |
| --- | --- | --- |
| Generic runners | Execute code without modeling the environment | No environment physics |
| browser-perf-runner | PR-triggered perf checks | No game-like simulation |
| browserstack-runner | CLI/config | No deterministic core or plugin seam |
| wasm-server-runner | cargo-run style local serving | No game mechanics |
| testplane / uvu / karma | Strong test/browser orchestration | No domain model |

TideForge combines a deterministic seeded tide-pressure field, a heat field that bends movement and drains/boosts energy, a pure TypeScript core, a canvas UI, a JSON CLI, and a plugin API — in one small local-first package.

## Features

- Deterministic seeded tide-pressure field
- Heat field that bends movement and drains/boosts energy
- Pure TypeScript core with no DOM dependency
- Browser canvas UI with tide/heat overlays
- CLI runner that prints JSON run summaries
- Plugin API for custom tide/heat/movement rules
- Vitest unit tests plus a build smoke check

## Install & run

```bash
npm install
npm run dev      # Vite dev server (open the printed URL)
```

Or build and preview:

```bash
npm run build
npm run preview
```

## CLI usage

```bash
npm run cli -- --seed 1 --steps 100
# or directly:
node --experimental-strip-types src/cli/run.ts run --seed 1 --steps 100 --dt 0.1
```

Prints a JSON summary: `seed`, `steps`, `dt`, `time`, final `player` (x, y, vx, vy, energy, heat), and the `tide`/`heat` values at the final position.

Options: `--seed <int>` (default 1), `--steps <int>` (default 100, must be >= 0), `--dt <float>` (default 0.1, must be > 0).

## Tests & build

```bash
npm test         # Vitest unit tests
npm run build    # Vite production build
```

## Wrapping the core as a plugin

The core in `src/core/` is pure TypeScript with no DOM dependency. Import `createGame`, `registerPlugin`, and `runHeadless` from `src/core/index.ts`:

```ts
import { createGame, runHeadless } from './src/core/index.ts';
import heatBoost from './examples/heat-boost.ts';

const game = createGame({ seed: 1, plugins: [heatBoost] });
game.step(0.1);
const summary = runHeadless({ seed: 1, steps: 100, dt: 0.1, plugins: [heatBoost] });
console.log(summary);
```

A plugin is a plain object (see `src/core/plugin.ts`):

```ts
import type { Plugin } from './src/core/index.ts';

export const myPlugin: Plugin = {
  name: 'my-plugin',
  tideAt: (x, y, t, seed) => /* override tide pressure */ 0.5,
  heatAt: (x, y, t, seed) => /* override heat */ 0.5,
  move: (player, tide, heat, dt, opts) => /* override movement */ player,
};
```

Plugins can be registered globally with `registerPlugin(plugin)` or passed per-game via `createGame({ plugins: [...] })`. See `examples/heat-boost.ts` for a complete example.

## Layout

- `src/core/` — pure engine: types, tide, heat, movement, loop, plugin API
- `src/ui/` — canvas UI (DOM only)
- `src/cli/` — Node CLI runner
- `examples/` — example plugins
