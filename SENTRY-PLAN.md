# TideForge

> A local-first browser runner where tide pressure and heat are the physics that move the player, not decoration.

Task: TideForge: browser runner where tide pressure and heat shape movement; better than generic runners by making water and heat the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic runners that only execute code without modeling environment
- browser-perf-runner: PR-triggered perf checks but no game-like simulation
- browserstack-runner: CLI/config but no deterministic core or plugin seam
- wasm-server-runner: cargo-run style local serving but no game mechanics
- testplane/uvu/karma launchers: strong test/browser orchestration but no domain model

## Features
- Deterministic seeded tide-pressure field
- Heat field that bends movement and drains/boosts energy
- Pure TypeScript core with no DOM dependency
- Browser canvas UI with tide/heat overlays
- CLI runner that prints JSON run summaries
- Plugin API for custom tide/heat/movement rules
- Vitest unit tests plus a build smoke check

## Stack
TypeScript + Vite + Vitest, plain HTML/canvas UI, Node CLI; no paid services

## Becoming a plugin
Keep src/core pure (no DOM); UI in src/ui and CLI in src/cli consume it; expose createGame/registerPlugin/runHeadless from src/core/index.ts so a plugin can wrap the engine without touching the canvas

## Steps
- [x] 1. npm init -y && npm i -D typescript vite vitest && npm pkg set scripts.test="vitest run" scripts.build="vite build" && npm test
- [x] 2. Create src/core/types.ts and src/core/index.ts with TideState, HeatState, Player and a seeded RNG; add src/core/types.test.ts and run npm test
- [x] 3. Implement tidePressureAt(x,y,t) in src/core/tide.ts; add tide.test.ts and run npm test
- [x] 4. Implement heatAt(x,y,t) in src/core/heat.ts; add heat.test.ts and run npm test
- [x] 5. Implement move(player, tide, heat, dt) in src/core/movement.ts; add movement.test.ts and run npm test
- [x] 6. Implement step(state, dt) deterministic loop in src/core/loop.ts; add loop.test.ts and run npm test
- [x] 7. Add src/cli/run.ts with `tideforge run --seed --steps` printing JSON summary; add cli.test.ts and run npm test
- [x] 8. Add index.html, src/ui/main.ts and src/ui/render.ts canvas overlays for tide and heat; run npm run build
- [x] 9. Add src/core/plugin.ts with createGame/registerPlugin/runHeadless; add plugin.test.ts and run npm test
- [x] 10. Add example plugin in examples/heat-boost.ts and verify it loads via npm test
- [x] 11. Run npm test && npm run build && node src/cli/run.ts --seed 1 --steps 100
- [x] 12. Write README.md with local run, CLI usage, and how to wrap the core as a plugin
- [x] 13. Fix README plugin example (or core signatures) so createGame/runHeadless match the documented object-arg form and verify the example runs
- [x] 14. Validate --dt (and --steps/--seed) in the CLI and reject or clamp invalid values with a clear error
- [x] 15. Add world bounds or camera/wrap handling so the player marker stays visible in the 100x100 canvas
- [ ] 16. Add a test asserting the README plugin example output is well-formed
